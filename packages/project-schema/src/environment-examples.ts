import {newProject,parseProject,type Project} from './storage.ts';
export function environmentExample(kind:'dht22'|'mq2'):Project {
 const p=newProject('uno');p.title=kind==='dht22'?'DHT22 temperature and humidity':'MQ-2 gas alarm';
 p.components.push({id:kind,type:kind,modelVersion:'1.0.0',position:{x:400,y:180},rotation:0,properties:kind==='dht22'?{temperatureC:24,humidityPercent:50}:{value:200,threshold:512}});
 for(const [sensorPin,boardPin]of [['VCC','5V'],['GND','GND'],...(kind==='dht22'?[['DATA','D2']]:[['AO','A0'],['DO','D2']])])p.wires.push({id:kind+'-'+sensorPin,from:{componentId:kind,pinId:sensorPin},to:{componentId:'uno',pinId:boardPin}});
 p.firmware.files[0].content=kind==='dht22'?`#include <DHT.h>
// The simulated three-pin module includes an ideal DATA pull-up.
DHT sensor(2, DHT22);
void setup() {
  Serial.begin(115200);
  sensor.begin();
}
void loop() {
  float humidity = sensor.readHumidity();
  float temperature = sensor.readTemperature();
  if (isnan(humidity) || isnan(temperature)) Serial.println("Sensor read failed");
  else {
    Serial.print("Temperature: "); Serial.print(temperature, 1);
    Serial.print(" C, Humidity: "); Serial.print(humidity, 1);
    Serial.println(" %");
  }
  delay(2100);
}
`:`// Generic MQ-2 module: AO=A0, active-LOW alarm DO=D2.
// The adjustable level is a simulated ADC setting, not calibrated ppm.
void setup() { Serial.begin(115200); pinMode(2, INPUT); }
void loop() {
  Serial.print("Level: "); Serial.print(analogRead(A0));
  Serial.print(", Alarm: "); Serial.println(digitalRead(2) == LOW ? "ON" : "OFF");
  delay(100);
}
`;
 return parseProject(p);
}
