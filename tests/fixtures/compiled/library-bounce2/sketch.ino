#include <Bounce2.h>

// Button: D2 to GND. LED: D13 through its resistor to GND.
// ByteLab contacts are ideal; the library still applies its debounce interval.
Bounce2::Button button;
bool ledOn = false;
void setup() {
  Serial.begin(115200);
  pinMode(13, OUTPUT);
  button.attach(2, INPUT_PULLUP);
  button.interval(5);
  button.setPressedState(LOW);
  Serial.println("Bounce2 ready");
}
void loop() {
  button.update();
  if (button.pressed()) {
    ledOn = !ledOn;
    digitalWrite(13, ledOn);
    Serial.println(ledOn ? "LED ON" : "LED OFF");
  }
}
