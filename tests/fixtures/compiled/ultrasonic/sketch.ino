// HC-SR04: TRIG D9, ECHO D10, VCC 5V, GND.
// Change Distance in Properties during Run. Zero simulates no echo.
void setup() {
  Serial.begin(115200);
  pinMode(9, OUTPUT);
  pinMode(10, INPUT);
}
void loop() {
  digitalWrite(9, LOW);
  delayMicroseconds(2);
  digitalWrite(9, HIGH);
  delayMicroseconds(10);
  digitalWrite(9, LOW);
  unsigned long duration = pulseInLong(10, HIGH, 30000UL);
  if (duration == 0) Serial.println("No echo");
  else {
    Serial.print("Distance: ");
    Serial.print((duration + 29) / 58);
    Serial.println(" cm");
  }
  delay(65);
}
