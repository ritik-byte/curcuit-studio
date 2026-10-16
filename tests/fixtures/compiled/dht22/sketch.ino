#include <DHT.h>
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
