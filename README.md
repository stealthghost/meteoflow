# Meteoflow

Run with Java 17, Maven 3.9 and Node.js 22 or 24.

```sh
mvn package
node server.mjs
```

Open http://localhost:8080. Node.js serves the dashboard and forwards REST requests to the Spring Boot process it starts on the next loopback port. Set PORT to change the frontend port.

- GET /api/search?name=Singapore returns city matches.
- GET /api/forecast?lat=1.29&lon=103.85 returns current, hourly and daily weather with Unix timestamps and the local timezone.

Spring Boot caches successful Open-Meteo responses by request for two seconds. The X-Fetch-Id response header identifies each upstream fetch.

## Open-Meteo credentials

The public endpoints work without a key for non-commercial use. To use the customer APIs, put the following placeholder in ~/.config/meteoflow/application.properties and supply OPENMETEO_API_KEY through your runtime secret manager before starting the app.

```properties
openmeteo.api-key=${OPENMETEO_API_KEY:}
```

Weather data from [Open-Meteo](https://open-meteo.com/) and location data from [GeoNames](https://www.geonames.org/). DM Sans is distributed under the SIL Open Font License in public/OFL.txt.
