// Generated from pinned manufacturer board designs; see board-sources for licenses and attribution.
(function(){const models=[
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
    ]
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
    ]
  },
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
    ]
  }
];if(typeof module!=='undefined')module.exports=models;else window.CircuitMindBoardPassives=models})()
