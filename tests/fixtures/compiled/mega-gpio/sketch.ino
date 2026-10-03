#ifndef ARDUINO_AVR_MEGA2560
#error Wrong board
#endif
volatile byte ram[4096];
void setup(){Serial.begin(115200);pinMode(53,OUTPUT);pinMode(22,INPUT_PULLUP);pinMode(8,OUTPUT);ram[4095]=77;}
void loop(){digitalWrite(53,digitalRead(22)==LOW);digitalWrite(8,HIGH);Serial.print(ram[4095]);Serial.print(',');Serial.println(analogRead(A15));delay(20);digitalWrite(8,LOW);delay(20);}
