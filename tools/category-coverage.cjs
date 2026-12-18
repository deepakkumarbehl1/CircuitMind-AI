const fs=require('node:fs'),vm=require('node:vm')
function load(file,name){const context={};vm.createContext(context);vm.runInContext(fs.readFileSync(file,'utf8')+`;this.value=${name}`,context,{timeout:60000});return Array.isArray(context.value)?context.value:[]}
const rows=[['coreLibrary.js','coreLibrary'],['adafruitLibrary.js','adafruitLibrary'],['kicadPackageLibrary.js','kicadPackageLibrary'],['imported-library.js','importedLibrary']].flatMap(([file,name])=>load(file,name))
const unique=[...new Map(rows.map(row=>[String(row[5]||row[1]||row[0]),row])).values()]
const patterns={
 passives:/resistor|resistance|capacitor|inductor|potentiometer|thermistor|crystal|fuse/i,
 semiconductors:/diode|transistor|mosfet|igbt|triac|thyristor|op.?amp|amplifier|comparator|timer|logic|regulator|555|\bic\b|74[a-z]|mcp|lm\d|tl\d/i,
 breadboards:/breadboard|protoboard|prototype/i,
 connectors:/connector|header|terminal|barrel|jack|socket|usb|jst|screw.?terminal|alligator/i,
 switches:/switch|button|relay|reed|encoder/i,
 power:/buck|boost|converter|regulator|charger|battery|bms|power|lipo|li.?ion|protection|ups|supply/i,
 motors_actuators:/motor|servo|stepper|h.?bridge|motor.?driver|drv\d|l293|tb6612|8833/i,
 sensors:/sensor|accelerometer|gyroscope|imu|temperature|humidity|pressure|proximity|ultrasonic|distance|light|motion|pir|gas|soil|thermocouple|hall/i,
 displays:/display|lcd|oled|tft|e.?paper|segment|matrix|led|neopixel|ws2812/i,
 audio:/audio|microphone|mic|speaker|amplifier|codec|synth|buzzer/i,
 cameras:/camera|jpeg|image|vision/i,
 communications:/bluetooth|ble|wi.?fi|radio|rf\b|can.?bus|ethernet|uart|serial|rs.?485|lora|zigbee|nfc|rfid|gps|gsm|cellular|midi/i,
 storage:/sd card|microsd|flash|eeprom|memory|storage/i,
 microcontrollers:/arduino|esp32|esp8266|raspberry pi|raspi|rp2040|rp2350|microcontroller|devkit|development board|feather|trinket|gemma|flora|lily.?pad|teensy|nano|uno|mega|zero|pico/i,
 robotics:/robot|rover|wheel|chassis|actuator|gripper|arm|lidar|servo|motor/i
}
const byFile=(rows,re)=>rows.filter(row=>re.test(String(row[2]||'')))
const report={sourceRecords:rows.length,uniqueVariants:unique.length,physicalFritzing:byFile(unique,/\.fzp(?:z)?$/i).length,kicadFootprints:byFile(unique,/\.kicad_mod$/i).length,schematicSymbolsDetected:byFile(unique,/\.kicad_sym$|\.lib$/i).length,categories:{}}
for(const [category,pattern] of Object.entries(patterns)){const matches=unique.filter(row=>pattern.test([row[1],row[2],row[3],row[4],...(row[13]||[])].join(' ')));report.categories[category]={unique:matches.length,physicalFritzing:byFile(matches,/\.fzp(?:z)?$/i).length,kicadFootprints:byFile(matches,/\.kicad_mod$/i).length,examples:[...new Set(matches.map(row=>String(row[1]||row[5])))].slice(0,8)}}
if(require.main===module)console.log(JSON.stringify(report,null,2))
module.exports={report}
