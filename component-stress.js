// Operating conditions are circuit inputs, never inferred from component ratings.
function inspectComponentStress(load, nets, add) {
 const profile = load.stressRatings
 if (!profile) return
 const operating = load.stressOperating || {}
 const affected = [load.id || load.name]
 const number = value => typeof value === 'number' && Number.isFinite(value) && value >= 0
 const rating = key => {
  const field = profile[key]
  return field?.source && !field.conflict && number(field.value) ? field.value : undefined
 }
 const compare = (rule, actual, limit, label, key) => {
  if (!number(actual) || !number(limit)) {
   add(rule, 'Unknown', label + ' requires verified ratings and operating conditions.', {affected, verification:'unknown'})
  } else if (actual > limit) {
   add(rule, 'Critical', label + ' exceeds its limit (' + actual + ' > ' + limit + ').', {affected, source:profile[key]?.source})
  }
 }
 const potential = pin => {
  if (!pin || !load.id) return
  const matching = nets.filter(net => (net.terminals || []).some(t => t.component === load.id && t.pin === pin))
  if (matching.length === 1 && Number.isFinite(matching[0].actualVoltage) && operating.reference && matching[0].reference === operating.reference) return matching[0].actualVoltage
 }
 const first = potential(profile.pins?.[0])
 const second = potential(profile.pins?.[1])
 const voltage = first - second
 let loss
 switch (profile.kind) {
 case 'resistor': {
  const ohms = rating('resistanceOhms')
  const tolerance = rating('toleranceFraction')
  const minimum = ohms * (1 - tolerance)
  loss = minimum > 0 ? voltage ** 2 / minimum : undefined
  compare('CM-RESISTOR-001', loss, rating('powerWatts'), 'Worst-case resistor dissipation (W)', 'powerWatts')
  break
 }
 case 'capacitor':
  compare('CM-CAPACITOR-001', Math.abs(voltage), rating('voltageMax'), 'Capacitor terminal voltage (V)', 'voltageMax')
  if (profile.polarized && Number.isFinite(voltage) && voltage < 0) add('CM-CAPACITOR-002', 'Critical', 'Polarized capacitor is reverse biased.', {affected})
  break
 case 'diode':
  compare('CM-DIODE-001', operating.forwardCurrentA, rating('forwardCurrentMaxA'), 'Diode forward current (A)', 'forwardCurrentMaxA')
  compare('CM-DIODE-002', Math.max(0, -voltage), rating('reverseVoltageMax'), 'Diode reverse voltage (V)', 'reverseVoltageMax')
  break
 case 'mosfet':
  compare('CM-MOSFET-001', Math.abs(voltage), rating('drainVoltageMax'), 'MOSFET drain-source voltage (V)', 'drainVoltageMax')
  compare('CM-MOSFET-002', operating.drainCurrentA, rating('drainCurrentMaxA'), 'MOSFET drain current (A)', 'drainCurrentMaxA')
  if (profile.onResistanceOhms?.condition && profile.onResistanceOhms.condition === operating.onResistanceCondition && number(operating.rmsCurrentA)) loss = operating.rmsCurrentA ** 2 * rating('onResistanceOhms')
  compare('CM-MOSFET-003', loss, rating('powerWatts'), 'MOSFET conduction loss (W)', 'powerWatts')
  add('CM-MOSFET-004', 'Unknown', 'MOSFET safe operating area requires a documented voltage/current/time envelope and transient operating conditions.', {affected, verification:'unknown'})
  break
 }
 if (profile.junctionMaximumC || profile.thermalResistanceCPerW) {
  const theta = profile.thermalResistanceCPerW
  const power = profile.kind === 'mosfet' ? operating.totalDissipationW : loss ?? operating.totalDissipationW
  const rise = theta?.condition && theta.condition === operating.thermalCondition && number(power)
   ? power * rating('thermalResistanceCPerW') : NaN
  const ambient = operating.ambientC
  const maximum = profile.junctionMaximumC
  if (Number.isFinite(ambient) && Number.isFinite(rise) && maximum?.source && !maximum.conflict && Number.isFinite(maximum.value)) {
   if (ambient + rise > maximum.value) add('CM-THERMAL-001', 'Critical', 'Estimated steady-state junction temperature exceeds its documented maximum.', {affected, source:maximum.source})
  } else add('CM-THERMAL-001', 'Unknown', 'Thermal assessment requires matching mounting conditions, ambient temperature and total dissipation.', {affected, verification:'unknown'})
 }
}

if (typeof module !== 'undefined') module.exports = {inspectComponentStress}
