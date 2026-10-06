#include <Servo.h>
Servo motors[12];
void setup(){for(int i=0;i<12;i++){motors[i].attach(i+2,500,2500);motors[i].writeMicroseconds(750+i*30);}}
void loop(){delay(20);}
