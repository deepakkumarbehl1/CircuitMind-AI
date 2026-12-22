// Generated from pinned manufacturer board designs; see board-sources for licenses and attribution.
(function(){const models=[
  {
    "name": "Adafruit ADS1115 16Bit I2C ADC",
    "variant": "adafruit_b5f9951570be0e9678775cd7193acf99_1",
    "source": "https://github.com/adafruit/ADS1X15-Breakout-Board-PCBs/blob/5aa7dbfdd92692a7751740b0f622606c2ff9ca55/Adafruit_ADS1115_16Bit_I2C_ADC.brd",
    "sha256": "e19603443535fb9a989f4caa97034500353cf259599081b7bb3c008128a8e6fa",
    "revision": "5aa7dbfdd92692a7751740b0f622606c2ff9ca55",
    "license": "Public domain as stated in board description; disclaimer retained",
    "attribution": "Adafruit Industries, ADS1115 16-bit I2C ADC PCB. Original board and license text retained in board-sources.",
    "pins": [
      {
        "id": "connector10",
        "label": "AIN3",
        "net": "AIN3",
        "status": "board-position-matched"
      },
      {
        "id": "connector11",
        "label": "AIN2",
        "net": "AIN2",
        "status": "board-position-matched"
      },
      {
        "id": "connector12",
        "label": "AIN1",
        "net": "AIN1",
        "status": "board-position-matched"
      },
      {
        "id": "connector13",
        "label": "AIN0",
        "net": "AIN0",
        "status": "board-position-matched"
      },
      {
        "id": "connector14",
        "label": "ALERT",
        "net": "ALERT",
        "status": "board-position-matched"
      },
      {
        "id": "connector15",
        "label": "ADDR",
        "net": "ADDR",
        "status": "board-position-matched"
      },
      {
        "id": "connector16",
        "label": "SDA",
        "net": "SDA",
        "status": "board-position-matched"
      },
      {
        "id": "connector17",
        "label": "SCL",
        "net": "SCL",
        "status": "board-position-matched"
      },
      {
        "id": "connector18",
        "label": "GND",
        "net": "N$2",
        "status": "board-position-matched"
      },
      {
        "id": "connector19",
        "label": "VDD",
        "net": "N$1",
        "status": "board-position-matched"
      }
    ],
    "elements": [
      {
        "name": "C2",
        "value": "1µF",
        "nets": [
          "N$1",
          "N$2"
        ],
        "model": "capacitor",
        "capacitanceF": 0.000001
      }
    ],
    "excluded": [
      "C1",
      "R1",
      "R2",
      "R3",
      "R4"
    ],
    "geometry": {
      "asset": "/assets/parts/d796365a05f9021f031576eae39d9601805a40baa6781b46cada178ee500a604.svg",
      "w": 111.76,
      "h": 68.58,
      "pads": [
        [
          "connector10",
          "AIN3",
          101.6,
          60.96
        ],
        [
          "connector11",
          "AIN2",
          91.44,
          60.96
        ],
        [
          "connector12",
          "AIN1",
          81.28,
          60.96
        ],
        [
          "connector13",
          "AIN0",
          71.12,
          60.96
        ],
        [
          "connector14",
          "ALERT",
          60.96,
          60.96
        ],
        [
          "connector15",
          "ADDR",
          50.8,
          60.96
        ],
        [
          "connector16",
          "SDA",
          40.64,
          60.96
        ],
        [
          "connector17",
          "SCL",
          30.48,
          60.96
        ],
        [
          "connector18",
          "GND",
          20.32,
          60.96
        ],
        [
          "connector19",
          "VDD",
          10.16,
          60.96
        ]
      ]
    }
  },
  {
    "name": "Adafruit AHT20 Temperature and Humidity Sensor",
    "variant": "adafruit_873096366da6049bbe1203fd0a4ee811_1",
    "source": "https://github.com/adafruit/Adafruit-AHT20-PCB/blob/6188da253330968dfac1ca1ff0389cd8942c50bb/Adafruit%20AHT20%20Temperature%20%26%20Humidity.brd",
    "sha256": "e62842f51add3bb27446ef5ceb85fb929e1063e842dc5c9f1e9974b1be3482d2",
    "revision": "6188da253330968dfac1ca1ff0389cd8942c50bb",
    "license": "CC BY-SA 3.0; upstream license retained",
    "attribution": "Adafruit Industries, Limor Fried/Ladyada. Upstream README and license retained.",
    "pins": [
      {
        "id": "connector25",
        "label": "VCC",
        "net": "VCC",
        "status": "board-position-matched"
      },
      {
        "id": "connector26",
        "label": "GND",
        "net": "GND",
        "status": "board-position-matched"
      },
      {
        "id": "connector27",
        "label": "SCL",
        "net": "SCL",
        "status": "board-position-matched"
      },
      {
        "id": "connector28",
        "label": "SDA",
        "net": "SDA",
        "status": "board-position-matched"
      },
      {
        "id": "connector9",
        "label": "GND",
        "net": "GND",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector10",
        "label": "VCC",
        "net": "VCC",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector11",
        "label": "SDA",
        "net": "SDA",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector12",
        "label": "SCL",
        "net": "SCL",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector15",
        "label": "GND",
        "net": "GND",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector16",
        "label": "VCC",
        "net": "VCC",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector17",
        "label": "SDA",
        "net": "SDA",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector18",
        "label": "SCL",
        "net": "SCL",
        "status": "port-net-matched-location-unverified"
      }
    ],
    "elements": [],
    "excluded": [
      "C5",
      "C6",
      "R5",
      "R1"
    ],
    "geometry": {
      "asset": "/assets/parts/42b222b5b1ebf0f7e6c4d865cccc751cc8f4d85bc35d338acf4c7988ba20a0e1.svg",
      "w": 109.503,
      "h": 71.12,
      "pads": [
        [
          "connector25",
          "VCC",
          39.521,
          60.96
        ],
        [
          "connector10",
          "VCC",
          106.415,
          38.294
        ],
        [
          "connector16",
          "VCC",
          2.995,
          32.661
        ],
        [
          "connector27",
          "SCL",
          59.841,
          60.96
        ],
        [
          "connector12",
          "SCL",
          106.415,
          25.494
        ],
        [
          "connector18",
          "SCL",
          2.995,
          45.461
        ],
        [
          "connector28",
          "SDA",
          70.001,
          60.96
        ],
        [
          "connector11",
          "SDA",
          106.415,
          31.894
        ],
        [
          "connector17",
          "SDA",
          2.995,
          39.062
        ],
        [
          "connector26",
          "GND",
          49.681,
          60.96
        ],
        [
          "connector9",
          "GND",
          106.415,
          44.694
        ],
        [
          "connector15",
          "GND",
          2.995,
          26.261
        ]
      ]
    }
  },
  {
    "name": "Adafruit BME280",
    "variant": "adafruit_136a07ae8aaf30250653a8807cd44496_1",
    "source": "https://github.com/adafruit/Adafruit-BME280-Breakout-PCB/blob/93e2b97928ba906ba19b265e9f2d0024d29472f0/Adafruit%20BME280.brd",
    "sha256": "63b1e8a9b0b54b5bc9d352977e5ebe291e6f45c6409181c8db318636447edf64",
    "revision": "93e2b97928ba906ba19b265e9f2d0024d29472f0",
    "license": "CC BY-SA 3.0",
    "attribution": "Adafruit Industries, Adafruit BME280 PCB. Extracted pad coordinates and net names.",
    "pins": [
      {
        "id": "connector6",
        "label": "VIN",
        "net": "5.0V",
        "status": "board-position-matched"
      },
      {
        "id": "connector7",
        "label": "3.3V",
        "net": "3.3V",
        "status": "board-position-matched"
      },
      {
        "id": "connector8",
        "label": "GND",
        "net": "GND",
        "status": "board-position-matched"
      },
      {
        "id": "connector9",
        "label": "SCK/SCL",
        "net": "SCK/SCL_5V",
        "status": "board-position-matched"
      },
      {
        "id": "connector10",
        "label": "SDO/ADR",
        "net": "SDO/ADR_3V",
        "status": "board-position-matched"
      },
      {
        "id": "connector11",
        "label": "SDI/SDA",
        "net": "SDI/SDA_5V",
        "status": "board-position-matched"
      },
      {
        "id": "connector12",
        "label": "CS",
        "net": "CS_5V",
        "status": "board-position-matched"
      }
    ],
    "elements": [
      {
        "name": "C3",
        "value": "10uF",
        "nets": [
          "3.3V",
          "GND"
        ],
        "model": "capacitor",
        "capacitanceF": 0.000009999999999999999
      },
      {
        "name": "R4",
        "value": "10K",
        "nets": [
          "SDO/ADR_3V",
          "3.3V"
        ],
        "model": "resistor",
        "resistanceOhm": 10000
      },
      {
        "name": "R7",
        "value": "10K",
        "nets": [
          "SCK/SCL_5V",
          "5.0V"
        ],
        "model": "resistor",
        "resistanceOhm": 10000
      },
      {
        "name": "R8",
        "value": "10K",
        "nets": [
          "SDI/SDA_5V",
          "5.0V"
        ],
        "model": "resistor",
        "resistanceOhm": 10000
      },
      {
        "name": "C1",
        "value": "10uF",
        "nets": [
          "5.0V",
          "GND"
        ],
        "model": "capacitor",
        "capacitanceF": 0.000009999999999999999
      }
    ],
    "excluded": [
      "R1",
      "R2"
    ],
    "geometry": {
      "asset": "/assets/parts/ba1aad378a9b1d02e50aff3cbbf8f84f92285d8f4db3919e3c829f3777420533.svg",
      "w": 89.6,
      "h": 96,
      "pads": [
        [
          "connector6",
          "VIN",
          6.4,
          83.2
        ],
        [
          "connector7",
          "3.3V",
          19.2,
          83.2
        ],
        [
          "connector8",
          "GND",
          32,
          83.2
        ],
        [
          "connector9",
          "SCK/SCL",
          44.8,
          83.2
        ],
        [
          "connector10",
          "SDO/ADR",
          57.6,
          83.2
        ],
        [
          "connector11",
          "SDI/SDA",
          70.4,
          83.2
        ],
        [
          "connector12",
          "CS",
          83.2,
          83.2
        ]
      ]
    }
  },
  {
    "name": "Adafruit DS3231 STEMMA QT",
    "variant": "adafruit_700d5a4a02a3a52cece25300cec6ed45_1",
    "source": "https://github.com/adafruit/Adafruit-DS3231-Precision-RTC-Breakout-PCB/blob/1d60495b54bd6ff8fa4d5acca7a6e1c1a317cfe1/Adafruit%20DS3231%20STEMMA%20QT.brd",
    "sha256": "01c08bf96b77df0f2d026300c720540c41a7fdcb7ada94f49740bf9476c94a7d",
    "revision": "1d60495b54bd6ff8fa4d5acca7a6e1c1a317cfe1",
    "license": "CC BY-SA 3.0; upstream license retained",
    "attribution": "Adafruit Industries, Limor Fried/Ladyada. Upstream README and license retained.",
    "pins": [
      {
        "id": "connector41",
        "label": "VCC",
        "net": "VCC",
        "status": "board-position-matched"
      },
      {
        "id": "connector42",
        "label": "GND",
        "net": "GND",
        "status": "board-position-matched"
      },
      {
        "id": "connector43",
        "label": "SCL",
        "net": "SCL",
        "status": "board-position-matched"
      },
      {
        "id": "connector44",
        "label": "SDA",
        "net": "SDA",
        "status": "board-position-matched"
      },
      {
        "id": "connector45",
        "label": "VBAT",
        "net": "VBAT",
        "status": "board-position-matched"
      },
      {
        "id": "connector46",
        "label": "32KHZ",
        "net": "32KHZ",
        "status": "board-position-matched"
      },
      {
        "id": "connector47",
        "label": "SQW",
        "net": "SQW",
        "status": "board-position-matched"
      },
      {
        "id": "connector48",
        "label": "!RTC_RST",
        "net": "!RTC_RST",
        "status": "board-position-matched"
      },
      {
        "id": "connector15",
        "label": "GND",
        "net": "GND",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector16",
        "label": "VCC",
        "net": "VCC",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector17",
        "label": "SDA",
        "net": "SDA",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector18",
        "label": "SCL",
        "net": "SCL",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector9",
        "label": "GND",
        "net": "GND",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector10",
        "label": "VCC",
        "net": "VCC",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector11",
        "label": "SDA",
        "net": "SDA",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector12",
        "label": "SCL",
        "net": "SCL",
        "status": "port-net-matched-location-unverified"
      }
    ],
    "elements": [
      {
        "name": "C3",
        "value": "10uF",
        "nets": [
          "VCC",
          "GND"
        ],
        "model": "capacitor",
        "capacitanceF": 0.000009999999999999999
      },
      {
        "name": "C5",
        "value": "0.1uF",
        "nets": [
          "VCC",
          "GND"
        ],
        "model": "capacitor",
        "capacitanceF": 1e-7
      },
      {
        "name": "R1",
        "value": "10k",
        "nets": [
          "SCL",
          "VCC"
        ],
        "model": "resistor",
        "resistanceOhm": 10000
      },
      {
        "name": "R2",
        "value": "10k",
        "nets": [
          "SDA",
          "VCC"
        ],
        "model": "resistor",
        "resistanceOhm": 10000
      }
    ],
    "excluded": [
      "R3"
    ],
    "geometry": {
      "asset": "/assets/parts/6a96544f6807d6b167e793f99e388207b8532b1305be74ea1e7096f0290616ca.svg",
      "w": 110.369,
      "h": 71.12,
      "pads": [
        [
          "connector41",
          "VCC",
          19.476,
          60.96
        ],
        [
          "connector45",
          "VBAT",
          60.115,
          60.96
        ],
        [
          "connector10",
          "VCC",
          107.231,
          38.4
        ],
        [
          "connector16",
          "VCC",
          2.84,
          32.72
        ],
        [
          "connector43",
          "SCL",
          39.796,
          60.96
        ],
        [
          "connector44",
          "SDA",
          49.955,
          60.96
        ],
        [
          "connector11",
          "SDA",
          107.231,
          32
        ],
        [
          "connector12",
          "SCL",
          107.231,
          25.6
        ],
        [
          "connector17",
          "SDA",
          2.84,
          39.12
        ],
        [
          "connector18",
          "SCL",
          2.84,
          45.52
        ],
        [
          "connector46",
          "32KHZ",
          70.275,
          60.96
        ],
        [
          "connector47",
          "SQW",
          80.435,
          60.96
        ],
        [
          "connector48",
          "!RTC_RST",
          90.595,
          60.96
        ],
        [
          "connector42",
          "GND",
          29.636,
          60.96
        ],
        [
          "connector9",
          "GND",
          107.231,
          44.8
        ],
        [
          "connector15",
          "GND",
          2.84,
          26.32
        ]
      ]
    }
  },
  {
    "name": "Adafruit INA219",
    "variant": "adafruit_b21ee4c5056f980ff4c35523d2cbe416_1",
    "source": "https://github.com/adafruit/Adafruit-INA219-Current-Sensor-PCB/blob/f7ef6a540648572549d64ff2b9b1932f17173e40/Adafruit%20INA219%20STEMMA%20QT.brd",
    "sha256": "2a114d101bf924a550649b8eadee45d16584debab93e88410f6f2ab86a05fb45",
    "revision": "f7ef6a540648572549d64ff2b9b1932f17173e40",
    "license": "CC BY-SA; upstream README retained",
    "attribution": "Designed by Limor Fried/Ladyada for Adafruit Industries. Upstream README retained in ina219-upstream-README.md.",
    "pins": [
      {
        "id": "connector27",
        "label": "VCC",
        "net": "VCC",
        "status": "board-position-matched"
      },
      {
        "id": "connector28",
        "label": "GND",
        "net": "GND",
        "status": "board-position-matched"
      },
      {
        "id": "connector29",
        "label": "SCL",
        "net": "SCL",
        "status": "board-position-matched"
      },
      {
        "id": "connector30",
        "label": "SDA",
        "net": "SDA",
        "status": "board-position-matched"
      },
      {
        "id": "connector31",
        "label": "VIN-",
        "net": "VIN-",
        "status": "board-position-matched"
      },
      {
        "id": "connector32",
        "label": "VIN+",
        "net": "VIN+",
        "status": "board-position-matched"
      },
      {
        "id": "connector25",
        "label": "VIN-",
        "net": "VIN-",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector26",
        "label": "VIN+",
        "net": "VIN+",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector15",
        "label": "GND",
        "net": "GND",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector16",
        "label": "VCC",
        "net": "VCC",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector17",
        "label": "SDA",
        "net": "SDA",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector18",
        "label": "SCL",
        "net": "SCL",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector9",
        "label": "GND",
        "net": "GND",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector10",
        "label": "VCC",
        "net": "VCC",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector11",
        "label": "SDA",
        "net": "SDA",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector12",
        "label": "SCL",
        "net": "SCL",
        "status": "port-net-matched-location-unverified"
      }
    ],
    "elements": [
      {
        "name": "C1",
        "value": "0.1µF",
        "nets": [
          "VCC",
          "GND"
        ],
        "model": "capacitor",
        "capacitanceF": 1e-7
      },
      {
        "name": "C2",
        "value": "10uF",
        "nets": [
          "VCC",
          "GND"
        ],
        "model": "capacitor",
        "capacitanceF": 0.000009999999999999999
      }
    ],
    "excluded": [
      "R5",
      "R6",
      "R7"
    ],
    "geometry": {
      "asset": "/assets/parts/05e4a594b16654af129f76102653e270be119b8f67e8f133b867571ce7afdf19.svg",
      "w": 109.834,
      "h": 81.28,
      "pads": [
        [
          "connector25",
          "VIN-",
          47.636,
          2.516
        ],
        [
          "connector26",
          "VIN+",
          61.636,
          2.516
        ],
        [
          "connector27",
          "VCC",
          29.636,
          71.12
        ],
        [
          "connector10",
          "VCC",
          106.994,
          43.48
        ],
        [
          "connector16",
          "VCC",
          2.84,
          37.8
        ],
        [
          "connector31",
          "VIN-",
          70.276,
          71.12
        ],
        [
          "connector32",
          "VIN+",
          80.436,
          71.12
        ],
        [
          "connector29",
          "SCL",
          49.956,
          71.12
        ],
        [
          "connector12",
          "SCL",
          106.994,
          30.68
        ],
        [
          "connector18",
          "SCL",
          2.84,
          50.6
        ],
        [
          "connector30",
          "SDA",
          60.116,
          71.12
        ],
        [
          "connector11",
          "SDA",
          106.994,
          37.08
        ],
        [
          "connector17",
          "SDA",
          2.84,
          44.2
        ],
        [
          "connector28",
          "GND",
          39.796,
          71.12
        ],
        [
          "connector9",
          "GND",
          106.994,
          49.88
        ],
        [
          "connector15",
          "GND",
          2.84,
          31.4
        ]
      ]
    }
  },
  {
    "name": "Adafruit MCP4725 Breakout Board - 12-Bit DAC",
    "variant": "adafruit_e6170f79b5327d9a7ed4b993bd01d983_1",
    "source": "https://github.com/adafruit/Adafruit-MCP4725-PCB/blob/0c89d205fcd7d0a1269a4f57c5cdfa0ce09e54dd/Adafruit%20MCP4725%20QT.brd",
    "sha256": "01a40afc7aa2036c314f13f97608803270cc6a1aa06d7f1975aa6fd632bf4205",
    "revision": "0c89d205fcd7d0a1269a4f57c5cdfa0ce09e54dd",
    "license": "CC BY-SA 3.0; upstream license retained",
    "attribution": "Adafruit Industries, Limor Fried/Ladyada. Upstream README and license retained.",
    "pins": [
      {
        "id": "connector9",
        "label": "VDD",
        "net": "VCC",
        "status": "board-position-matched"
      },
      {
        "id": "connector10",
        "label": "GND",
        "net": "GND",
        "status": "board-position-matched"
      },
      {
        "id": "connector11",
        "label": "SCL",
        "net": "SCL",
        "status": "board-position-matched"
      },
      {
        "id": "connector12",
        "label": "SDA",
        "net": "SDA",
        "status": "board-position-matched"
      },
      {
        "id": "connector13",
        "label": "A0",
        "net": "A0",
        "status": "board-position-matched"
      },
      {
        "id": "connector14",
        "label": "VOUT",
        "net": "VOUT",
        "status": "board-position-matched"
      }
    ],
    "elements": [
      {
        "name": "C3",
        "value": "10uF",
        "nets": [
          "VCC",
          "GND"
        ],
        "model": "capacitor",
        "capacitanceF": 0.000009999999999999999
      },
      {
        "name": "C4",
        "value": "0.1uF",
        "nets": [
          "VCC",
          "GND"
        ],
        "model": "capacitor",
        "capacitanceF": 1e-7
      }
    ],
    "excluded": [
      "R1"
    ],
    "geometry": {
      "asset": "/assets/parts/1fd6fe5ad02c1ead18170963f52ed24f47af876b135701930f27ea02ec559ac0.svg",
      "w": 96,
      "h": 74.667,
      "pads": [
        [
          "connector9",
          "VDD",
          14.133,
          63.829
        ],
        [
          "connector14",
          "VOUT",
          81.867,
          63.829
        ],
        [
          "connector13",
          "A0",
          68.32,
          63.829
        ],
        [
          "connector12",
          "SDA",
          54.773,
          63.829
        ],
        [
          "connector11",
          "SCL",
          41.227,
          63.829
        ],
        [
          "connector10",
          "GND",
          27.68,
          63.829
        ]
      ]
    }
  },
  {
    "name": "MCP9808 High Accuracy I2C Temperature Sensor",
    "variant": "adafruit_409e1e9f913c9d15a531c472d9dd409e_1",
    "source": "https://github.com/adafruit/Adafruit-MCP9808-Breakout-PCB/blob/5a46deacf915eeeb5fcafd82e214ce2bf4a464/Adafruit%20MCP9808%20Breakout.brd",
    "sha256": "2ed6ac588b0bbcd22d981995c5f9434750fd8ae554fd5183d486db98a9abfc35",
    "revision": "5a46deacf915eeeb5fcafd82e214ce2bf4a464",
    "license": "CC BY-SA 3.0; upstream license retained",
    "attribution": "Adafruit Industries, Limor Fried/Ladyada. Upstream README and license retained.",
    "pins": [
      {
        "id": "connector17",
        "label": "VDD",
        "net": "VDD",
        "status": "board-position-matched"
      },
      {
        "id": "connector18",
        "label": "GND",
        "net": "GND",
        "status": "board-position-matched"
      },
      {
        "id": "connector19",
        "label": "SCL",
        "net": "SCL",
        "status": "board-position-matched"
      },
      {
        "id": "connector20",
        "label": "SDA",
        "net": "SDA",
        "status": "board-position-matched"
      },
      {
        "id": "connector21",
        "label": "ALERT",
        "net": "ALERT",
        "status": "board-position-matched"
      },
      {
        "id": "connector22",
        "label": "A0",
        "net": "A0",
        "status": "board-position-matched"
      },
      {
        "id": "connector23",
        "label": "A1",
        "net": "A1",
        "status": "board-position-matched"
      },
      {
        "id": "connector24",
        "label": "A2",
        "net": "A2",
        "status": "board-position-matched"
      }
    ],
    "elements": [
      {
        "name": "C1",
        "value": "1uF",
        "nets": [
          "VDD",
          "GND"
        ],
        "model": "capacitor",
        "capacitanceF": 0.000001
      },
      {
        "name": "R1",
        "value": "10K",
        "nets": [
          "SDA",
          "VDD"
        ],
        "model": "resistor",
        "resistanceOhm": 10000
      },
      {
        "name": "R2",
        "value": "10K",
        "nets": [
          "SCL",
          "VDD"
        ],
        "model": "resistor",
        "resistanceOhm": 10000
      },
      {
        "name": "R3",
        "value": "10K",
        "nets": [
          "GND",
          "A2"
        ],
        "model": "resistor",
        "resistanceOhm": 10000
      },
      {
        "name": "R4",
        "value": "10K",
        "nets": [
          "GND",
          "A1"
        ],
        "model": "resistor",
        "resistanceOhm": 10000
      },
      {
        "name": "R5",
        "value": "10K",
        "nets": [
          "GND",
          "A0"
        ],
        "model": "resistor",
        "resistanceOhm": 10000
      }
    ],
    "excluded": [],
    "geometry": {
      "asset": "/assets/parts/41ce5a7ecec1af496ba7a017f30110ca40625009c5039c1edd77bd500cf048a0.svg",
      "w": 96,
      "h": 60,
      "pads": [
        [
          "connector17",
          "VDD",
          6,
          49.2
        ],
        [
          "connector19",
          "SCL",
          30,
          49.2
        ],
        [
          "connector20",
          "SDA",
          42,
          49.2
        ],
        [
          "connector21",
          "ALERT",
          54,
          49.2
        ],
        [
          "connector22",
          "A0",
          66,
          49.2
        ],
        [
          "connector23",
          "A1",
          78,
          49.2
        ],
        [
          "connector24",
          "A2",
          90,
          49.2
        ],
        [
          "connector18",
          "GND",
          18,
          49.2
        ]
      ]
    }
  },
  {
    "name": "Adafruit PCF8523 STEMMA QT",
    "variant": "adafruit_9e6ef2fe37b0dc8cff1c4187a94c3787_1",
    "source": "https://github.com/adafruit/Adafruit-PCF8523-RTC-Breakout-PCB/blob/4ec7e14d667a2d075430da0980c35c4f049e860b/Adafrruit%20PCF8523%20QT.brd",
    "sha256": "a6f25e971d63bde33f12b66a94beea01f11e71e8e2e6a7a73e8dded9f094eb5b",
    "revision": "4ec7e14d667a2d075430da0980c35c4f049e860b",
    "license": "CC BY-SA 3.0; upstream license retained",
    "attribution": "Adafruit Industries, Limor Fried/Ladyada. Upstream README and license retained.",
    "pins": [
      {
        "id": "connector37",
        "label": "SQW",
        "net": "SQW",
        "status": "board-position-matched"
      },
      {
        "id": "connector38",
        "label": "SDA",
        "net": "SDA",
        "status": "board-position-matched"
      },
      {
        "id": "connector39",
        "label": "SCL",
        "net": "SCL",
        "status": "board-position-matched"
      },
      {
        "id": "connector40",
        "label": "GND",
        "net": "GND",
        "status": "board-position-matched"
      },
      {
        "id": "connector41",
        "label": "VCC",
        "net": "VCC",
        "status": "board-position-matched"
      },
      {
        "id": "connector13",
        "label": "GND",
        "net": "GND",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector14",
        "label": "VCC",
        "net": "VCC",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector15",
        "label": "SDA",
        "net": "SDA",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector16",
        "label": "SCL",
        "net": "SCL",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector19",
        "label": "GND",
        "net": "GND",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector20",
        "label": "VCC",
        "net": "VCC",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector21",
        "label": "SDA",
        "net": "SDA",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector22",
        "label": "SCL",
        "net": "SCL",
        "status": "port-net-matched-location-unverified"
      }
    ],
    "elements": [
      {
        "name": "C3",
        "value": "10uF",
        "nets": [
          "VCC",
          "GND"
        ],
        "model": "capacitor",
        "capacitanceF": 0.000009999999999999999
      }
    ],
    "excluded": [
      "C1",
      "R3",
      "C4",
      "C5",
      "R1"
    ],
    "geometry": {
      "asset": "/assets/parts/38544ab3d66364add7e69376f1271e87f6f24c0a54525f102e733ed793154c47.svg",
      "w": 110.185,
      "h": 71.12,
      "pads": [
        [
          "connector41",
          "VCC",
          34.715,
          60.96
        ],
        [
          "connector14",
          "VCC",
          107.231,
          38.558
        ],
        [
          "connector20",
          "VCC",
          2.84,
          32.676
        ],
        [
          "connector39",
          "SCL",
          55.035,
          60.96
        ],
        [
          "connector16",
          "SCL",
          107.231,
          25.758
        ],
        [
          "connector22",
          "SCL",
          2.84,
          45.476
        ],
        [
          "connector21",
          "SDA",
          2.84,
          39.076
        ],
        [
          "connector15",
          "SDA",
          107.231,
          32.158
        ],
        [
          "connector38",
          "SDA",
          65.195,
          60.96
        ],
        [
          "connector37",
          "SQW",
          75.355,
          60.96
        ],
        [
          "connector40",
          "GND",
          44.875,
          60.96
        ],
        [
          "connector13",
          "GND",
          107.231,
          44.958
        ],
        [
          "connector19",
          "GND",
          2.84,
          26.276
        ]
      ]
    }
  },
  {
    "name": "Adafruit ESP32-S3 Reverse TFT Feather",
    "variant": "adafruit_b2adbcfe96d0f97ca6979475a8838735_1",
    "source": "https://github.com/adafruit/Adafruit-ESP32-S3-Reverse-TFT-Feather-PCB/blob/633459d74623227a18f7c4b1594db0840ba5592d/Adafruit%20ESP32-S3%20Reverse%20TFT%20Feather.brd",
    "sha256": "af760d002fb4a645a7e40f48b2b1b82fc0b280c41e40fdbfc90ce77b189775ef",
    "revision": "633459d74623227a18f7c4b1594db0840ba5592d",
    "license": "CC BY-SA 3.0",
    "attribution": "Adafruit Industries, ESP32-S3 Reverse TFT Feather PCB. Extracted pad coordinates and net names.",
    "pins": [
      {
        "id": "connector24",
        "label": "TXD0",
        "net": "TXD0",
        "status": "board-position-matched"
      },
      {
        "id": "connector25",
        "label": "TX",
        "net": "TX",
        "status": "board-position-matched"
      },
      {
        "id": "connector26",
        "label": "RX",
        "net": "RX",
        "status": "board-position-matched"
      },
      {
        "id": "connector27",
        "label": "MISO",
        "net": "MISO",
        "status": "board-position-matched"
      },
      {
        "id": "connector28",
        "label": "MOSI",
        "net": "MOSI",
        "status": "board-position-matched"
      },
      {
        "id": "connector29",
        "label": "SCK",
        "net": "SCK",
        "status": "board-position-matched"
      },
      {
        "id": "connector30",
        "label": "A5",
        "net": "A5",
        "status": "board-position-matched"
      },
      {
        "id": "connector31",
        "label": "A4",
        "net": "A4",
        "status": "board-position-matched"
      },
      {
        "id": "connector32",
        "label": "A3",
        "net": "A3",
        "status": "board-position-matched"
      },
      {
        "id": "connector33",
        "label": "A2",
        "net": "A2",
        "status": "board-position-matched"
      },
      {
        "id": "connector34",
        "label": "A1",
        "net": "A1",
        "status": "board-position-matched"
      },
      {
        "id": "connector35",
        "label": "A0",
        "net": "A0",
        "status": "board-position-matched"
      },
      {
        "id": "connector36",
        "label": "GND",
        "net": "GND",
        "status": "board-position-matched"
      },
      {
        "id": "connector37",
        "label": "3.3V",
        "net": "3.3V",
        "status": "board-position-matched"
      },
      {
        "id": "connector38",
        "label": "3.3V",
        "net": "3.3V",
        "status": "board-position-matched"
      },
      {
        "id": "connector39",
        "label": "RESET",
        "net": "RESET",
        "status": "board-position-matched"
      },
      {
        "id": "connector40",
        "label": "VBAT",
        "net": "VBAT",
        "status": "board-position-matched"
      },
      {
        "id": "connector41",
        "label": "EN",
        "net": "EN",
        "status": "board-position-matched"
      },
      {
        "id": "connector42",
        "label": "VBUS",
        "net": "VBUS",
        "status": "board-position-matched"
      },
      {
        "id": "connector43",
        "label": "D13",
        "net": "D13",
        "status": "board-position-matched"
      },
      {
        "id": "connector44",
        "label": "D12",
        "net": "D12",
        "status": "board-position-matched"
      },
      {
        "id": "connector45",
        "label": "D11",
        "net": "D11",
        "status": "board-position-matched"
      },
      {
        "id": "connector46",
        "label": "D10",
        "net": "D10",
        "status": "board-position-matched"
      },
      {
        "id": "connector47",
        "label": "D9",
        "net": "D9",
        "status": "board-position-matched"
      },
      {
        "id": "connector48",
        "label": "D6",
        "net": "D6",
        "status": "board-position-matched"
      },
      {
        "id": "connector49",
        "label": "D5",
        "net": "D5",
        "status": "board-position-matched"
      },
      {
        "id": "connector50",
        "label": "SCL",
        "net": "SCL",
        "status": "board-position-matched"
      },
      {
        "id": "connector51",
        "label": "SDA",
        "net": "SDA",
        "status": "board-position-matched"
      },
      {
        "id": "connector5",
        "label": "GND",
        "net": "GND",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector6",
        "label": "VSENSOR",
        "net": "VSENSOR",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector7",
        "label": "SDA",
        "net": "SDA",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector8",
        "label": "SCL",
        "net": "SCL",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector71",
        "label": "GND",
        "net": "GND",
        "status": "port-net-matched-location-unverified"
      },
      {
        "id": "connector72",
        "label": "VBAT",
        "net": "VBAT",
        "status": "port-net-matched-location-unverified"
      }
    ],
    "elements": [
      {
        "name": "C8",
        "value": "10uF",
        "nets": [
          "3.3V",
          "GND"
        ],
        "model": "capacitor",
        "capacitanceF": 0.000009999999999999999
      },
      {
        "name": "C3",
        "value": "10uF",
        "nets": [
          "VBAT",
          "GND"
        ],
        "model": "capacitor",
        "capacitanceF": 0.000009999999999999999
      },
      {
        "name": "C2",
        "value": "10uF",
        "nets": [
          "3.3V",
          "GND"
        ],
        "model": "capacitor",
        "capacitanceF": 0.000009999999999999999
      },
      {
        "name": "C1",
        "value": "10uF",
        "nets": [
          "3.3V",
          "GND"
        ],
        "model": "capacitor",
        "capacitanceF": 0.000009999999999999999
      },
      {
        "name": "R12",
        "value": "100K",
        "nets": [
          "GND",
          "VBUS"
        ],
        "model": "resistor",
        "resistanceOhm": 100000
      },
      {
        "name": "C4",
        "value": "1uF",
        "nets": [
          "RESET",
          "GND"
        ],
        "model": "capacitor",
        "capacitanceF": 0.000001
      },
      {
        "name": "R1",
        "value": "10K",
        "nets": [
          "RESET",
          "3.3V"
        ],
        "model": "resistor",
        "resistanceOhm": 10000
      },
      {
        "name": "C7",
        "value": "10uF",
        "nets": [
          "3.3V",
          "GND"
        ],
        "model": "capacitor",
        "capacitanceF": 0.000009999999999999999
      },
      {
        "name": "C9",
        "value": "10uF",
        "nets": [
          "3.3V",
          "GND"
        ],
        "model": "capacitor",
        "capacitanceF": 0.000009999999999999999
      },
      {
        "name": "C10",
        "value": "1uF",
        "nets": [
          "3.3V",
          "GND"
        ],
        "model": "capacitor",
        "capacitanceF": 0.000001
      },
      {
        "name": "C11",
        "value": "1uF",
        "nets": [
          "VSENSOR",
          "GND"
        ],
        "model": "capacitor",
        "capacitanceF": 0.000001
      },
      {
        "name": "C12",
        "value": "10uF",
        "nets": [
          "VSENSOR",
          "GND"
        ],
        "model": "capacitor",
        "capacitanceF": 0.000009999999999999999
      }
    ],
    "excluded": [
      "C6",
      "R2",
      "R10",
      "R7",
      "R4",
      "R5",
      "R8",
      "R17",
      "C5",
      "R9",
      "R13"
    ],
    "geometry": {
      "asset": "/assets/parts/91c12b0ba7cdbe565e321a959aa1b3f7d8a221b29886a41ef32850dab509ed98.svg",
      "w": 209.788,
      "h": 98.751,
      "pads": [
        [
          "connector37",
          "3.3V",
          164.068,
          93.671
        ],
        [
          "connector38",
          "3.3V",
          174.228,
          93.671
        ],
        [
          "connector40",
          "VBAT",
          143.748,
          12.391
        ],
        [
          "connector72",
          "VBAT",
          172.606,
          3.851
        ],
        [
          "connector42",
          "VBUS",
          123.428,
          12.391
        ],
        [
          "connector6",
          "VSENSOR",
          3.347,
          55.819
        ],
        [
          "connector24",
          "TXD0",
          31.988,
          93.671
        ],
        [
          "connector25",
          "TX",
          42.148,
          93.671
        ],
        [
          "connector26",
          "RX",
          52.308,
          93.671
        ],
        [
          "connector27",
          "MISO",
          62.468,
          93.671
        ],
        [
          "connector28",
          "MOSI",
          72.628,
          93.671
        ],
        [
          "connector29",
          "SCK",
          82.788,
          93.671
        ],
        [
          "connector30",
          "A5",
          92.948,
          93.671
        ],
        [
          "connector31",
          "A4",
          103.108,
          93.671
        ],
        [
          "connector32",
          "A3",
          113.268,
          93.671
        ],
        [
          "connector33",
          "A2",
          123.428,
          93.671
        ],
        [
          "connector34",
          "A1",
          133.588,
          93.671
        ],
        [
          "connector35",
          "A0",
          143.748,
          93.671
        ],
        [
          "connector39",
          "RESET",
          184.388,
          93.671
        ],
        [
          "connector7",
          "SDA",
          3.347,
          49.864
        ],
        [
          "connector51",
          "SDA",
          31.988,
          12.391
        ],
        [
          "connector50",
          "SCL",
          42.148,
          12.391
        ],
        [
          "connector8",
          "SCL",
          3.347,
          43.909
        ],
        [
          "connector49",
          "D5",
          52.308,
          12.391
        ],
        [
          "connector48",
          "D6",
          62.468,
          12.391
        ],
        [
          "connector47",
          "D9",
          72.628,
          12.391
        ],
        [
          "connector46",
          "D10",
          82.788,
          12.391
        ],
        [
          "connector45",
          "D11",
          92.948,
          12.391
        ],
        [
          "connector44",
          "D12",
          103.108,
          12.391
        ],
        [
          "connector43",
          "D13",
          113.268,
          12.391
        ],
        [
          "connector41",
          "EN",
          133.588,
          12.391
        ],
        [
          "connector36",
          "GND",
          153.908,
          93.671
        ],
        [
          "connector5",
          "GND",
          3.347,
          61.735
        ],
        [
          "connector71",
          "GND",
          160.606,
          3.851
        ]
      ]
    }
  },
  {
    "name": "Adafruit SHT31-D Sensirion Temperature/Humidity Sensor",
    "variant": "adafruit_42d5b33c5bec07b4d095001feeca45a1_7",
    "source": "https://github.com/adafruit/Adafruit-SHT31-Sensor-Breakout-PCB/blob/00cb07abd32b2a1bcfb4534cd69d71cc91630a36/Adafruit%20SHT31%20Breakout.brd",
    "sha256": "3c7f62e74df3b687737d6e2e86026980d81d1e067e91f49a1f3d822fa5cd40df",
    "revision": "00cb07abd32b2a1bcfb4534cd69d71cc91630a36",
    "license": "CC BY-SA 3.0; upstream license retained",
    "attribution": "Adafruit Industries, Limor Fried/Ladyada. Upstream README and license retained.",
    "pins": [
      {
        "id": "connector4",
        "label": "VIN",
        "net": "VDD",
        "status": "board-position-matched"
      },
      {
        "id": "connector5",
        "label": "GND",
        "net": "GND",
        "status": "board-position-matched"
      },
      {
        "id": "connector6",
        "label": "SCL",
        "net": "SCL",
        "status": "board-position-matched"
      },
      {
        "id": "connector7",
        "label": "SDA",
        "net": "SDA",
        "status": "board-position-matched"
      },
      {
        "id": "connector8",
        "label": "ADDR",
        "net": "ADDR",
        "status": "board-position-matched"
      },
      {
        "id": "connector9",
        "label": "RST",
        "net": "RST",
        "status": "board-position-matched"
      },
      {
        "id": "connector10",
        "label": "ALERT",
        "net": "ALERT",
        "status": "board-position-matched"
      }
    ],
    "elements": [
      {
        "name": "C1",
        "value": "10uF",
        "nets": [
          "VDD",
          "GND"
        ],
        "model": "capacitor",
        "capacitanceF": 0.000009999999999999999
      },
      {
        "name": "R1",
        "value": "10K",
        "nets": [
          "SCL",
          "VDD"
        ],
        "model": "resistor",
        "resistanceOhm": 10000
      },
      {
        "name": "R2",
        "value": "10K",
        "nets": [
          "SDA",
          "VDD"
        ],
        "model": "resistor",
        "resistanceOhm": 10000
      },
      {
        "name": "R3",
        "value": "10K",
        "nets": [
          "ADDR",
          "GND"
        ],
        "model": "resistor",
        "resistanceOhm": 10000
      },
      {
        "name": "R4",
        "value": "10K",
        "nets": [
          "VDD",
          "RST"
        ],
        "model": "resistor",
        "resistanceOhm": 10000
      }
    ],
    "excluded": [],
    "geometry": {
      "asset": "/assets/parts/a5302c2e69d3dd7d2260eb52f4d3c5768cb27820b337ac37bb8ee620b0286d11.svg",
      "w": 96,
      "h": 68.571,
      "pads": [
        [
          "connector4",
          "VIN",
          6.857,
          54.857
        ],
        [
          "connector5",
          "GND",
          20.571,
          54.857
        ],
        [
          "connector6",
          "SCL",
          34.286,
          54.857
        ],
        [
          "connector7",
          "SDA",
          48,
          54.857
        ],
        [
          "connector8",
          "ADDR",
          61.714,
          54.857
        ],
        [
          "connector9",
          "RST",
          75.429,
          54.857
        ],
        [
          "connector10",
          "ALERT",
          89.143,
          54.857
        ]
      ]
    }
  },
  {
    "name": "Adafruit TCA9548A",
    "variant": "adafruit_6220ddee62398d885fd79aedffc82196_1",
    "source": "https://github.com/adafruit/Adafruit-TCA9548A-I2C-Multiplexer-PCB/blob/c5bdfe4c8e860cee7400539d6e45a235da7afcd2/Adafruit%20TCA9548A.brd",
    "sha256": "30daff5274a01c51231acf7d136e7b2792a78b3eded8966ac974686c0959cb44",
    "revision": "c5bdfe4c8e860cee7400539d6e45a235da7afcd2",
    "license": "CC BY-SA 3.0; upstream license retained",
    "attribution": "Adafruit Industries, Limor Fried/Ladyada. Upstream README and license retained.",
    "pins": [
      {
        "id": "connector16",
        "label": "VCC",
        "net": "VCC",
        "status": "board-position-matched"
      },
      {
        "id": "connector17",
        "label": "GND",
        "net": "GND",
        "status": "board-position-matched"
      },
      {
        "id": "connector18",
        "label": "INPUTSDA",
        "net": "INPUTSDA",
        "status": "board-position-matched"
      },
      {
        "id": "connector19",
        "label": "INPUTSCL",
        "net": "INPUTSCL",
        "status": "board-position-matched"
      },
      {
        "id": "connector20",
        "label": "RESET",
        "net": "RESET",
        "status": "board-position-matched"
      },
      {
        "id": "connector21",
        "label": "A0",
        "net": "A0",
        "status": "board-position-matched"
      },
      {
        "id": "connector22",
        "label": "A1",
        "net": "A1",
        "status": "board-position-matched"
      },
      {
        "id": "connector23",
        "label": "A2",
        "net": "A2",
        "status": "board-position-matched"
      },
      {
        "id": "connector24",
        "label": "0SDA",
        "net": "0SDA",
        "status": "board-position-matched"
      },
      {
        "id": "connector25",
        "label": "0SCL",
        "net": "0SCL",
        "status": "board-position-matched"
      },
      {
        "id": "connector26",
        "label": "1SDA",
        "net": "1SDA",
        "status": "board-position-matched"
      },
      {
        "id": "connector27",
        "label": "1SCL",
        "net": "1SCL",
        "status": "board-position-matched"
      },
      {
        "id": "connector4",
        "label": "2SDA",
        "net": "2SDA",
        "status": "board-position-matched"
      },
      {
        "id": "connector5",
        "label": "2SCL",
        "net": "2SCL",
        "status": "board-position-matched"
      },
      {
        "id": "connector6",
        "label": "3SDA",
        "net": "3SDA",
        "status": "board-position-matched"
      },
      {
        "id": "connector7",
        "label": "3SCL",
        "net": "3SCL",
        "status": "board-position-matched"
      },
      {
        "id": "connector8",
        "label": "4SDA",
        "net": "4SDA",
        "status": "board-position-matched"
      },
      {
        "id": "connector9",
        "label": "4SCL",
        "net": "4SCL",
        "status": "board-position-matched"
      },
      {
        "id": "connector10",
        "label": "5SDA",
        "net": "5SDA",
        "status": "board-position-matched"
      },
      {
        "id": "connector11",
        "label": "5SCL",
        "net": "5SCL",
        "status": "board-position-matched"
      },
      {
        "id": "connector12",
        "label": "6SDA",
        "net": "6SDA",
        "status": "board-position-matched"
      },
      {
        "id": "connector13",
        "label": "6SCL",
        "net": "6SCL",
        "status": "board-position-matched"
      },
      {
        "id": "connector14",
        "label": "7SDA",
        "net": "7SDA",
        "status": "board-position-matched"
      },
      {
        "id": "connector15",
        "label": "7SCL",
        "net": "7SCL",
        "status": "board-position-matched"
      }
    ],
    "elements": [
      {
        "name": "C1",
        "value": "10uF",
        "nets": [
          "VCC",
          "GND"
        ],
        "model": "capacitor",
        "capacitanceF": 0.000009999999999999999
      },
      {
        "name": "R3",
        "value": "10K",
        "nets": [
          "A2",
          "GND"
        ],
        "model": "resistor",
        "resistanceOhm": 10000
      },
      {
        "name": "R4",
        "value": "10K",
        "nets": [
          "A1",
          "GND"
        ],
        "model": "resistor",
        "resistanceOhm": 10000
      },
      {
        "name": "R5",
        "value": "10K",
        "nets": [
          "A0",
          "GND"
        ],
        "model": "resistor",
        "resistanceOhm": 10000
      },
      {
        "name": "R6",
        "value": "10K",
        "nets": [
          "RESET",
          "VCC"
        ],
        "model": "resistor",
        "resistanceOhm": 10000
      }
    ],
    "excluded": [
      "R1",
      "R2"
    ],
    "geometry": {
      "asset": "/assets/parts/4ce8417263782e80ecb65e0e104b28957890cc895a3b1d019da498ccba94f02e.svg",
      "w": 71.12,
      "h": 121.92,
      "pads": [
        [
          "connector4",
          "2SDA",
          66.04,
          116.84
        ],
        [
          "connector5",
          "2SCL",
          66.04,
          106.68
        ],
        [
          "connector6",
          "3SDA",
          66.04,
          96.52
        ],
        [
          "connector7",
          "3SCL",
          66.04,
          86.36
        ],
        [
          "connector8",
          "4SDA",
          66.04,
          76.2
        ],
        [
          "connector9",
          "4SCL",
          66.04,
          66.04
        ],
        [
          "connector10",
          "5SDA",
          66.04,
          55.88
        ],
        [
          "connector11",
          "5SCL",
          66.04,
          45.72
        ],
        [
          "connector12",
          "6SDA",
          66.04,
          35.56
        ],
        [
          "connector13",
          "6SCL",
          66.04,
          25.4
        ],
        [
          "connector14",
          "7SDA",
          66.04,
          15.24
        ],
        [
          "connector15",
          "7SCL",
          66.04,
          5.08
        ],
        [
          "connector16",
          "VCC",
          5.08,
          5.08
        ],
        [
          "connector17",
          "GND",
          5.08,
          15.24
        ],
        [
          "connector18",
          "INPUTSDA",
          5.08,
          25.4
        ],
        [
          "connector19",
          "INPUTSCL",
          5.08,
          35.56
        ],
        [
          "connector20",
          "RESET",
          5.08,
          45.72
        ],
        [
          "connector21",
          "A0",
          5.08,
          55.88
        ],
        [
          "connector22",
          "A1",
          5.08,
          66.04
        ],
        [
          "connector23",
          "A2",
          5.08,
          76.2
        ],
        [
          "connector24",
          "0SDA",
          5.08,
          86.36
        ],
        [
          "connector25",
          "0SCL",
          5.08,
          96.52
        ],
        [
          "connector26",
          "1SDA",
          5.08,
          106.68
        ],
        [
          "connector27",
          "1SCL",
          5.08,
          116.84
        ]
      ]
    }
  },
  {
    "name": "Adafruit TSL2561",
    "variant": "adafruit_cc5b3ba21102141e0b29d49141454cc8_1",
    "source": "https://github.com/adafruit/TSL2561-breakout-board-PCB/blob/d949119f096adcdd69122fa0ae8a410190f3239d/TSL2561_5V_REV-A.brd",
    "sha256": "7b58e07b516ff58216e4a6e0be0a8f03706f08fb1bcd988d6525091bd79e2103",
    "revision": "d949119f096adcdd69122fa0ae8a410190f3239d",
    "license": "CC BY-SA 3.0; upstream license retained",
    "attribution": "Adafruit Industries. Upstream README and license retained.",
    "pins": [
      {
        "id": "connector6",
        "label": "VIN",
        "net": "VIN",
        "status": "board-position-matched"
      },
      {
        "id": "connector7",
        "label": "GND",
        "net": "GND",
        "status": "board-position-matched"
      },
      {
        "id": "connector8",
        "label": "3.3V",
        "net": "3.3V",
        "status": "board-position-matched"
      },
      {
        "id": "connector9",
        "label": "ADDR",
        "net": "ADDR",
        "status": "board-position-matched"
      },
      {
        "id": "connector10",
        "label": "INT",
        "net": "INT",
        "status": "board-position-matched"
      },
      {
        "id": "connector11",
        "label": "SDA",
        "net": "SDA_5V",
        "status": "board-position-matched"
      },
      {
        "id": "connector12",
        "label": "SCL",
        "net": "SCL_5V",
        "status": "board-position-matched"
      }
    ],
    "elements": [
      {
        "name": "R4",
        "value": "10K",
        "nets": [
          "SDA_5V",
          "VIN"
        ],
        "model": "resistor",
        "resistanceOhm": 10000
      },
      {
        "name": "R5",
        "value": "10K",
        "nets": [
          "SCL_5V",
          "VIN"
        ],
        "model": "resistor",
        "resistanceOhm": 10000
      },
      {
        "name": "C2",
        "value": "10uF",
        "nets": [
          "VIN",
          "GND"
        ],
        "model": "capacitor",
        "capacitanceF": 0.000009999999999999999
      },
      {
        "name": "C3",
        "value": "10uF",
        "nets": [
          "3.3V",
          "GND"
        ],
        "model": "capacitor",
        "capacitanceF": 0.000009999999999999999
      }
    ],
    "excluded": [
      "R2",
      "R3"
    ],
    "geometry": {
      "asset": "/assets/parts/b50dfa1801e4deea87192e6c3b0549e733ca4554b44bd129f8c5787a6932678f.svg",
      "w": 96,
      "h": 83.2,
      "pads": [
        [
          "connector6",
          "VIN",
          9.6,
          70.4
        ],
        [
          "connector7",
          "GND",
          22.4,
          70.4
        ],
        [
          "connector8",
          "3.3V",
          35.2,
          70.4
        ],
        [
          "connector9",
          "ADDR",
          48,
          70.4
        ],
        [
          "connector10",
          "INT",
          60.8,
          70.4
        ],
        [
          "connector11",
          "SDA",
          73.6,
          70.4
        ],
        [
          "connector12",
          "SCL",
          86.4,
          70.4
        ]
      ]
    }
  },
  {
    "name": "Adafruit VL53L0X Time of Flight Distance Sensor",
    "variant": "adafruit_f744bdce577b81d3e9eea180f60030cf_7",
    "source": "https://github.com/adafruit/Adafruit-VL53L0X-ToF-Distance-Sensor-PCB/blob/1ef873512150740edc9798f90028facfa35fd81f/Adafruit%20VL53L0X.brd",
    "sha256": "1e1f41d7ce8e7c7cf1ce9f71684186378fff93980b69399ed1486062f2738f14",
    "revision": "1ef873512150740edc9798f90028facfa35fd81f",
    "license": "CC BY-SA 3.0",
    "attribution": "Adafruit Industries, Adafruit VL53L0X Time of Flight Distance Sensor PCB. Extracted pad coordinates and net names.",
    "pins": [
      {
        "id": "connector10",
        "label": "VIN",
        "net": "VIN",
        "status": "board-position-matched"
      },
      {
        "id": "connector11",
        "label": "2.8V",
        "net": "2.8V",
        "status": "board-position-matched"
      },
      {
        "id": "connector12",
        "label": "GND",
        "net": "GND",
        "status": "board-position-matched"
      },
      {
        "id": "connector13",
        "label": "GPIO",
        "net": "GPIO",
        "status": "board-position-matched"
      },
      {
        "id": "connector14",
        "label": "XSHUT",
        "net": "XSHUT",
        "status": "board-position-matched"
      },
      {
        "id": "connector15",
        "label": "SCL",
        "net": "SCL",
        "status": "board-position-matched"
      },
      {
        "id": "connector16",
        "label": "SDA",
        "net": "SDA",
        "status": "board-position-matched"
      }
    ],
    "elements": [
      {
        "name": "R3",
        "value": "10K",
        "nets": [
          "SDA",
          "VIN"
        ],
        "model": "resistor",
        "resistanceOhm": 10000
      },
      {
        "name": "R4",
        "value": "10K",
        "nets": [
          "SCL",
          "VIN"
        ],
        "model": "resistor",
        "resistanceOhm": 10000
      },
      {
        "name": "C1",
        "value": "10µF",
        "nets": [
          "VIN",
          "GND"
        ],
        "model": "capacitor",
        "capacitanceF": 0.000009999999999999999
      },
      {
        "name": "C2",
        "value": "10µF",
        "nets": [
          "2.8V",
          "GND"
        ],
        "model": "capacitor",
        "capacitanceF": 0.000009999999999999999
      },
      {
        "name": "C3",
        "value": "0.1uF",
        "nets": [
          "2.8V",
          "GND"
        ],
        "model": "capacitor",
        "capacitanceF": 1e-7
      },
      {
        "name": "R6",
        "value": "10K",
        "nets": [
          "GPIO",
          "2.8V"
        ],
        "model": "resistor",
        "resistanceOhm": 10000
      }
    ],
    "excluded": [
      "R1",
      "R2",
      "R5"
    ],
    "geometry": {
      "asset": "/assets/parts/637fd60a98d158d65ae7c8cf974fbe1321771f564ac55e2d5b1386df50dbefee.svg",
      "w": 96,
      "h": 84,
      "pads": [
        [
          "connector10",
          "VIN",
          12,
          72
        ],
        [
          "connector11",
          "2.8V",
          24,
          72
        ],
        [
          "connector12",
          "GND",
          36,
          72
        ],
        [
          "connector13",
          "GPIO",
          48,
          72
        ],
        [
          "connector14",
          "XSHUT",
          60,
          72
        ],
        [
          "connector15",
          "SCL",
          72,
          72
        ],
        [
          "connector16",
          "SDA",
          84,
          72
        ]
      ]
    }
  }
];if(typeof module!=='undefined')module.exports=models;else window.CircuitMindBoardPassives=models})()
