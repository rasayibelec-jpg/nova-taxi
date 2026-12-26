export const BASE_FEE_CHF = 6.60;
export const PER_KM_CHF = 4.20;

const USER_AGENT = "NovaTaxi/1.0 (https://www.nova-taxi.com; info@nova-taxi.com)";
const ROAD_FACTOR = 1.3;
const geoCache = new Map();

export function calculatePrice(distanceMeters) {
  const km = distanceMeters / 1000;
  const price = BASE_FEE_CHF + km * PER_KM_CHF;
  return Math.round(price * 20) / 20;
}

async function getJson(url, timeoutMs) {
  const res = await fetch(url, {
    headers: { "User-Agent": USER_AGENT, "Accept-Language": "de" },
    cache: "no-store",
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${new URL(url).host}`);
  return res.json();
}

async function geocodePhoton(q) {
  const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=1&lang=de&lat=47.05&lon=8.5`;
  const data = await getJson(url, 6000);
  const c = data?.features?.[0]?.geometry?.coordinates;
  return c ? { lat: c[1], lng: c[0] } : null;
}

let nominatimQueue = Promise.resolve();

// Nominatim usage policy: max 1 request per second.
function geocodeNominatim(q) {
  const run = nominatimQueue.then(() => nominatimFetch(q));
  nominatimQueue = run.catch(() => {}).then(() => new Promise((r) => setTimeout(r, 1100)));
  return run;
}

async function nominatimFetch(q) {
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&viewbox=5.9,47.9,10.6,45.8&bounded=0&q=${encodeURIComponent(q)}`;
  const data = await getJson(url, 6000);
  const r = data?.[0];
  return r ? { lat: +r.lat, lng: +r.lon } : null;
}

// Airport polygons geocode to their centroid, which snaps to a road on the wrong side; use terminal drop-off points instead.
const KNOWN_PLACES = [
  { re: /(flughafen|airport|aéroport|aeroporto)\s*(z(ü|ue|u)rich|kloten)|(z(ü|ue|u)rich|kloten)[\s-]*(flughafen|airport)|\bzrh\b/i, point: { lat: 47.4505, lng: 8.5622 } },
  { re: /euroairport|(flughafen|airport|aéroport)\s*(basel|mulhouse)|(basel|mulhouse)[\s-]*(flughafen|airport)|\bbsl\b/i, point: { lat: 47.599, lng: 7.529 } },
];

export async function geocode(address) {
  const known = KNOWN_PLACES.find((k) => k.re.test(address));
  if (known) return known.point;
  const key = address.trim().toLowerCase();
  if (geoCache.has(key)) return geoCache.get(key);
  let point = null;
  try {
    point = await geocodePhoton(address);
  } catch (e) {
    console.warn("[geocode] photon failed:", e?.message);
  }
  if (!point) point = await geocodeNominatim(address);
  // Long autocomplete labels ("Name, Street, ZIP City, Country") can be too specific for Nominatim.
  const parts = address.split(",").map((p) => p.trim()).filter(Boolean);
  for (let i = 1; !point && parts.length - i >= 2 && i <= 3; i++) {
    point = await geocodeNominatim(parts.slice(i).join(", "));
  }
  if (point) {
    if (geoCache.size > 2000) geoCache.clear();
    geoCache.set(key, point);
  }
  return point;
}

function haversineMeters(a, b) {
  const R = 6371000;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

const kmText = (m) => `${(m / 1000).toFixed(1)} km`;
const minText = (s) => {
  const min = Math.round(s / 60);
  return min >= 60 ? `${Math.floor(min / 60)} Std. ${min % 60} Min.` : `${min} Min.`;
};

export async function fetchDistance(origin, destination) {
  const [a, b] = await Promise.all([geocode(origin), geocode(destination)]);
  if (!a || !b) {
    const err = new Error("Address not found");
    err.code = "NOT_FOUND";
    throw err;
  }

  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${a.lng},${a.lat};${b.lng},${b.lat}?overview=false`;
    const data = await getJson(url, 8000);
    const route = data?.code === "Ok" ? data.routes?.[0] : null;
    if (!route) throw new Error(`OSRM ${data?.code || "no route"}`);
    return {
      distanceMeters: route.distance,
      distanceText: kmText(route.distance),
      durationSeconds: route.duration,
      durationText: minText(route.duration),
      approximate: false,
    };
  } catch (e) {
    console.warn("[distance] OSRM failed, using straight-line estimate:", e?.message);
    const meters = haversineMeters(a, b) * ROAD_FACTOR;
    return {
      distanceMeters: meters,
      distanceText: `ca. ${kmText(meters)}`,
      durationSeconds: null,
      durationText: null,
      approximate: true,
    };
  }
}
