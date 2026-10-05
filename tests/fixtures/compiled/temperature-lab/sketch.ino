// Change each sensor's Temperature in Properties while running.
// ADC reference is the Uno's fixed 5V rail; NTC and TMP36 use a 3.3V supply.
void setup() { Serial.begin(115200); }
void loop() {
  int lm = analogRead(A0), tmp = analogRead(A1), ntc = analogRead(A2);
  float lmC = lm * 5.0 / 1024.0 * 100.0;
  float tmpC = (tmp * 5.0 / 1024.0 - 0.5) * 100.0;
  float v = ntc * 5.0 / 1024.0;
  float resistance = 10000.0 * v / (3.3 - v);
  float ntcC = 1.0 / (1.0 / 298.15 + log(resistance / 10000.0) / 3380.0) - 273.15;
  Serial.print("ADC "); Serial.print(lm); Serial.print(','); Serial.print(tmp); Serial.print(','); Serial.println(ntc);
  Serial.print("C "); Serial.print(lmC); Serial.print(','); Serial.print(tmpC); Serial.print(','); Serial.println(ntcC);
  delay(100);
}
