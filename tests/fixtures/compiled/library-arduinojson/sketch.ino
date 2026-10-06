#include <ArduinoJson.h>

// A small document suited to the Uno's limited SRAM.
void setup() {
  Serial.begin(115200);
  JsonDocument message;
  message["lab"] = "ByteLab";
  message["ready"] = true;
  message["value"] = 42;
  serializeJson(message, Serial);
  Serial.println();
}
void loop() {}
