void setup(){Serial.begin(115200);pinMode(13,OUTPUT);}
void loop(){int value=analogRead(A0);Serial.println(value);digitalWrite(13,value>512);delay(20);}
