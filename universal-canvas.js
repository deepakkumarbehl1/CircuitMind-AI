// Generic component preview and placement surface. It consumes registry data only.
(function () {
  function boot() {
    if (!window.CircuitMindRegistry || !document.getElementById('library')) return
    const library = document.getElementById('library')
    const panel = document.createElement('div')
    panel.id = 'universalCanvasPanel'
    panel.innerHTML = '<div class="universal-toolbar"><b>Universal component preview</b><span id="universalSelection">Choose an exact variant</span></div><div id="universalPreview" role="img" aria-label="Selected component preview"></div><div id="universalPins"></div>'
    library.append(panel)
    const preview = panel.querySelector('#universalPreview'), pins = panel.querySelector('#universalPins'), selection = panel.querySelector('#universalSelection')
    let selected = null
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
      selection.textContent = def.identity.variant + ' · ' + def.pins.length + ' pins loaded automatically'
      pins.replaceChildren()
      def.pins.forEach(pin => { const item = document.createElement('span'); item.className = 'universal-pin-row'; item.textContent = pin.label + ' · ' + pin.kind + (pin.reserved ? ' · reserved' : ''); pins.append(item) })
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
