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
  hour,
  availableHours,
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
const dayTrack = $("#day-track");
let selectedDay = 0;
let drag = null;

function renderDayTrack() {
  const daily = data.daily;
  const labels = daily.time.map((time, index) => {
    const weekday = index ? local(time + 43200, { weekday: "short" }) : "Today";
    const date = local(time + 43200, { month: "short", day: "numeric" });
    return `<span class="day-stop">${weather(daily.weather_code[index])}
      <span>${weekday}<small>${date}</small></span></span>`;
  });
  dayTrack.innerHTML = labels.join("");
  dayTrack.style.setProperty("--selected", selectedDay);
  dayTrack.children[selectedDay].classList.add("selected");
  dayTrack.setAttribute("aria-valuenow", selectedDay);
  dayTrack.setAttribute(
    "aria-valuetext",
    selectedDay
      ? local(daily.time[selectedDay] + 43200, {
          weekday: "long",
          month: "long",
          day: "numeric",
        })
      : "Today",
  );
  $("#earlier").disabled = selectedDay === 0;
  $("#later").disabled = selectedDay === daily.time.length - 1;
}

function selectDay(index) {
  if (index === selectedDay || index < 0 || index >= data.daily.time.length)
    return;
  const direction = Math.sign(index - selectedDay);
  selectedDay = index;
  offset = 0;
  render(direction);
}

$("#earlier").onclick = () => selectDay(selectedDay - 1);
$("#later").onclick = () => selectDay(selectedDay + 1);
dayTrack.onkeydown = (event) => {
  const positions = {
    ArrowRight: selectedDay + 1,
    ArrowUp: selectedDay + 1,
    ArrowLeft: selectedDay - 1,
    ArrowDown: selectedDay - 1,
    Home: 0,
    End: data.daily.time.length - 1,
  };
  if (Object.hasOwn(positions, event.key)) {
    event.preventDefault();
    selectDay(positions[event.key]);
  }
};

dayTrack.onpointerdown = (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  dayTrack.setPointerCapture(event.pointerId);
  drag = event;
};
dayTrack.onpointermove = (event) => {
  if (event.pointerId !== drag?.pointerId) return;
  const dx = event.clientX - drag.clientX;
  const step = dayTrack.clientWidth / data.daily.time.length;
  const min = selectedDay === 0 ? 0 : -step;
  const max = selectedDay === data.daily.time.length - 1 ? 0 : step;
  dayTrack.style.setProperty("--drag", Math.min(max, Math.max(min, dx)) + "px");
};
dayTrack.onlostpointercapture = () => {
  dayTrack.style.removeProperty("--drag");
  drag = null;
};
dayTrack.onpointerup = (event) => {
  if (event.pointerId !== drag?.pointerId) return;
  const dx = event.clientX - drag.clientX;
  const dy = event.clientY - drag.clientY;
  drag = null;
  if (Math.abs(dx) >= 24 && Math.abs(dx) > Math.abs(dy)) {
    selectDay(selectedDay + Math.sign(dx));
  } else if (Math.hypot(dx, dy) < 12) {
    const rect = dayTrack.getBoundingClientRect();
    selectDay(
      Math.floor(
        ((event.clientX - rect.left) / rect.width) * data.daily.time.length,
      ),
    );
  }
};

function renderHours() {
  const h = data.hourly;
  const count = Math.min(availableHours, compact.matches ? 5 : 7);
  offset = Math.min(Math.max(0, offset), availableHours - count);
  $("#prev").disabled = offset === 0;
  $("#next").disabled = offset === availableHours - count;
  const times = Array.from({ length: count }, (_, i) => hour + offset + i);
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
    ${!selectedDay && i === hour ? "Now" : local(h.time[i], { hour: "numeric" })}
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
  const index = selectedDay;
  const today = index === 0;
  const time = today ? c.time : d.time[index] + 43200;
  const code = today ? c.weather_code : d.weather_code[index];
  const daylight = today ? c.is_day : true;
  const high = d.temperature_2m_max[index];
  const low = d.temperature_2m_min[index];
  if (today) {
    hour = Math.max(0, h.time.findLastIndex((t) => t <= c.time));
    availableHours = 24;
  } else {
    // Match the local dates shown on the chart, including 23- and 25-hour days.
    const date = new Intl.DateTimeFormat("en-US", { timeZone: data.timezone });
    const selectedDate = date.format(time * 1000);
    const dates = h.time.map((t) => date.format(t * 1000));
    hour = dates.indexOf(selectedDate);
    availableHours = dates.lastIndexOf(selectedDate) - hour + 1;
  }
  showSky(code, daylight, direction);
  renderDayTrack();
  $("#city").textContent = place.name;
  $("#date").textContent =
    local(time, { weekday: "long", month: "long", day: "numeric" }) +
    "  ·  " +
    (today ? clock(time) : "Daily forecast");
  $("#current").innerHTML =
    `<b>${temp(today ? c.temperature_2m : high)}</b>${weather(code, daylight)}
    <div><strong>${condition(code, daylight)}</strong>
    <small>${today ? "Feels like " + temp(c.apparent_temperature) : "High " + temp(high) + " · Low " + temp(low)}</small>
    <small>${today ? "H: " + temp(high) + " &nbsp; L: " + temp(low) : (d.precipitation_probability_max[index] ?? "–") + "% precipitation"}</small></div>`;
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
  const uv = Math.round(today ? h.uv_index[hour] : d.uv_index_max[index]);
  const wind = today ? c.wind_speed_10m : d.wind_speed_10m_max[index];
  const metrics = [
    [
      "drop",
      today ? "Humidity" : "Avg humidity",
      today ? c.relative_humidity_2m : d.relative_humidity_2m_mean[index],
      "%",
    ],
    [
      "wind",
      today ? "Wind" : "Max wind",
      Math.round(wind * (fahrenheit ? 0.621371 : 1)),
      fahrenheit ? "mph" : "km/h",
    ],
    [
      "uv",
      today ? "UV index" : "Max UV",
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
      selectedDay = 0;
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
