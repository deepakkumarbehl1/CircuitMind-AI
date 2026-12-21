// CircuitMind | ESP32-S3 Reverse TFT Feather | 115200 baud
// Review electrical limits and assignments before using hardware.
#include <Arduino.h>
#include <Wire.h>
#include <Adafruit_BME280.h>

const unsigned long CIRCUITMIND_INTERVAL_MS = 1000;
unsigned long circuitMindLastRun = 0;
Adafruit_BME280 sensor1;
bool sensor1Ready = false;

void setup() {
  Serial.begin(115200);
  if (!Wire.begin(5, 6)) { Serial.println(F("Wire failed")); return; }
  sensor1Ready = sensor1.begin(0x77);
  if (!sensor1Ready) Serial.println(F("Missing BME280 0x77"));
}

void loop() {
  const unsigned long now = millis();
  if (now - circuitMindLastRun < CIRCUITMIND_INTERVAL_MS) return;
  circuitMindLastRun = now;
  if (sensor1Ready) {
    Serial.print(F("BME280 0x77 temp_C="));
    Serial.print(sensor1.readTemperature());
    Serial.print(F(" humidity_pct="));
    Serial.print(sensor1.readHumidity());
    Serial.print(F(" pressure_Pa="));
    Serial.print(sensor1.readPressure());
    Serial.println();
  }
}
