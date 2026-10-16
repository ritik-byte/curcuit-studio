#include <LiquidCrystal.h>
LiquidCrystal lcd(12, 11, 5, 4, 3, 6);
#include <DHT.h>
// The simulated three-pin module includes an ideal DATA pull-up.
DHT sensor(2, DHT22);
void setup() {
  Serial.begin(115200);
  lcd.begin(16, 2);
  sensor.begin();
}
void loop() {
  float humidity = sensor.readHumidity();
  float temperature = sensor.readTemperature();
  if (isnan(humidity) || isnan(temperature)) Serial.println("Sensor read failed");
  else {
    lcd.setCursor(0, 0); lcd.print("T: "); lcd.print(temperature, 1); lcd.print(" C    ");
    lcd.setCursor(0, 1); lcd.print("RH: "); lcd.print(humidity, 1); lcd.print(" %    ");
    Serial.print("Temperature: "); Serial.print(temperature, 1);
    Serial.print(" C, Humidity: "); Serial.print(humidity, 1);
    Serial.println(" %");
  }
  delay(2100);
}
