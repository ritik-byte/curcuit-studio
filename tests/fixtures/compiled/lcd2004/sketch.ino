#include <LiquidCrystal.h>
LiquidCrystal lcd(12, 11, 5, 4, 3, 2);
void setup() {
  lcd.begin(20, 4);
  lcd.print("Circuit Studio");
  lcd.setCursor(0, 2); lcd.print("9V battery -> VIN");
  lcd.setCursor(0, 3); lcd.print("Move the slider");
}
void loop() {
  lcd.setCursor(0, 1);
  lcd.print("ADC: "); lcd.print(analogRead(A0)); lcd.print("    ");
  delay(200);
}
