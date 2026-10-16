#include <LiquidCrystal.h>
LiquidCrystal lcd(12, 11, 5, 4, 3, 6);
void setup(){Serial.begin(115200);pinMode(2,INPUT);lcd.begin(16,2);}
void loop(){
 int value=analogRead(A0);bool alarm=digitalRead(2)==LOW;
 Serial.print("Level: ");Serial.print(value);Serial.print(", Alarm: ");Serial.println(alarm?"ON":"OFF");
 lcd.setCursor(0,0);lcd.print("Gas ADC: ");lcd.print(value);lcd.print("    ");
 lcd.setCursor(0,1);lcd.print(alarm?"Alarm: ON       ":"Alarm: OFF      ");delay(100);
}
