package weather;

import com.fasterxml.jackson.databind.JsonNode;
import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import java.time.Duration;
import java.util.UUID;
import java.util.Arrays;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.PropertySource;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

@SpringBootApplication
@PropertySource(value = "file:${user.home}/.config/meteoflow/application.properties", ignoreResourceNotFound = true)
@RestController
public class Meteoflow {
    private record Result(JsonNode data, String id) {}

    private final Cache<String, Result> cache = Caffeine.newBuilder()
            .expireAfterWrite(Duration.ofSeconds(2)).maximumSize(512).build();
    private final RestClient client;

    private final String apiKey;

    public Meteoflow(@Value("${openmeteo.api-key:}") String apiKey) {
        this.apiKey = apiKey.strip();
        var factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(4000);
        factory.setReadTimeout(8000);
        client = RestClient.builder().requestFactory(factory).build();
    }

    public static void main(String[] args) {
        SpringApplication.run(Meteoflow.class, args);
    }

    private ResponseEntity<JsonNode> fetch(String key, String url, Object... params) {
        try {
            Result result = cache.get(key, ignored -> {
                JsonNode data = request(url, params);
                if (data == null || !data.isObject()) {
                    throw new RestClientException("Empty result");
                }
                return new Result(data, UUID.randomUUID().toString());
            });
            return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                    .header("X-Fetch-Id", result.id()).body(result.data());
        } catch (RestClientException e) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Open-Meteo unavailable");
        }
    }

    private JsonNode request(String url, Object[] params) {
        if (!apiKey.isEmpty()) {
            url = url.replace("https://", "https://customer-") + "&apikey={key}";
            params = Arrays.copyOf(params, params.length + 1);
            params[params.length - 1] = apiKey;
        }
        return client.get().uri(url, params).retrieve().body(JsonNode.class);
    }

    @GetMapping("/health")
    public ResponseEntity<Void> health() {
        return ResponseEntity.ok().build();
    }

    @GetMapping("/search")
    public ResponseEntity<JsonNode> search(@RequestParam String name) {
        name = name.strip();
        if (name.length() < 2 || name.length() > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        return fetch("search:" + name,
                "https://geocoding-api.open-meteo.com/v1/search?name={name}&count=6", name);
    }

    @GetMapping("/forecast")
    public ResponseEntity<JsonNode> forecast(@RequestParam double lat, @RequestParam double lon) {
        if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        return fetch("forecast:" + lat + ":" + lon,
                "https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}"
                + "&timezone=auto&timeformat=unixtime"
                + "&current=temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m,relative_humidity_2m"
                + "&hourly=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,is_day,wind_speed_10m,precipitation_probability,uv_index"
                + "&daily=temperature_2m_max,temperature_2m_min,weather_code,sunrise,sunset,precipitation_probability_max"
                + ",relative_humidity_2m_mean,wind_speed_10m_max,uv_index_max",
                lat, lon);
    }
}
