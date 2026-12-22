// Universal registry bridge. It adds variant discovery to the existing library UI.
(function () {
  if (typeof createRegistry !== 'function' || !window.CircuitMindSchema?.normalizeComponent) return
  const normalizeDefinition = window.CircuitMindSchema.normalizeComponent
  const registry = createRegistry()
  const boardPins = names => names.map((label, i) => ({ id: 'pin-' + i, label: String(label), number: String(label), kind: /GND/i.test(label) ? 'ground' : /3V3|5V|VIN|VCC/i.test(label) ? 'power' : 'gpio', x: i < Math.ceil(names.length / 2) ? 8 : 112, y: 18 + (i % Math.ceil(names.length / 2)) * 18 }))
  const definitions = [
    ['esp32-s3-devkitc1-v11', 'Espressif', 'ESP32-S3-DevKitC-1 v1.1', 'board', ['3V3', 'GND', 'GPIO4', 'GPIO5', 'GPIO6', 'GPIO7', 'GPIO8', 'GPIO9', 'GPIO10', 'GPIO11', 'GPIO12', 'GPIO13', 'GPIO14', 'GPIO15', 'GPIO16', 'GPIO17', 'GPIO18', 'GPIO19', 'GPIO20', 'GPIO21', '5V']],
    ['esp32-c3-devkitm1-v1', 'Espressif', 'ESP32-C3-DevKitM-1', 'board', ['3V3', 'GND', 'GPIO0', 'GPIO1', 'GPIO2', 'GPIO3', 'GPIO4', 'GPIO5', 'GPIO6', 'GPIO7', 'GPIO8', 'GPIO9', 'GPIO10', 'GPIO18', 'GPIO19', '5V']],
    ['esp32-c6-devkitc1-v12', 'Espressif', 'ESP32-C6-DevKitC-1 v1.2', 'board', ['3V3', 'GND', 'GPIO0', 'GPIO1', 'GPIO2', 'GPIO3', 'GPIO4', 'GPIO5', 'GPIO6', 'GPIO7', 'GPIO8', 'GPIO9', 'GPIO10', 'GPIO11', 'GPIO12', 'GPIO13', 'GPIO15', 'GPIO18', 'GPIO19', 'GPIO20', 'GPIO21', 'GPIO22', 'GPIO23', '5V']],
    ['esp32-p4-function-ev-v152', 'Espressif', 'ESP32-P4-Function-EV v1.5.2', 'board', ['3V3', '5V', 'GND', 'GPIO0', 'GPIO1', 'GPIO2', 'GPIO3', 'GPIO4', 'GPIO5', 'GPIO6', 'GPIO7', 'GPIO8', 'GPIO20', 'GPIO21', 'GPIO22', 'GPIO23', 'GPIO26', 'GPIO27', 'GPIO32', 'GPIO33', 'GPIO36', 'GPIO37', 'GPIO38', 'GPIO46', 'GPIO47', 'GPIO48', 'GPIO53', 'GPIO54']],
    ['ds3231-adafruit-breakout', 'Adafruit', 'DS3231 Precision RTC Breakout', 'sensor', ['VIN', 'GND', 'SCL', 'SDA', 'BAT', '32K', 'SQW', 'RST']],
    ['drv8833-adafruit-breakout', 'Adafruit', 'DRV8833 Motor Driver Breakout', 'motor-driver', ['VMOTOR', 'GND', 'AIN1', 'AIN2', 'BIN1', 'BIN2', 'SLEEP', 'NFAULT', 'AOUT1', 'AOUT2', 'BOUT1', 'BOUT2']],
    ['hc-sr04-ultrasonic-module', 'Elecfreaks', 'HC-SR04 Ultrasonic Module', 'sensor', ['VCC', 'TRIG', 'ECHO', 'GND']],
    ['resistor-axial-1k', 'Generic', '1 kΩ Axial Resistor', 'passive', ['A', 'B']],
    ['liion-2s-pack', 'Generic', '2S Li-ion Battery Pack', 'battery', ['B+', 'BM', 'B-']],
    ['buck-5v-module', 'Generic', '5 V Buck Converter Module', 'regulator', ['VIN+', 'VIN-', 'VOUT+', 'VOUT-']]
  ].map(([id, manufacturer, variant, category, labels]) => {
    const assets = { 'esp32-s3-devkitc1-v11': '/assets/components/esp32-s3-generated.png', 'ds3231-adafruit-breakout': '/assets/components/ds3231-breakout.svg', 'drv8833-adafruit-breakout': '/assets/components/drv8833-breakout.svg', 'hc-sr04-ultrasonic-module': '/assets/components/hc-sr04-module.svg', 'resistor-axial-1k': '/assets/components/resistor-axial.svg', 'liion-2s-pack': '/assets/components/liion-2s-pack.svg' }
    const asset = assets[id] || null
    const status = id === 'esp32-s3-devkitc1-v11' ? 'illustrative-generated' : asset ? 'provisional-asset' : 'unknown'
    return normalizeDefinition({ schemaVersion: 1, identity: { id, manufacturer, family: variant.split(' ')[0], variant, category, aliases: [variant.split(' ')[0]] }, physical: { width: category === 'board' ? 220 : 180, height: Math.max(90, Math.ceil(labels.length / 2) * 22 + 30), asset }, pins: boardPins(labels), electrical: { operatingVoltage: null, logicVoltage: null, interfaces: [] }, evidence: { status, sources: [] } })
  })
  registry.addMany(definitions)
  window.CircuitMindRegistry = registry
  function render() {
    const host = document.getElementById('parts'); if (!host) return
    const query = document.getElementById('filter')?.value || ''
    const results = registry.search(query)
    const section = document.getElementById('universalVariants') || document.createElement('div')
    section.id = 'universalVariants'; section.className = 'universal-variants'; section.replaceChildren()
    if (!host.contains(section)) host.prepend(section)
    section.hidden = results.length === 0
    if (!results.length) return
    const label = document.createElement('small'); label.textContent = results.length + ' reference definitions'; section.append(label)
    results.forEach(def => {
      const button = document.createElement('button'); button.className = 'universal-variant'; button.type = 'button'
      const title = document.createElement('b'); title.textContent = def.identity.variant
      const meta = document.createElement('small'); meta.textContent = def.identity.manufacturer + ' · ' + def.identity.category + ' · ' + def.pins.length + ' documented pins'
      button.append(title, meta)
      button.onclick = () => { document.getElementById('filter').value = def.identity.variant; document.getElementById('notice').textContent = 'Selected ' + def.identity.variant + '. Its ' + def.pins.length + ' pins are loaded from the versioned definition. Add it through the component action or inspect the exact variant.' }
      section.append(button)
    })
  }
  window.addEventListener('load', render)
  document.addEventListener('input', event => { if (event.target.id === 'filter') render() })
}())
