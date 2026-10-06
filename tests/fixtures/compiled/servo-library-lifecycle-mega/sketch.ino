#include <Servo.h>
Servo a,b;
void setup(){
 a.attach(13,500,2500); b.attach(12,500,2500);
 a.writeMicroseconds(750); b.writeMicroseconds(2250);
 delay(80); a.detach();
 delay(80); b.writeMicroseconds(1500); a.attach(13,500,2500); a.writeMicroseconds(1250);
}
void loop(){delay(20);}
