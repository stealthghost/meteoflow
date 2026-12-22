# Meteoflow

## Docker Compose

Docker builds two Alpine Linux images. Node.js serves the dashboard and proxies REST requests to Spring Boot at `http://backend:8080` on the Compose network. Only the frontend publishes a host port.

### 1. Check Docker

Start Docker Desktop or Docker Engine with the Compose plugin. Use Linux containers and a recent Docker Compose version that supports `up --wait`. The images include Node.js, Maven and Java. The first build needs internet access to download images and dependencies.

```sh
docker version
docker compose version
```

Check that `docker version` reports both a client and a server.

### 2. Open the project

If you downloaded a source archive, extract it and open a terminal in the folder containing `compose.yaml` and `Dockerfile`. For a fresh checkout, run the following once the Docker changes are on `main`.

```sh
git clone https://github.com/stealthghost/meteoflow.git
cd meteoflow
```

Run the remaining commands from this folder. To use a different host port, set `PORT=8090` in a `.env` file here and substitute `8090` for `8080` in the browser and API URLs below.

### 3. Validate the configuration and build both images

```sh
docker compose config --quiet
docker compose build
```

### 4. Start both services

```sh
docker compose up -d --wait
docker compose ps
```

Compose waits for Spring Boot's health check before starting Node.js. Both services should show `healthy`. If either fails, run `docker compose logs --tail=100 backend frontend`.

### 5. Check the dashboard and live forecast

Open http://localhost:8080 and search for Singapore. The dashboard should show current conditions and a seven-day forecast. You can also open these URLs in a browser to check the REST responses.

- [City search](http://localhost:8080/api/search?name=Singapore) returns matching cities in `results`.
- [Forecast](http://localhost:8080/api/forecast?lat=1.29&lon=103.85) returns `current`, `hourly` and `daily` data.

### 6. Stop or rebuild

Stop and remove both containers and their network with `docker compose down`. After editing the source, rebuild and start both services with `docker compose up --build -d --wait`.

### Optional configuration

Compose passes `OPENMETEO_API_KEY` from the host environment to the backend at runtime. The public Open-Meteo endpoints work without a key for non-commercial use. For an independently hosted backend, set `BACKEND_URL` on the frontend to its HTTP origin.

## Local development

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
