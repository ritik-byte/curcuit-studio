// Common-cathode seven-segment display with one resistor per segment.
const byte digits[]={0x3f,0x06,0x5b,0x4f,0x66,0x6d,0x7d,0x07,0x7f,0x6f};
void setup(){for(int pin=2;pin<=9;pin++)pinMode(pin,OUTPUT);}
void loop(){for(int digit=0;digit<10;digit++){for(int bit=0;bit<8;bit++)digitalWrite(bit+2,(digits[digit]>>bit)&1);delay(500);}}
