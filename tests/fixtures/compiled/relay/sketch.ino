// Active-HIGH relay module controlled by a pull-up button.
void setup() { pinMode(13, OUTPUT); pinMode(2, INPUT_PULLUP); Serial.begin(115200); }
void loop() {
  bool on = digitalRead(2) == LOW;
  digitalWrite(13, on);
  Serial.println(on ? "COM connected to NO" : "COM connected to NC");
  delay(50);
}
