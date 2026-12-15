// Generic component preview and placement surface. It consumes registry data only.
(function () {
  function boot() {
    if (!window.CircuitMindRegistry || !document.getElementById('library')) return
    const library = document.getElementById('library')
    const panel = document.createElement('div')
    panel.id = 'universalCanvasPanel'
    panel.innerHTML = '<div class="universal-toolbar"><b>Exact component variant</b><span id="universalSelection">Choose an exact variant</span></div><button type="button" id="placeUniversal">Place on circuit canvas</button><div id="universalPins"></div>'
    library.append(panel)
    const pins = panel.querySelector('#universalPins'), selection = panel.querySelector('#universalSelection')
    let selected = null
    const placed = []
    const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
    function draw(def) {
      selected = def
      selection.textContent = def.identity.variant + ' · ' + def.pins.length + ' pins loaded automatically · ' + (def.evidence.status === 'illustrative-generated' ? 'illustrative asset' : 'source-backed')
      pins.replaceChildren()
      def.pins.forEach(pin => { const item = document.createElement('span'); item.className = 'universal-pin-row'; item.textContent = pin.label + ' · ' + pin.kind + (pin.reserved ? ' · reserved' : ''); pins.append(item) })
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
    update()
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot)
  else boot()
}())
