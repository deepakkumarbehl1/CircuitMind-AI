// Preview-only presentation. All counts come from the running application's findings.
module.exports = function installCircuitMindDesignPreview() {
  const library = document.getElementById('library')
  if (library) {
    const reference = document.getElementById('universalCanvasPanel')
    if (reference) {
      const disclosure = document.createElement('details')
      disclosure.className = 'preview-reference-definitions'
      const summary = document.createElement('summary')
      summary.textContent = 'Reference definitions'
      reference.before(disclosure)
      disclosure.append(summary, reference)
    }
    const results = document.getElementById('parts')
    const preview = document.createElement('section')
    preview.className = 'preview-library-pins'
    preview.hidden = true
    results?.before(preview)
    const showPins = id => {
      const profile = window.CircuitMindPhysicalLibrary?.get(id)
      if (!profile) { preview.hidden = true; return }
      preview.replaceChildren()
      const heading = document.createElement('strong')
      heading.textContent = profile.name
      const caption = document.createElement('small')
      caption.textContent = `${profile.pads.length} terminals · ${profile.variant || 'Variant not specified'}`
      const pins = document.createElement('div')
      pins.className = 'preview-library-pin-list'
      for (const pin of profile.pads) {
        const chip = document.createElement('span')
        chip.textContent = pin.label || 'Unknown'
        chip.title = `Source ID: ${pin.id} · ${pin.electricalType || pin.kind || 'Role unverified'}`
        pins.append(chip)
      }
      preview.append(heading, caption, pins)
      preview.hidden = false
    }
    if (results) {
      new MutationObserver(() => {
        const first = results.querySelector('.physical-card')
        if (first && document.getElementById('filter')?.value.trim()) showPins(first.dataset.profileId)
        else preview.hidden = true
      }).observe(results, { childList: true })
      for (const event of ['pointerover', 'focusin']) results.addEventListener(event, e => {
        const card = e.target.closest('.physical-card')
        if (card) showPins(card.dataset.profileId)
      })
    }
    const sources = document.createElement('details')
    sources.className = 'preview-more-sources'
    const title = document.createElement('summary')
    title.textContent = 'Additional sources and discovery'
    sources.append(title)
    for (const id of ['online', 'links']) {
      const node = document.getElementById(id)
      if (node) sources.append(node)
    }
    library.append(sources)
  }
  const panel = document.getElementById('simulationPanel')
  if (panel) {
    const advanced = document.createElement('details')
    advanced.className = 'preview-lab-advanced'
    const heading = document.createElement('summary')
    heading.textContent = 'Advanced instrument settings'
    advanced.append(heading)
    for (const id of ['scopeControls', 'generatorControls', 'powerSupplyControls']) {
      const controls = document.getElementById(id)
      if (controls) advanced.append(controls)
    }
    panel.querySelector('.lab-instrument')?.after(advanced)
    document.getElementById('instrumentKind')?.addEventListener('change', () => {
      if (document.getElementById('instrumentKind').value !== 'multimeter') advanced.open = true
    })
  }
  window.previewPinInspector = () => {
    for (const item of document.querySelectorAll('#studioPinList li')) {
      const label = item.querySelector('span')
      if (!label || label.querySelector('strong')) continue
      const [name, ...details] = label.textContent.trim().split(' · ')
      const title = document.createElement('strong')
      title.textContent = name
      const note = document.createElement('small')
      note.textContent = details.join(' · ')
      label.replaceChildren(title, note)
    }
  }
  window.previewBuildControls = () => {
    const rail = document.getElementById('rail')
    if (rail && !document.querySelector('.preview-power-heading')) {
      const heading = document.createElement('div')
      heading.className = 'preview-power-heading'
      const title = document.createElement('strong')
      title.textContent = 'Power limits and return paths'
      const description = document.createElement('small')
      description.textContent = 'Review the documented rail limits and connection assumptions.'
      heading.append(title, description)
      rail.before(heading)
    }
    for (const button of document.querySelectorAll('#breakdown button')) {
      const spans = button.querySelectorAll('span')
      if (spans[2]?.textContent === 'Excluded') spans[2].hidden = true
    }
  }
  function reviewSummary() {
    const hero = document.getElementById('reviewHero')
    if (!hero || hero.querySelector('.preview-review-meter')) return
    const issues = [...document.querySelectorAll('#findings .issue')]
    const groups = [
      ['Critical', '#d65750'], ['High', '#d08b36'], ['Warning', '#d08b36'],
      ['Review', '#5987a5'], ['Unknown', '#5987a5'], ['Unverified', '#5987a5']
    ]
    const counts = new Map()
    for (const issue of issues) {
      const type = groups.find(([name]) => issue.classList.contains(name))?.[0] || 'Other'
      const group = ['High', 'Warning'].includes(type) ? 'Attention' :
        ['Review', 'Unknown', 'Unverified'].includes(type) ? 'Needs evidence' : type
      counts.set(group, (counts.get(group) || 0) + 1)
    }
    const colors = { Critical: '#d65750', Attention: '#d08b36', 'Needs evidence': '#5987a5', Other: '#82958f' }
    const box = document.createElement('div')
    box.className = 'preview-review-meter'
    const heading = document.createElement('strong')
    heading.textContent = 'Finding breakdown'
    box.append(heading)
    const bar = document.createElement('div')
    bar.className = 'preview-review-bar'
    const legend = document.createElement('div')
    legend.className = 'preview-review-legend'
    for (const [name, count] of counts) {
      const segment = document.createElement('span')
      segment.style.cssText = `flex:${count};background:${colors[name] || colors.Other}`
      bar.append(segment)
      const item = document.createElement('span')
      item.style.setProperty('--dot', colors[name] || colors.Other)
      item.textContent = `${name} ${count}`
      legend.append(item)
    }
    box.append(bar, legend)
    hero.querySelector('.review-hero-copy')?.append(box)
  }
  window.previewCircuitGuardSummary = reviewSummary
}
