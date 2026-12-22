// Generated from pinned manufacturer PCB sources. Run node tools/build-board-power-paths.cjs --write
(function(root){const data=[
 {
  "name": "Adafruit BME280",
  "variant": "adafruit_136a07ae8aaf30250653a8807cd44496_1",
  "source": "https://github.com/adafruit/Adafruit-BME280-Breakout-PCB/blob/93e2b97928ba906ba19b265e9f2d0024d29472f0/Adafruit%20BME280.brd",
  "revision": "93e2b97928ba906ba19b265e9f2d0024d29472f0",
  "sha256": "63b1e8a9b0b54b5bc9d352977e5ebe291e6f45c6409181c8db318636447edf64",
  "parts": {
   "U1": "BME280",
   "U2": "MIC5225-3.3"
  },
  "paths": [
   {
    "pads": [
     "JP2:1",
     "U2:1"
    ],
    "net": "5.0V"
   },
   {
    "pads": [
     "U2:5",
     "U1:6",
     "U1:8",
     "JP2:2"
    ],
    "net": "3.3V"
   },
   {
    "pads": [
     "JP2:3",
     "U2:2",
     "U1:1",
     "U1:7"
    ],
    "net": "GND"
   }
  ],
  "isolated": [
   [
    "connector6",
    "connector7",
    "connector8"
   ]
  ],
  "regulator": "MIC5225-3.3",
  "regulatorLimits": {
   "inputId": "connector6",
   "outputId": "connector7",
   "groundId": "connector8",
   "nominalOutputV": 3.3,
   "inputMinimumV": 2.3,
   "inputMaximumV": 16,
   "outputCurrentMaximumA": 0.15,
   "dropoutMaximumAt150mAV": 0.45,
   "junctionMaximumC": 125,
   "referenceThetaCPerW": 235,
   "internalSupplyRequirements": [
    {
     "part": "U1",
     "supplyPads": [
      "6",
      "8"
     ],
     "groundPads": [
      "1",
      "7"
     ],
     "minimumV": 1.71,
     "maximumV": 3.6,
     "source": "https://www.bosch-sensortec.com/media/boschsensortec/downloads/datasheets/bst-bme280-ds002.pdf#page=3",
     "condition": "BME280 VDD 1.71–3.6 V and VDDIO 1.2–3.6 V. Both supply pads share the regulator output; the intersection is 1.71–3.6 V."
    }
   ],
   "outputCapacitors": [
    {
     "name": "C3",
     "value": "10uF",
     "capacitanceF": 0.000009999999999999999
    }
   ],
   "outputCapacitorGuidance": {
    "minimumF": 0.000001,
    "source": "https://ww1.microchip.com/downloads/aemDocuments/documents/APID/ProductDocuments/DataSheets/MIC5225-Ultra-Low-Quiescent-Current-150mA-MicroCap-Low-Dropout-Regulator-DS20006683.pdf#page=9"
   },
   "externalOutputGuidance": {
    "maximumA": 0.1,
    "source": "https://learn.adafruit.com/adafruit-bme280-humidity-barometric-pressure-temperature-sensor-breakout/pinouts",
    "condition": "Adafruit specifies up to 100 mA from 3Vo. Total regulator load and thermal headroom must also be checked."
   },
   "source": "https://ww1.microchip.com/downloads/aemDocuments/documents/APID/ProductDocuments/DataSheets/MIC5225-Ultra-Low-Quiescent-Current-150mA-MicroCap-Low-Dropout-Regulator-DS20006683.pdf#page=4",
   "thermalSource": "https://ww1.microchip.com/downloads/aemDocuments/documents/APID/ProductDocuments/DataSheets/MIC5225-Ultra-Low-Quiescent-Current-150mA-MicroCap-Low-Dropout-Regulator-DS20006683.pdf#page=9"
  },
  "signalChannels": [
   {
    "role": "SCL",
    "externalId": "connector9",
    "transistor": "Q3",
    "package": "SOT23-WIDE",
    "sensorPads": [
     "4"
    ],
    "gateNet": "3.3V",
    "lowNet": "SCK_3V",
    "highNet": "SCK/SCL_5V",
    "lowPullups": [
     {
      "name": "R2",
      "resistanceOhm": 10000
     }
    ],
    "highPullups": [
     {
      "name": "R7",
      "resistanceOhm": 10000
     }
    ]
   },
   {
    "role": "SDA",
    "externalId": "connector11",
    "transistor": "Q4",
    "package": "SOT23-WIDE",
    "sensorPads": [
     "3"
    ],
    "gateNet": "3.3V",
    "lowNet": "SDI_3V",
    "highNet": "SDI/SDA_5V",
    "lowPullups": [
     {
      "name": "R1",
      "resistanceOhm": 10000
     }
    ],
    "highPullups": [
     {
      "name": "R8",
      "resistanceOhm": 10000
     }
    ]
   }
  ],
  "directInterfaceLimits": [
   {
    "signalId": "connector10",
    "supplyId": "connector7",
    "groundId": "connector8",
    "dieSignal": "U1:5",
    "dieSupply": "U1:6",
    "minimumOffsetV": -0.3,
    "maximumOffsetV": 0.3,
    "source": "https://www.bosch-sensortec.com/media/boschsensortec/downloads/datasheets/bst-bme280-ds002.pdf#page=13"
   }
  ],
  "fixedInterfaceLimits": [],
  "shunts": [],
  "series": []
 },
 {
  "name": "Adafruit VL53L0X Time of Flight Distance Sensor",
  "variant": "adafruit_f744bdce577b81d3e9eea180f60030cf_7",
  "source": "https://github.com/adafruit/Adafruit-VL53L0X-ToF-Distance-Sensor-PCB/blob/1ef873512150740edc9798f90028facfa35fd81f/Adafruit%20VL53L0X.brd",
  "revision": "1ef873512150740edc9798f90028facfa35fd81f",
  "sha256": "1e1f41d7ce8e7c7cf1ce9f71684186378fff93980b69399ed1486062f2738f14",
  "parts": {
   "U1": "VL53L0X",
   "U2": "MIC5225_2.8V"
  },
  "paths": [
   {
    "pads": [
     "JP1:1",
     "U2:1",
     "U2:3"
    ],
    "net": "VIN"
   },
   {
    "pads": [
     "U2:5",
     "U1:1",
     "U1:11",
     "JP1:2"
    ],
    "net": "2.8V"
   },
   {
    "pads": [
     "JP1:3",
     "U2:2",
     "U1:2",
     "U1:3",
     "U1:4",
     "U1:6",
     "U1:12"
    ],
    "net": "GND"
   }
  ],
  "isolated": [
   [
    "connector10",
    "connector11",
    "connector12"
   ]
  ],
  "regulator": "MIC5225-2.8",
  "regulatorLimits": {
   "inputId": "connector10",
   "outputId": "connector11",
   "groundId": "connector12",
   "nominalOutputV": 2.8,
   "inputMinimumV": 2.3,
   "inputMaximumV": 16,
   "outputCurrentMaximumA": 0.15,
   "dropoutMaximumAt150mAV": 0.45,
   "junctionMaximumC": 125,
   "referenceThetaCPerW": 235,
   "internalSupplyRequirements": [
    {
     "part": "U1",
     "supplyPads": [
      "1",
      "11"
     ],
     "groundPads": [
      "2",
      "3",
      "4",
      "6",
      "12"
     ],
     "minimumV": 2.6,
     "maximumV": 3.5,
     "source": "https://www.st.com/resource/en/datasheet/vl53l0x.pdf#page=19",
     "condition": "ST table 8: AVDD operating range 2.6–3.5 V. AVDDVCSEL connects to main supply per table 3. I/O mode limits remain separate."
    }
   ],
   "outputCapacitors": [
    {
     "name": "C2",
     "value": "10µF",
     "capacitanceF": 0.000009999999999999999
    },
    {
     "name": "C3",
     "value": "0.1uF",
     "capacitanceF": 1e-7
    }
   ],
   "outputCapacitorGuidance": {
    "minimumF": 0.000001,
    "source": "https://ww1.microchip.com/downloads/aemDocuments/documents/APID/ProductDocuments/DataSheets/MIC5225-Ultra-Low-Quiescent-Current-150mA-MicroCap-Low-Dropout-Regulator-DS20006683.pdf#page=9"
   },
   "source": "https://ww1.microchip.com/downloads/aemDocuments/documents/APID/ProductDocuments/DataSheets/MIC5225-Ultra-Low-Quiescent-Current-150mA-MicroCap-Low-Dropout-Regulator-DS20006683.pdf#page=4",
   "thermalSource": "https://ww1.microchip.com/downloads/aemDocuments/documents/APID/ProductDocuments/DataSheets/MIC5225-Ultra-Low-Quiescent-Current-150mA-MicroCap-Low-Dropout-Regulator-DS20006683.pdf#page=9"
  },
  "signalChannels": [
   {
    "role": "SDA",
    "externalId": "connector16",
    "transistor": "Q1",
    "package": "SOT23-WIDE",
    "sensorPads": [
     "9"
    ],
    "gateNet": "2.8V",
    "lowNet": "SDA_2.8V",
    "highNet": "SDA",
    "lowPullups": [
     {
      "name": "R1",
      "resistanceOhm": 10000
     }
    ],
    "highPullups": [
     {
      "name": "R3",
      "resistanceOhm": 10000
     }
    ]
   },
   {
    "role": "SCL",
    "externalId": "connector15",
    "transistor": "Q2",
    "package": "SOT23-WIDE",
    "sensorPads": [
     "10"
    ],
    "gateNet": "2.8V",
    "lowNet": "SCL_2.8V",
    "highNet": "SCL",
    "lowPullups": [
     {
      "name": "R2",
      "resistanceOhm": 10000
     }
    ],
    "highPullups": [
     {
      "name": "R4",
      "resistanceOhm": 10000
     }
    ]
   }
  ],
  "directInterfaceLimits": [],
  "fixedInterfaceLimits": [
   {
    "signalId": "connector13",
    "groundId": "connector12",
    "dieSignal": "U1:7",
    "minimumV": -0.5,
    "maximumV": 3.6,
    "source": "https://www.st.com/resource/en/datasheet/vl53l0x.pdf#page=19"
   }
  ],
  "shunts": [],
  "series": []
 },
 {
  "name": "Adafruit DS3231 STEMMA QT",
  "variant": "adafruit_700d5a4a02a3a52cece25300cec6ed45_1",
  "source": "https://github.com/adafruit/Adafruit-DS3231-Precision-RTC-Breakout-PCB/blob/1d60495b54bd6ff8fa4d5acca7a6e1c1a317cfe1/Adafruit%20DS3231%20STEMMA%20QT.brd",
  "revision": "1d60495b54bd6ff8fa4d5acca7a6e1c1a317cfe1",
  "sha256": "01c08bf96b77df0f2d026300c720540c41a7fdcb7ada94f49740bf9476c94a7d",
  "parts": {
   "IC2": "DS3231/SO",
   "B1": "CR1220"
  },
  "paths": [
   {
    "pads": [
     "JP1:1",
     "IC2:2"
    ],
    "net": "VCC"
   },
   {
    "pads": [
     "JP1:2",
     "IC2:13",
     "B1:-"
    ],
    "net": "GND"
   },
   {
    "pads": [
     "JP1:3",
     "IC2:16"
    ],
    "net": "SCL"
   },
   {
    "pads": [
     "JP1:4",
     "IC2:15"
    ],
    "net": "SDA"
   },
   {
    "pads": [
     "JP1:5",
     "IC2:14",
     "B1:+$1"
    ],
    "net": "VBAT"
   },
   {
    "pads": [
     "JP1:6",
     "IC2:1"
    ],
    "net": "32KHZ"
   },
   {
    "pads": [
     "JP1:7",
     "IC2:3"
    ],
    "net": "SQW"
   },
   {
    "pads": [
     "JP1:8",
     "IC2:4"
    ],
    "net": "!RTC_RST"
   }
  ],
  "isolated": [
   [
    "connector41",
    "connector42"
   ]
  ],
  "regulator": null,
  "regulatorLimits": null,
  "signalChannels": [],
  "directInterfaceLimits": [],
  "fixedInterfaceLimits": [
   {
    "signalId": "connector43",
    "groundId": "connector42",
    "dieSignal": "IC2:16",
    "minimumV": -0.3,
    "maximumV": 6,
    "source": "https://www.analog.com/media/en/technical-documentation/data-sheets/ds3231.pdf#page=2"
   },
   {
    "signalId": "connector44",
    "groundId": "connector42",
    "dieSignal": "IC2:15",
    "minimumV": -0.3,
    "maximumV": 6,
    "source": "https://www.analog.com/media/en/technical-documentation/data-sheets/ds3231.pdf#page=2"
   },
   {
    "signalId": "connector46",
    "groundId": "connector42",
    "dieSignal": "IC2:1",
    "minimumV": -0.3,
    "maximumV": 6,
    "source": "https://www.analog.com/media/en/technical-documentation/data-sheets/ds3231.pdf#page=2"
   },
   {
    "signalId": "connector47",
    "groundId": "connector42",
    "dieSignal": "IC2:3",
    "minimumV": -0.3,
    "maximumV": 6,
    "source": "https://www.analog.com/media/en/technical-documentation/data-sheets/ds3231.pdf#page=2"
   },
   {
    "signalId": "connector48",
    "groundId": "connector42",
    "dieSignal": "IC2:4",
    "minimumV": -0.3,
    "maximumV": 6,
    "source": "https://www.analog.com/media/en/technical-documentation/data-sheets/ds3231.pdf#page=2"
   }
  ],
  "shunts": [],
  "series": []
 },
 {
  "name": "Adafruit TSL2561",
  "variant": "adafruit_cc5b3ba21102141e0b29d49141454cc8_1",
  "source": "https://github.com/adafruit/TSL2561-breakout-board-PCB/blob/d949119f096adcdd69122fa0ae8a410190f3239d/TSL2561_5V_REV-A.brd",
  "revision": "d949119f096adcdd69122fa0ae8a410190f3239d",
  "sha256": "7b58e07b516ff58216e4a6e0be0a8f03706f08fb1bcd988d6525091bd79e2103",
  "parts": {
   "U1": null,
   "U2": "MIC5225-3.3",
   "Q1": "BSS138",
   "Q2": "BSS138"
  },
  "paths": [
   {
    "pads": [
     "JP1:1",
     "U2:1",
     "U2:3"
    ],
    "net": "VIN"
   },
   {
    "pads": [
     "U2:5",
     "U1:VDD",
     "JP1:3"
    ],
    "net": "3.3V"
   },
   {
    "pads": [
     "JP1:2",
     "U2:2",
     "U1:VSS"
    ],
    "net": "GND"
   },
   {
    "pads": [
     "JP1:5",
     "U1:INT"
    ],
    "net": "INT"
   }
  ],
  "isolated": [
   [
    "connector6",
    "connector7",
    "connector8"
   ]
  ],
  "regulator": "MIC5225-3.3",
  "regulatorLimits": {
   "inputId": "connector6",
   "outputId": "connector8",
   "groundId": "connector7",
   "nominalOutputV": 3.3,
   "inputMinimumV": 2.3,
   "inputMaximumV": 16,
   "outputCurrentMaximumA": 0.15,
   "dropoutMaximumAt150mAV": 0.45,
   "junctionMaximumC": 125,
   "referenceThetaCPerW": 235,
   "internalSupplyRequirements": [
    {
     "part": "U1",
     "supplyPads": [
      "VDD"
     ],
     "groundPads": [
      "VSS"
     ],
     "minimumV": 2.7,
     "maximumV": 3.6,
     "source": "https://look.ams-osram.com/m/6ecb086edd840d9f/original/TSL2561-DS000110.pdf#page=8",
     "condition": "TSL2561 recommended supply range. Board VIN passes through the regulator."
    }
   ],
   "outputCapacitors": [
    {
     "name": "C3",
     "value": "10uF",
     "capacitanceF": 0.000009999999999999999
    }
   ],
   "outputCapacitorGuidance": {
    "minimumF": 0.000001,
    "source": "https://ww1.microchip.com/downloads/aemDocuments/documents/APID/ProductDocuments/DataSheets/MIC5225-Ultra-Low-Quiescent-Current-150mA-MicroCap-Low-Dropout-Regulator-DS20006683.pdf#page=9"
   },
   "source": "https://ww1.microchip.com/downloads/aemDocuments/documents/APID/ProductDocuments/DataSheets/MIC5225-Ultra-Low-Quiescent-Current-150mA-MicroCap-Low-Dropout-Regulator-DS20006683.pdf#page=4",
   "thermalSource": "https://ww1.microchip.com/downloads/aemDocuments/documents/APID/ProductDocuments/DataSheets/MIC5225-Ultra-Low-Quiescent-Current-150mA-MicroCap-Low-Dropout-Regulator-DS20006683.pdf#page=9"
  },
  "signalChannels": [
   {
    "role": "SDA",
    "externalId": "connector11",
    "transistor": "Q1",
    "package": "SOT23-WIDE",
    "sensorPads": [
     "DATA"
    ],
    "gateNet": "3.3V",
    "lowNet": "SDA",
    "highNet": "SDA_5V",
    "lowPullups": [
     {
      "name": "R2",
      "resistanceOhm": 10000
     }
    ],
    "highPullups": [
     {
      "name": "R4",
      "resistanceOhm": 10000
     }
    ]
   },
   {
    "role": "SCL",
    "externalId": "connector12",
    "transistor": "Q2",
    "package": "SOT23-WIDE",
    "sensorPads": [
     "CLK"
    ],
    "gateNet": "3.3V",
    "lowNet": "SCL",
    "highNet": "SCL_5V",
    "lowPullups": [
     {
      "name": "R3",
      "resistanceOhm": 10000
     }
    ],
    "highPullups": [
     {
      "name": "R5",
      "resistanceOhm": 10000
     }
    ]
   }
  ],
  "directInterfaceLimits": [],
  "fixedInterfaceLimits": [
   {
    "signalId": "connector10",
    "groundId": "connector7",
    "dieSignal": "U1:INT",
    "minimumV": -0.5,
    "maximumV": 3.8,
    "source": "https://look.ams-osram.com/m/6ecb086edd840d9f/original/TSL2561-DS000110.pdf#page=7"
   }
  ],
  "shunts": [],
  "series": []
 },
 {
  "name": "Adafruit INA219",
  "variant": "adafruit_b21ee4c5056f980ff4c35523d2cbe416_1",
  "source": "https://github.com/adafruit/Adafruit-INA219-Current-Sensor-PCB/blob/f7ef6a540648572549d64ff2b9b1932f17173e40/Adafruit%20INA219%20STEMMA%20QT.brd",
  "revision": "f7ef6a540648572549d64ff2b9b1932f17173e40",
  "sha256": "2a114d101bf924a550649b8eadee45d16584debab93e88410f6f2ab86a05fb45",
  "parts": {
   "U1": "INA219BIDCNT",
   "R5": "0.1/1% (PT2512FK-070R1L)"
  },
  "paths": [
   {
    "pads": [
     "JP1:1",
     "U1:4"
    ],
    "net": "VCC"
   },
   {
    "pads": [
     "JP1:2",
     "U1:3"
    ],
    "net": "GND"
   },
   {
    "pads": [
     "JP1:3",
     "U1:5"
    ],
    "net": "SCL"
   },
   {
    "pads": [
     "JP1:4",
     "U1:6"
    ],
    "net": "SDA"
   },
   {
    "pads": [
     "JP1:5",
     "U1:2",
     "R5:1",
     "J1:1"
    ],
    "net": "VIN-"
   },
   {
    "pads": [
     "JP1:6",
     "U1:1",
     "R5:2",
     "J1:2"
    ],
    "net": "VIN+"
   }
  ],
  "isolated": [
   [
    "connector27",
    "connector28"
   ]
  ],
  "regulator": null,
  "regulatorLimits": null,
  "signalChannels": [],
  "directInterfaceLimits": [
   {
    "signalId": "connector29",
    "supplyId": "connector27",
    "groundId": "connector28",
    "dieSignal": "U1:5",
    "dieSupply": "U1:4",
    "minimumOffsetV": -0.3,
    "maximumOffsetV": 0.3,
    "source": "https://www.ti.com/lit/ds/symlink/ina219.pdf#page=4"
   }
  ],
  "fixedInterfaceLimits": [
   {
    "signalId": "connector30",
    "groundId": "connector28",
    "dieSignal": "U1:6",
    "minimumV": -0.3,
    "maximumV": 6,
    "source": "https://www.ti.com/lit/ds/symlink/ina219.pdf#page=4"
   }
  ],
  "shunts": [
   {
    "part": "R5",
    "terminalIds": [
     "connector32",
     "connector31"
    ],
    "source": "https://github.com/adafruit/Adafruit-INA219-Current-Sensor-PCB/blob/f7ef6a540648572549d64ff2b9b1932f17173e40/README.md"
   }
  ],
  "series": [
   "R5"
  ]
 },
 {
  "name": "Adafruit ADS1115 16Bit I2C ADC",
  "variant": "adafruit_b5f9951570be0e9678775cd7193acf99_1",
  "source": "https://github.com/adafruit/ADS1X15-Breakout-Board-PCBs/blob/5aa7dbfdd92692a7751740b0f622606c2ff9ca55/Adafruit_ADS1115_16Bit_I2C_ADC.brd",
  "revision": "5aa7dbfdd92692a7751740b0f622606c2ff9ca55",
  "sha256": "e19603443535fb9a989f4caa97034500353cf259599081b7bb3c008128a8e6fa",
  "parts": {
   "U1": "ADS1115IDGST",
   "FB1": "MMZ2012Y152B",
   "FB2": "MMZ2012Y152B"
  },
  "paths": [
   {
    "pads": [
     "JP1:10",
     "FB1:1"
    ],
    "net": "N$1"
   },
   {
    "pads": [
     "FB1:2",
     "U1:8"
    ],
    "net": "VDD"
   },
   {
    "pads": [
     "JP1:9",
     "FB2:1"
    ],
    "net": "N$2"
   },
   {
    "pads": [
     "FB2:2",
     "U1:3"
    ],
    "net": "GND"
   }
  ],
  "isolated": [
   [
    "connector19",
    "connector18"
   ]
  ],
  "regulator": null,
  "regulatorLimits": null,
  "signalChannels": [],
  "directInterfaceLimits": [
   {
    "signalId": "connector10",
    "supplyId": "connector19",
    "groundId": "connector18",
    "dieSignal": "U1:7",
    "dieSupply": "U1:8",
    "minimumOffsetV": -0.3,
    "maximumOffsetV": 0.3,
    "source": "https://www.ti.com/lit/ds/symlink/ads1115.pdf#page=4",
    "operatingOffsetsV": [
     0,
     0
    ],
    "operatingSource": "https://www.ti.com/lit/ds/symlink/ads1115.pdf#page=5",
    "railBasis": "external-series-ferrites",
    "seriesParts": [
     "FB1",
     "FB2"
    ]
   },
   {
    "signalId": "connector11",
    "supplyId": "connector19",
    "groundId": "connector18",
    "dieSignal": "U1:6",
    "dieSupply": "U1:8",
    "minimumOffsetV": -0.3,
    "maximumOffsetV": 0.3,
    "source": "https://www.ti.com/lit/ds/symlink/ads1115.pdf#page=4",
    "operatingOffsetsV": [
     0,
     0
    ],
    "operatingSource": "https://www.ti.com/lit/ds/symlink/ads1115.pdf#page=5",
    "railBasis": "external-series-ferrites",
    "seriesParts": [
     "FB1",
     "FB2"
    ]
   },
   {
    "signalId": "connector12",
    "supplyId": "connector19",
    "groundId": "connector18",
    "dieSignal": "U1:5",
    "dieSupply": "U1:8",
    "minimumOffsetV": -0.3,
    "maximumOffsetV": 0.3,
    "source": "https://www.ti.com/lit/ds/symlink/ads1115.pdf#page=4",
    "operatingOffsetsV": [
     0,
     0
    ],
    "operatingSource": "https://www.ti.com/lit/ds/symlink/ads1115.pdf#page=5",
    "railBasis": "external-series-ferrites",
    "seriesParts": [
     "FB1",
     "FB2"
    ]
   },
   {
    "signalId": "connector13",
    "supplyId": "connector19",
    "groundId": "connector18",
    "dieSignal": "U1:4",
    "dieSupply": "U1:8",
    "minimumOffsetV": -0.3,
    "maximumOffsetV": 0.3,
    "source": "https://www.ti.com/lit/ds/symlink/ads1115.pdf#page=4",
    "operatingOffsetsV": [
     0,
     0
    ],
    "operatingSource": "https://www.ti.com/lit/ds/symlink/ads1115.pdf#page=5",
    "railBasis": "external-series-ferrites",
    "seriesParts": [
     "FB1",
     "FB2"
    ]
   }
  ],
  "fixedInterfaceLimits": [
   {
    "signalId": "connector14",
    "groundId": "connector18",
    "dieSignal": "U1:2",
    "minimumV": -0.3,
    "maximumV": 5.5,
    "source": "https://www.ti.com/lit/ds/symlink/ads1115.pdf#page=4",
    "groundSeries": "FB2",
    "railBasis": "external-series-ferrite"
   },
   {
    "signalId": "connector15",
    "groundId": "connector18",
    "dieSignal": "U1:1",
    "minimumV": -0.3,
    "maximumV": 5.5,
    "source": "https://www.ti.com/lit/ds/symlink/ads1115.pdf#page=4",
    "groundSeries": "FB2",
    "railBasis": "external-series-ferrite"
   },
   {
    "signalId": "connector16",
    "groundId": "connector18",
    "dieSignal": "U1:9",
    "minimumV": -0.3,
    "maximumV": 5.5,
    "source": "https://www.ti.com/lit/ds/symlink/ads1115.pdf#page=4",
    "groundSeries": "FB2",
    "railBasis": "external-series-ferrite"
   },
   {
    "signalId": "connector17",
    "groundId": "connector18",
    "dieSignal": "U1:10",
    "minimumV": -0.3,
    "maximumV": 5.5,
    "source": "https://www.ti.com/lit/ds/symlink/ads1115.pdf#page=4",
    "groundSeries": "FB2",
    "railBasis": "external-series-ferrite"
   }
  ],
  "shunts": [],
  "series": [
   "FB1",
   "FB2"
  ]
 }
];if(typeof module!=='undefined')module.exports=data;else root.CircuitMindBoardPowerPaths=data})(typeof window!=='undefined'?window:globalThis)
