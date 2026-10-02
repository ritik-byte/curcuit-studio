// A4988 STEP=D13, DIR=D12. 200 full steps per revolution.
void setup() { pinMode(13, OUTPUT); pinMode(12, OUTPUT); Serial.begin(115200); }
void loop() {
  for (int direction = 1; direction >= 0; direction--) {
    digitalWrite(12, direction);
    for (int step = 0; step < 20; step++) {
      digitalWrite(13, HIGH); delayMicroseconds(10);
      digitalWrite(13, LOW); delay(10);
    }
    Serial.println(direction ? "Forward 20" : "Back 20");
    delay(100);
  }
}
