// Servo control pulses: 500..2500 us over a 20 ms frame.
// The potentiometer controls the commanded position.
void setup() { pinMode(13, OUTPUT); Serial.begin(115200); }
void loop() {
  int value = analogRead(A0);
  int pulse = map(value, 0, 1023, 500, 2500);
  digitalWrite(13, HIGH);
  delayMicroseconds(pulse);
  digitalWrite(13, LOW);
  delayMicroseconds(20000 - pulse);
  Serial.println(map(value, 0, 1023, 0, 180));
}
