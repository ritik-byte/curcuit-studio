#include <LiquidCrystal.h>
LiquidCrystal lcd(12, 11, 5, 4, 3, 6);
void setup(){Serial.begin(115200);lcd.begin(16,2);lcd.print("Light ADC:");}
void loop(){int value=analogRead(A0);Serial.print("Light ADC: ");Serial.println(value);lcd.setCursor(0,1);lcd.print(value);lcd.print("    ");delay(100);}
