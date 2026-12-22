// Derived from pinned manufacturer PCB files; see board-sources for attribution.
(function(){const data=[
  {
    "variant": "adafruit_136a07ae8aaf30250653a8807cd44496_1",
    "name": "Adafruit BME280",
    "source": "https://github.com/adafruit/Adafruit-BME280-Breakout-PCB/blob/93e2b97928ba906ba19b265e9f2d0024d29472f0/Adafruit%20BME280.brd",
    "revision": "93e2b97928ba906ba19b265e9f2d0024d29472f0",
    "sha256": "63b1e8a9b0b54b5bc9d352977e5ebe291e6f45c6409181c8db318636447edf64",
    "pullups": [
      {
        "signalPin": "connector9",
        "role": "SCL",
        "signalNet": "SCK/SCL_5V",
        "resistor": "R7",
        "resistanceOhm": 10000,
        "railNet": "5.0V",
        "railPin": "connector6",
        "railLabel": "VIN"
      },
      {
        "signalPin": "connector11",
        "role": "SDA",
        "signalNet": "SDI/SDA_5V",
        "resistor": "R8",
        "resistanceOhm": 10000,
        "railNet": "5.0V",
        "railPin": "connector6",
        "railLabel": "VIN"
      }
    ]
  },
  {
    "variant": "adafruit_f744bdce577b81d3e9eea180f60030cf_7",
    "name": "Adafruit VL53L0X Time of Flight Distance Sensor",
    "source": "https://github.com/adafruit/Adafruit-VL53L0X-ToF-Distance-Sensor-PCB/blob/1ef873512150740edc9798f90028facfa35fd81f/Adafruit%20VL53L0X.brd",
    "revision": "1ef873512150740edc9798f90028facfa35fd81f",
    "sha256": "1e1f41d7ce8e7c7cf1ce9f71684186378fff93980b69399ed1486062f2738f14",
    "pullups": [
      {
        "signalPin": "connector15",
        "role": "SCL",
        "signalNet": "SCL",
        "resistor": "R4",
        "resistanceOhm": 10000,
        "railNet": "VIN",
        "railPin": "connector10",
        "railLabel": "VIN"
      },
      {
        "signalPin": "connector16",
        "role": "SDA",
        "signalNet": "SDA",
        "resistor": "R3",
        "resistanceOhm": 10000,
        "railNet": "VIN",
        "railPin": "connector10",
        "railLabel": "VIN"
      }
    ]
  },
  {
    "variant": "adafruit_b5f9951570be0e9678775cd7193acf99_1",
    "name": "Adafruit ADS1115 16Bit I2C ADC",
    "source": "https://github.com/adafruit/ADS1X15-Breakout-Board-PCBs/blob/5aa7dbfdd92692a7751740b0f622606c2ff9ca55/Adafruit_ADS1115_16Bit_I2C_ADC.brd",
    "revision": "5aa7dbfdd92692a7751740b0f622606c2ff9ca55",
    "sha256": "e19603443535fb9a989f4caa97034500353cf259599081b7bb3c008128a8e6fa",
    "pullups": [
      {
        "signalPin": "connector16",
        "role": "SDA",
        "signalNet": "SDA",
        "resistor": "R2",
        "resistanceOhm": 10000,
        "railNet": "VDD",
        "railPin": "connector19",
        "railLabel": "VDD"
      },
      {
        "signalPin": "connector17",
        "role": "SCL",
        "signalNet": "SCL",
        "resistor": "R1",
        "resistanceOhm": 10000,
        "railNet": "VDD",
        "railPin": "connector19",
        "railLabel": "VDD"
      }
    ]
  },
  {
    "variant": "adafruit_700d5a4a02a3a52cece25300cec6ed45_1",
    "name": "Adafruit DS3231 STEMMA QT",
    "source": "https://github.com/adafruit/Adafruit-DS3231-Precision-RTC-Breakout-PCB/blob/1d60495b54bd6ff8fa4d5acca7a6e1c1a317cfe1/Adafruit%20DS3231%20STEMMA%20QT.brd",
    "revision": "1d60495b54bd6ff8fa4d5acca7a6e1c1a317cfe1",
    "sha256": "01c08bf96b77df0f2d026300c720540c41a7fdcb7ada94f49740bf9476c94a7d",
    "pullups": [
      {
        "signalPin": "connector43",
        "role": "SCL",
        "signalNet": "SCL",
        "resistor": "R1",
        "resistanceOhm": 10000,
        "railNet": "VCC",
        "railPin": "connector41",
        "railLabel": "VCC"
      },
      {
        "signalPin": "connector44",
        "role": "SDA",
        "signalNet": "SDA",
        "resistor": "R2",
        "resistanceOhm": 10000,
        "railNet": "VCC",
        "railPin": "connector41",
        "railLabel": "VCC"
      }
    ]
  },
  {
    "variant": "adafruit_cc5b3ba21102141e0b29d49141454cc8_1",
    "name": "Adafruit TSL2561",
    "source": "https://github.com/adafruit/TSL2561-breakout-board-PCB/blob/d949119f096adcdd69122fa0ae8a410190f3239d/TSL2561_5V_REV-A.brd",
    "revision": "d949119f096adcdd69122fa0ae8a410190f3239d",
    "sha256": "7b58e07b516ff58216e4a6e0be0a8f03706f08fb1bcd988d6525091bd79e2103",
    "pullups": [
      {
        "signalPin": "connector11",
        "role": "SDA",
        "signalNet": "SDA_5V",
        "resistor": "R4",
        "resistanceOhm": 10000,
        "railNet": "VIN",
        "railPin": "connector6",
        "railLabel": "VIN"
      },
      {
        "signalPin": "connector12",
        "role": "SCL",
        "signalNet": "SCL_5V",
        "resistor": "R5",
        "resistanceOhm": 10000,
        "railNet": "VIN",
        "railPin": "connector6",
        "railLabel": "VIN"
      }
    ]
  },
  {
    "variant": "adafruit_42d5b33c5bec07b4d095001feeca45a1_7",
    "name": "Adafruit SHT31-D Sensirion Temperature/Humidity Sensor",
    "source": "https://github.com/adafruit/Adafruit-SHT31-Sensor-Breakout-PCB/blob/00cb07abd32b2a1bcfb4534cd69d71cc91630a36/Adafruit%20SHT31%20Breakout.brd",
    "revision": "00cb07abd32b2a1bcfb4534cd69d71cc91630a36",
    "sha256": "3c7f62e74df3b687737d6e2e86026980d81d1e067e91f49a1f3d822fa5cd40df",
    "pullups": [
      {
        "signalPin": "connector6",
        "role": "SCL",
        "signalNet": "SCL",
        "resistor": "R1",
        "resistanceOhm": 10000,
        "railNet": "VDD",
        "railPin": "connector4",
        "railLabel": "VIN"
      },
      {
        "signalPin": "connector7",
        "role": "SDA",
        "signalNet": "SDA",
        "resistor": "R2",
        "resistanceOhm": 10000,
        "railNet": "VDD",
        "railPin": "connector4",
        "railLabel": "VIN"
      }
    ]
  },
  {
    "variant": "adafruit_409e1e9f913c9d15a531c472d9dd409e_1",
    "name": "MCP9808 High Accuracy I2C Temperature Sensor",
    "source": "https://github.com/adafruit/Adafruit-MCP9808-Breakout-PCB/blob/5a46deacf915eeeb5fcafd82e214ce2bf4a464/Adafruit%20MCP9808%20Breakout.brd",
    "revision": "5a46deacf915eeeb5fcafd82e214ce2bf4a464",
    "sha256": "2ed6ac588b0bbcd22d981995c5f9434750fd8ae554fd5183d486db98a9abfc35",
    "pullups": [
      {
        "signalPin": "connector19",
        "role": "SCL",
        "signalNet": "SCL",
        "resistor": "R2",
        "resistanceOhm": 10000,
        "railNet": "VDD",
        "railPin": "connector17",
        "railLabel": "VDD"
      },
      {
        "signalPin": "connector20",
        "role": "SDA",
        "signalNet": "SDA",
        "resistor": "R1",
        "resistanceOhm": 10000,
        "railNet": "VDD",
        "railPin": "connector17",
        "railLabel": "VDD"
      }
    ]
  }
];if(typeof module!=='undefined')module.exports=data;else window.CircuitMindBoardPullups=data})()
