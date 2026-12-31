/* Import a CircuitMind Builder plan as an unwired Circuit Studio project.
 * Exact physical variants are required before anything is placed. */
(function (root) {
  'use strict';

  const MAX_BYTES = 1024 * 1024;
  const MAX_GROUPS = 100;
  const MAX_QUANTITY = 64;
  const cleanText = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : '';
  function boundedMetadata(value, depth = 0, state = { nodes: 0 }) {
    if (++state.nodes > 250 || depth > 4) return null;
    if (value === null || typeof value === 'boolean') return value;
    if (typeof value === 'number') return Number.isFinite(value) ? value : null;
    if (typeof value === 'string') return value.slice(0, 500);
    if (Array.isArray(value)) return value.slice(0, 40).map(item => boundedMetadata(item, depth + 1, state));
    if (value && typeof value === 'object') {
      const output = {};
      for (const [key, item] of Object.entries(value).slice(0, 40)) {
        if (/^[\w -]{1,80}$/.test(key)) output[key] = boundedMetadata(item, depth + 1, state);
      }
      return output;
    }
    return null;
  }

  function validatePayload(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('Choose a Builder handoff JSON file.');
    if (raw.format !== 'circuitmind-builder-handoff' || ![1, 2].includes(raw.version)) throw new Error('This is not a supported CircuitMind Builder handoff. Download the plan JSON from Builder and try again.');
    const project = raw.project;
    if (!project || typeof project !== 'object' || Array.isArray(project) || !Array.isArray(project.components)) throw new Error('The Builder file has no component list.');
    if (project.components.length > MAX_GROUPS) throw new Error(`A Builder plan can contain up to ${MAX_GROUPS} component groups.`);
    const components = project.components.map((item, index) => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) throw new Error(`Component group ${index + 1} is invalid.`);
      const name = cleanText(item.displayName || item.name, 160);
      const quantity = Number(item.quantity ?? 1);
      if (!name) throw new Error(`Component group ${index + 1} needs a name.`);
      if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) throw new Error(`${name}: quantity must be a whole number from 1 to ${MAX_QUANTITY}.`);
      return {
        name,
        model: cleanText(item.model, 120),
        category: cleanText(item.category, 80),
        quantity,
        requested: Boolean(item.requested),
        status: cleanText(item.status, 80) || 'needs-selection',
        profileId: cleanText(item.profileId || item.selectedProfileId, 180),
        variant: cleanText(item.variant || item.variantId, 200),
        description: cleanText(item.description, 800),
        source: cleanText(item.source, 2048)
      };
    });
    return {
      title: cleanText(project.title, 100) || 'Builder project',
      originalRequest: cleanText(project.originalRequest, 2000),
      architecture: cleanText(project.architecture, 2000),
      budgetSelection: boundedMetadata(project.budgetSelection),
      assumptions: Array.isArray(project.assumptions) ? project.assumptions.slice(0, 40).map(value => cleanText(value, 500)) : [],
      risks: Array.isArray(project.risks) ? project.risks.slice(0, 40).map(value => cleanText(value, 500)) : [],
      unresolved: Array.isArray(project.unresolved) ? project.unresolved.slice(0, 40).map(value => cleanText(typeof value === 'string' ? value : value?.name || value?.text || '', 500)).filter(Boolean) : [],
      excludedRequests: Array.isArray(project.excludedRequests) ? project.excludedRequests.slice(0, 40).map(item => ({
        name: cleanText(typeof item === 'string' ? item : item?.name, 160),
        model: cleanText(typeof item === 'object' && item ? item.model : '', 120),
        requestedText: cleanText(typeof item === 'object' && item ? item.requestedText : item, 240),
        reason: cleanText(typeof item === 'object' && item ? item.reason : 'Explicitly excluded by the user request.', 240)
      })).filter(item => item.name || item.requestedText) : [],
      discovery: boundedMetadata(project.discovery || []),
      components
    };
  }

  function findCandidates(component, library) {
    if (!library) return [];
    const exact = component.profileId && component.variant ? library.get?.(component.profileId, component.variant) : null;
    const candidates = exact ? [exact] : library.search?.(component.model || component.name, { limit: 30 }) || [];
    const seen = new Set();
    return candidates.filter(profile => {
      if (!profile || !profile.id || !profile.variant || profile.profileKind === 'footprint-template') return false;
      const key = `${profile.id}\0${profile.variant}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return library.validate?.terminals?.(profile) !== false && library.validate?.graphics?.(profile) !== false;
    });
  }

  function buildProject(plan, choices, library, parts) {
    if (!plan || !Array.isArray(plan.components) || !library?.get || !parts?.peripheral) throw new Error('Circuit Studio physical component services are unavailable.');
    const loads = [];
    for (const [index, component] of plan.components.entries()) {
      const choice = choices?.[index];
      if (!choice) continue;
      const profile = library.get(choice.id, choice.variant);
      if (!profile || profile.id !== choice.id || profile.variant !== choice.variant || profile.profileKind === 'footprint-template') throw new Error(`${component.name}: the selected exact physical variant is no longer available.`);
      if (library.validate?.terminals?.(profile) === false || library.validate?.graphics?.(profile) === false || !Array.isArray(profile.pads) || !profile.pads.length) throw new Error(`${component.name}: the selected variant does not have validated physical graphics and terminals.`);
      for (let copy = 0; copy < component.quantity; copy++) {
        const slot = loads.length;
        const load = parts.peripheral(profile);
        Object.assign(load, {
          x: 34 + (slot % 3) * 275,
          y: 38 + Math.floor(slot / 3) * 205,
          angle: 0,
          instanceId: `builder-import-${slot + 1}`,
          builderGroup: index,
          builderGroupName: component.name,
          builderQuantityIndex: copy + 1
        });
        if (/controller|microcontroller|processor|board/i.test(component.category) && profile.profileKind === 'controller') {
          load.controller = true;
          load.componentKind = 'controller';
          load.type = 'board';
          load.board = profile.name;
          load.ports = parts.ports(profile);
        }
        loads.push(load);
      }
    }
    if (!loads.length) throw new Error('Select at least one component and its exact physical variant before placing anything.');
    const componentGroups = plan.components.map((component, index) => {
      const choice = choices?.[index];
      return {
        name: component.name, model: component.model, category: component.category,
        quantity: component.quantity, requested: component.requested, status: component.status,
        description: component.description, source: component.source,
        selectedProfileId: choice?.id || null, selectedVariant: choice?.variant || null,
        placed: Boolean(choice)
      };
    });
    const circuit = {
      name: plan.title,
      ports: [],
      loads,
      wires: [],
      builderPlan: {
        source: 'CircuitMind Builder draft',
        originalRequest: plan.originalRequest,
        architecture: plan.architecture,
        budgetSelection: plan.budgetSelection,
        assumptions: plan.assumptions,
        risks: plan.risks,
        unresolved: plan.unresolved,
        excludedRequests: plan.excludedRequests,
        discovery: plan.discovery,
        componentGroups,
        unplacedComponents: componentGroups.filter(group => !group.placed),
        wiringStatus: 'unwired · Builder preview was conceptual'
      }
    };
    return {
      name: plan.title,
      current: 0,
      circuits: [circuit],
      links: [],
      builderPlan: circuit.builderPlan
    };
  }

  function bind() {
    let open = document.getElementById('openBuilderPlan');
    let fileInput = document.getElementById('builderPlanFile');
    let status = document.getElementById('builderPlanStatus');
    // The old component drawer is intentionally hidden in Architect. Keep the
    // handoff entry in the visible Studio toolbar and create it after the
    // shared shell has been constructed.
    const toolbar = document.getElementById('studioQuickActions');
    if (toolbar && !open) {
      open = document.createElement('button');
      open.type = 'button';
      open.id = 'openBuilderPlan';
      open.textContent = 'Import Builder plan';
      open.setAttribute('aria-haspopup', 'dialog');
      toolbar.append(open);
    }
    if (toolbar && !fileInput) {
      fileInput = document.createElement('input');
      fileInput.id = 'builderPlanFile';
      fileInput.type = 'file';
      fileInput.accept = 'application/json,.json';
      fileInput.hidden = true;
      toolbar.append(fileInput);
    }
    if (toolbar && !status) {
      status = document.createElement('span');
      status.id = 'builderPlanStatus';
      status.className = 'builder-plan-toolbar-status';
      status.setAttribute('role', 'status');
      status.hidden = true;
      toolbar.append(status);
    }
    const dialog = document.getElementById('builderPlanDialog');
    const list = document.getElementById('builderPlanComponents');
    const dialogStatus = document.getElementById('builderPlanStatusDialog');
    const place = document.getElementById('placeBuilderPlan');
    if (!open || !fileInput || !dialog || !list || !status || !dialogStatus || !place || open.dataset.bound) return;
    open.dataset.bound = 'true';
    const setStatus = message => { status.hidden = !message; status.textContent = message; };
    let plan = null;
    let candidateSets = [];
    let chosen = new Map();
    const updatePlace = () => {
      const count = [...list.querySelectorAll('[data-builder-include]:checked')].filter(input => chosen.has(Number(input.dataset.builderInclude))).length;
      place.disabled = count === 0;
      dialogStatus.textContent = count ? `${count} group${count === 1 ? '' : 's'} selected with exact variants. They will be placed without wires; review and connect them in Studio.` : 'Select a group and an exact physical variant to continue.';
    };
    const showPlan = next => {
      plan = next;
      candidateSets = plan.components.map(component => findCandidates(component, root.CircuitMindPhysicalLibrary));
      chosen = new Map();
      setStatus(`Reviewing ${plan.components.length} Builder component groups. Unmatched groups will remain unplaced.`);
      dialogStatus.textContent = '';
      list.replaceChildren();
      plan.components.forEach((component, index) => {
        const row = document.createElement('article');
        row.className = 'builder-plan-row';
        const heading = document.createElement('strong');
        heading.textContent = `${component.name}${component.quantity > 1 ? ` × ${component.quantity}` : ''}`;
        const note = document.createElement('p');
        note.textContent = component.description || (component.model ? `Requested model: ${component.model}` : 'Exact model or package was not specified in Builder.');
        const label = document.createElement('label');
        const include = document.createElement('input');
        include.type = 'checkbox';
        include.dataset.builderInclude = String(index);
        include.disabled = candidateSets[index].length === 0;
        include.addEventListener('change', updatePlace);
        label.append(include, document.createTextNode(candidateSets[index].length ? ' Place this group' : ' No exact physical variant match found; keep it for later selection'));
        const selectLabel = document.createElement('label');
        selectLabel.textContent = 'Exact physical variant';
        const select = document.createElement('select');
        select.setAttribute('aria-label', `Exact physical variant for ${component.name}`);
        const placeholder = document.createElement('option');
        placeholder.value = '';
        placeholder.textContent = candidateSets[index].length ? 'Choose an exact variant…' : 'No matching physical variants';
        select.append(placeholder);
        candidateSets[index].forEach(profile => {
          const option = document.createElement('option');
          option.value = `${profile.id}\n${profile.variant}`;
          option.textContent = `${profile.name} · ${profile.variant} · ${profile.pads.length} terminals`;
          select.append(option);
        });
        select.disabled = candidateSets[index].length === 0;
        select.addEventListener('change', () => {
          const selected = candidateSets[index].find(profile => `${profile.id}\n${profile.variant}` === select.value);
          if (selected) chosen.set(index, { id: selected.id, variant: selected.variant });
          else chosen.delete(index);
          include.disabled = !selected;
          if (!selected) include.checked = false;
          updatePlace();
        });
        selectLabel.append(select);
        if (component.status !== 'requested' && component.status !== 'requested-needs-verification') {
          const provisional = document.createElement('small');
          provisional.textContent = `Builder status: ${component.status}. Confirm that this is the part you want.`;
          row.append(heading, note, provisional, label, selectLabel);
        } else row.append(heading, note, label, selectLabel);
        list.append(row);
      });
      updatePlace();
      dialog.showModal();
    };
    open.addEventListener('click', () => { fileInput.value = ''; fileInput.click(); });
    fileInput.addEventListener('change', async () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      if (file.size > MAX_BYTES) { setStatus('Builder handoff is too large (maximum 1 MB).'); return; }
      setStatus('Reading the Builder plan…');
      try {
        const raw = JSON.parse(await file.text());
        const next = validatePayload(raw);
        await (root.loadCircuitMindCatalog?.() || Promise.resolve());
        if (!root.CircuitMindPhysicalLibrary) throw new Error('The physical component registry did not load. Reopen the plan after the library is ready.');
        showPlan(next);
      } catch (error) {
        setStatus(error instanceof SyntaxError ? 'This file is not valid JSON.' : error.message || 'The Builder plan could not be opened.');
      }
    });
    place.addEventListener('click', () => {
      if (!plan || !root.CircuitMindStudio?.importProject) { dialogStatus.textContent = 'Circuit Studio is not ready. Nothing was placed.'; return; }
      try {
        const included = new Set([...list.querySelectorAll('[data-builder-include]:checked')].map(input => Number(input.dataset.builderInclude)));
        const includedChoices = Object.fromEntries([...chosen].filter(([index]) => included.has(index)));
        const imported = buildProject(plan, includedChoices, root.CircuitMindPhysicalLibrary, root.CircuitMindParts);
        root.CircuitMindStudio.importProject(imported);
        dialog.close();
        const studio = document.querySelector('#nav [data-go="Studio"]');
        if (studio) studio.click();
        const result = document.getElementById('builderPlanStatus');
        if (result) { result.hidden = false; result.textContent = `Placed ${imported.circuits[0].loads.length} exact physical component instance(s) in a new unwired Studio project. CircuitGuard can now review the selected variants.`; }
      } catch (error) {
        dialogStatus.textContent = error.message || 'Studio rejected the selected components. No project was imported.';
      }
    });
    document.getElementById('cancelBuilderPlan')?.addEventListener('click', () => dialog.close());
  }

  const api = { validatePayload, findCandidates, buildProject, MAX_BYTES, MAX_GROUPS, MAX_QUANTITY };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.CircuitMindBuilderHandoff = api;
  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', bind);
    root.addEventListener('load', bind);
    setTimeout(bind, 0);
  }
})(typeof window !== 'undefined' ? window : globalThis);
