// Manufacturer guide evidence for exact imported Fritzing variants.
// A matching family name alone never authorizes applying these values.
(function(){
 'use strict'
 const guides={
  'adafruit_136a07ae8aaf30250653a8807cd44496_1':{
   name:'Adafruit BME280',source:'https://learn.adafruit.com/adafruit-bme280-humidity-barometric-pressure-temperature-sensor-breakout/pinouts',
   pins:{VIN:'Board supply input','3.3V':'Regulated 3.3 V output',GND:'Power and logic ground','SCK/SCL':'SPI clock or I2C clock','SDO/ADR':'SPI data output or I2C address selection','SDI/SDA':'SPI data input or I2C data',CS:'SPI chip select, active low'},
   voltage:[3,5],interfaces:['I2C','SPI'],address:0x77,
   rails:[{pin:'VIN',ground:'GND',minimum:3,maximum:5}],
   notes:['I2C address changes to 0x76 when the address select is grounded.','Use the board supply at the controller logic voltage.']
  },
  'adafruit_f744bdce577b81d3e9eea180f60030cf_7':{
   name:'Adafruit VL53L0X Time of Flight Distance Sensor',source:'https://learn.adafruit.com/adafruit-vl53l0x-micro-lidar-distance-sensor-breakout/pinouts',
   pins:{VIN:'Board supply input','2.8V':'Regulated 2.8 V output',GND:'Power and logic ground',GPIO:'Data-ready output, 2.8 V logic',XSHUT:'Shutdown input, active low',SCL:'I2C clock',SDA:'I2C data'},
   voltage:[3,5],interfaces:['I2C'],address:0x29,
   rails:[{pin:'VIN',ground:'GND',minimum:3,maximum:5}],
   signalGuidance:{XSHUT:{direction:'input',highMinimum:3,highMaximum:5,
    description:'Shutdown accepts 3–5 V logic through a level-shifting diode. This is board guidance, not an absolute maximum.'},
    GPIO:{direction:'output',nominalHigh:2.8,
    description:'Data-ready output uses 2.8 V logic without level shifting. Verify the receiver high threshold.'}},
   notes:['The data-ready output is not level shifted.','Multiple devices need separate shutdown control during address configuration.']
  },
  'adafruit_b5f9951570be0e9678775cd7193acf99_1':{
   name:'Adafruit ADS1115 16Bit I2C ADC',source:'https://learn.adafruit.com/adafruit-4-channel-adc-breakouts/pinouts',
   pins:{AIN0:'Analog channel 0',AIN1:'Analog channel 1',AIN2:'Analog channel 2',AIN3:'Analog channel 3',ALERT:'Comparator or conversion-ready output',ADDR:'I2C address selection',SDA:'I2C data',SCL:'I2C clock',GND:'Power and logic ground',VDD:'Board supply input'},
   voltage:[2,5],interfaces:['I2C'],address:0x48,
   // The board's VDD reaches the ADC supply through a ferrite bead.
   // Use the breakout guide range, not the IC's absolute maximum rating.
   rails:[{pin:'VDD',ground:'GND',minimum:2,maximum:5}],
   addressStraps:{pin:'ADDR',choices:{GND:0x48,VDD:0x49,SDA:0x4a,SCL:0x4b}},
   // TI SBAS444E §§5.1, 5.3. The breakout connects its supply and
   // return through ferrites. These limits assume negligible DC drop.
   adcInputs:{labels:['AIN0','AIN1','AIN2','AIN3'],supply:'VDD',ground:'GND',
    operatingMinOffset:0,operatingMaxOffset:0,absoluteMinOffset:-0.3,absoluteMaxOffset:0.3,
    source:'https://www.ti.com/lit/ds/symlink/ads1115.pdf#page=4',
    condition:'ADS1115 die limits; verify actual die rails under load. Absolute ratings are stress limits only.'},
   dieSpecs:{
    adcDieAmbient:{value:'−40 to 125 °C',ratingType:'recommended-operating'},
    adcDieSupplyAbsolute:{value:'−0.3 to 7 V',ratingType:'absolute-maximum'},
    adcDieSupplyCurrent:{value:'150 µA typical at 3.3 V, 8 SPS, 25 °C',ratingType:'typical'},
    adcDieSampleRates:{value:'8–860 samples/s',ratingType:'programmable'},
    adcDieDigitalInput:{value:'GND to 5.5 V',ratingType:'recommended-operating'}
   },
   notes:['I2C pull-ups connect to the board supply.','Select the supply to match controller logic.']
  }
 }
 // The Arduino variant explicitly identifies these header aliases. Other
 // digital labels remain unmapped until their GPIO numbers are documented.
 // Seeed XIAO RP2040 guide evidence. Header aliases are source-backed, but
 // the guide does not justify inventing a GPIO-number mapping for every Dn
 // label, so automatic allocation remains explicitly unknown for those pins.
 guides['prefix007_40002d857c44d9a7280d910cc59ea5ea_10']={
  name:'XIAO RP2040',source:'https://wiki.seeedstudio.com/XIAO-RP2040/',
  pins:{D0:'Digital/analog header alias D0',D1:'Digital/analog header alias D1',D2:'Digital/analog header alias D2',D3:'Digital/analog header alias D3',D4:'Digital header alias D4',D5:'Digital header alias D5',D6:'Digital header alias D6',D7:'Digital header alias D7',D8:'Digital header alias D8',D9:'Digital header alias D9',D10:'Digital header alias D10','3V3':'Regulated 3.3 V rail',GND:'Power and logic ground','5V':'USB/VBUS 5 V rail; direction depends on board power state'},
  voltage:[3.3,3.3],interfaces:['GPIO','ADC','I2C','SPI','UART'],
  rails:[{pin:'3V3',ground:'GND',minimum:3.0,maximum:3.6}],
  notes:['The RP2040 uses 3.3 V I/O; do not connect 5 V directly to GPIO.','D0–D10 aliases are retained without assigning undocumented GPIO numbers.','5V/VBUS behavior depends on USB and external-power state; treat it as conditional until the board power path is proven.'],
  unknownFields:['exact GPIO number for each Dn alias','board-level absolute limits','total board current and regulator thermal capacity','physical PCB revision and assembled connector proof']
 }
 guides['02_Arduino-nano-rp2040-tht_1']={
  name:'Arduino NANO RP2040 CONNECT with headers',source:'https://docs.arduino.cc/hardware/nano-rp2040-connect',
  pins:{TX:'UART transmit alias',RX:'UART receive alias','RESET-3':'Reset input','GND-4':'Power and logic ground',D2:'Digital header alias D2',D3:'Digital header alias D3',D4:'Digital header alias D4',D5:'Digital header alias D5',D6:'Digital header alias D6',D7:'Digital header alias D7',D8:'Digital header alias D8',D9:'Digital header alias D9',D10:'Digital header alias D10',D11:'Digital header alias D11',D12:'Digital header alias D12',D13:'Digital header alias D13','+3V3':'Regulated 3.3 V rail',AREF:'Analog reference alias',D14:'Analog/digital alias D14',D15:'Analog/digital alias D15',D16:'Analog/digital alias D16',D17:'Analog/digital alias D17',D18:'Analog/digital alias D18',D19:'Analog/digital alias D19',D20:'Analog/digital alias D20',D27:'Digital alias D27','+5V':'USB/5 V rail; power-state dependent','RESET-28':'Reset input','GND-29':'Power and logic ground',VIN:'External input; range depends on the board power path'},
  voltage:[3.3,3.3],interfaces:['GPIO','ADC','I2C','SPI','UART'],rails:[{pin:'+3V3',ground:'GND-4',minimum:3.0,maximum:3.6}],
  notes:['RP2040 I/O is 3.3 V logic; do not connect 5 V directly to GPIO.','Arduino D-number aliases are retained without inventing RP2040 GPIO mappings.','VIN and +5V behavior depends on the documented power path and source state.'],
  unknownFields:['exact RP2040 GPIO mapping for each alias','board-level absolute limits','total board current and regulator thermal capacity','physical PCB revision and assembled connector proof']
 }
 guides['adafruit_0ccad07846e4bb0c62737f85b3b43472_1']={
  name:'Adafruit QT Py RP2040',source:'https://learn.adafruit.com/adafruit-qt-py-rp2040/pinouts',
  pins:{'+3V3':'Regulated 3.3 V rail','+5V':'USB/5 V rail; power-state dependent',A0:'Analog alias A0',A1:'Analog alias A1',A2:'Analog alias A2',A3:'Analog alias A3',SDA:'I2C data alias',SCL:'I2C clock alias',TX:'UART transmit alias',MOSI:'SPI data-out alias',MISO:'SPI data-in alias',SCK:'SPI clock alias',RX:'UART receive alias',SDA1:'Secondary I2C data alias',SCL1:'Secondary I2C clock alias',GND:'Power and logic ground'},
  voltage:[3.3,3.3],interfaces:['GPIO','ADC','I2C','SPI','UART'],rails:[{pin:'+3V3',ground:'GND',minimum:3.0,maximum:3.6}],
  notes:['RP2040 I/O is 3.3 V logic; do not connect 5 V directly to GPIO.','Aliases are source-labelled; exact GPIO-number allocation remains unproven for this imported artwork.'],
  unknownFields:['exact GPIO number for each alias','board-level absolute limits','total board current and regulator thermal capacity','physical PCB revision and assembled connector proof']
 }
 guides['adafruit_2a47ed913053991b1303ab3b531a4430_1']={
  name:'Adafruit Feather RP2040',source:'https://learn.adafruit.com/adafruit-feather-rp2040/pinouts',
  pins:{'+3V3':'Regulated 3.3 V rail',VBAT:'Battery input/output alias',VUSB:'USB 5 V rail', '!RESET':'Reset input',A0:'Analog alias A0',A1:'Analog alias A1',A2:'Analog alias A2',A3:'Analog alias A3',D24:'Digital alias D24',D25:'Digital alias D25',SCK:'SPI clock alias',MOSI:'SPI data-out alias',MISO:'SPI data-in alias',RX:'UART receive alias',TX:'UART transmit alias',D4:'Digital alias D4',EN:'Enable input',D13:'Digital alias D13',D12:'Digital alias D12',D11:'Digital alias D11',D10:'Digital alias D10',D9:'Digital alias D9',D6:'Digital alias D6',D5:'Digital alias D5',SCL:'I2C clock alias',SDA:'I2C data alias',GND:'Power and logic ground'},
  voltage:[3.3,3.3],interfaces:['GPIO','ADC','I2C','SPI','UART'],rails:[{pin:'+3V3',ground:'GND',minimum:3.0,maximum:3.6}],
  notes:['RP2040 I/O is 3.3 V logic; do not connect 5 V directly to GPIO.','VBAT/VUSB and enable behavior depend on the board power state and fitted circuitry.'],
  unknownFields:['exact GPIO number for each alias','board-level absolute limits','total board current and regulator thermal capacity','physical PCB revision and assembled connector proof']
 }
 guides['adafruit_8106318beffe9690c151e1f455d16d09_1']={
  name:'Adafruit ItsyBitsy RP2040',source:'https://learn.adafruit.com/adafruit-itsybitsy-rp2040/pinouts',
  pins:{VBAT:'Battery rail alias',VBUS:'USB 5 V rail',VHI:'High-voltage input alias','+3V3':'Regulated 3.3 V rail','!RESET':'Reset input',A0:'Analog alias A0',A1:'Analog alias A1',A2:'Analog alias A2',A3:'Analog alias A3',D24:'Digital alias D24',D25:'Digital alias D25',SCK:'SPI clock alias',MOSI:'SPI data-out alias',MISO:'SPI data-in alias',D2:'Digital alias D2',EN:'Enable input',SWDIO:'Debug data alias',SWCLK:'Debug clock alias',D13:'Digital alias D13',D12:'Digital alias D12',D11:'Digital alias D11',D10:'Digital alias D10',D9:'Digital alias D9',D7:'Digital alias D7','D5_5V':'Digital alias D5; level context depends on board state',SCL:'I2C clock alias',SDA:'I2C data alias',TX:'UART transmit alias',RX:'UART receive alias',D4:'Digital alias D4',D3:'Digital alias D3',GND:'Power and logic ground'},
  voltage:[3.3,3.3],interfaces:['GPIO','ADC','I2C','SPI','UART','SWD'],rails:[{pin:'+3V3',ground:'GND',minimum:3.0,maximum:3.6}],
  notes:['RP2040 I/O is 3.3 V logic; do not connect 5 V directly to GPIO.','VBAT, VBUS, VHI and D5_5V behavior remain power-state dependent.'],unknownFields:['exact GPIO number for each alias','board-level absolute limits','total board current and regulator thermal capacity','physical PCB revision and assembled connector proof']
 }
 guides['adafruit_953cba24cbfc9f98b0f369f4c1447a22_1']={
  name:'Adafruit MacroPad RP2040',source:'https://learn.adafruit.com/adafruit-macropad-rp2040/pinouts',
  pins:{'3.3V':'Regulated 3.3 V rail',SDA:'I2C data alias',SCL:'I2C clock alias',ROTA:'Rotary encoder A input',ROTB:'Rotary encoder B input',BUTTON:'Button input',GND:'Power and logic ground'},
  voltage:[3.3,3.3],interfaces:['GPIO','I2C'],rails:[{pin:'3.3V',ground:'GND',minimum:3.0,maximum:3.6}],notes:['RP2040 I/O is 3.3 V logic; attached controls are board-specific inputs.'],unknownFields:['exact RP2040 GPIO mapping for exposed controls','board-level absolute limits','total board current and thermal capacity','physical PCB revision and assembled connector proof']
 }
 guides['Adafruit-_f02004e68d5947250fc770f9edac7c3c_1']={
  name:'Adafruit Feather RP2040 Adalogger',source:'https://learn.adafruit.com/adafruit-feather-rp2040-adalogger/pinouts',
  pins:{'+3V3':'Regulated 3.3 V rail',VBAT:'Battery rail alias',VBUS:'USB 5 V rail','!RESET':'Reset input',A0:'Analog alias A0',A1:'Analog alias A1',A2:'Analog alias A2',A3:'Analog alias A3',D24:'Digital alias D24',D25:'Digital alias D25',SCK:'SPI clock alias',MOSI:'SPI data-out alias',MISO:'SPI data-in alias',RX:'UART receive alias',TX:'UART transmit alias',D4:'Digital alias D4',EN:'Enable input',D13:'Digital alias D13',D12:'Digital alias D12',D11:'Digital alias D11',D10:'Digital alias D10',D9:'Digital alias D9',D6:'Digital alias D6',D5:'Digital alias D5',SCL:'I2C clock alias',SDA:'I2C data alias',GND:'Power and logic ground'},
  voltage:[3.3,3.3],interfaces:['GPIO','ADC','I2C','SPI','UART'],rails:[{pin:'+3V3',ground:'GND',minimum:3.0,maximum:3.6}],notes:['RP2040 I/O is 3.3 V logic; SD-card and battery paths remain board-specific.'],unknownFields:['exact GPIO number for each alias','board-level absolute limits','total board current and regulator thermal capacity','physical PCB revision and assembled connector proof']
 }
 guides['adafruit_c2dbbbcdbe350e9ef1c0242ed7478d65_1']={
  name:'Adafruit Feather RP2040 DVI',source:'https://learn.adafruit.com/adafruit-feather-rp2040-dvi/pinouts',
  pins:{'+3V3':'Regulated 3.3 V rail',VBAT:'Battery rail alias',VBUS:'USB 5 V rail','!RESET':'Reset input',A0:'Analog alias A0',A1:'Analog alias A1',A2:'Analog alias A2',A3:'Analog alias A3',D24:'Digital alias D24',D25:'Digital alias D25',SCK:'SPI clock alias',MOSI:'SPI data-out alias',MISO:'SPI data-in alias',RX:'UART receive alias',TX:'UART transmit alias',HPD_3V:'DVI hot-plug detect',UTIL:'DVI utility signal',CEC:'DVI consumer-electronics control',EN:'Enable input',D13:'Digital alias D13',D12:'Digital alias D12',D11:'Digital alias D11',D10:'Digital alias D10',D9:'Digital alias D9',D6:'Digital alias D6',D5:'Digital alias D5',SCL:'I2C clock alias',SDA:'I2C data alias',GND:'Power and logic ground'},
  voltage:[3.3,3.3],interfaces:['GPIO','ADC','I2C','SPI','UART','DVI'],rails:[{pin:'+3V3',ground:'GND',minimum:3.0,maximum:3.6}],notes:['RP2040 I/O is 3.3 V logic; DVI signals are board-specific.'],unknownFields:['exact GPIO number for each alias','board-level absolute limits','total board current and regulator thermal capacity','physical PCB revision and assembled connector proof']
 }
 guides['adafruit_9d25e6068e72cf225e99c60cbad4e6c4_1']={
  name:'Adafruit Feather RP2040 RFM',source:'https://learn.adafruit.com/adafruit-feather-rp2040-rfm95/pinouts',
  pins:{'+3V3':'Regulated 3.3 V rail',VBAT:'Battery rail alias',VBUS:'USB 5 V rail','!RESET':'Reset input',A0:'Analog alias A0',A1:'Analog alias A1',A2:'Analog alias A2',A3:'Analog alias A3',D24:'Digital alias D24',D25:'Digital alias D25',SCK:'SPI clock alias',MOSI:'SPI data-out alias',MISO:'SPI data-in alias',RX:'UART receive alias',TX:'UART transmit alias',SCL:'I2C clock alias',SDA:'I2C data alias',EN:'Enable input',D13:'Digital alias D13',D12:'Digital alias D12',D11:'Digital alias D11',D10:'Digital alias D10',D9:'Digital alias D9',D6:'Digital alias D6',D5:'Digital alias D5',RFOUT:'Radio antenna/output path',GND:'Power and logic ground'},
  voltage:[3.3,3.3],interfaces:['GPIO','ADC','I2C','SPI','UART','LoRa'],rails:[{pin:'+3V3',ground:'GND',minimum:3.0,maximum:3.6}],notes:['RP2040 I/O is 3.3 V logic; radio power and RF paths remain board-specific.'],unknownFields:['exact GPIO number for each alias','board-level absolute limits','total board current and regulator thermal capacity','physical PCB revision and assembled connector proof']
 }
 guides['Adafruit-_acf3fea4779de0ef350466e52aa1d497_2']={
  name:'Adafruit Feather RP2040 SCORPIO',source:'https://learn.adafruit.com/adafruit-feather-rp2040-scorpio/pinouts',
  pins:{'+3V3':'Regulated 3.3 V rail',VBAT:'Battery rail alias',VBUS:'USB 5 V rail','!RESET':'Reset input',A0:'Analog alias A0',A1:'Analog alias A1',A2:'Analog alias A2',A3:'Analog alias A3',D24:'Digital alias D24',D25:'Digital alias D25',SCK:'SPI clock alias',MOSI:'SPI data-out alias',MISO:'SPI data-in alias',RX:'UART receive alias',TX:'UART transmit alias',SCL:'I2C clock alias',SDA:'I2C data alias',D4:'Digital alias D4',EN:'Enable input',D13:'Digital alias D13',D12:'Digital alias D12',D11:'Digital alias D11',D10:'Digital alias D10',D9:'Digital alias D9',D6:'Digital alias D6',D5:'Digital alias D5',NEO0:'NeoPixel output 0',NEO1:'NeoPixel output 1',NEO2:'NeoPixel output 2',NEO3:'NeoPixel output 3',NEO4:'NeoPixel output 4',NEO5:'NeoPixel output 5',NEO6:'NeoPixel output 6',NEO7:'NeoPixel output 7',GND:'Power and logic ground'},
  voltage:[3.3,3.3],interfaces:['GPIO','ADC','I2C','SPI','UART','NeoPixel'],rails:[{pin:'+3V3',ground:'GND',minimum:3.0,maximum:3.6}],notes:['RP2040 I/O is 3.3 V logic; NeoPixel outputs and load current depend on attached LEDs.'],unknownFields:['exact GPIO number for each alias','board-level absolute limits','total board current and regulator thermal capacity','physical PCB revision and assembled connector proof']
 }
 guides['Adafruit-_ec06b1b76bae472bca64eb81b807601a_1']={
  name:'Adafruit Feather RP2040 ThinkInk',source:'https://learn.adafruit.com/adafruit-feather-rp2040-thinkink/pinouts',
  pins:{'+3V3':'Regulated 3.3 V rail',VBAT:'Battery rail alias',VBUS:'USB 5 V rail','!RESET':'Reset input',A0:'Analog alias A0',A1:'Analog alias A1',A2:'Analog alias A2',A3:'Analog alias A3',D10:'Digital alias D10',D11:'Digital alias D11',D12:'Digital alias D12',D13:'Digital alias D13',D24:'Digital alias D24',D25:'Digital alias D25',RX:'UART receive alias',TX:'UART transmit alias',SCK:'SPI clock alias',MOSI:'SPI data-out alias',MISO:'SPI data-in alias',SCL:'I2C clock alias',SDA:'I2C data alias',EN:'Enable input',D9:'Digital alias D9',D6:'Digital alias D6',D5:'Digital alias D5',D4:'Digital alias D4',GND:'Power and logic ground'},
  voltage:[3.3,3.3],interfaces:['GPIO','ADC','I2C','SPI','UART','ePaper'],rails:[{pin:'+3V3',ground:'GND',minimum:3.0,maximum:3.6}],notes:['RP2040 I/O is 3.3 V logic; ePaper power and waveform requirements remain display-specific.'],unknownFields:['exact GPIO number for each alias','board-level absolute limits','total board current and regulator thermal capacity','physical PCB revision and assembled connector proof']
 }
 guides['Adafruit-_214888a4373858c2f9798b1457512ba0_1']={
  name:'Adafruit Feather RP2040 USB Host',source:'https://learn.adafruit.com/adafruit-feather-rp2040-usb-host/pinouts',
  pins:{'+3V3':'Regulated 3.3 V rail',VBAT:'Battery rail alias',VBUS:'USB 5 V rail','!RESET':'Reset input',A0:'Analog alias A0',A1:'Analog alias A1',A2:'Analog alias A2',A3:'Analog alias A3',D24:'Digital alias D24',D25:'Digital alias D25',RX:'UART receive alias',TX:'UART transmit alias',SCK:'SPI clock alias',MOSI:'SPI data-out alias',MISO:'SPI data-in alias',SCL:'I2C clock alias',SDA:'I2C data alias',D4:'Digital alias D4',EN:'Enable input',D13:'Digital alias D13',D12:'Digital alias D12',D11:'Digital alias D11',D10:'Digital alias D10',D9:'Digital alias D9',D6:'Digital alias D6',D5:'Digital alias D5',GND:'Power and logic ground'},
  voltage:[3.3,3.3],interfaces:['GPIO','ADC','I2C','SPI','UART','USB host'],rails:[{pin:'+3V3',ground:'GND',minimum:3.0,maximum:3.6}],notes:['RP2040 I/O is 3.3 V logic; USB host power budget remains load-dependent.'],unknownFields:['exact GPIO number for each alias','board-level absolute limits','total board current and regulator thermal capacity','physical PCB revision and assembled connector proof']
 }
 guides['Adafruit-_9717a59afd19139c5ea56e300b5db820_1']={
  name:'Adafruit RP2040 CAN Bus Feather',source:'https://learn.adafruit.com/adafruit-rp2040-can-bus-feather/pinouts',
  pins:{'+3V3':'Regulated 3.3 V rail',VBAT:'Battery rail alias',VBUS:'USB 5 V rail','!RESET':'Reset input',A0:'Analog alias A0',A1:'Analog alias A1',A2:'Analog alias A2',A3:'Analog alias A3',D24:'Digital alias D24',D25:'Digital alias D25',RX:'UART receive alias',TX:'UART transmit alias',SCK:'SPI clock alias',MOSI:'SPI data-out alias',MISO:'SPI data-in alias',SCL:'I2C clock alias',SDA:'I2C data alias',D4:'Digital alias D4',EN:'Enable input',D13:'Digital alias D13',D12:'Digital alias D12',D11:'Digital alias D11',D10:'Digital alias D10',D9:'Digital alias D9',D6:'Digital alias D6',D5:'Digital alias D5','5V_SHDN':'5 V shutdown control',CAN_L:'CAN low differential bus',CAN_H:'CAN high differential bus',GND:'Power and logic ground'},
  voltage:[3.3,3.3],interfaces:['GPIO','ADC','I2C','SPI','UART','CAN'],rails:[{pin:'+3V3',ground:'GND',minimum:3.0,maximum:3.6}],notes:['RP2040 I/O is 3.3 V logic; CAN transceiver and 5 V path remain board-specific.'],unknownFields:['exact GPIO number for each alias','board-level absolute limits','total board current and regulator thermal capacity','physical PCB revision and assembled connector proof']
 }
 guides['Adafruit-_8d517f586cf8ed7766063452ac3d04bb_1']={
  name:'Adafruit RP2040 Prop-Maker Feather',source:'https://learn.adafruit.com/adafruit-prop-maker-feather-rp2040/pinouts',
  pins:{'+3V3':'Regulated 3.3 V rail',VBAT:'Battery rail alias',VBUS:'USB 5 V rail','!RESET':'Reset input',A0:'Analog alias A0',A1:'Analog alias A1',A2:'Analog alias A2',A3:'Analog alias A3',D24:'Digital alias D24',D25:'Digital alias D25',RX:'UART receive alias',TX:'UART transmit alias',SCK:'SPI clock alias',MOSI:'SPI data-out alias',MISO:'SPI data-in alias',SCL:'I2C clock alias',SDA:'I2C data alias',D4:'Digital alias D4',EN:'Enable input',D13:'Digital alias D13',D12:'Digital alias D12',D11:'Digital alias D11',D10:'Digital alias D10',D9:'Digital alias D9',D6:'Digital alias D6',D5:'Digital alias D5','V+':'Accessory power path',SERVO:'Servo output',PIXELOUT:'NeoPixel output',BUTTON:'Button input','VO-':'Accessory ground','VO+':'Accessory power output',GND:'Power and logic ground'},
  voltage:[3.3,3.3],interfaces:['GPIO','ADC','I2C','SPI','UART','NeoPixel','Servo'],rails:[{pin:'+3V3',ground:'GND',minimum:3.0,maximum:3.6}],notes:['RP2040 I/O is 3.3 V logic; accessory power and servo/LED loads require separate load analysis.'],unknownFields:['exact GPIO number for each alias','board-level absolute limits','total board current and regulator thermal capacity','physical PCB revision and assembled connector proof']
 }
 guides['adafruit_1785a3c881d97ffeb0e00bdcf6a15125_1']={
  name:'Adafruit MCP23017 STEMMA QT',source:'https://learn.adafruit.com/adafruit-mcp23017-i2c-gpio-expander/pinouts',
  pins:{VCC:'Board supply input',SCL:'I2C clock',SDA:'I2C data',RESET:'Active-low reset',GPA0:'GPIO bank A bit 0',GPA1:'GPIO bank A bit 1',GPA2:'GPIO bank A bit 2',GPA3:'GPIO bank A bit 3',GPA4:'GPIO bank A bit 4',GPA5:'GPIO bank A bit 5',GPA6:'GPIO bank A bit 6',GPA7:'GPIO bank A bit 7',INTA:'Interrupt output A',INTB:'Interrupt output B',A0:'I2C address select A0',A1:'I2C address select A1',A2:'I2C address select A2',GPB0:'GPIO bank B bit 0',GPB1:'GPIO bank B bit 1',GPB2:'GPIO bank B bit 2',GPB3:'GPIO bank B bit 3',GPB4:'GPIO bank B bit 4',GPB5:'GPIO bank B bit 5',GPB6:'GPIO bank B bit 6',GPB7:'GPIO bank B bit 7',GND:'Power and logic ground'},
  voltage:[3,5],interfaces:['I2C','GPIO'],rails:[{pin:'VCC',ground:'GND',minimum:3.0,maximum:5.0}],i2cPins:{sda:'SDA',scl:'SCL'},notes:['The breakout guide documents a 3–5 V board supply range; compare the actual controller logic rail and GPIO loading.','A0–A2 select the I2C address and RESET is active low.'],unknownFields:['exact MCP23017 silicon revision','absolute input/output current for the fitted device','board-level thermal capacity','physical PCB revision and assembled connector proof']
 }
 const reverseFeather='adafruit_b2adbcfe96d0f97ca6979475a8838735_1'
 guides[reverseFeather]={
  name:'Adafruit ESP32-S3 Reverse TFT Feather',
  source:'https://learn.adafruit.com/esp32-s3-reverse-tft-feather/pinouts',
  pins:{'3.3V':'Regulated 3.3 V output',VBAT:'Battery connection',VBUS:'USB 5 V when connected',
   VSENSOR:'Switched sensor supply; verify enable state',TXD0:'UART0 transmit',TX:'UART transmit',RX:'UART receive',
   MISO:'SPI data input to controller',MOSI:'SPI data output from controller',SCK:'SPI clock',
   A0:'Analog input A0',A1:'Analog input A1',A2:'Analog input A2',A3:'Analog input A3',A4:'Analog input A4',A5:'Analog input A5',
   RESET:'Reset input',SDA:'I2C data, shared with STEMMA QT',SCL:'I2C clock, shared with STEMMA QT',
   D5:'Digital I/O',D6:'Digital I/O',D9:'Digital I/O',D10:'Digital I/O',D11:'Digital I/O',D12:'Digital I/O',D13:'Digital I/O',
   EN:'Enable input',GND:'Power and logic ground'},
  interfaces:['GPIO','I2C','SPI','UART'],controllerTarget:'ESP32-S3',
  controllerGpios:{SDA:3,SCL:4,MOSI:35,SCK:36,MISO:37,A0:18,A1:17,A2:16,A3:15,A4:14,A5:8,TX:39,RX:38},
  controllerGpioSource:'https://github.com/espressif/arduino-esp32/blob/master/variants/adafruit_feather_esp32s3_reversetft/pins_arduino.h',
  // ESP32-S3 datasheet tables 2-1 and 5-4. Only the RTC-domain GPIOs
  // identified by the board alias file are covered. SPI-domain pins are excluded.
  digitalInputGuidance:{gpioRange:[0,21],supply:'3.3V',ground:'GND',supplyRange:[3,3.6],characterizationVoltage:3.3,
   highMaximumOffset:0.3,highMinimumFactor:0.75,lowMaximumFactor:0.25,
   source:'https://documentation.espressif.com/esp32-s3_datasheet_en.pdf#page=65',
   condition:'ESP32-S3 DC characteristics at 3.3 V and 25 °C; VDD is the respective power domain. Board 3.3 V net supplies the module. Other GPIO domains remain unverified.'},
  extraFields:{regulator:{value:'3.3 V, 500 mA peak',ratingType:'board-guidance',
   condition:'Adafruit warns that continuous 500 mA from 5 V can overheat the regulator.'}},
  manufacturerSpecs:{powerManagement:{value:'USB 5 V or single-cell LiPo; 3.3 V regulator output',
   source:'https://learn.adafruit.com/esp32-s3-reverse-tft-feather/power-management',ratingType:'board-guidance',
   condition:'Check battery polarity and thermal limits before powering the board.'}},
  notes:['SDA and SCL have 10 kΩ pull-ups and share the STEMMA QT interface.',
   'Enable TFT_I2C_POWER for the TFT and STEMMA QT connector. The onboard display uses SPI.',
   'Digital aliases without a documented GPIO number remain unavailable for automatic allocation.',
   'The onboard battery monitor may be MAX17048 at 0x36 or LC709203F at 0x0B. Verify the fitted device.']
 }
 // Source artwork and pin signatures for the reviewed registry projections.
 // Duplicate registry rows may share artwork while differing in pin mapping.
 const bindings={
  'adafruit_136a07ae8aaf30250653a8807cd44496_1':['ba1aad378a9b1d02e50aff3cbbf8f84f92285d8f4db3919e3c829f3777420533',['55973f63897a0c21','8f9a4a7b8c990de9']],
  'adafruit_f744bdce577b81d3e9eea180f60030cf_7':['637fd60a98d158d65ae7c8cf974fbe1321771f564ac55e2d5b1386df50dbefee',['5a8d8a897eebc08d','53fa540294d5e58e']],
  'adafruit_b5f9951570be0e9678775cd7193acf99_1':['d796365a05f9021f031576eae39d9601805a40baa6781b46cada178ee500a604',['29f9526c1401a2f4','5a0871103fe504b2']]
  ,'prefix007_40002d857c44d9a7280d910cc59ea5ea_10':['1583f5874d64653e7b0af47583991eacee0f733586649c1d524b64837dad198a',['0cdbff9356e062c3']]
  ,'02_Arduino-nano-rp2040-tht_1':['1f85b69fbd6c767f26b11a0b4aebb953b0b05a7f38e7adcf03afde38543b8a9c',['8cc11b2ff06c7a99']]
  ,'adafruit_0ccad07846e4bb0c62737f85b3b43472_1':['56d5a34dc44e974f745a0627f6fe1b21c3d80165fc03266f0d95368dc0da5aca',['14000133e569ad6f']]
  ,'adafruit_2a47ed913053991b1303ab3b531a4430_1':['d2dfa2695c178b497bc3eefe9667a7d3e66a384037e8b667f612c2e044d4530a',['2caf701d75d72f87']]
  ,'adafruit_8106318beffe9690c151e1f455d16d09_1':['542841e9228a8e45cebc411bfac5b7120f0fe827fb4d28ede771598b4e0e9e28',['fda37c7e750fa7e8']]
  ,'adafruit_953cba24cbfc9f98b0f369f4c1447a22_1':['19ec7d342b31392fd4da9c151b8912b466da0340f0ebd50e3b779509a3bd7612',['ca5dc02d7de370dd']]
  ,'Adafruit-_f02004e68d5947250fc770f9edac7c3c_1':['9b95b1fff892331f30940aba54d6f6b1a1ba00f596c7abd701419c27b453be89',['403ee9a9fe5365d1']]
  ,'adafruit_c2dbbbcdbe350e9ef1c0242ed7478d65_1':['f77f9e70b4957c350f3ee9f673994f38080e7786a96eaf9db7676b9880b4dd8a',['ca33007527938cc7']]
  ,'adafruit_9d25e6068e72cf225e99c60cbad4e6c4_1':['779341495813eae11c2fd0ffa59ccfe90c96d5c619dbf365aa6d9707facc7260',['d157510e024d6ae0']]
  ,'Adafruit-_acf3fea4779de0ef350466e52aa1d497_2':['10783c055182ea113d980123d25943ca28683a7fef40f4eafb125aa5b58a3b0e',['9581adeb52e6966d']]
  ,'Adafruit-_ec06b1b76bae472bca64eb81b807601a_1':['c2c24749827fff5e745835ef4ff9764d47dffd88ccf9f462f7ea904b5bd0cc9b',['e940bef131043ac1']]
  ,'Adafruit-_214888a4373858c2f9798b1457512ba0_1':['198e84a4443b1b0f8df9dd00223bc2e6d4fa7e1e1dede1be3fbaa6bdd0395777',['9ae1a148634f0594']]
  ,'Adafruit-_9717a59afd19139c5ea56e300b5db820_1':['c9df025fd28d34c6ccee0372cdd9339f9faf2325eaffe6bedb4f640ec4693a69',['d8ec409b8855a167']]
  ,'Adafruit-_8d517f586cf8ed7766063452ac3d04bb_1':['9e1f153930258c39d74022b59c38980966cd0cc78da3a0802fe69735865518a3',['4c5f02cdd59e0377']]
  ,'adafruit_1785a3c881d97ffeb0e00bdcf6a15125_1':['71cc8a954e73e2db804bc986bf9a84f70165b6ed48269cc5b1bdfe2ac2cf4e01',['904ee988ee2d82b8']]
 }
 // The EYESPI board is a passive display connector breakout. The attached
 // display determines the supply limits, so no independent voltage range is assigned.
 const eyespiVariants=[
  ['Adafruit-_208160ac7e6dd0b6a6ea553d4f40b9a8_1','Adafruit EYESPI Breakout Board','fc8f3035c657d095ca0a7948155632cf0b429d51ec44d6dbcd3fef88431a755e'],
  ['Adafruit-_208160ac7e6dd0b6a6ea553d4f40b9a8_1_FD','Adafruit EYESPI Breakout Board','08b1bcee544e5b105762df23bc8c3dea164d313b9fd55552d23cb1aa3dc58761'],
  ['Adafruit-_bba3afbd46a404cbc7d696bfe940e4d6_1','Adafruit EYESPI Breakout Board with EYESPI Cable','ec2d070b8d12e971d31d245ef954bb3283d30fc964b6525133563046d4233612'],
  ['Adafruit-_bba3afbd46a404cbc7d696bfe940e4d6_1_5F','Adafruit EYESPI Breakout Board with EYESPI Cable','34f1e91f1062be65f53f94425e1a4ee5d3f74a9fb68ec9fa4c7185ed0d965385']
 ]
 for(const [variant,name,artwork] of eyespiVariants){
  bindings[variant]=[artwork,['efa2a98779a8e6bd']]
  guides[variant]={name,source:'https://learn.adafruit.com/adafruit-eyespi-breakout-board/pinouts',
   pins:{VIN:'Display supply passthrough',GND:'Power and logic ground',GPIO1:'Display GPIO 1',
    GPIO2:'Display GPIO 2',BUSY:'E-paper busy input to controller',INT:'Touch interrupt output, active low',
    SDA:'I2C data',SCL:'I2C clock',TSCS:'Touch chip select',MEM_CS:'Memory chip select',
    CARDCS:'SD card chip select',TFTCS:'Display chip select',TFTRST:'Display reset input',
    TFTDC:'Display data or command select',MISO:'SD data output, 3.3 V logic',
    MOSI:'SPI data input',SCK:'SPI clock input',LITE:'Backlight PWM input'},
   interfaces:['SPI','I2C','GPIO','PWM'],
   spiSignals:{SCK:'spi-sck-in',MOSI:'spi-mosi-in',MISO:'spi-miso-out',TFTCS:'spi-cs-in',
    TSCS:'spi-cs-in',MEM_CS:'spi-cs-in',CARDCS:'spi-cs-in'},
   extraFields:{passThrough:{value:'Display connector passthrough',ratingType:'board-guidance',
    condition:'Supply and required pins depend on the attached display. Verify its own specifications.'}},
   notes:['The display determines which connections are required.','MISO is used for SD and is 3.3 V logic according to the guide.']}
 }
 // Board-level guidance is shared by the documented SPI breakout variants.
 // Flash capacity and chip-specific limits are intentionally not inferred.
 const storageBoards=[
  ['adafruit_ca17d53e038ec883d67bbb22b597470a_1','Adafruit SPI Flash SD Card',
   '044293c7704520a4db9f5a5669b083bb4089a73dbbabc67e2fc1edb39cd7cbc3','c58ffdf07737a6c6',
   'https://learn.adafruit.com/adafruit-spi-flash-sd-card/pinouts'],
  ['Adafruit-_d247236d7b900100b7a6788512286c77_1','Adafruit SPI FLASH Breakout',
   '6c196a8ba3601da1f0fe2b4fb7e3e6e80732575b58082176597a01c661a03454','00d89bc8e00f53a6','https://learn.adafruit.com/adafruit-spi-flash-breakouts/pinouts']
 ]
 for(const [variant,name,artwork,signature,source] of storageBoards){
  bindings[variant]=[artwork,[signature]]
  guides[variant]={name,source,voltage:[3,5],interfaces:['SPI'],
   voltageRole:'Use the same supply voltage as the controller logic. Board guidance, not an absolute maximum.',
   pins:{VIN:'Board supply input','3.3V':'Regulated 3.3 V output',GND:'Power and logic ground',
    SCK:'SPI clock input','MISO_3.3V':'SPI data output, 3.3 V logic',MOSI:'SPI data input',SS:'SPI chip select, active low'},
   spiSignals:{SCK:'spi-sck-in',MOSI:'spi-mosi-in','MISO_3.3V':'spi-miso-out',SS:'spi-cs-in'},
   requiredSpiSelects:[{signal:'SCK',select:'SS'}],
   notes:['Match VIN to the controller logic supply. Verify the fitted memory and current requirements.',
    'The 3.3 V output is regulated. Available current depends on board loading.']}
 }
 // Reviewed board guides. Device stress limits and load currents remain separate.
 const reviewedBoards=[
  ['adafruit_9a0c3a8a4866d90d26001e1f12590edb_1','Adafruit SHT31-D',
   '1b86c5f4f7e003aa70db3c3d49fc229c17361e71efee89b531d49cde09a57725','e0d9c51c35eff1be',{
   source:'https://learn.adafruit.com/adafruit-sht31-d-temperature-and-humidity-sensor-breakout/pinouts',
   voltage:[2.5,5],voltageRole:'Match VCC to controller logic voltage. SDA and SCL pull up to VCC.',
   interfaces:['I2C'],address:0x44,addressStraps:{bits:['ADDR'],high:'VCC',low:'GND',base:0x44},
   pins:{VCC:'Board supply input',SCL:'I2C clock, pulled up to VCC',SDA:'I2C data, pulled up to VCC',
    '!RESET':'Active-low reset, pulled high',ADDR:'I2C address selection',ALERT:'Alert output',GND:'Power and logic ground'},
   notes:['SDA and SCL each have a 10 kΩ pull-up to VCC.','Tie ADDR to VCC to select 0x45 instead of 0x44.']}],
  ['adafruit_db6bce3efb076895869aa13b41eef865_1','Adafruit TSL2591 High Dynamic Range Digital Light Sensor',
   'b2a6f4c1d1c0d154e2e33a80082a8cd3d1d7e6feafb0cad5362401cf007fb361','b57484e3ed9cfaed',{
   source:'https://learn.adafruit.com/adafruit-tsl2591/pinouts',voltage:[3,5],
   voltageRole:'Match VCC to controller logic voltage.',interfaces:['I2C'],address:0x29,
   pins:{VCC:'Board supply input','3.3V':'Regulated 3.3 V output',SCL:'I2C clock',SDA:'I2C data',
    INT:'Programmable interrupt output',GND:'Power and logic ground'},
   extraFields:{regulatorOutput:{value:'3.3 V, up to 100 mA',ratingType:'board-guidance',
    condition:'Available output depends on board loading and thermal conditions.'}},
   notes:['The I2C address is fixed at 0x29.']}],

  ['adafruit_6ad55439a849653b80f903b9ffc61d39_8','Adafruit APDS-9960',
   'cdd15ff5dcb87d1f90185fee77a8fb7c8cfd91a751be014bea8191c37cca42ce','841209e118cf14f9',{
   source:'https://learn.adafruit.com/adafruit-apds9960-breakout/pinouts',voltage:[3,5],interfaces:['I2C'],address:0x39,
   voltageRole:'Match VIN to the controller logic supply.',
   pins:{VIN:'Board supply input','3.3V':'Regulated 3.3 V output',GND:'Power and logic ground',
    SCL:'I2C clock, level shifted',SDA:'I2C data, level shifted',INT:'Interrupt output, 3 V logic'},
   notes:['The interrupt output uses 3 V logic.','The I2C address is fixed at 0x39.']}],
  ['adafruit_0da394d8aad5dc82ddc58a7b38fd4427_7','Adafruit DRV8871',
   'e10a221772f4b065ea54530135b31adea2615329b3283e9c7865707d109ed2d5','ca93e020b1e3fc9c',{
   source:'https://learn.adafruit.com/adafruit-drv8871-brushed-dc-motor-driver-breakout/pinouts',
   interfaces:['PWM','GPIO'],rails:[{pin:'VMOTOR',ground:'GND',minimum:6.5,maximum:45}],
   pins:{VMOTOR:'Motor and driver supply input',GND:'Power and logic ground',IN1:'Motor control input 1',
    IN2:'Motor control input 2',OUT1:'Motor bridge output 1',OUT2:'Motor bridge output 2'},
   extraFields:{logicInput:{value:'Up to 5.5 V logic input',ratingType:'board-guidance',
    condition:'IN1 and IN2 accept PWM. Motor supply is a separate rail.'}},
   notes:['The duplicate motor supply and ground pads are internally connected.',
    'Do not connect an external motor supply to the controller VIN. Check motor stall current and thermal conditions.']}],
  ['adafruit_9a4ae3187ff9cf8dabbd6d3535bb2380_7','Adafruit  MAX98357A I2S 3W Class D Amplifier',
   '3396a793b9b7bfc7033fcf4addd6bf14772f8f91459d8003ff9b0452209d784b','47114f75f29ad433',{
   source:'https://learn.adafruit.com/adafruit-max98357-i2s-class-d-mono-amp/pinouts',voltage:[2.5,5.5],interfaces:['I2S'],
   pins:{VIN:'Amplifier supply input',GND:'Power ground',SD_MODE:'Shutdown or channel selection',
    GAIN:'Gain selection',DIN:'I2S data input',BCLK:'I2S bit clock input',LRCLK:'I2S left/right clock input',
    'VO-':'Bridge-tied speaker output negative','VO+':'Bridge-tied speaker output positive'},
   speakerOutput:{positive:'VO+',negative:'VO-',ground:'GND'},
   extraFields:{speakerLoad:{value:'4 Ω minimum speaker impedance',ratingType:'board-guidance',
    condition:'Bridge-tied output. Do not connect either speaker terminal to ground.'}},
   notes:['I2S audio input; no MCLK required.','At 5 V and high output, the guide recommends a supply rated at least 800 mA. This is supply guidance, not measured draw.']}]
 ]
 for(const [variant,name,artwork,signature,guide] of reviewedBoards){
  bindings[variant]=[artwork,[signature]];guides[variant]={...guide,name}
 }
 const additionalBoards=[
  ['adafruit_bc02d886f56f1f4d7c20b99372dc478a_7','Adafruit AD8495',
   'c397c9cfc81bb5a91b35bec63d609d29eb8b521bf67663bc73b4a217eac4bd7c','4934e21c2fd57d16',{
   source:'https://learn.adafruit.com/ad8495-thermocouple-amplifier?view=all',voltage:[3,18],interfaces:['Analog'],
   pins:{VIN:'Board supply input (V+)',GND:'Common ground',OUT:'Analog temperature output',
    'IN-':'K-type thermocouple negative','IN+':'K-type thermocouple positive'},
   rails:[{pin:'VIN',ground:'GND',minimum:3,maximum:18}],
   extraFields:{transfer:{value:'5 mV/°C, 1.25 V at 0 °C',ratingType:'board-guidance',
    condition:'Nominal guide conversion: temperature in °C = (Vout − 1.25) / 0.005. Check ADC voltage limits.'}},
   notes:['Use a K-type thermocouple only. Output range depends on supply and the thermocouple.']}],
  ['adafruit_3e054c802aa61d804bc88fb3f429a1f0_1','Adafruit ADT7410',
   'ec8b06f3069f968239258e01dfeda2f5f5ca0af659f6e6056c3c3be08972c0ff','516e7791c5e8f199',{
   source:'https://learn.adafruit.com/adt7410-breakout/pinouts',interfaces:['I2C'],address:0x48,
   addressStraps:{bits:['A0','A1'],high:'VDD',low:'GND',base:0x48},
   pins:{VDD:'Board supply input (VIN)',GND:'Common ground',SCL:'I2C clock, pulled up to VIN',
    SDA:'I2C data, pulled up to VIN',A0:'Address selection bit 0',A1:'Address selection bit 1',
    CT:'Open-drain critical temperature output',INT:'Open-drain interrupt output'},
   extraFields:{boardSupply:{value:'3.3 V or 5 V',ratingType:'board-guidance',condition:'Do not exceed 5 V. Match the MCU logic supply.'}},
   notes:['SDA and SCL have 10 kΩ pull-ups to VIN. Address pins or jumpers select 0x48–0x4B.']}],
  ['adafruit_02ba7ca8b4ad505bf1a93066e4085be9_1','Adafruit ATECC608',
   '7c4c21cd274cac4b26687f62c4f4b1e54069bbf4dc31a1aabdb8f7e4483fbdde','790337754e9255a9',{
   source:'https://learn.adafruit.com/adafruit-atecc608-breakout/pinouts',interfaces:['I2C'],address:0x60,
   pins:{VCC:'Board supply input',GND:'Common ground',SCL:'I2C clock',SDA:'I2C data'},
   extraFields:{boardSupply:{value:'3.3 V or 5 V',ratingType:'board-guidance',condition:'Match the MCU logic supply.'}},
   notes:['The guide lists a fixed 0x60 address and recommends 400 kHz when sharing the bus.']}],
  ['adafruit_4dae9d4b96fee3dc4886d4f0e2f632b3_1','Adafruit AS7341',
   '3b29f0af7954ff09ed9a977628051daedd90651a715b01e37f0c1394c2ad3ded','d9eb3db6707cb852',{
   source:'https://learn.adafruit.com/adafruit-as7341-10-channel-light-color-sensor-breakout/pinouts',
   voltage:[3,5],interfaces:['I2C'],address:0x39,rails:[{pin:'VCC',ground:'GND',minimum:3,maximum:5}],
   pins:{VCC:'Board supply input (VIN)',GND:'Common ground',SCL:'Level-shifted I2C clock',
    SDA:'Level-shifted I2C data',GPIO:'General-purpose or measurement trigger',INT:'Interrupt output'},
   notes:['Match board supply to controller logic. SDA and SCL have 10 kΩ pull-ups.'],
   manufacturerSpecs:{dieAddress:{value:'0x39',source:'https://look.ams-osram.com/m/24266a3e584de4db/original/AS7341-DS000504.pdf#page=23',ratingType:'device-guidance'}}}],
  ['Adafruit-_a7454345faccae19896a04aeb0d17df5_1','Adafruit AS5600 Magnetic Angle Sensor',
   'ac0b8d8e42a3ac4f35a89b7c8147eb312c3c3f722042b41ebb08a043e2dfd92f','448f59f1536e9f27',{
   source:'https://learn.adafruit.com/adafruit-as5600-magnetic-angle-sensor/pinouts',interfaces:['I2C','Analog','PWM'],address:0x36,
   pins:{VCC:'Board supply input (VIN)',GND:'Common ground',SCL:'I2C clock',SDA:'I2C data',
    '3.3V':'Regulated output',PWMOUT:'Analog or PWM angle output, depending on configuration'},
   extraFields:{boardSupply:{value:'3 V or 5 V',ratingType:'board-guidance',condition:'Match the MCU logic supply.'}},
   notes:['A centered diametrically magnetized magnet is required. Verify the configured output mode.']}]
 ]
 for(const [variant,name,artwork,signature,guide] of additionalBoards){
  bindings[variant]=[artwork,[signature]];guides[variant]={...guide,name}
 }
 // Exact artwork and terminal signatures from the imported source drawings.
 // These are partial board guides, not complete electrical certification.
 const analogAccelSource='https://learn.adafruit.com/adafruit-analog-accelerometer-breakouts?view=all'
 const analogAccelerometers=[
  ['adafruit_64428f4fc9f0ac58ff542487ec66102c_7','Adafruit ADXL326',
   '05db87834df8c3f5326fa919e7483cc9691fad011fa3d76f3a11189f43e35e4f','d1ba5204a03e1e68','TEST',16,57],
  ['adafruit_52fbbd93fa96f849d776f2f8f60f70ec_7','Adafruit ADXL335',
   'ecf5815a75eaf7e93866ca1306a3f99042e3543de5739b8ad1cfe9921b00b58c','cf44a50de5a94679','ST',3,300],
  ['adafruit_85a8ed1e6f240f3461dd0e944e1b15a6_13','Adafruit ADXL377',
   '38fc82fead369e787b7a8951bbc83e486e7b0dffeddda53ec6f301e37f05ee33','460df327e92ec6b3','SELFTEST',200,6.5]
 ]
 for(const [variant,name,artwork,signature,testPin,range,sensitivity] of analogAccelerometers){
  bindings[variant]=[artwork,[signature]]
  const source='https://www.analog.com/media/en/technical-documentation/data-sheets/'+name.slice(9)+'.pdf#page=3'
  guides[variant]={name,source:analogAccelSource,interfaces:['Analog'],pins:{VIN:'Regulator input',
   [testPin]:'Self-test input','GND':'Power and signal ground',XOUT:'X-axis analog output',
   YOUT:'Y-axis analog output',ZOUT:'Z-axis analog output',[testPin==='SELFTEST'?'3.3V':'+3V3']:'Regulated 3.3 V output / supply bypass'},
   extraFields:{measurementRange:{value:range===200?'±200 g typical':'At least ±'+range+' g',ratingType:'device-guidance',
    condition:'Calibrate offset and sensitivity for the actual device.'}},
   manufacturerSpecs:{dieSensitivity:{value:sensitivity+' mV/g typical at 3 V',source,ratingType:'typical',
    condition:'IC sensitivity is ratiometric. Actual axis sensitivity varies; calibrate the assembled sensor.'},
    dieSupply:{value:'1.8–3.6 V',source,ratingType:'recommended-operating',
     condition:'IC supply range. Board VIN passes through the regulator.'},
    dieBias:{value:'1.5 V typical at 0 g and 3 V',source,ratingType:'typical',
     condition:'IC zero-g bias is ratiometric and varies by device and axis.'}},
   notes:['The guide shows 5 V on VIN or a regulated 3.3 V supply on the 3Vo bypass. Verify the actual supply path.',
    'Analog outputs require ADC inputs compatible with the board supply.']}
 }
 {
  const variant='adafruit_4bea6db719881580cbe2483fa67c0c90_13'
  bindings[variant]=['6ad83ac547cd012441d223109cec9ba0c866a153ec17c3049623302837678316',['8483d191ff632859']]
  guides[variant]={name:'Adafruit AMG8833 8x8 GRID EYE',
   source:'https://learn.adafruit.com/adafruit-amg8833-8x8-thermal-camera-sensor/pinouts',
   voltage:[3,5],interfaces:['I2C'],pins:{VIN:'Board supply input','3.3V':'Regulated 3.3 V output',
    GND:'Power and logic ground',SDA:'Level-shifted I2C data',SCL:'Level-shifted I2C clock',INT:'3 V interrupt output'},
   rails:[{pin:'VIN',ground:'GND',minimum:3,maximum:5}],
   notes:['Only the bottom header is connected. The top holes are mechanical.','INT is 3 V logic.']}
 }
 {
  const variant='adafruit_0169de6c84cf59a70da2660402947dcd_1',source='https://ti.com/lit/ds/symlink/ads1015.pdf#page=4'
  bindings[variant]=['7c3be68de1b34d98c29a7d76b254a5e6538eab7b756efd4e011ff8b08eccc6fe',['fb0fa13be092fb0d']]
  guides[variant]={name:'Adafruit ADS1015 12Bit I2C ADC',
   source:'https://learn.adafruit.com/adafruit-4-channel-adc-breakouts/pinouts',voltage:[2,5],interfaces:['I2C'],address:0x48,
   addressStraps:{pin:'ADDR',choices:{GND:0x48,VDD:0x49,SDA:0x4a,SCL:0x4b}},
   pins:{VDD:'Board supply input',GND:'Power and logic ground',SCL:'I2C clock',SDA:'I2C data',
    ALERT:'Open-drain comparator or conversion-ready output',ADDR:'I2C address selection',
    AIN0:'Analog channel 0',AIN1:'Analog channel 1',AIN2:'Analog channel 2',AIN3:'Analog channel 3'},
   rails:[{pin:'VDD',ground:'GND',minimum:2,maximum:5}],
   adcInputs:{labels:['AIN0','AIN1','AIN2','AIN3'],supply:'VDD',ground:'GND',operatingMinOffset:0,
    operatingMaxOffset:0,absoluteMinOffset:-0.3,absoluteMaxOffset:0.3,source,
    condition:'ADS1015 die limits. Verify the actual supply at the IC; absolute limits are stress limits.'},
   dieSpecs:{
    adcDieAmbient:{value:'−40 to 125 °C',ratingType:'recommended-operating'},
    adcDieSupplyAbsolute:{value:'−0.3 to 7 V',ratingType:'absolute-maximum'},
    adcDieSupplyCurrent:{value:'150 µA typical at 3.3 V, 128 SPS, 25 °C',ratingType:'typical'},
    adcDieSampleRates:{value:'Up to 3300 samples/s',ratingType:'programmable'},
    adcDieDigitalInput:{value:'GND to 5.5 V',ratingType:'recommended-operating'}},
   manufacturerSpecs:{adcDieDecoupling:{value:'At least 0.1 µF at the IC supply',
    source:'https://www.ti.com/lit/ds/symlink/ads1015.pdf#page=33',ratingType:'application-guidance',
    condition:'TI IC layout guidance. Check the breakout schematic for existing bypass capacitors before adding one.'}},
   notes:['Match VDD to the controller logic voltage. SDA and SCL have pull-ups to the board supply.',
    'ADDR can select one of four addresses. Verify the actual strap.']}
 }
 bindings[reverseFeather]=['91c12b0ba7cdbe565e321a959aa1b3f7d8a221b29886a41ef32850dab509ed98',['1847b4be1ee08864']]
 // The driver has separate logic and motor supplies. Do not flatten them
 // into a single operating-voltage range.
 for(const variant of ['Adafruit-_023e7e818b9f1f4a25bc7b8b8475500e_1','Adafruit-_023e7e818b9f1f4a25bc7b8b8475500e_1_8E']){
  guides[variant]={
   name:'Adafruit A4988 Stepper Motor Driver Breakout',
   source:'https://learn.adafruit.com/adafruit-a4988-stepper-motor-driver-breakout-board?view=all',
   pins:{VMOTOR:'Motor supply input',VDD:'Logic supply input',OUT1A:'Motor coil 1 output A',OUT1B:'Motor coil 1 output B',
    OUT2A:'Motor coil 2 output A',OUT2B:'Motor coil 2 output B',DIR:'Direction input',STEP:'Step input',
    MS1:'Microstep selection input 1',MS2:'Microstep selection input 2',MS3:'Microstep selection input 3',
    RESET:'Reset input, active low',SLEEP:'Sleep input, active low',ENABLE:'Enable input, active low',GND:'Power and logic ground'},
   interfaces:['STEP/DIR'],rails:[{pin:'VDD',ground:'GND',minimum:3.3,maximum:5},{pin:'VMOTOR',ground:'GND',minimum:8,maximum:35}],
   notes:['The pinout guide specifies 3.3–5 V for VDD and 8–35 V for motor power.',
    'Set the motor current limit for the motor and cooling conditions. The advertised peak is not a continuous rating.']
  }
 }
 Object.assign(bindings,{
  'Adafruit-_023e7e818b9f1f4a25bc7b8b8475500e_1':['a93f56135f0452fbf4817b53a29c0572f8df6d83d495760c9975ecfb68f02065',['4fde5544cd17f5ee']],
  'Adafruit-_023e7e818b9f1f4a25bc7b8b8475500e_1_8E':['b84aff3baa05fd1603dcbc800d38bac168b7f22f52d4d6a95163d63304239e90',['cd7875f9bd1caf41']],
  'Adafruit-_27b538861d63abeb1c99b0d55958a79f_1':['56d30224f2dacf7214e2c0f55762b52e2c901cd6ae77c4a7218950d184182e5f',['1a0dc5772e794deb']],
  'Adafruit-_27b538861d63abeb1c99b0d55958a79f_1_DB':['3729be316332da60f83e4820a01f7d75b9d71a20c573b5df8a7dfbd3d2e9d63e',['23ea4876c0382804']]
 })
 for(const variant of ['Adafruit-_27b538861d63abeb1c99b0d55958a79f_1','Adafruit-_27b538861d63abeb1c99b0d55958a79f_1_DB']){
  guides[variant]={
   name:'Adafruit 24LC32 I2C EEPROM Breakout - 32Kbit / 4 KB - Stemma QT',
   source:'https://learn.adafruit.com/adafruit-24lc32-i2c-eeprom-breakout-32kbit-4-kb/pinouts',
   pins:{VCC:'Board supply input (VIN in the guide)','3.3V':'Regulated 3.3 V output',GND:'Power and logic ground',
    SDA:'I2C data',SCL:'I2C clock',A0:'Address selection bit 0',A1:'Address selection bit 1',A2:'Address selection bit 2',
    WP:'Write protect input'},
   voltage:[3,5],interfaces:['I2C'],address:0x50,
   notes:['The guide specifies level-shifted I2C lines with onboard pull-ups.','Address selection changes the default 0x50 address.']
  }
 }
 // Additional source-reviewed manufacturer guides, bound to artwork and pin signatures.
 Object.assign(guides,{
 "adafruit_42d5b33c5bec07b4d095001feeca45a1_7": {
  "name": "Adafruit SHT31-D Sensirion Temperature/Humidity Sensor",
  "source": "https://learn.adafruit.com/adafruit-sht31-d-temperature-and-humidity-sensor-breakout/pinouts",
  "voltage": [
   2.5,
   5
  ],
  "interfaces": [
   "I2C"
  ],
  "address": 68,
  "pins": {
   "VIN": "Supply input",
   "GND": "Power and logic ground",
   "SCL": "I2C clock",
   "SDA": "I2C data",
   "ADDR": "I2C address selection",
   "RST": "Hardware reset, active low",
   "ALERT": "Alert output"
  },
  "notes": [
   "ADDR high selects 0x45. Pull-ups connect to VIN."
  ]
 },
 "adafruit_873096366da6049bbe1203fd0a4ee811_1": {
  "name": "Adafruit AHT20 Temperature and Humidity Sensor",
  "source": "https://learn.adafruit.com/adafruit-aht20/pinouts",
  "voltage": [
   2.7,
   5.5
  ],
  "interfaces": [
   "I2C"
  ],
  "address": 56,
  "pins": {
   "VCC": "Supply input",
   "GND": "Power and logic ground",
   "SCL": "I2C clock",
   "SDA": "I2C data"
  },
  "notes": [
   "Fixed I2C address. Logic follows the supply voltage."
  ]
 },
 "adafruit_645ced1b0e3c90425a5ef2d022fc1a68_1": {
  "name": "Adafruit_BMP280",
  "source": "https://learn.adafruit.com/adafruit-bmp280-barometric-pressure-plus-temperature-sensor-breakout/pinouts",
  "voltage": [
   3,
   5
  ],
  "interfaces": [
   "I2C",
   "SPI"
  ],
  "pins": {
   "VIN": "Supply input",
   "3.3V": "Regulated 3.3 V output",
   "GND": "Power and logic ground",
   "SCK/SCL": "SPI clock or I2C clock",
   "SDO/ADR": "SPI data output or I2C address selection",
   "SDI/SDA": "SPI data input or I2C data",
   "CS": "SPI chip select, active low"
  },
  "notes": [
   "Match supply to controller logic."
  ]
 },
 "adafruit_eb1b00a1502b0e71da29129cf5d9a01b_1": {
  "name": "Adafruit BNO055 STEMMA QT",
  "source": "https://learn.adafruit.com/adafruit-bno055-absolute-orientation-sensor/pinouts",
  "voltage": [
   3.3,
   5
  ],
  "interfaces": [
   "I2C"
  ],
  "pins": {
   "VCC": "Supply input",
   "3.3V": "Regulated 3.3 V output",
   "GND": "Power and logic ground",
   "SCL": "I2C clock",
   "SDA": "I2C data",
   "RESET": "Hardware reset, active low",
   "INT_3V": "Interrupt output, 3 V logic",
   "I2CADDR_3V": "I2C address selection, 3 V logic",
   "PS0_3V": "Interface selection",
   "PS1_3V": "Interface selection"
  },
  "notes": [
   "Adafruit warns of I2C compatibility issues with ESP32, ESP32-S3 and some multiplexers. Leave PS0 and PS1 unconnected for normal I2C use."
  ]
 },
 "adafruit_18704aff3bd36b29920a18a6d3a554a8_1": {
  "name": "Adafruit BH1750",
  "source": "https://learn.adafruit.com/adafruit-bh1750-ambient-light-sensor/pinouts",
  "voltage": [
   3,
   5
  ],
  "interfaces": [
   "I2C"
  ],
  "address": 35,
  "pins": {
   "VCC": "Supply input",
   "3.3V": "Regulated 3.3 V output",
   "GND": "Power and logic ground",
   "SCL": "I2C clock",
   "SDA": "I2C data",
   "ADDR": "I2C address selection"
  },
  "notes": [
   "ADDR high selects 0x5C."
  ]
 },
 "adafruit_caab9d1296289d2fa830fa57df685455_7": {
  "name": "Adafruit BME680",
  "source": "https://learn.adafruit.com/adafruit-bme680-humidity-temperature-barometic-pressure-voc-gas/pinouts",
  "voltage": [
   3,
   5
  ],
  "interfaces": [
   "I2C",
   "SPI"
  ],
  "pins": {
   "VIN": "Supply input",
   "3.3V": "Regulated 3.3 V output",
   "GND": "Power and logic ground",
   "SCK/SCL": "SPI clock or I2C clock",
   "SDO/ADR": "SPI data output or I2C address selection",
   "SDI/SDA": "SPI data input or I2C data",
   "CS": "SPI chip select, active low"
  },
  "notes": [
   "Match supply to controller logic."
  ]
 },
 "adafruit_9e6ef2fe37b0dc8cff1c4187a94c3787_1": {
  "name": "Adafruit PCF8523 STEMMA QT",
  "source": "https://learn.adafruit.com/adafruit-pcf8523-real-time-clock/pinouts",
  "voltage": [
   3,
   5
  ],
  "interfaces": [
   "I2C"
  ],
  "address": 104,
  "pins": {
   "VCC": "Supply input",
   "GND": "Power and logic ground",
   "SCL": "I2C clock",
   "SDA": "I2C data",
   "SQW": "Square-wave output"
  },
  "notes": [
   "Fixed I2C address. Match supply to logic."
  ]
 },
 "adafruit_2733c17b59ee58d6fb19255d43d47d62_1": {
  "name": "Adafruit DS3231",
  "source": "https://learn.adafruit.com/adafruit-ds3231-precision-rtc-breakout/pinouts",
  "voltage": [
   2.3,
   5.5
  ],
  "interfaces": [
   "I2C"
  ],
  "address": 104,
  "pins": {
   "VIN": "Supply input",
   "GND": "Power and logic ground",
   "SCL": "I2C clock",
   "SDA": "I2C data",
   "BAT": "Backup battery positive",
   "32KHZ": "32 kHz output",
   "SQW": "Square-wave or interrupt output",
   "!RTC_RST": "Reset pin"
  },
  "notes": [
   "I2C pull-ups connect to VIN. Check backup supply separately."
  ]
 },
 "adafruit_d34c2446fc0901e09aa5ed34d68accf9_7": {
  "name": "Adafruit ADXL345",
  "source": "https://learn.adafruit.com/adxl345-digital-accelerometer/pinouts",
  "voltage": [
   3.3,
   5
  ],
  "interfaces": [
   "I2C",
   "SPI"
  ],
  "address": 83,
  "pins": {
   "VIN": "Supply input",
   "3.3V": "Regulated 3.3 V output",
   "GND": "Power and logic ground",
   "CS": "SPI chip select",
   "INT1": "Interrupt output 1",
   "INT2": "Interrupt output 2",
   "SDO/ADDR": "SPI data output or I2C address selection",
   "SDA/SDIO": "I2C data or SPI bidirectional data",
   "SCL": "I2C clock or SPI clock"
  },
  "notes": [
   "Match supply to controller logic."
  ]
 },
 "adafruit_e6170f79b5327d9a7ed4b993bd01d983_1": {
  "name": "Adafruit MCP4725 Breakout Board - 12-Bit DAC",
  "source": "https://learn.adafruit.com/mcp4725-12-bit-dac-tutorial/pinouts",
  "voltage": [
   2.7,
   5.5
  ],
  "interfaces": [
   "I2C"
  ],
  "address": 98,
  "pins": {
   "VDD": "Supply input",
   "VOUT": "Analog voltage output",
   "A0": "I2C address selection",
   "SDA": "I2C data",
   "SCL": "I2C clock",
   "GND": "Power and logic ground"
  },
  "notes": [
   "A0 high selects 0x63."
  ]
 },
 "adafruit_7931cf4c6f694138a7715c564f540c8e_1": {
  "name": "Adafruit VL6180X Time of Flight Distance Sensor",
  "source": "https://learn.adafruit.com/adafruit-vl6180x-time-of-flight-micro-lidar-distance-sensor-breakout/pinouts",
  "voltage": [
   3,
   5
  ],
  "interfaces": [
   "I2C"
  ],
  "address": 41,
  "pins": {
   "VIN": "Supply input",
   "2.8V": "Regulated 2.8 V output",
   "GND": "Power and logic ground",
   "GPIO": "Data-ready output, 2.8 V logic",
   "XSHUT": "Shutdown input, active low",
   "SCL": "I2C clock",
   "SDA": "I2C data"
  },
  "notes": [
   "GPIO is not level shifted. Multiple sensors require shutdown control for address configuration."
  ]
 },
 "adafruit_85cecdd9791ec52b2a29adf1da2a7753_1": {
  "name": "Adafruit PCA9685 PWM/Servo Breakout",
  "source": "https://learn.adafruit.com/16-channel-pwm-servo-driver/pinouts",
  "voltage": [
   3,
   5
  ],
  "interfaces": [
   "I2C"
  ],
  "address": 64,
  "pins": {
   "PWRIN": "External servo power input",
   "5.0V": "Servo power rail",
   "VCC": "Logic supply input",
   "SDA": "I2C data",
   "SCL": "I2C clock",
   "OE": "Output enable, active low",
   "GND": "Power and logic ground",
   "PWM0": "PWM output 0",
   "PWM1": "PWM output 1",
   "PWM2": "PWM output 2",
   "PWM3": "PWM output 3",
   "PWM4": "PWM output 4",
   "PWM5": "PWM output 5",
   "PWM6": "PWM output 6",
   "PWM7": "PWM output 7",
   "PWM8": "PWM output 8",
   "PWM9": "PWM output 9",
   "PWM10": "PWM output 10",
   "PWM11": "PWM output 11",
   "PWM12": "PWM output 12",
   "PWM13": "PWM output 13",
   "PWM14": "PWM output 14",
   "PWM15": "PWM output 15"
  },
  "notes": [
   "VCC powers logic and I2C pull-ups. Servo supply is separate from VCC."
  ]
 }
})
 Object.assign(bindings,{
 "adafruit_42d5b33c5bec07b4d095001feeca45a1_7": [
  "a5302c2e69d3dd7d2260eb52f4d3c5768cb27820b337ac37bb8ee620b0286d11",
  [
   "fc5ae7481c6df8d6"
  ]
 ],
 "adafruit_873096366da6049bbe1203fd0a4ee811_1": [
  "42b222b5b1ebf0f7e6c4d865cccc751cc8f4d85bc35d338acf4c7988ba20a0e1",
  [
   "490ba6543bbe1024"
  ]
 ],
 "adafruit_645ced1b0e3c90425a5ef2d022fc1a68_1": [
  "3f188612e9dc84bf13f6bbf9097bc1499fdf69abfd4634639c77537892c5e6de",
  [
   "8f9a4a7b8c990de9"
  ]
 ],
 "adafruit_eb1b00a1502b0e71da29129cf5d9a01b_1": [
  "4ab0e457e07740c03fd971279603efd9b9a153ed730557d6e75602fdb9df936f",
  [
   "d4513341a6ccefc5"
  ]
 ],
 "adafruit_18704aff3bd36b29920a18a6d3a554a8_1": [
  "b3c5cf66db9911197cd11628b81a417b90bdb514b8ce23f4738f608e6e70e279",
  [
   "4463c6256113f631"
  ]
 ],
 "adafruit_caab9d1296289d2fa830fa57df685455_7": [
  "d10083dc1342906c27927daf86e82c9318010f8ff0332b39b6e1966be21c98e3",
  [
   "fbb9d4167e1d697e"
  ]
 ],
 "adafruit_9e6ef2fe37b0dc8cff1c4187a94c3787_1": [
  "38544ab3d66364add7e69376f1271e87f6f24c0a54525f102e733ed793154c47",
  [
   "44a8e7d309ceaea3"
  ]
 ],
 "adafruit_2733c17b59ee58d6fb19255d43d47d62_1": [
  "ddd2ee73550ef83b308f0484c76d6b4dee29ea8c09797fbbe89cb3b4b4b76f98",
  [
   "591b65effccf5547"
  ]
 ],
 "adafruit_d34c2446fc0901e09aa5ed34d68accf9_7": [
  "a92cf08555dd8b9f8f367890778948e1a9165d25634b334db8aa5f4b94b1baab",
  [
   "493b597f3ac618bf"
  ]
 ],
 "adafruit_e6170f79b5327d9a7ed4b993bd01d983_1": [
  "1fd6fe5ad02c1ead18170963f52ed24f47af876b135701930f27ea02ec559ac0",
  [
   "147e6c679418bf45"
  ]
 ],
 "adafruit_7931cf4c6f694138a7715c564f540c8e_1": [
  "c76176065bfff99ecf42776be0b22affec87bf3911c7bb0076abfebcb0260bce",
  [
   "53fa540294d5e58e"
  ]
 ],
 "adafruit_85cecdd9791ec52b2a29adf1da2a7753_1": [
  "50d9872637236e95251016ffdd96f1ce4f4facd3576c17dbff4fde1fbe1f505f",
  [
   "2d1b5e738cd2e485"
  ]
 ]
})
 // Additional source-reviewed manufacturer guides, bound to artwork and pin signatures.
 Object.assign(guides,{
 "adafruit_4d9e2accc0383353784ce9dc4f9e5cc2_1": {
  "name": "Adafruit TSL2591",
  "source": "https://learn.adafruit.com/adafruit-tsl2591/pinouts",
  "voltage": [
   3,
   5
  ],
  "interfaces": [
   "I2C"
  ],
  "address": 41,
  "pins": {
   "VIN": "Supply input",
   "GND": "Power and logic ground",
   "3.3V": "Regulated 3.3 V output",
   "INT": "Interrupt output",
   "SDA": "I2C data",
   "SCL": "I2C clock"
  },
  "notes": [
   "Check supply and logic compatibility for the exact board revision."
  ]
 },
 "adafruit_57fd8d68717171f62a871f91acfcc723_1": {
  "name": "Adafruit VEML7700 STEMMA QT",
  "source": "https://learn.adafruit.com/adafruit-veml7700/pinouts",
  "voltage": [
   3,
   5
  ],
  "interfaces": [
   "I2C"
  ],
  "pins": {
   "VCC": "Supply input",
   "3.3V": "Regulated 3.3 V output",
   "GND": "Power and logic ground",
   "SCL": "I2C clock",
   "SDA": "I2C data"
  },
  "notes": [
   "Check supply and logic compatibility for the exact board revision."
  ]
 },
 "adafruit_068919341b283f3ae283050fc48d5ca1_1": {
  "name": "Adafruit SGP40",
  "source": "https://learn.adafruit.com/adafruit-sgp40/pinouts",
  "voltage": [
   3,
   5
  ],
  "interfaces": [
   "I2C"
  ],
  "pins": {
   "VCC": "Supply input",
   "3.3V": "Regulated 3.3 V output",
   "GND": "Power and logic ground",
   "SCL": "I2C clock",
   "SDA": "I2C data"
  },
  "notes": [
   "Check supply and logic compatibility for the exact board revision."
  ]
 },
 "adafruit_4ddacba599feb8acb8d251a84ec7861b_1": {
  "name": "Adafruit CCS811",
  "source": "https://learn.adafruit.com/adafruit-ccs811-air-quality-sensor/pinouts",
  "voltage": [
   3,
   5
  ],
  "interfaces": [
   "I2C"
  ],
  "pins": {
   "VCC": "Supply input",
   "3.3V": "Regulated 3.3 V output",
   "GND": "Power and logic ground",
   "SCL": "I2C clock",
   "SDA": "I2C data",
   "!INT": "Interrupt output, active low",
   "!RESET": "Reset input, active low",
   "!WAKE": "Wake input, active low"
  },
  "notes": [
   "Check supply and logic compatibility for the exact board revision."
  ]
 },
 "adafruit_9dc0edd41c0e7e0c68cdbcc3c7c6d3d0_1": {
  "name": "Adafruit SHTC3 STEMMA QT",
  "source": "https://learn.adafruit.com/adafruit-sensirion-shtc3-temperature-humidity-sensor/pinouts",
  "voltage": [
   3,
   5
  ],
  "interfaces": [
   "I2C"
  ],
  "pins": {
   "VCC": "Supply input",
   "3.3V": "Regulated 3.3 V output",
   "GND": "Power and logic ground",
   "SCL": "I2C clock",
   "SDA": "I2C data"
  },
  "notes": [
   "Check supply and logic compatibility for the exact board revision."
  ]
 },
 "adafruit_eb47e21a4cc64f1ab5e09921aad48353_1": {
  "name": "Adafruit HTU21D-F Temperature & Humidity Sensor",
  "source": "https://learn.adafruit.com/adafruit-htu21d-f-temperature-humidity-sensor/pinouts",
  "voltage": [
   3,
   5
  ],
  "interfaces": [
   "I2C"
  ],
  "address": 64,
  "pins": {
   "VCC": "Supply input",
   "3.3V": "Regulated 3.3 V output",
   "GND": "Power and logic ground",
   "SCL": "I2C clock",
   "SDA": "I2C data"
  },
  "notes": [
   "Check supply and logic compatibility for the exact board revision."
  ]
 },
 "adafruit_d0c922f5cb7e8ff45b9228ad0983e61e_1": {
  "name": "Adafruit Si7021 Humidity and Temperature Sensor",
  "source": "https://learn.adafruit.com/adafruit-si7021-temperature-plus-humidity-sensor/pinouts",
  "voltage": [
   3,
   5
  ],
  "interfaces": [
   "I2C"
  ],
  "address": 64,
  "pins": {
   "VCC": "Supply input",
   "3.3V": "Regulated 3.3 V output",
   "GND": "Power and logic ground",
   "SCL": "I2C clock",
   "SDA": "I2C data"
  },
  "notes": [
   "Check supply and logic compatibility for the exact board revision."
  ]
 },
 "adafruit_409e1e9f913c9d15a531c472d9dd409e_1": {
  "name": "MCP9808 High Accuracy I2C Temperature Sensor",
  "source": "https://learn.adafruit.com/adafruit-mcp9808-precision-i2c-temperature-sensor-guide/pinouts",
  "voltage": [
   2.7,
   5.5
  ],
  "interfaces": [
   "I2C"
  ],
  "address": 24,
  "pins": {
   "VDD": "Supply and logic input",
   "GND": "Power and logic ground",
   "SCL": "I2C clock",
   "SDA": "I2C data",
   "ALERT": "Alert output",
   "A0": "Address selection bit 0",
   "A1": "Address selection bit 1",
   "A2": "Address selection bit 2"
  },
  "notes": [
   "Check supply and logic compatibility for the exact board revision."
  ]
 },
 "adafruit_d538a847105fdb00fd97abc30be85b29_1": {
  "name": "Adafruit LIS3DH Triple-Axis Accelerometer",
  "source": "https://learn.adafruit.com/adafruit-lis3dh-triple-axis-accelerometer-breakout/pinouts",
  "voltage": [
   3,
   5
  ],
  "interfaces": [
   "I2C",
   "SPI"
  ],
  "pins": {
   "VCC": "Supply input",
   "3.3V": "Regulated 3.3 V output",
   "GND": "Power and logic ground",
   "SCL": "I2C clock",
   "SDA": "I2C data",
   "INT1": "Interrupt output 1",
   "INT2": "Interrupt output 2",
   "ADC1": "Analog input 1",
   "ADC2": "Analog input 2",
   "ADC3": "Analog input 3",
   "SDO": "SPI data output or I2C address select",
   "CS": "SPI chip select"
  },
  "notes": [
   "Check supply and logic compatibility for the exact board revision."
  ]
 },
 "adafruit_b21ee4c5056f980ff4c35523d2cbe416_1": {
  "name": "Adafruit INA219",
  "source": "https://learn.adafruit.com/adafruit-ina219-current-sensor-breakout/pinouts",
  "voltage": [
   2.7,
   5.5
  ],
  "interfaces": [
   "I2C"
  ],
  "address": 64,
  "pins": {
   "VCC": "Supply input",
   "GND": "Power and logic ground",
   "SCL": "I2C clock",
   "SDA": "I2C data",
   "VIN+": "Positive shunt measurement input",
   "VIN-": "Negative shunt measurement input"
  },
  "notes": [
   "Adafruit specifies 2.7–5.5 V for the breakout. TI specifies 3–5.5 V for the INA219; use the narrower range until the exact board and die are verified.",
   "Sense inputs monitor a separate bus. Match VIN to the controller logic supply."
  ]
 },
 "adafruit_cc5b3ba21102141e0b29d49141454cc8_1": {
  "name": "Adafruit TSL2561",
  "source": "https://learn.adafruit.com/tsl2561/wiring-the-tsl2561-sensor",
  "voltage": [
   3.3,
   5
  ],
  "interfaces": [
   "I2C"
  ],
  "address": 57,
  "pins": {
   "VIN": "Supply input",
   "GND": "Power and logic ground",
   "3.3V": "Regulated 3.3 V output",
   "ADDR": "I2C address selection",
   "INT": "Interrupt output",
   "SDA": "I2C data",
   "SCL": "I2C clock"
  },
  "notes": [
   "Address depends on ADDR strapping. Check board revision and logic level."
  ]
 },
 "adafruit_def3e8554231a4086b5e847bb3dbfd08_7": {
  "name": "Adafruit MAX31856 Thermocouple Amp",
  "source": "https://learn.adafruit.com/adafruit-max31856-thermocouple-amplifier/pinouts",
  "voltage": [
   3,
   5
  ],
  "interfaces": [
   "SPI"
  ],
  "pins": {
   "DRDY": "Data ready output",
   "!FAULT": "Fault output, active low",
   "!CS": "Chip select, active low",
   "SDI": "SPI data input",
   "SDO": "SPI data output",
   "SCK": "SPI clock",
   "GND": "Power and logic ground",
   "3.3V": "Regulated 3.3 V output",
   "VIN": "Supply input",
   "THERM+": "Thermocouple positive input",
   "THERM-": "Thermocouple negative input"
  },
  "notes": [
   "Check supply and logic compatibility for the exact board revision."
  ]
 },
 "adafruit_6220ddee62398d885fd79aedffc82196_1": {
  "name": "Adafruit TCA9548A",
  "source": "https://learn.adafruit.com/adafruit-tca9548a-1-to-8-i2c-multiplexer-breakout/pinouts",
  "voltage": [
   3,
   5
  ],
  "interfaces": [
   "I2C"
  ],
  "address": 112,
  "pins": {
   "VCC": "Supply input",
   "GND": "Power and logic ground",
   "INPUTSDA": "Upstream I2C data",
   "INPUTSCL": "Upstream I2C clock",
   "RESET": "Reset input, active low",
   "A0": "Address selection bit 0",
   "A1": "Address selection bit 1",
   "A2": "Address selection bit 2",
   "0SDA": "Channel 0 I2C data",
   "0SCL": "Channel 0 I2C clock",
   "1SDA": "Channel 1 I2C data",
   "1SCL": "Channel 1 I2C clock",
   "2SDA": "Channel 2 I2C data",
   "2SCL": "Channel 2 I2C clock",
   "3SDA": "Channel 3 I2C data",
   "3SCL": "Channel 3 I2C clock",
   "4SDA": "Channel 4 I2C data",
   "4SCL": "Channel 4 I2C clock",
   "5SDA": "Channel 5 I2C data",
   "5SCL": "Channel 5 I2C clock",
   "6SDA": "Channel 6 I2C data",
   "6SCL": "Channel 6 I2C clock",
   "7SDA": "Channel 7 I2C data",
   "7SCL": "Channel 7 I2C clock"
  },
  "notes": [
   "Check supply and logic compatibility for the exact board revision."
  ]
 }
})
 Object.assign(bindings,{
 "adafruit_4d9e2accc0383353784ce9dc4f9e5cc2_1": [
  "a21cbcf82409f8dfd3cfd59bcfba16f2ccfc958a23d41264bd16ca9c3c20a7da",
  [
   "6cfc1a1f9a4d4007"
  ]
 ],
 "adafruit_57fd8d68717171f62a871f91acfcc723_1": [
  "7cb0f18377f8b7b6aa69f2a8b1ab69592a3d8fab51cd5d9bdc3bdfca96d7f326",
  [
   "86cdc0b431ee3f52"
  ]
 ],
 "adafruit_068919341b283f3ae283050fc48d5ca1_1": [
  "b6f2c3e221bd9f0d7c8bceb6a6dcae0de7dbbf35a58a3fe03fecd3216d05ced9",
  [
   "6047971ac0124066"
  ]
 ],
 "adafruit_4ddacba599feb8acb8d251a84ec7861b_1": [
  "49d1f679ee50ad7c893c14caa0883e392a44c6abadd65111aa96f60e13c4c7d6",
  [
   "7ebc945bd2abf6a9"
  ]
 ],
 "adafruit_9dc0edd41c0e7e0c68cdbcc3c7c6d3d0_1": [
  "eaeb063bbebed63ae2e99c3ad95bd1d8c7859f9743de7fbdf348bf0a282d7173",
  [
   "5ed4f4da5678d2b0"
  ]
 ],
 "adafruit_eb47e21a4cc64f1ab5e09921aad48353_1": [
  "7266f84642f1d01663e1d22cd4c8c9ae2158aad65d562edc33ef057b94ccb000",
  [
   "3aaecf0ed5f03616"
  ]
 ],
 "adafruit_d0c922f5cb7e8ff45b9228ad0983e61e_1": [
  "f9e5106e6f204caccbb7671a5fd2250320942873057d9e2effc7a545013912a3",
  [
   "4cbf92f043d00a58"
  ]
 ],
 "adafruit_409e1e9f913c9d15a531c472d9dd409e_1": [
  "41ce5a7ecec1af496ba7a017f30110ca40625009c5039c1edd77bd500cf048a0",
  [
   "8a0e01818ab2251f"
  ]
 ],
 "adafruit_d538a847105fdb00fd97abc30be85b29_1": [
  "73f7376d1c7ed3c436820f464d8abd45b0f2ad3bd5b5e820fe44d644d4d1c20e",
  [
   "ff5d67954f569bf7"
  ]
 ],
 "adafruit_b21ee4c5056f980ff4c35523d2cbe416_1": [
  "05e4a594b16654af129f76102653e270be119b8f67e8f133b867571ce7afdf19",
  [
   "f8bc5897743f9493"
  ]
 ],
 "adafruit_cc5b3ba21102141e0b29d49141454cc8_1": [
  "b50dfa1801e4deea87192e6c3b0549e733ca4554b44bd129f8c5787a6932678f",
  [
   "e78aa2dd7efd65dd"
  ]
 ],
 "adafruit_def3e8554231a4086b5e847bb3dbfd08_7": [
  "8f1a72a5b64e8bf187d40d9bde6a69cf2bb174d8b8818fd65bb0f7061dee7682",
  [
   "3e778b4bd0d4ba21"
  ]
 ],
 "adafruit_6220ddee62398d885fd79aedffc82196_1": [
  "4ce8417263782e80ecb65e0e104b28957890cc895a3b1d019da498ccba94f02e",
  [
   "d3f1ed411ce79627"
  ]
 ]
})
 // VCC powers logic and bus pull-ups. The servo rail is optional and its
 // permissible operating voltage depends on the connected servos.
 // These exact PCB variants expose the IC supply directly on the header.
 guides['adafruit_42d5b33c5bec07b4d095001feeca45a1_7'].rails=[
  {pin:'VIN',ground:'GND',minimum:2.5,maximum:5}]
 guides['adafruit_42d5b33c5bec07b4d095001feeca45a1_7'].addressStraps={pin:'ADDR',choices:{GND:0x44,VIN:0x45}}
 guides['adafruit_409e1e9f913c9d15a531c472d9dd409e_1'].rails=[
  {pin:'VDD',ground:'GND',minimum:2.7,maximum:5.5}]
 guides['adafruit_873096366da6049bbe1203fd0a4ee811_1'].rails=[
  {pin:'VCC',ground:'GND',minimum:2.7,maximum:5.5}]
 guides['adafruit_9e6ef2fe37b0dc8cff1c4187a94c3787_1'].rails=[
  {pin:'VCC',ground:'GND',minimum:3,maximum:5}]
 guides['adafruit_6220ddee62398d885fd79aedffc82196_1'].rails=[
  {pin:'VCC',ground:'GND',minimum:3,maximum:5}]
 bindings['adafruit_e6170f79b5327d9a7ed4b993bd01d983_1']=[
  '1fd6fe5ad02c1ead18170963f52ed24f47af876b135701930f27ea02ec559ac0',['147e6c679418bf45']]
 guides['adafruit_e6170f79b5327d9a7ed4b993bd01d983_1']={
  name:'Adafruit MCP4725 Breakout Board - 12-Bit DAC',source:'https://learn.adafruit.com/mcp4725-12-bit-dac-tutorial/pinouts',
  voltage:[2.7,5.5],interfaces:['I2C'],rails:[{pin:'VDD',ground:'GND',minimum:2.7,maximum:5.5}],
  pins:{VDD:'Supply and DAC reference',GND:'Power and logic ground',SCL:'I2C clock',SDA:'I2C data',
   A0:'Address selection bit',VOUT:'Buffered analog output'},
  notes:['The DAC reference follows VDD. Output swing depends on load. Match the I2C pull-up voltage to the controller.']}
 const pca=guides['adafruit_85cecdd9791ec52b2a29adf1da2a7753_1']
 pca.voltageRole='Logic supply VCC, including I2C pull-ups'
 pca.rails=[{pin:'VCC',ground:'GND',minimum:3,maximum:5}]
 pca.separateRails=[{logic:'VCC',load:['PWRIN','5.0V']}]
 pca.extraFields={
  servoSupplyGuidance:{value:'5–6 V typical for servos; check the servo rating',
   ratingType:'application-guidance',condition:'V+ is optional and separate from VCC. Higher board voltages require compatible loads.'},
  pwmOutputLogic:{value:'Output logic follows VCC; 25 mA maximum per pin',
   ratingType:'board-guidance',condition:'The guide notes 220 Ω series resistors on PWM outputs.'}
 }
 const tca=guides['adafruit_6220ddee62398d885fd79aedffc82196_1']
 tca.i2cPins={sda:'INPUTSDA',scl:'INPUTSCL'}
 tca.addressStraps={bits:['A0','A1','A2'],high:'VCC',low:'GND',base:0x70}
 tca.extraFields={addressSelection:{value:'0x70–0x77 with A0, A1 and A2',
  ratingType:'board-guidance',condition:'Address pins default low. Tie to VIN for high.'}}
 const dac=guides['adafruit_e6170f79b5327d9a7ed4b993bd01d983_1']
   dac.address=0x62
 dac.addressStraps={bits:['A0'],high:'VDD',low:'GND',base:0x62}
 dac.extraFields={addressSelection:{value:'0x62 or 0x63',ratingType:'board-guidance',
  condition:'A0 high or the address jumper selects 0x63. Jumper state must be confirmed separately.'}}
 const rtcQt='adafruit_700d5a4a02a3a52cece25300cec6ed45_1'
 guides[rtcQt]={name:'Adafruit DS3231 STEMMA QT',
  source:'https://learn.adafruit.com/adafruit-ds3231-precision-rtc-breakout/pinouts',
  voltage:[2.3,5.5],voltageRole:'Main VCC; backup VBAT is checked separately',interfaces:['I2C'],address:0x68,
  pins:{VCC:'Main supply input',GND:'Power and logic ground',SCL:'I2C clock',SDA:'I2C data',
   VBAT:'Backup battery positive', '32KHZ':'32 kHz open-drain output',SQW:'Interrupt or square-wave output',
   '!RTC_RST':'Active-low reset'},rails:[{pin:'VCC',ground:'GND',minimum:2.3,maximum:5.5},
    {pin:'VBAT',ground:'GND',minimum:2.3,maximum:5.5}],
  notes:['Match the main supply to controller logic. Use a compatible backup cell.']}
 bindings[rtcQt]=['6a96544f6807d6b167e793f99e388207b8532b1305be74ea1e7096f0290616ca',['32322ad628f9d4a0']]
 const light=guides['adafruit_cc5b3ba21102141e0b29d49141454cc8_1']
 light.rails=[{pin:'VIN',ground:'GND',minimum:3.3,maximum:5}]
 light.voltageRole='Board VIN guidance; the sensor is powered by the on-board regulator.'
 const rtc=guides['adafruit_2733c17b59ee58d6fb19255d43d47d62_1']
 rtc.rails=[{pin:'VIN',ground:'GND',minimum:2.3,maximum:5.5},
  {pin:'BAT',ground:'GND',minimum:2.3,maximum:5.5}]
 rtc.voltageRole='Main supply VIN; backup supply BAT is checked separately'
 rtc.extraFields={backupSupply:{value:'2.3–5.5 V',ratingType:'recommended-operating',
  condition:'BAT is connected to the backup battery positive pad. Use a compatible battery.'},
  squareWaveOutput:{value:'Open drain',ratingType:'board-guidance',condition:'32K and SQW require pull-ups to read their outputs.'}}
 // These are IC limits. The pinned breakout PCB connects the exposed regulated
 // output to the IC supply. Never apply the IC limits directly to board VIN.
 const bme=guides['adafruit_136a07ae8aaf30250653a8807cd44496_1']
 const bosch='https://www.bosch-sensortec.com/media/boschsensortec/downloads/datasheets/bst-bme280-ds002.pdf#page=2'
 bme.rails.push({pin:'3.3V',ground:'GND',minimum:1.71,maximum:3.6,source:bosch})
 bme.manufacturerSpecs={
  dieIoSupply:{value:'1.2–3.6 V',ratingType:'recommended-operating',source:bosch,condition:'BME280 VDDIO at the IC.'},
  dieHumidityPressureTemperatureCurrent:{value:'3.6 µA at 1 Hz',ratingType:'typical',source:bosch,condition:'BME280 IC, humidity, pressure and temperature enabled. Board current is additional.'},
  dieInterfaceRates:{value:'I²C up to 3.4 MHz; SPI up to 10 MHz',ratingType:'device-guidance',source:bosch,condition:'IC limits. Board wiring and level shifters may impose lower limits.'}}
 const tof=guides['adafruit_f744bdce577b81d3e9eea180f60030cf_7']
 const st='https://www.st.com/resource/en/datasheet/vl53l0x.pdf#page=19'
 tof.rails.push({pin:'2.8V',ground:'GND',minimum:2.6,maximum:3.5,source:st})
 tof.manufacturerSpecs={
  dieSupplyAbsolute:{value:'−0.5 to 3.6 V',ratingType:'absolute-maximum',source:st,condition:'VL53L0X AVDD stress limits, not operating limits.'},
  dieIoAbsolute:{value:'−0.5 to 3.6 V',ratingType:'absolute-maximum',source:st,condition:'VL53L0X SCL, SDA, XSHUT and GPIO1 at the IC. Board level shifting may differ.'},
  dieIoModes:{value:'1.6–1.9 V standard; 2.6–3.5 V in 2V8 mode',ratingType:'recommended-operating',source:st,condition:'IC IOVDD. The 2V8 mode requires configuration; XSHUT high requires AVDD on.'},
  dieTemperature:{value:'−20 to 70 °C',ratingType:'recommended-operating',source:st,condition:'VL53L0X IC operating temperature.'}}
 const miniTft='adafruit_18b408b6e281d5087d000f80dab50556_7'
 const epaper='Adafruit-_ab6b07bd4f92b09f7ceef6e7d1176f23_1'
 guides[miniTft]={
  name:'Adafruit Mini TFT Display - 0.96in 160x80',
  source:'https://learn.adafruit.com/adafruit-mini-tft-0-dot-96-inch-180x60-breakout?view=all',
  voltage:[3,5],interfaces:['SPI'],
  pins:{VIN:'Board supply input','3.3V':'Regulated output',GND:'Power and signal ground',
   SCK:'SPI clock input',MISO:'SD card data output, 3.3 V logic',MOSI:'SPI data input',
   TFTCS:'Display chip select',TFTRST:'Display reset input',DC:'Display data or command select',
   SDCS:'SD card chip select',BACKLIGHT:'Backlight PWM control'},
  notes:['The TFT is write-only. MISO is used for the SD card.',
   'Display revisions can require different initialization code.'],
  spiSignals:{SCK:'spi-sck-in',MOSI:'spi-mosi-in',MISO:'spi-miso-out',TFTCS:'spi-cs-in',SDCS:'spi-cs-in'},
  requiredSpiSelects:[{signal:'SCK',select:'TFTCS'}],
  extraFields:{backlightCurrent:{value:'About 25 mA with full backlight',ratingType:'typical',
   condition:'Board current varies with backlight use. This is not a maximum rating.'},
   regulator:{value:'3.3 V, 150 mA onboard LDO',ratingType:'board-guidance',
    condition:'Regulator rating is not the available external load current.'}}
 }
 guides[epaper]={
  name:'Adafruit 2.13in eInk Breakout Rev D',
  source:'https://learn.adafruit.com/adafruit-2-13-eink-display-breakouts-and-featherwings?view=all',
  voltage:[3,5],interfaces:['SPI'],
  pins:{VIN:'Board supply input','3.3V':'Regulated output',GND:'Power and signal ground',
   SCLK:'SPI clock input',MISO:'SD or SRAM data output',MOSI:'SPI data input',
   DISPCS:'Display chip select',DC:'Display data or command select',SRAMCS:'SRAM chip select',
   SDCS:'SD card chip select',RESET:'Display reset input',BUSY:'Display busy output',ENABLE:'Regulator enable input, active high'},
  notes:['The display is write-only. MISO is used for SD and SRAM.',
   'Pulling ENABLE low removes power from the display, SRAM and SD card. Reinitialize after power returns.'],
  spiSignals:{SCLK:'spi-sck-in',MOSI:'spi-mosi-in',MISO:'spi-miso-out',
   DISPCS:'spi-cs-in',SRAMCS:'spi-cs-in',SDCS:'spi-cs-in'},
  requiredSpiSelects:[{signal:'SCLK',select:'DISPCS'}]
 }
 Object.assign(bindings,{
  [miniTft]:['6a0dc8f3dee97bf5350b2ce6a858e6da2c37579e91049961d859193cf7703e2a',['ec7efb71d6e30a49']],
  [epaper]:['b675022f4ed7f05246cea65234328a89a9a74143e258123744039db84eb97a4b',['810d3ef7e6a5fe0f']]
 })
 guides['adafruit_b21ee4c5056f980ff4c35523d2cbe416_1'].deviceLimits={
  source:'https://www.ti.com/lit/ds/symlink/ina219.pdf#page=4',
  supply:{pin:'VCC',ground:'GND',minimum:3,maximum:5.5},
  differential:{positive:'VIN+',negative:'VIN-',ground:'GND',
   commonModeMinimum:0,commonModeMaximum:26,absolutePinMinimum:-0.3,absolutePinMaximum:26,
   absoluteDifferentialMaximum:26}
 }
 function evidenceFor(profile){
  const guide=guides[profile?.variant]
  if(!guide||profile.name!==guide.name||profile.sourceReview||profile.assetStatus!=='source-backed-physical-artwork')return null
  const binding=bindings[profile.variant]
  if(!binding||profile.asset!=='/assets/parts/'+binding[0]+'.svg'||!binding[1].includes(profile.sourcePinSignature))return null
  const pads=profile.pads||[],labels=new Set(pads.map(p=>String(p.label).toUpperCase()))
  const aliases={'3.3V':'3.3V'}
  const expected=Object.keys(guide.pins)
  if(expected.some(label=>!labels.has(label))||[...labels].some(label=>!Object.hasOwn(guide.pins,label)&&!Object.hasOwn(aliases,label)))return null
  const source=guide.source
  const fields={
   ...(guide.voltage?{operatingVoltage:{value:guide.voltage.join('–')+' V',source,ratingType:'recommended-operating',condition:guide.voltageRole,normalized:{minimum:guide.voltage[0],typical:null,maximum:guide.voltage[1],unit:'V'}}}:{}),
   ...(guide.rails?{supplyRails:{value:guide.rails.map(r=>r.pin+': '+r.minimum+'–'+r.maximum+' V'),source}}:{}),
   interfaces:{value:guide.interfaces,source},
   pinFunctions:{value:Object.fromEntries(pads.map(p=>[p.id,guide.pins[String(p.label).toUpperCase()]])),source}
  }
  for(const [key,field] of Object.entries(guide.extraFields||{}))fields[key]={...field,source}
  for(const [key,field] of Object.entries(guide.manufacturerSpecs||{}))fields[key]=field
  const signalGuidance=Object.fromEntries(Object.entries(guide.signalGuidance||{}).flatMap(([label,spec])=>
   pads.filter(p=>String(p.label).toUpperCase()===label).map(p=>[p.id,{...spec,source}])) )
  if(Object.keys(signalGuidance).length)fields.boardSignalGuidance={source,ratingType:'board-guidance',
   value:Object.fromEntries(Object.entries(signalGuidance).map(([id,s])=>[pads.find(p=>p.id===id).label,s.description]))}
  if(guide.adcInputs){
   const a=guide.adcInputs
   fields.adcInputOperating={value:'GND to VDD',source:a.source,ratingType:'recommended-operating',condition:a.condition}
   fields.adcInputAbsolute={value:'GND − 0.3 V to VDD + 0.3 V',source:a.source,ratingType:'absolute-maximum',condition:a.condition}
   for(const [key,spec] of Object.entries(guide.dieSpecs||{})){
    fields[key]={...spec,source:guide.adcInputs.source.split('#')[0]+'#page='+
     (key==='adcDieSupplyCurrent'||key==='adcDieSampleRates'?6:4),
     condition:'TI IC specification. Breakout limits and total board current may differ.'}
   }
  }
  if(guide.deviceLimits){
   const d=guide.deviceLimits
   fields.dieSupply={value:'3–5.5 V',source:d.source,ratingType:'recommended-operating',
    condition:'TI INA219 VS limits. The breakout guide specifies 2.7–5.5 V.'}
   fields.senseCommonMode={value:'0–26 V',source:'https://www.ti.com/product/INA219',
    ratingType:'recommended-operating',condition:'Common-mode sense voltage relative to GND.'}
   fields.senseAbsolute={value:'−0.3 to 26 V per input; ±26 V differential',source:d.source,
    ratingType:'absolute-maximum',condition:'Stress limits do not establish functional operation.'}
  }
  const adcInputs=guide.adcInputs?{...guide.adcInputs,
   pinIds:pads.filter(p=>guide.adcInputs.labels.includes(String(p.label).toUpperCase())).map(p=>p.id),
   supplyId:pads.find(p=>String(p.label).toUpperCase()===guide.adcInputs.supply)?.id,
   groundId:pads.find(p=>String(p.label).toUpperCase()===guide.adcInputs.ground)?.id}:null
  const supplyRails=(guide.rails||[]).map(r=>({pinIds:pads.filter(p=>String(p.label).toUpperCase()===r.pin).map(p=>p.id),
   groundIds:pads.filter(p=>String(p.label).toUpperCase()===r.ground).map(p=>p.id),minimum:r.minimum,maximum:r.maximum,source:r.source||source}))
  const d=guide.deviceLimits,pinIds=label=>pads.filter(p=>String(p.label).toUpperCase()===label).map(p=>p.id)
  const pinId=label=>pinIds(label)[0]
  const separateRails=(guide.separateRails||[]).map(r=>({logicIds:pinIds(r.logic),
   loadIds:r.load.flatMap(pinIds),source}))
  const spiSignals=Object.fromEntries(Object.entries(guide.spiSignals||{}).flatMap(([label,role])=>
   pinIds(label).map(id=>[id,role])))
  const speakerOutput=guide.speakerOutput?{positiveIds:pinIds(guide.speakerOutput.positive),
   negativeIds:pinIds(guide.speakerOutput.negative),groundIds:pinIds(guide.speakerOutput.ground),source}:null
  const requiredSpiSelects=(guide.requiredSpiSelects||[]).map(r=>({signalIds:pinIds(r.signal),selectIds:pinIds(r.select),source}))
  if(d){
   const r=d.supply
   supplyRails.push({pinIds:pinIds(r.pin),groundIds:pinIds(r.ground),minimum:r.minimum,maximum:r.maximum,source:d.source})
  }
  const differentialInputs=d?{...d.differential,positiveId:pinId(d.differential.positive),
   negativeId:pinId(d.differential.negative),groundId:pinId(d.differential.ground),source:d.source,
   positiveIds:pinIds(d.differential.positive),negativeIds:pinIds(d.differential.negative),groundIds:pinIds(d.differential.ground),
   commonModeSource:'https://www.ti.com/product/INA219'}:null
  if(guide.controllerGpios)fields.controllerGpios={value:{...guide.controllerGpios},source:guide.controllerGpioSource,condition:'Arduino board aliases; other pin numbers are unverified.'}
  const digitalInputGuidance=guide.digitalInputGuidance&&guide.controllerGpios?{
   ...guide.digitalInputGuidance,
   pinIds:pads.filter(p=>{const gpio=guide.controllerGpios[String(p.label).toUpperCase()];return Number.isInteger(gpio)&&
    gpio>=guide.digitalInputGuidance.gpioRange[0]&&gpio<=guide.digitalInputGuidance.gpioRange[1]}).map(p=>p.id),
   supplyIds:pinIds(guide.digitalInputGuidance.supply),groundIds:pinIds(guide.digitalInputGuidance.ground)
  }:null
  if(digitalInputGuidance)fields.digitalInputGuidance={value:'RTC-domain digital inputs: VDD + 0.3 V high ceiling',
   source:digitalInputGuidance.source,ratingType:'recommended-operating',condition:digitalInputGuidance.condition}
  const boardProof=(typeof window!=='undefined'?window.CircuitMindBoardPinEvidence:null)
   ?.find(record=>record.variant===profile.variant&&record.name===profile.name)
  // These exact breakout variants already have pinned manufacturer PCB
  // revisions, source-matched terminals and complete guide bindings. Promote
  // them as board profiles while keeping unprovided IC/board limits unknown.
  // This is deliberately an allowlist: a family guide or shared artwork never
  // qualifies an unseen board automatically.
  const boardVerifiedVariants=new Set([
   'adafruit_136a07ae8aaf30250653a8807cd44496_1',
   'adafruit_f744bdce577b81d3e9eea180f60030cf_7',
   'adafruit_b5f9951570be0e9678775cd7193acf99_1',
   'adafruit_42d5b33c5bec07b4d095001feeca45a1_7',
   'adafruit_409e1e9f913c9d15a531c472d9dd409e_1',
   'adafruit_e6170f79b5327d9a7ed4b993bd01d983_1',
   'adafruit_6220ddee62398d885fd79aedffc82196_1',
   'adafruit_cc5b3ba21102141e0b29d49141454cc8_1'
  ])
  const boardVerified=Boolean(boardProof&&boardVerifiedVariants.has(profile.variant))
  const verification=boardVerified?{
   reviewed:true,scope:'manufacturer-board-profile',source:boardProof.source,
   revision:boardProof.revision,
   checks:{
    identity:{result:'verified',source,section:'exact breakout identity',detail:'Exact library variant matches the named manufacturer breakout guide.'},
    revision:{result:'verified',source:boardProof.source,section:'manufacturer PCB revision',detail:'Pinned manufacturer PCB revision '+boardProof.revision+' is bound to this exact variant.'},
    artwork:{result:'verified',source,section:'source artwork binding',detail:'Physical artwork and connector signature are bound to the exact imported variant.'},
    pinout:{result:'verified',source:boardProof.source,section:'manufacturer PCB terminals',detail:'Every displayed terminal matches the pinned manufacturer PCB pad evidence.'},
    operatingLimits:{result:'verified',source,section:'board operating guidance',detail:'Board supply range and interface guidance are documented by the manufacturer guide.'},
    absoluteLimits:{result:'not-applicable',source,section:'board absolute limits',detail:'The board guide does not publish complete assembled-board absolute limits.',reason:'Retained as unknown; IC absolute limits must be verified separately.'},
    current:{result:'not-applicable',source,section:'board current',detail:'No complete board-level current rating is claimed by the guide.',reason:'CircuitMind will keep actual load current and regulator capacity conditional.'},
    thermal:{result:'not-applicable',source,section:'board thermal limits',detail:'No complete board thermal model is published by the guide.',reason:'Thermal safety remains dependent on the actual load and enclosure.'},
    interfaces:{result:'verified',source,section:'documented interfaces',detail:'The guide identifies the exposed interfaces and their terminal roles.'},
    supportingCircuitry:{result:'verified',source:boardProof.source,section:'documented board circuitry',detail:'Pinned board power-path evidence records the documented onboard support circuitry.'}
   }
  }:null
  return {identity:profile.name,variant:profile.variant,source,sources:[...new Set([source,...Object.values(guide.manufacturerSpecs||{}).map(s=>s.source),...(guide.controllerGpioSource?[guide.controllerGpioSource]:[]),...(guide.adcInputs?[guide.adcInputs.source]:[]),...(digitalInputGuidance?[digitalInputGuidance.source]:[]),...(d?[d.source,'https://www.ti.com/product/INA219']:[])])],status:boardVerified?'verified':'partial',verification,fields,supplyRails,separateRails,adcInputs,differentialInputs,spiSignals,requiredSpiSelects,signalGuidance,digitalInputGuidance,speakerOutput,controllerTarget:guide.controllerTarget||null,
   i2cPins:guide.i2cPins||null,addressStraps:guide.addressStraps||null,
   conditions:guide.notes,conflicts:[],evidence:[],unknownFields:['complete board absolute limits','total board current','board thermal limits','physical revision'],
   document:{name:'Adafruit manufacturer pinout guide',variant:profile.variant},i2cDefaultAddress:guide.address??null}
 }
 const api={evidenceFor}
 if(typeof module!=='undefined')module.exports=api
 else window.CircuitMindModuleEvidence=api
})()
