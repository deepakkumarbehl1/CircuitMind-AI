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
  }
];if(typeof module!=='undefined')module.exports=data;else window.CircuitMindBoardPullups=data})()
