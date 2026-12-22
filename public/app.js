const $ = (selector) => document.querySelector(selector);
const paths = {
  search: "M21 21l-5-5 M18 10a8 8 0 1 1-16 0a8 8 0 1 1 16 0",
  locate:
    "M12 1v4m0 14v4M1 12h4m14 0h4M20 12a8 8 0 1 1-16 0a8 8 0 1 1 16 0M15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0",
  pin: "M20 10Q20 15 12 22Q4 15 4 10a8 8 0 0 1 16 0M15 10a3 3 0 1 1-6 0a3 3 0 1 1 6 0",
  clock: "M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M12 6v6l4 2",
  calendar:
    "M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18M8 14h1m3 0h1m3 0h1M8 17h1m3 0h1",
  prev: "M15 6l-6 6 6 6",
  next: "M9 6l6 6-6 6",
  rise: "M2 18h20M5 21h14M6 16a6 6 0 0 1 12 0M12 7V1m-3 3 3-3 3 3M2 9l2 2m16 0 2-2",
  set: "M2 18h20M5 21h14M6 16a6 6 0 0 1 12 0M12 1v6M9 4l3 3 3-3M2 9l2 2m16 0 2-2",
  wind: "M2 9h9a3 3 0 1 0-3-3M2 13h17a3 3 0 1 0-3-3M3 17h8a3 3 0 1 1-3 3",
  drop: "M12 2Q5 11 5 15a7 7 0 0 0 14 0Q19 11 12 2",
  uv: "M17 12a5 5 0 1 1-10 0a5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
};
function icon(name, size = 21) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
}
document
  .querySelectorAll("[data-icon]")
  .forEach((el) => (el.innerHTML = icon(el.dataset.icon)));

function condition(code, day = true) {
  if (code <= 3)
    return [
      day ? "Clear sky" : "Clear night",
      "Mainly clear",
      "Partly cloudy",
      "Overcast",
    ][code];
  if (code <= 48) return "Fog";
  if (code <= 57) return code >= 56 ? "Freezing drizzle" : "Drizzle";
  if (code <= 67)
    return code >= 66
      ? "Freezing rain"
      : code === 61
        ? "Light rain"
        : code === 65
          ? "Heavy rain"
          : "Rain";
  if (code <= 77 || code === 85 || code === 86) return "Snow";
  return code <= 82 ? "Rain showers" : "Thunderstorm";
}
document.body.insertAdjacentHTML(
  "beforeend",
  `<svg width="0" height="0" style="position:absolute"><defs>
  <linearGradient id="cloud" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#aec9ef"/></linearGradient>
  <linearGradient id="light" x2="0" y2="1"><stop stop-color="#ffe48a"/><stop offset="1" stop-color="#ffab32"/></linearGradient>
</defs></svg>`,
);
function weather(code, day = true) {
  const label = condition(code, day);
  let art = "";
  if (code <= 2 || (code >= 80 && code <= 82)) {
    const rays = Array.from(
      { length: 8 },
      (_, i) =>
        `<path transform="rotate(${i * 45})" d="M0 -19v-5" stroke="#ffcd55" stroke-width="4" stroke-linecap="round"/>`,
    ).join("");
    art = `<g transform="${code ? "translate(41 22) scale(.82)" : "translate(32 32)"}">${
      day
        ? rays + '<circle r="15" fill="url(#light)"/>'
        : '<path fill="#ffe7aa" d="M-4-21A21 21 0 1 0 21 6Q-8 8-4-21"/>'
    }</g>`;
  }
  if (code)
    art += `<path transform="translate(0 ${code > 3 ? -8 : 0})" fill="url(#cloud)" d="M16 51a12 12 0 0 1-1-24a16 16 0 0 1 31 2a11 11 0 1 1 1 22Z"/>`;
  if (code > 3 && code <= 48)
    art += '<path stroke="#cee2fa" stroke-width="4" d="M9 50h38M18 57h36"/>';
  if (code > 48) {
    if (label === "Snow")
      art +=
        '<path stroke="white" stroke-width="6" stroke-linecap="round" d="M17 51h.1M31 56h.1M45 51h.1"/>';
    else
      art +=
        '<path stroke="#62b5ff" stroke-width="5" stroke-linecap="round" d="M18 49l-4 8M32 49l-4 8M46 49l-4 8"/>';
  }
  if (code >= 95)
    art += '<path fill="#ffc947" d="M29 34h12l-8 11h8L24 63l5-14h-8Z"/>';
  return `<svg class="weather" viewBox="0 0 64 64" role="img" aria-label="${label}"><title>${label}</title>${art}</svg>`;
}

let place = JSON.parse(localStorage.city || "null") || {
  name: "Singapore",
  latitude: 1.28967,
  longitude: 103.85007,
};
let data,
  currentHour = 0,
  selectedHour = null,
  availableHours = 0,
  offset = 0;
let fahrenheit = localStorage.unit === "F";
const temp = (c) => Math.round(fahrenheit ? c * 1.8 + 32 : c) + "°";
const local = (time, options) =>
  new Date(time * 1000).toLocaleString("en-US", {
    ...options,
    timeZone: data.timezone,
  });
const clock = (time) => local(time, { hour: "numeric", minute: "2-digit" });
const pop = (value) =>
  `<span class="pop"><svg width="10" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="${paths.drop}"/></svg>${value ?? "–"}%</span>`;
const compact = matchMedia("(max-width:650px)");
const hourTrack = $("#hour-track");

function lastSliderHour() {
  return Math.min(currentHour + 23, data.hourly.time.length - 1);
}

function renderHourTrack() {
  const h = data.hourly;
  const end = lastSliderHour();
  const count = end - currentHour + 1;
  hourTrack.innerHTML = Array.from({ length: count }, (_, position) => {
    const index = currentHour + position;
    const time = h.time[index];
    return `<button type="button" class="hour-stop" role="option" tabindex="-1"
      id="hour-option-${index}" aria-selected="${index === selectedHour}"
      aria-posinset="${position + 1}" aria-setsize="${count}" data-index="${index}">
      <span>${index === currentHour ? "Now" : local(time, { hour: "numeric" })}<small>${local(time, { weekday: "short" })}</small></span>
      ${weather(h.weather_code[index], h.is_day[index])}<b>${temp(h.temperature_2m[index])}</b></button>`;
  }).join("");
  hourTrack.setAttribute("aria-activedescendant", `hour-option-${selectedHour}`);
  $("#earlier").disabled = selectedHour === currentHour;
  $("#later").disabled = selectedHour === end;
  requestAnimationFrame(() => {
    const option = hourTrack.querySelector(`[data-index="${selectedHour}"]`);
    if (!option) return;
    const trackBox = hourTrack.getBoundingClientRect();
    const optionBox = option.getBoundingClientRect();
    const left = hourTrack.scrollLeft + optionBox.left - trackBox.left;
    const right = left + optionBox.width;
    let target = hourTrack.scrollLeft;
    if (left < target) target = left;
    else if (right > target + hourTrack.clientWidth)
      target = right - hourTrack.clientWidth;
    else return;
    hourTrack.scrollTo({
      left: target,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  });
}

function selectHour(index) {
  if (
    index === selectedHour ||
    index < currentHour ||
    index > lastSliderHour()
  )
    return;
  const direction = Math.sign(index - selectedHour);
  selectedHour = index;
  offset = index - currentHour;
  render(direction);
}

$("#earlier").onclick = () => selectHour(selectedHour - 1);
$("#later").onclick = () => selectHour(selectedHour + 1);
hourTrack.onclick = (event) => {
  const option = event.target.closest(".hour-stop");
  if (!option) return;
  selectHour(Number(option.dataset.index));
  hourTrack.focus({ preventScroll: true });
};
hourTrack.onkeydown = (event) => {
  const positions = {
    ArrowRight: selectedHour + 1,
    ArrowUp: selectedHour + 1,
    ArrowLeft: selectedHour - 1,
    ArrowDown: selectedHour - 1,
    Home: currentHour,
    End: lastSliderHour(),
  };
  if (Object.hasOwn(positions, event.key)) {
    event.preventDefault();
    selectHour(positions[event.key]);
  }
};

function renderHours() {
  const h = data.hourly;
  const count = Math.min(availableHours, compact.matches ? 5 : 7);
  offset = Math.min(Math.max(0, offset), availableHours - count);
  $("#prev").disabled = offset === 0;
  $("#next").disabled = offset === availableHours - count;
  const times = Array.from(
    { length: count },
    (_, i) => currentHour + offset + i,
  );
  const temperatures = times.map((i) => h.temperature_2m[i]);
  const low = Math.min(...temperatures);
  const span = Math.max(3, Math.max(...temperatures) - low);
  const points = temperatures.map((t, i) => [
    ((i + 0.5) * 100) / count,
    42 - ((t - low) * 32) / span,
  ]);
  let path = "M0 " + points[0][1];
  points.forEach(([x, y], i) => {
    const mid = (i * 100) / count;
    path += ` C${mid} ${points[Math.max(0, i - 1)][1]} ${mid} ${y} ${x} ${y}`;
  });
  path += " H100";
  $("#hours").style.setProperty("--count", count);
  $("#hours").innerHTML =
    times
      .map(
        (i) => `<div class="hour">
    ${i === currentHour ? "Now" : local(h.time[i], { hour: "numeric" })}
    ${weather(h.weather_code[i], h.is_day[i])}<b>${temp(h.temperature_2m[i])}</b></div>`,
      )
      .join("") +
    `<svg id="plot" viewBox="0 0 100 58" preserveAspectRatio="none" aria-hidden="true">
    <defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="#4388ff" stop-opacity=".36"/><stop offset="1" stop-color="#4388ff" stop-opacity="0"/></linearGradient></defs>
    <path d="${path} V58 H0Z" fill="url(#fade)"/>
    <path d="${path}" fill="none" stroke="#70a8ff" stroke-width="2.4" vector-effect="non-scaling-stroke"/>
    ${points.map(([x, y]) => `<path d="M${x} ${y}v.01" stroke-linecap="round" stroke-width="7" stroke="#b4d6ff" vector-effect="non-scaling-stroke"/>`).join("")}</svg>` +
    times.map((i) => pop(h.precipitation_probability[i])).join("");
}
function skyType(code) {
  if (code <= 3) return ["clear", "fair", "partly", "overcast"][code];
  if (code <= 48) return "fog";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if (code >= 95) return "storm";
  return "rain";
}

function showSky(code, daylight, direction) {
  const container = $("#sky");
  const previous = container.lastElementChild;
  const light = daylight ? "day" : "night";
  const sameWeather =
    previous && condition(Number(previous.dataset.code)) === condition(code);
  // Finish any earlier day change without restarting the cloud and rain loops.
  if (direction && previous?.previousElementSibling) {
    previous.getAnimations().forEach((animation) => animation.cancel());
    previous.previousElementSibling.remove();
  }
  if (sameWeather && previous.dataset.light === light) return;

  const sky = $("#sky-layer").content.firstElementChild.cloneNode(true);
  renderSky(sky, code, light);
  if (
    !previous ||
    sameWeather ||
    !direction ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    container.replaceChildren(sky);
    return;
  }
  container.append(sky);
  const transition = sky.animate(
    [
      { opacity: 0, transform: `translateX(${-direction * 10}%) scale(1.2)` },
      { opacity: 1, transform: "none" },
    ],
    { duration: 650, easing: "ease-out" },
  );
  transition.onfinish = () => previous.remove();
}

function renderSky(sky, code, light) {
  const scene = skyType(code);
  sky.toggleAttribute("data-covered", code >= 3);
  sky.dataset.code = code;
  sky.dataset.scene = scene;
  sky.dataset.light = light;
  const particles = sky.querySelector(".particles");

  const snow = scene === "snow";
  const stars = light === "night" && code <= 2;
  const rain = scene === "rain" || scene === "storm";
  if (!snow && !stars && !rain) return;
  const heavy = [65, 67, 75, 82, 86].includes(code) || scene === "storm";
  const count = heavy ? 100 : code >= 51 && code <= 57 ? 30 : 64;
  const period = stars ? 2 : snow ? 5 : 0.7;
  for (let i = 0; i < count; i++) {
    const particle = document.createElement("i");
    const duration = period * (0.7 + Math.random());
    particle.style.left = Math.random() * 105 + "%";
    if (stars) particle.style.top = Math.random() * 75 + "%";
    particle.style.animationDuration = duration + "s";
    particle.style.animationDelay = -Math.random() * duration + "s";
    particle.style.opacity = 0.3 + Math.random() * 0.6;
    particles.append(particle);
  }
}

function render(direction = 0) {
  document
    .querySelectorAll("#units button")
    .forEach((button, i) =>
      button.setAttribute("aria-pressed", Boolean(i) === fahrenheit),
    );
  if (!data) return;
  const { current: c, hourly: h, daily: d } = data;
  currentHour = Math.max(0, h.time.findLastIndex((t) => t <= c.time));
  const lastHour = lastSliderHour();
  if (
    selectedHour === null ||
    selectedHour < currentHour ||
    selectedHour > lastHour
  )
    selectedHour = currentHour;
  availableHours = lastHour - currentHour + 1;
  const index = Math.max(
    0,
    d.time.findLastIndex((t) => t <= h.time[selectedHour]),
  );
  const now = selectedHour === currentHour;
  const time = now ? c.time : h.time[selectedHour];
  const code = now ? c.weather_code : h.weather_code[selectedHour];
  const daylight = now ? c.is_day : h.is_day[selectedHour];
  const high = d.temperature_2m_max[index];
  const low = d.temperature_2m_min[index];
  const temperature = now
    ? c.temperature_2m
    : h.temperature_2m[selectedHour];
  const apparent = now
    ? c.apparent_temperature
    : (h.apparent_temperature?.[selectedHour] ?? temperature);
  showSky(code, daylight, direction);
  renderHourTrack();
  $("#city").textContent = place.name;
  $("#date").textContent =
    local(time, { weekday: "long", month: "long", day: "numeric" }) +
    "  ·  " +
    clock(time);
  $("#current").innerHTML =
    `<b>${temp(temperature)}</b>${weather(code, daylight)}
    <div><strong>${condition(code, daylight)}</strong>
    <small>Feels like ${temp(apparent)}</small>
    <small>H: ${temp(high)} &nbsp; L: ${temp(low)}</small></div>`;
  $("#sun").innerHTML = [d.sunrise[index], d.sunset[index]]
    .map(
      (t, i) =>
        `<span title="${i ? "Sunset" : "Sunrise"}">${icon(i ? "set" : "rise")}${t ? clock(t) : "–"}</span>`,
    )
    .join("");
  renderHours();
  const min = Math.min(...d.temperature_2m_min);
  const range = Math.max(1, Math.max(...d.temperature_2m_max) - min);
  $("#days").innerHTML = d.time
    .map((time, i) => {
      const lo = d.temperature_2m_min[i],
        hi = d.temperature_2m_max[i];
      return `<div class="day"><span>${i ? local(time + 43200, { weekday: "short" }) : "Today"}</span>
      ${weather(d.weather_code[i])}${pop(d.precipitation_probability_max[i])}
      <b class="low">${temp(lo)}</b><div class="range"><i style="left:${(100 * (lo - min)) / range}%;width:${(100 * (hi - lo)) / range}%"></i></div><b>${temp(hi)}</b></div>`;
    })
    .join("");
  const uv = Math.round(h.uv_index[selectedHour] ?? 0);
  const wind = now
    ? c.wind_speed_10m
    : (h.wind_speed_10m[selectedHour] ?? 0);
  const metrics = [
    [
      "drop",
      "Humidity",
      now
        ? c.relative_humidity_2m
        : (h.relative_humidity_2m[selectedHour] ?? "–"),
      "%",
    ],
    [
      "wind",
      "Wind",
      Math.round(wind * (fahrenheit ? 0.621371 : 1)),
      fahrenheit ? "mph" : "km/h",
    ],
    [
      "uv",
      "UV index",
      uv,
      uv < 3
        ? "Low"
        : uv < 6
          ? "Moderate"
          : uv < 8
            ? "High"
            : uv < 11
              ? "Very high"
              : "Extreme",
    ],
  ];
  $("#details").innerHTML = metrics
    .map(
      ([symbol, title, value, unit]) =>
        `<section class="metric"><label>${icon(symbol, 18)}${title}</label><b>${value} <small>${unit}</small></b></section>`,
    )
    .join("");
  $("main").hidden = false;
}
$("#prev").onclick = () => {
  offset -= 4;
  renderHours();
};
$("#next").onclick = () => {
  offset += 4;
  renderHours();
};
compact.onchange = () => {
  if (data) renderHours();
};
document.querySelectorAll("#units button").forEach(
  (button, i) =>
    (button.onclick = () => {
      fahrenheit = Boolean(i);
      localStorage.unit = fahrenheit ? "F" : "C";
      render();
    }),
);

const statusBox = $("#status");
const input = $("input");
const results = $("#results");
let request = 0;
async function api(route, params) {
  const response = await fetch(
    "/api/" + route + "?" + new URLSearchParams(params),
  );
  if (!response.ok) throw new Error("Request failed");
  return response.json();
}
function notice(message, retry) {
  statusBox.hidden = !message;
  statusBox.textContent = message;
  if (retry) {
    const button = document.createElement("button");
    button.textContent = "Retry";
    button.onclick = retry;
    statusBox.append(button);
  }
}
async function load(city, quiet = false) {
  const id = ++request;
  if (!quiet) notice("Loading forecast…");
  try {
    const forecast = await api("forecast", {
      lat: city.latitude,
      lon: city.longitude,
    });
    if (id !== request) return;
    place = city;
    if (!quiet || data?.daily.time[0] !== forecast.daily.time[0]) {
      selectedHour = null;
      offset = 0;
    }
    data = forecast;
    if (!city.device) localStorage.city = JSON.stringify(city);
    render();
    notice("");
  } catch {
    if (id === request)
      notice("Could not update the forecast.", () => load(city));
  }
}
let queryId = 0,
  timer;
function closeSearch() {
  queryId++;
  results.hidden = true;
  clearTimeout(timer);
}
function searchMessage(message) {
  const line = document.createElement("div");
  line.textContent = message;
  results.replaceChildren(line);
  results.hidden = false;
}
input.oninput = () => {
  closeSearch();
  const name = input.value.trim();
  if (name.length < 2) return;
  const id = queryId;
  searchMessage("Searching…");
  timer = setTimeout(async () => {
    try {
      const cities = (await api("search", { name })).results;
      if (id !== queryId) return;
      if (!cities?.length) return searchMessage("No cities found");
      results.replaceChildren();
      for (const city of cities) {
        const button = document.createElement("button");
        button.textContent = [
          ...new Set([city.name, city.admin1, city.country].filter(Boolean)),
        ].join(", ");
        button.onclick = () => {
          closeSearch();
          input.value = "";
          load({
            name: city.name,
            latitude: city.latitude,
            longitude: city.longitude,
          });
        };
        results.append(button);
      }
    } catch {
      if (id === queryId) searchMessage("Search unavailable. Try again.");
    }
  }, 250);
};
input.onfocus = input.oninput;
document.addEventListener("click", (event) => {
  if (!event.target.closest("#search")) closeSearch();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeSearch();
  if (results.hidden || !$("#search").contains(event.target)) return;
  if (event.target === input && event.key === "Enter")
    results.querySelector("button")?.click();
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    const buttons = [...results.querySelectorAll("button")];
    const next =
      buttons.indexOf(event.target) + (event.key === "ArrowDown" ? 1 : -1);
    (buttons[next] || input).focus();
  }
});
$("#locate").onclick = () => {
  const id = ++request;
  notice("Finding your location…");
  const fail = () => {
    if (id === request)
      notice(
        "Location unavailable. Allow location access or search for a city.",
      );
  };
  if (!navigator.geolocation) return fail();
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => {
      if (id === request)
        load({
          name: "My location",
          latitude: coords.latitude.toFixed(3),
          longitude: coords.longitude.toFixed(3),
          device: true,
        });
    },
    fail,
    { timeout: 10000 },
  );
};
render();
load(place);
setInterval(() => {
  if (data && statusBox.hidden) load(place, true);
}, 600000);
