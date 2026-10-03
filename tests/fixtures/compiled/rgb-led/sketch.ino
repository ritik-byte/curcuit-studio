// Common cathode, one 220-ohm resistor per color channel.
void setup(){for(int pin=2;pin<=4;pin++)pinMode(pin,OUTPUT);}
void loop(){for(int mask=1;mask<8;mask++){for(int i=0;i<3;i++)digitalWrite(i+2,(mask>>i)&1);delay(500);}}
