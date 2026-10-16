// Generic MQ-2 module: AO=A0, active-LOW alarm DO=D2.
// The adjustable level is a simulated ADC setting, not calibrated ppm.
void setup() { Serial.begin(115200); pinMode(2, INPUT); }
void loop() {
  Serial.print("Level: "); Serial.print(analogRead(A0));
  Serial.print(", Alarm: "); Serial.println(digitalRead(2) == LOW ? "ON" : "OFF");
  delay(100);
}
