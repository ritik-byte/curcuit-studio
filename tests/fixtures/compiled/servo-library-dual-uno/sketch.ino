#include <Servo.h>

// Two independent servos: signals D13 and D12; shared 5V and GND.
// Knob: A0, 5V, GND. Match ByteLab's 500..2500 us servo calibration.
// Real servo supplies must be sized for their load; current is not modeled here.
Servo leftServo;
Servo rightServo;
void setup() {
  Serial.begin(115200);
  leftServo.attach(13, 500, 2500);
  rightServo.attach(12, 500, 2500);
  Serial.println("Servo control ready");
}
void loop() {
  int angle = map(analogRead(A0), 0, 1023, 0, 180);
  leftServo.write(angle);
  rightServo.write(180 - angle);
  delay(20);
}
