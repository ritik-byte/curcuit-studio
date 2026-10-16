#include <LiquidCrystal.h>
LiquidCrystal lcd(12, 11, 5, 4, 3, 6);
void setup(){Serial.begin(115200);pinMode(2,INPUT);lcd.begin(16,2);lcd.print("PIR motion:");}
void loop(){bool motion=digitalRead(2)==HIGH;Serial.println(motion?"Motion":"Clear");lcd.setCursor(0,1);lcd.print(motion?"Motion          ":"Clear           ");delay(100);}
