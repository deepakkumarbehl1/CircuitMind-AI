// Generic component preview and placement surface. It consumes registry data only.
(function () {
  function boot() {
    if (!window.CircuitMindRegistry || !document.getElementById('library')) return
    const library = document.getElementById('library')
    const panel = document.createElement('div')
    panel.id = 'universalCanvasPanel'
    panel.innerHTML = '<details class="universal-reference"><summary>Reference pin definitions</summary><div class="universal-reference-body"><div class="universal-toolbar"><b>Exact component variant</b><span id="universalSelection">Choose an exact variant</span></div><button type="button" id="placeUniversal">Place on circuit canvas</button><div id="universalPins"></div></div></details>'
    library.append(panel)
    const pins = panel.querySelector('#universalPins'), selection = panel.querySelector('#universalSelection')
    let selected = null
    const exactProfiles = { 'ds3231-adafruit-breakout': 'rtc@1', 'drv8833-adafruit-breakout': 'drv@1' }
    const physicalFor = def => (window.CircuitMindParts?.definitions || []).find(part => part.id === exactProfiles[def.identity.id])
    const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
    function draw(def) {
      selected = def
      panel.querySelector('#placeUniversal').disabled = !physicalFor(def)
      selection.textContent = def.identity.variant + ' · ' + def.pins.length + ' reference pins · ' + (physicalFor(def) ? 'linked physical definition' : 'physical mapping unverified')
      pins.replaceChildren()
      def.pins.forEach(pin => { const item = document.createElement('span'); item.className = 'universal-pin-row'; item.textContent = pin.label + ' · ' + pin.kind + (pin.reserved ? ' · reserved' : ''); pins.append(item) })
    }
    panel.querySelector('#placeUniversal').onclick = () => {
      if (!selected) return
      // A family or substring match can silently substitute a different board.
      // Only explicitly linked physical definitions may replace this variant.
      const physical = physicalFor(selected)
      if (physical && typeof window.chooseHardware === 'function') { window.chooseHardware(physical); return }
    }
    function update() {
      const query = document.getElementById('filter')?.value || ''
      const matches = window.CircuitMindRegistry.search(query)
      const old = panel.querySelector('#universalVariantList'); if (old) old.remove()
      const list = document.createElement('div'); list.id = 'universalVariantList'
      matches.forEach(def => { const button = document.createElement('button'); button.type = 'button'; button.className = 'universal-result'; button.innerHTML = '<b>' + escape(def.identity.variant) + '</b><small>' + escape(def.identity.manufacturer || 'Unknown manufacturer') + ' · ' + escape(def.identity.category) + ' · ' + def.pins.length + ' pins</small>'; button.onclick = () => draw(def); list.append(button) })
      panel.querySelector('.universal-reference-body').prepend(list)
      panel.hidden = matches.length === 0
      if (!matches.some(def => def.identity.id === selected?.identity.id)) {
        selected = null
        if (matches[0]) draw(matches[0])
        else {
          selection.textContent = 'No matching reference variant'
          pins.replaceChildren()
          panel.querySelector('#placeUniversal').disabled = true
        }
      }
    }
    document.getElementById('filter')?.addEventListener('input', update)
    update()
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot)
  else boot()
}())
