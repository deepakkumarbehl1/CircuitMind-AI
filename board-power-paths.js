// Generated from pinned manufacturer PCB sources. Run node tools/build-board-power-paths.cjs --write
(function(root){const data=[
 {
  "name": "Adafruit PCF8523 STEMMA QT",
  "variant": "adafruit_9e6ef2fe37b0dc8cff1c4187a94c3787_1",
  "source": "https://github.com/adafruit/Adafruit-PCF8523-RTC-Breakout-PCB/blob/4ec7e14d667a2d075430da0980c35c4f049e860b/Adafrruit%20PCF8523%20QT.brd",
  "revision": "4ec7e14d667a2d075430da0980c35c4f049e860b",
  "sha256": "a6f25e971d63bde33f12b66a94beea01f11e71e8e2e6a7a73e8dded9f094eb5b",
  "parts": {
   "IC1": "RTC_PCF8523T",
   "R3": "1K"
  },
  "paths": [
   {
    "pads": [
     "JP2:1",
     "IC1:7"
    ],
    "net": "SQW"
   },
   {
    "pads": [
     "JP2:2",
     "IC1:5"
    ],
    "net": "SDA"
   },
   {
    "pads": [
     "JP2:3",
     "IC1:6"
    ],
    "net": "SCL"
   },
   {
    "pads": [
     "JP2:4",
     "IC1:4",
     "B1:-"
    ],
    "net": "GND"
   },
   {
    "pads": [
     "JP2:5",
     "R3:1"
    ],
    "net": "VCC"
   },
   {
    "pads": [
     "R3:2",
     "IC1:8"
    ],
    "net": "VDD"
   },
   {
    "pads": [
     "IC1:3",
     "B1:+$1"
    ],
    "net": "VBAT"
   }
  ],
  "isolated": [
   [
    "connector41",
    "connector40"
   ]
  ],
  "regulator": null,
  "regulatorLimits": null,
  "signalChannels": [],
  "directInterfaceLimits": [],
  "fixedInterfaceLimits": [],
  "shunts": [],
  "series": [
   "R3"
  ]
 },
 {
  "name": "Adafruit TCA9548A",
  "variant": "adafruit_6220ddee62398d885fd79aedffc82196_1",
  "source": "https://github.com/adafruit/Adafruit-TCA9548A-I2C-Multiplexer-PCB/blob/c5bdfe4c8e860cee7400539d6e45a235da7afcd2/Adafruit%20TCA9548A.brd",
  "revision": "c5bdfe4c8e860cee7400539d6e45a235da7afcd2",
  "sha256": "30daff5274a01c51231acf7d136e7b2792a78b3eded8966ac974686c0959cb44",
  "parts": {
   "U1": " TCA9548APWR"
  },
  "paths": [
   {
    "pads": [
     "JP3:1",
     "U1:24"
    ],
    "net": "VCC"
   },
   {
    "pads": [
     "JP3:2",
     "U1:12"
    ],
    "net": "GND"
   },
   {
    "pads": [
     "JP3:3",
     "U1:23"
    ],
    "net": "INPUTSDA"
   },
   {
    "pads": [
     "JP3:4",
     "U1:22"
    ],
    "net": "INPUTSCL"
   },
   {
    "pads": [
     "JP3:5",
     "U1:3"
    ],
    "net": "RESET"
   },
   {
    "pads": [
     "JP3:6",
     "U1:1"
    ],
    "net": "A0"
   },
   {
    "pads": [
     "JP3:7",
     "U1:2"
    ],
    "net": "A1"
   },
   {
    "pads": [
     "JP3:8",
     "U1:21"
    ],
    "net": "A2"
   },
   {
    "pads": [
     "JP3:9",
     "U1:4"
    ],
    "net": "0SDA"
   },
   {
    "pads": [
     "JP3:10",
     "U1:5"
    ],
    "net": "0SCL"
   },
   {
    "pads": [
     "JP3:11",
     "U1:6"
    ],
    "net": "1SDA"
   },
   {
    "pads": [
     "JP3:12",
     "U1:7"
    ],
    "net": "1SCL"
   },
   {
    "pads": [
     "JP1:1",
     "U1:8"
    ],
    "net": "2SDA"
   },
   {
    "pads": [
     "JP1:2",
     "U1:9"
    ],
    "net": "2SCL"
   },
   {
    "pads": [
     "JP1:3",
     "U1:10"
    ],
    "net": "3SDA"
   },
   {
    "pads": [
     "JP1:4",
     "U1:11"
    ],
    "net": "3SCL"
   },
   {
    "pads": [
     "JP1:5",
     "U1:13"
    ],
    "net": "4SDA"
   },
   {
    "pads": [
     "JP1:6",
     "U1:14"
    ],
    "net": "4SCL"
   },
   {
    "pads": [
     "JP1:7",
     "U1:15"
    ],
    "net": "5SDA"
   },
   {
    "pads": [
     "JP1:8",
     "U1:16"
    ],
    "net": "5SCL"
   },
   {
    "pads": [
     "JP1:9",
     "U1:17"
    ],
    "net": "6SDA"
   },
   {
    "pads": [
     "JP1:10",
     "U1:18"
    ],
    "net": "6SCL"
   },
   {
    "pads": [
     "JP1:11",
     "U1:19"
    ],
    "net": "7SDA"
   },
   {
    "pads": [
     "JP1:12",
     "U1:20"
    ],
    "net": "7SCL"
   }
  ],
  "isolated": [
   [
    "connector16",
    "connector17"
   ]
  ],
  "regulator": null,
  "regulatorLimits": null,
  "signalChannels": [],
  "directInterfaceLimits": [],
  "fixedInterfaceLimits": [],
  "shunts": [],
  "series": []
 },
 {
  "name": "Adafruit AHT20 Temperature and Humidity Sensor",
  "variant": "adafruit_873096366da6049bbe1203fd0a4ee811_1",
  "source": "https://github.com/adafruit/Adafruit-AHT20-PCB/blob/6188da253330968dfac1ca1ff0389cd8942c50bb/Adafruit%20AHT20%20Temperature%20%26%20Humidity.brd",
  "revision": "6188da253330968dfac1ca1ff0389cd8942c50bb",
  "sha256": "e62842f51add3bb27446ef5ceb85fb929e1063e842dc5c9f1e9974b1be3482d2",
  "parts": {
   "U1": "AHT20",
   "R1": "220"
  },
  "paths": [
   {
    "pads": [
     "JP2:1",
     "R1:1"
    ],
    "net": "VCC"
   },
   {
    "pads": [
     "R1:2",
     "U1:2"
    ],
    "net": "VDD"
   },
   {
    "pads": [
     "JP2:2",
     "U1:5"
    ],
    "net": "GND"
   },
   {
    "pads": [
     "JP2:3",
     "U1:3"
    ],
    "net": "SCL"
   },
   {
    "pads": [
     "JP2:4",
     "U1:4"
    ],
    "net": "SDA"
   }
  ],
  "isolated": [
   [
    "connector25",
    "connector26"
   ]
  ],
  "regulator": null,
  "regulatorLimits": null,
  "signalChannels": [],
  "directInterfaceLimits": [],
  "fixedInterfaceLimits": [],
  "shunts": [],
  "series": [
   "R1"
  ]
 },
 {
  "name": "Adafruit MCP4725 Breakout Board - 12-Bit DAC",
  "variant": "adafruit_e6170f79b5327d9a7ed4b993bd01d983_1",
  "source": "https://github.com/adafruit/Adafruit-MCP4725-PCB/blob/0c89d205fcd7d0a1269a4f57c5cdfa0ce09e54dd/Adafruit%20MCP4725%20QT.brd",
  "revision": "0c89d205fcd7d0a1269a4f57c5cdfa0ce09e54dd",
  "sha256": "01a40afc7aa2036c314f13f97608803270cc6a1aa06d7f1975aa6fd632bf4205",
  "parts": {
   "U1": "MCP4725A1T-E/CH"
  },
  "paths": [
   {
    "pads": [
     "JP1:1",
     "U1:3"
    ],
    "net": "VCC"
   },
   {
    "pads": [
     "JP1:2",
     "U1:2"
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
     "U1:4"
    ],
    "net": "SDA"
   },
   {
    "pads": [
     "JP1:5",
     "U1:6"
    ],
    "net": "A0"
   },
   {
    "pads": [
     "JP1:6",
     "U1:1"
    ],
    "net": "VOUT"
   }
  ],
  "isolated": [
   [
    "connector9",
    "connector10"
   ]
  ],
  "regulator": null,
  "regulatorLimits": null,
  "signalChannels": [],
  "directInterfaceLimits": [
   {
    "signalId": "connector11",
    "supplyId": "connector9",
    "groundId": "connector10",
    "dieSignal": "U1:5",
    "dieSupply": "U1:3",
    "minimumOffsetV": -0.3,
    "maximumOffsetV": 0.3,
    "source": "https://ww1.microchip.com/downloads/aemDocuments/documents/MSLD/ProductDocuments/DataSheets/MCP4725-Data-Sheet-20002039E.pdf#page=3"
   },
   {
    "signalId": "connector12",
    "supplyId": "connector9",
    "groundId": "connector10",
    "dieSignal": "U1:4",
    "dieSupply": "U1:3",
    "minimumOffsetV": -0.3,
    "maximumOffsetV": 0.3,
    "source": "https://ww1.microchip.com/downloads/aemDocuments/documents/MSLD/ProductDocuments/DataSheets/MCP4725-Data-Sheet-20002039E.pdf#page=3"
   },
   {
    "signalId": "connector13",
    "supplyId": "connector9",
    "groundId": "connector10",
    "dieSignal": "U1:6",
    "dieSupply": "U1:3",
    "minimumOffsetV": -0.3,
    "maximumOffsetV": 0.3,
    "source": "https://ww1.microchip.com/downloads/aemDocuments/documents/MSLD/ProductDocuments/DataSheets/MCP4725-Data-Sheet-20002039E.pdf#page=3"
   },
   {
    "signalId": "connector14",
    "supplyId": "connector9",
    "groundId": "connector10",
    "dieSignal": "U1:1",
    "dieSupply": "U1:3",
    "minimumOffsetV": -0.3,
    "maximumOffsetV": 0.3,
    "source": "https://ww1.microchip.com/downloads/aemDocuments/documents/MSLD/ProductDocuments/DataSheets/MCP4725-Data-Sheet-20002039E.pdf#page=3"
   }
  ],
  "fixedInterfaceLimits": [],
  "shunts": [],
  "series": []
 },
 {
  "name": "Adafruit SHT31-D Sensirion Temperature/Humidity Sensor",
  "variant": "adafruit_42d5b33c5bec07b4d095001feeca45a1_7",
  "source": "https://github.com/adafruit/Adafruit-SHT31-Sensor-Breakout-PCB/blob/00cb07abd32b2a1bcfb4534cd69d71cc91630a36/Adafruit%20SHT31%20Breakout.brd",
  "revision": "00cb07abd32b2a1bcfb4534cd69d71cc91630a36",
  "sha256": "3c7f62e74df3b687737d6e2e86026980d81d1e067e91f49a1f3d822fa5cd40df",
  "parts": {
   "U1": "SHT31-DIS"
  },
  "paths": [
   {
    "pads": [
     "JP2:1",
     "U1:5"
    ],
    "net": "VDD"
   },
   {
    "pads": [
     "JP2:2",
     "U1:7",
     "U1:8",
     "U1:THERMAL"
    ],
    "net": "GND"
   },
   {
    "pads": [
     "JP2:3",
     "U1:4"
    ],
    "net": "SCL"
   },
   {
    "pads": [
     "JP2:4",
     "U1:1"
    ],
    "net": "SDA"
   },
   {
    "pads": [
     "JP2:5",
     "U1:2"
    ],
    "net": "ADDR"
   },
   {
    "pads": [
     "JP2:6",
     "U1:6"
    ],
    "net": "RST"
   },
   {
    "pads": [
     "JP2:7",
     "U1:3"
    ],
    "net": "ALERT"
   }
  ],
  "isolated": [
   [
    "connector4",
    "connector5"
   ]
  ],
  "regulator": null,
  "regulatorLimits": null,
  "signalChannels": [],
  "directInterfaceLimits": [
   {
    "signalId": "connector6",
    "supplyId": "connector4",
    "groundId": "connector5",
    "dieSignal": "U1:4",
    "dieSupply": "U1:5",
    "minimumOffsetV": -0.3,
    "maximumOffsetV": 0.3,
    "source": "https://admin.sensirion.com/media/documents/213E6A3B/63A5A569/Datasheet_SHT3x_DIS.pdf#page=7",
    "operatingOffsetsV": [
     0,
     0
    ],
    "operatingSource": "https://admin.sensirion.com/media/documents/213E6A3B/63A5A569/Datasheet_SHT3x_DIS.pdf#page=3"
   },
   {
    "signalId": "connector7",
    "supplyId": "connector4",
    "groundId": "connector5",
    "dieSignal": "U1:1",
    "dieSupply": "U1:5",
    "minimumOffsetV": -0.3,
    "maximumOffsetV": 0.3,
    "source": "https://admin.sensirion.com/media/documents/213E6A3B/63A5A569/Datasheet_SHT3x_DIS.pdf#page=7",
    "operatingOffsetsV": [
     0,
     0
    ],
    "operatingSource": "https://admin.sensirion.com/media/documents/213E6A3B/63A5A569/Datasheet_SHT3x_DIS.pdf#page=3"
   },
   {
    "signalId": "connector8",
    "supplyId": "connector4",
    "groundId": "connector5",
    "dieSignal": "U1:2",
    "dieSupply": "U1:5",
    "minimumOffsetV": -0.3,
    "maximumOffsetV": 0.3,
    "source": "https://admin.sensirion.com/media/documents/213E6A3B/63A5A569/Datasheet_SHT3x_DIS.pdf#page=7",
    "operatingOffsetsV": [
     0,
     0
    ],
    "operatingSource": "https://admin.sensirion.com/media/documents/213E6A3B/63A5A569/Datasheet_SHT3x_DIS.pdf#page=3"
   },
   {
    "signalId": "connector9",
    "supplyId": "connector4",
    "groundId": "connector5",
    "dieSignal": "U1:6",
    "dieSupply": "U1:5",
    "minimumOffsetV": -0.3,
    "maximumOffsetV": 0.3,
    "source": "https://admin.sensirion.com/media/documents/213E6A3B/63A5A569/Datasheet_SHT3x_DIS.pdf#page=7",
    "operatingOffsetsV": [
     0,
     0
    ],
    "operatingSource": "https://admin.sensirion.com/media/documents/213E6A3B/63A5A569/Datasheet_SHT3x_DIS.pdf#page=3"
   },
   {
    "signalId": "connector10",
    "supplyId": "connector4",
    "groundId": "connector5",
    "dieSignal": "U1:3",
    "dieSupply": "U1:5",
    "minimumOffsetV": -0.3,
    "maximumOffsetV": 0.3,
    "source": "https://admin.sensirion.com/media/documents/213E6A3B/63A5A569/Datasheet_SHT3x_DIS.pdf#page=7",
    "operatingOffsetsV": [
     0,
     0
    ],
    "operatingSource": "https://admin.sensirion.com/media/documents/213E6A3B/63A5A569/Datasheet_SHT3x_DIS.pdf#page=3"
   }
  ],
  "fixedInterfaceLimits": [],
  "shunts": [],
  "series": []
 },
 {
  "name": "MCP9808 High Accuracy I2C Temperature Sensor",
  "variant": "adafruit_409e1e9f913c9d15a531c472d9dd409e_1",
  "source": "https://github.com/adafruit/Adafruit-MCP9808-Breakout-PCB/blob/5a46deacf915eeeb5fcafd82e214ce2bf4a464/Adafruit%20MCP9808%20Breakout.brd",
  "revision": "5a46deacf915eeeb5fcafd82e214ce2bf4a464",
  "sha256": "2ed6ac588b0bbcd22d981995c5f9434750fd8ae554fd5183d486db98a9abfc35",
  "parts": {
   "IC1": "MCP9808-E/MS"
  },
  "paths": [
   {
    "pads": [
     "JP2:1",
     "IC1:8"
    ],
    "net": "VDD"
   },
   {
    "pads": [
     "JP2:2",
     "IC1:4"
    ],
    "net": "GND"
   },
   {
    "pads": [
     "JP2:3",
     "IC1:2"
    ],
    "net": "SCL"
   },
   {
    "pads": [
     "JP2:4",
     "IC1:1"
    ],
    "net": "SDA"
   },
   {
    "pads": [
     "JP2:5",
     "IC1:3"
    ],
    "net": "ALERT"
   },
   {
    "pads": [
     "JP2:6",
     "IC1:7"
    ],
    "net": "A0"
   },
   {
    "pads": [
     "JP2:7",
     "IC1:6"
    ],
    "net": "A1"
   },
   {
    "pads": [
     "JP2:8",
     "IC1:5"
    ],
    "net": "A2"
   }
  ],
  "isolated": [
   [
    "connector17",
    "connector18"
   ]
  ],
  "regulator": null,
  "regulatorLimits": null,
  "signalChannels": [],
  "directInterfaceLimits": [
   {
    "signalId": "connector19",
    "supplyId": "connector17",
    "groundId": "connector18",
    "dieSignal": "IC1:2",
    "dieSupply": "IC1:8",
    "minimumOffsetV": -0.3,
    "maximumOffsetV": 0.3,
    "source": "https://ww1.microchip.com/downloads/aemDocuments/documents/OTH/ProductDocuments/DataSheets/MCP9808-0.5C-Maximum-Accuracy-Digital-Temperature-Sensor-Data-Sheet-DS20005095B.pdf#page=2",
    "operatingOffsetsV": [
     0,
     0
    ],
    "operatingSource": "https://ww1.microchip.com/downloads/aemDocuments/documents/OTH/ProductDocuments/DataSheets/MCP9808-0.5C-Maximum-Accuracy-Digital-Temperature-Sensor-Data-Sheet-DS20005095B.pdf#page=3"
   },
   {
    "signalId": "connector20",
    "supplyId": "connector17",
    "groundId": "connector18",
    "dieSignal": "IC1:1",
    "dieSupply": "IC1:8",
    "minimumOffsetV": -0.3,
    "maximumOffsetV": 0.3,
    "source": "https://ww1.microchip.com/downloads/aemDocuments/documents/OTH/ProductDocuments/DataSheets/MCP9808-0.5C-Maximum-Accuracy-Digital-Temperature-Sensor-Data-Sheet-DS20005095B.pdf#page=2",
    "operatingOffsetsV": [
     0,
     0
    ],
    "operatingSource": "https://ww1.microchip.com/downloads/aemDocuments/documents/OTH/ProductDocuments/DataSheets/MCP9808-0.5C-Maximum-Accuracy-Digital-Temperature-Sensor-Data-Sheet-DS20005095B.pdf#page=3"
   },
   {
    "signalId": "connector21",
    "supplyId": "connector17",
    "groundId": "connector18",
    "dieSignal": "IC1:3",
    "dieSupply": "IC1:8",
    "minimumOffsetV": -0.3,
    "maximumOffsetV": 0.3,
    "source": "https://ww1.microchip.com/downloads/aemDocuments/documents/OTH/ProductDocuments/DataSheets/MCP9808-0.5C-Maximum-Accuracy-Digital-Temperature-Sensor-Data-Sheet-DS20005095B.pdf#page=2",
    "operatingOffsetsV": [
     0,
     0
    ],
    "operatingSource": "https://ww1.microchip.com/downloads/aemDocuments/documents/OTH/ProductDocuments/DataSheets/MCP9808-0.5C-Maximum-Accuracy-Digital-Temperature-Sensor-Data-Sheet-DS20005095B.pdf#page=3"
   },
   {
    "signalId": "connector22",
    "supplyId": "connector17",
    "groundId": "connector18",
    "dieSignal": "IC1:7",
    "dieSupply": "IC1:8",
    "minimumOffsetV": -0.3,
    "maximumOffsetV": 0.3,
    "source": "https://ww1.microchip.com/downloads/aemDocuments/documents/OTH/ProductDocuments/DataSheets/MCP9808-0.5C-Maximum-Accuracy-Digital-Temperature-Sensor-Data-Sheet-DS20005095B.pdf#page=2",
    "operatingOffsetsV": [
     0,
     0
    ],
    "operatingSource": "https://ww1.microchip.com/downloads/aemDocuments/documents/OTH/ProductDocuments/DataSheets/MCP9808-0.5C-Maximum-Accuracy-Digital-Temperature-Sensor-Data-Sheet-DS20005095B.pdf#page=3"
   },
   {
    "signalId": "connector23",
    "supplyId": "connector17",
    "groundId": "connector18",
    "dieSignal": "IC1:6",
    "dieSupply": "IC1:8",
    "minimumOffsetV": -0.3,
    "maximumOffsetV": 0.3,
    "source": "https://ww1.microchip.com/downloads/aemDocuments/documents/OTH/ProductDocuments/DataSheets/MCP9808-0.5C-Maximum-Accuracy-Digital-Temperature-Sensor-Data-Sheet-DS20005095B.pdf#page=2",
    "operatingOffsetsV": [
     0,
     0
    ],
    "operatingSource": "https://ww1.microchip.com/downloads/aemDocuments/documents/OTH/ProductDocuments/DataSheets/MCP9808-0.5C-Maximum-Accuracy-Digital-Temperature-Sensor-Data-Sheet-DS20005095B.pdf#page=3"
   },
   {
    "signalId": "connector24",
    "supplyId": "connector17",
    "groundId": "connector18",
    "dieSignal": "IC1:5",
    "dieSupply": "IC1:8",
    "minimumOffsetV": -0.3,
    "maximumOffsetV": 0.3,
    "source": "https://ww1.microchip.com/downloads/aemDocuments/documents/OTH/ProductDocuments/DataSheets/MCP9808-0.5C-Maximum-Accuracy-Digital-Temperature-Sensor-Data-Sheet-DS20005095B.pdf#page=2",
    "operatingOffsetsV": [
     0,
     0
    ],
    "operatingSource": "https://ww1.microchip.com/downloads/aemDocuments/documents/OTH/ProductDocuments/DataSheets/MCP9808-0.5C-Maximum-Accuracy-Digital-Temperature-Sensor-Data-Sheet-DS20005095B.pdf#page=3"
   }
  ],
  "fixedInterfaceLimits": [],
  "shunts": [],
  "series": []
 },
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
