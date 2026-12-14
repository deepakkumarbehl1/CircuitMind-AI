// Generic component preview and placement surface. It consumes registry data only.
(function () {
  function boot() {
    if (!window.CircuitMindRegistry || !document.getElementById('library')) return
    const library = document.getElementById('library')
    const panel = document.createElement('div')
    panel.id = 'universalCanvasPanel'
    panel.innerHTML = '<div class="universal-toolbar"><b>Physical component canvas</b><span id="universalSelection">Choose an exact variant</span></div><div id="universalPreview" role="img" aria-label="Selected component preview"></div><button type="button" id="placeUniversal">Place on circuit canvas</button><div id="universalPins"></div><div id="universalStage" aria-label="Placed physical components"></div>'
    library.append(panel)
    const preview = panel.querySelector('#universalPreview'), pins = panel.querySelector('#universalPins'), selection = panel.querySelector('#universalSelection')
    let selected = null
    const placed = []
    const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
    function draw(def) {
      selected = def
      const width = Math.max(220, def.physical.width || 220), height = Math.max(120, def.physical.height || 120)
      const points = def.pins.map((pin, index) => {
        const x = pin.x <= width / 2 ? 10 : width - 10
        const y = Math.min(height - 12, Math.max(20, pin.y || 20))
        const color = pin.kind === 'ground' ? '#9ba9c3' : pin.kind === 'power' ? '#ff717d' : '#5be2c2'
        return '<g><circle cx="' + x + '" cy="' + y + '" r="7" fill="' + color + '" data-universal-pin="' + escape(pin.id) + '"></circle><text x="' + (x < width / 2 ? 20 : width - 20) + '" y="' + (y + 4) + '" text-anchor="' + (x < width / 2 ? 'start' : 'end') + '" fill="#ecf4fa" font-size="10">' + escape(pin.label) + '</text></g>'
      }).join('')
      const image = def.physical.asset ? '<image href="' + escape(def.physical.asset) + '" x="' + (width * .2) + '" y="24" width="' + (width * .6) + '" height="' + (height - 30) + '" preserveAspectRatio="xMidYMid meet"></image>' : ''
      preview.innerHTML = '<svg viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="' + escape(def.identity.variant) + '"><rect x="2" y="2" width="' + (width - 4) + '" height="' + (height - 4) + '" rx="12" fill="#1c3544" stroke="#6ad4c7" stroke-width="2"></rect><text x="' + (width / 2) + '" y="16" text-anchor="middle" fill="#ffffff" font-size="11">' + escape(def.identity.variant) + '</text>' + image + points + '</svg>'
      selection.textContent = def.identity.variant + ' · ' + def.pins.length + ' pins loaded automatically · ' + (def.evidence.status === 'illustrative-generated' ? 'illustrative asset' : 'source-backed')
      pins.replaceChildren()
      def.pins.forEach(pin => { const item = document.createElement('span'); item.className = 'universal-pin-row'; item.textContent = pin.label + ' · ' + pin.kind + (pin.reserved ? ' · reserved' : ''); pins.append(item) })
    }
    function renderStage() {
      const stage = panel.querySelector('#universalStage'); stage.replaceChildren()
      if (!placed.length) { stage.textContent = 'Placed components appear here with their physical pin labels.'; return }
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', '0 0 760 360'); svg.setAttribute('role', 'img'); svg.classList.add('physical-stage')
      placed.forEach((def, index) => {
        const x = 24 + (index % 3) * 245, y = 24 + Math.floor(index / 3) * 170, width = Math.min(210, def.physical.width || 210), height = Math.min(140, def.physical.height || 140)
        const group = document.createElementNS('http://www.w3.org/2000/svg', 'g'); group.setAttribute('transform', 'translate(' + x + ' ' + y + ')')
        const image = document.createElementNS('http://www.w3.org/2000/svg', 'image'); if (def.physical.asset) image.setAttribute('href', def.physical.asset); image.setAttribute('x', width * .18); image.setAttribute('y', 20); image.setAttribute('width', width * .64); image.setAttribute('height', height - 22); image.setAttribute('preserveAspectRatio', 'xMidYMid meet'); group.append(image)
        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); rect.setAttribute('width', width); rect.setAttribute('height', height); rect.setAttribute('rx', 10); rect.setAttribute('fill', 'transparent'); rect.setAttribute('stroke', '#68d7c8'); group.append(rect)
        const title = document.createElementNS('http://www.w3.org/2000/svg', 'text'); title.textContent = def.identity.variant; title.setAttribute('x', width / 2); title.setAttribute('y', 13); title.setAttribute('text-anchor', 'middle'); title.setAttribute('fill', '#fff'); title.setAttribute('font-size', '10'); group.append(title)
        def.pins.forEach(pin => { const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); dot.setAttribute('cx', pin.x <= (def.physical.width || 220) / 2 ? 8 : width - 8); dot.setAttribute('cy', Math.min(height - 9, Math.max(22, pin.y || 22))); dot.setAttribute('r', 5); dot.setAttribute('fill', pin.kind === 'ground' ? '#a8b8d1' : pin.kind === 'power' ? '#ff727d' : '#58dfc2'); dot.setAttribute('tabindex', '0'); dot.setAttribute('aria-label', pin.label + ' on ' + def.identity.variant); group.append(dot) })
        svg.append(group)
      })
      stage.append(svg)
    }
    panel.querySelector('#placeUniversal').onclick = () => {
      if (!selected) return
      const defs = window.CircuitMindParts?.definitions || []
      const wanted = String(selected.identity.variant).toLowerCase()
      let physical = defs.find(definition => definition.name.toLowerCase() === wanted || definition.name.toLowerCase().includes(wanted))
      const exactProfiles = { 'ds3231-adafruit-breakout': 'rtc@1', 'drv8833-adafruit-breakout': 'drv@1' }
      if (!physical && exactProfiles[selected.identity.id]) physical = defs.find(definition => definition.id === exactProfiles[selected.identity.id])
      if (!physical && selected.identity.category === 'board') {
        const family = String(selected.identity.family || selected.identity.manufacturer || '').toLowerCase()
        const sku = wanted.match(/esp32-(s3|c3|c6|p4)/)?.[1]
        physical = defs.find(definition => sku && definition.name.toLowerCase().includes('esp32-' + sku))
      }
      if (physical && selected.physical.asset && !physical.asset) physical = { ...physical, asset: selected.physical.asset, assetStatus: selected.evidence.status }
      if (!physical && typeof window.chooseHardware === 'function') {
        physical = { type: selected.identity.category === 'board' ? 'board' : 'module', name: selected.identity.variant, w: selected.physical.width || 220, h: selected.physical.height || 140, asset: selected.physical.asset, pads: selected.pins.map((pin, index) => ({ id: pin.id, label: pin.label, gpio: Number(String(pin.label).replace(/^GPIO/i, '')) || null, kind: pin.kind, x: pin.x, y: pin.y, locked: pin.reserved })), source: selected.evidence.sources[0] || null, art: selected.identity.category === 'board' ? 'generic' : 'symbol' }
      }
      if (physical && typeof window.chooseHardware === 'function') { window.chooseHardware(physical); return }
      placed.push(selected); renderStage()
    }
    function update() {
      const query = document.getElementById('filter')?.value || ''
      const matches = window.CircuitMindRegistry.search(query)
      const old = panel.querySelector('#universalVariantList'); if (old) old.remove()
      const list = document.createElement('div'); list.id = 'universalVariantList'
      matches.forEach(def => { const button = document.createElement('button'); button.type = 'button'; button.className = 'universal-result'; button.innerHTML = '<b>' + escape(def.identity.variant) + '</b><small>' + escape(def.identity.manufacturer || 'Unknown manufacturer') + ' · ' + escape(def.identity.category) + ' · ' + def.pins.length + ' pins</small>'; button.onclick = () => draw(def); list.append(button) })
      panel.prepend(list)
      if (!selected && matches[0]) draw(matches[0])
    }
    document.getElementById('filter')?.addEventListener('input', update)
    update(); renderStage()
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot)
  else boot()
}())
