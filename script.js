<<<<<<< HEAD
require("dotenv").config();  // loads .env file into process.env
=======
require("dotenv").config();  
>>>>>>> 9645c7ac4d3735b35660c0a0e2186ff014fd314d
const express    = require("express");
const https      = require("https");
const path       = require("path");
const { execFile }   = require("child_process");
<<<<<<< HEAD
const { MongoClient, ObjectId } = require("mongodb");
const multer     = require("multer");
=======
const { MongoClient, ObjectId } = require("mongodb"); // Clean, single import
const multer     = require("multer");
const fs         = require("fs");
>>>>>>> 9645c7ac4d3735b35660c0a0e2186ff014fd314d

const app  = express();
const PORT = 5000;
const host = "0.0.0.0";

const API_KEY = process.env.OPENWEATHER_KEY;

<<<<<<< HEAD
// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(express.json()); // Needed to parse JSON for the admin PATCH requests
app.use('/uploads', express.static(path.join(__dirname, 'uploads'))); // Serve uploaded images
const upload = multer({ dest: "uploads/" }); // Temporarily store images in local folder
=======
// REQUIRED: Allows Express to read the JSON sent from your Admin Panel
app.use(express.json()); 

// ─── Multer Setup for Image Uploads ───────────────────────────────────────────
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'breatheeasy-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

>>>>>>> 9645c7ac4d3735b35660c0a0e2186ff014fd314d

// ─── MongoDB Config ───────────────────────────────────────────────────────────
const MONGO_URI  = process.env.MONGO_URI;
const DB_NAME    = process.env.DB_NAME    || "aqi_delhi";
const COLLECTION = "readings";
<<<<<<< HEAD

const TTL_HOURS  = parseInt(process.env.TTL_HOURS) || 6;

// ─── MongoDB connection ───────────────────────────────────────────────────────
let db;         
let readings;   
let complaints; // Handle for community reports
=======
const TTL_HOURS  = parseInt(process.env.TTL_HOURS) || 6;

let db;         
let readings;   
let complaintsCollection; // New collection for community reports
>>>>>>> 9645c7ac4d3735b35660c0a0e2186ff014fd314d

async function connectMongo() {
  const client = new MongoClient(MONGO_URI, {
    serverSelectionTimeoutMS: 8000,
    connectTimeoutMS: 8000,
    tls: true,
    retryWrites: true,
  });

  await client.connect();
<<<<<<< HEAD
  db         = client.db(DB_NAME);
  readings   = db.collection(COLLECTION);
  complaints = db.collection("complaints");
=======
  db       = client.db(DB_NAME);
  readings = db.collection(COLLECTION);
  complaintsCollection = db.collection("complaints");
>>>>>>> 9645c7ac4d3735b35660c0a0e2186ff014fd314d

  const desiredTTL = TTL_HOURS * 3600;
  try {
    const existingIndexes = await readings.indexes();
    const ttlIndex = existingIndexes.find(ix => ix.name === "ttl_auto_delete");

    if (ttlIndex && ttlIndex.expireAfterSeconds !== desiredTTL) {
      console.log(`♻️  TTL changed (${ttlIndex.expireAfterSeconds}s → ${desiredTTL}s) — dropping old index...`);
      await readings.dropIndex("ttl_auto_delete");
    }
<<<<<<< HEAD
  } catch (e) {
    // Index might not exist yet
  }
=======
  } catch (e) {}
>>>>>>> 9645c7ac4d3735b35660c0a0e2186ff014fd314d

  await readings.createIndex(
    { createdAt: 1 },
    { expireAfterSeconds: desiredTTL, name: "ttl_auto_delete" }
  );

  await readings.createIndex(
    { station: 1, createdAt: -1 },
    { name: "station_time" }
  );

  console.log(`✅ MongoDB connected — TTL: ${TTL_HOURS}h — DB: ${DB_NAME}`);
}

// ─── DB helpers ───────────────────────────────────────────────────────────────
async function saveReading(doc) {
  if (!readings) return; 
  try {
    await readings.insertOne({
      station:   doc.station,
      aqi:       doc.aqi,
      pm25:      doc.pm25,
      pm10:      doc.pm10,
      rawPM25:   doc.rawPM25,
      rawPM10:   doc.rawPM10,
      rfPM25:    doc.rfPM25 ?? null,
      rfPM10:    doc.rfPM10 ?? null,
      modelUsed: doc.modelUsed,
      weather:   doc.weather,
      hour:      doc.hour,
      dow:       doc.dow,
      createdAt: new Date(),   
    });
  } catch (e) {
    console.error("[MongoDB] Insert failed:", e.message);
  }
}

async function getRecentReadings(stationName, limitN = 288) {
  if (!readings) return [];
  try {
    return await readings
      .find({ station: stationName })
      .sort({ createdAt: -1 })
      .limit(limitN)
      .toArray()
<<<<<<< HEAD
      .then(docs => docs.reverse());
=======
      .then(docs => docs.reverse()); 
>>>>>>> 9645c7ac4d3735b35660c0a0e2186ff014fd314d
  } catch (e) {
    console.error("[MongoDB] Query failed:", e.message);
    return [];
  }
}

<<<<<<< HEAD
async function getLastReading(stationName) {
  if (!readings) return null;
  try {
    return await readings
      .findOne({ station: stationName }, { sort: { createdAt: -1 } });
  } catch (e) {
    return null;
  }
}

// ─── AQI Calculation ──────────────────────────────────────────────────────────
function calcAQI_PM25(pm) {
  if (pm <= 12)    return linear(pm, 0,     12,    0,   50);
=======
// ─── AQI Calculation ──────────────────────────────────────────────────────────
function calcAQI_PM25(pm) {
  if (pm <= 12)    return linear(pm, 0,      12,    0,   50);
>>>>>>> 9645c7ac4d3735b35660c0a0e2186ff014fd314d
  if (pm <= 35.4)  return linear(pm, 12.1,  35.4,  51,  100);
  if (pm <= 55.4)  return linear(pm, 35.5,  55.4,  101, 150);
  if (pm <= 150.4) return linear(pm, 55.5,  150.4, 151, 200);
  if (pm <= 250.4) return linear(pm, 150.5, 250.4, 201, 300);
  return linear(pm, 250.5, 500, 301, 500);
}
function calcAQI_PM10(pm) {
  if (pm <= 54)  return linear(pm, 0,   54,  0,   50);
  if (pm <= 154) return linear(pm, 55,  154, 51,  100);
  if (pm <= 254) return linear(pm, 155, 254, 101, 150);
  if (pm <= 354) return linear(pm, 255, 354, 151, 200);
  if (pm <= 424) return linear(pm, 355, 424, 201, 300);
  return linear(pm, 425, 604, 301, 500);
}
function linear(C, Clow, Chigh, Ilow, Ihigh) {
  return Math.round(((Ihigh - Ilow) / (Chigh - Clow)) * (C - Clow) + Ilow);
}

// ─── Python RF Model ──────────────────────────────────────────────────────────
function runRFModel(features) {
  return new Promise((resolve) => {
    execFile(
<<<<<<< HEAD
      "python3",
=======
      "python",
>>>>>>> 9645c7ac4d3735b35660c0a0e2186ff014fd314d
      [path.join(__dirname, "predict.py"), JSON.stringify(features)],
      { timeout: 10000 },
      (err, stdout, stderr) => {
        if (err) {
          if (process.env.NODE_ENV !== "production")
            console.warn("[RF Model] Skipped:", stderr?.trim() || err.message);
          return resolve(null);
        }
        try   { resolve(JSON.parse(stdout.trim())); }
        catch { console.warn("[RF Model] Bad output:", stdout); resolve(null); }
      }
    );
  });
}

// ─── ML Trend Model ───────────────────────────────────────────────────────────
const DELHI_HOURLY_FACTOR = [
  1.35, 1.25, 1.15, 1.05, 1.00, 1.05,
  1.20, 1.45, 1.50, 1.30, 1.15, 1.05,
  1.00, 0.95, 0.95, 1.00, 1.10, 1.25,
  1.40, 1.55, 1.50, 1.45, 1.40, 1.38
];

function fitLinearTrend(values) {
  const n = values.length;
  if (n < 2) return { slope: 0, intercept: values[0] || 100 };
  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
  for (let i = 0; i < n; i++) {
    sumX += i; sumY += values[i]; sumXY += i * values[i]; sumX2 += i * i;
  }
  const slope     = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  return { slope, intercept };
}

async function predictAQI(stationName, hoursAhead = 3) {
  const history = await getRecentReadings(stationName, 12);

  const targetHour  = (new Date().getHours() + hoursAhead) % 24;
  const currentHour = new Date().getHours();
  const seasonal    = DELHI_HOURLY_FACTOR[targetHour] / DELHI_HOURLY_FACTOR[currentHour];

  if (history.length < 3) {
    if (history.length === 0) return null;
    const currentAQI = history[history.length - 1].aqi;
    return Math.max(0, Math.min(500, Math.round(currentAQI * seasonal)));
  }

  const aqiValues = history.map(r => r.aqi);
  const weights   = aqiValues.map((_, i) => i + 1);
  const weightSum = weights.reduce((a, b) => a + b, 0);
  const wma       = aqiValues.reduce((acc, v, i) => acc + v * weights[i], 0) / weightSum;

  const trend      = fitLinearTrend(aqiValues);
  const trendValue = trend.intercept + trend.slope * (aqiValues.length - 1 + hoursAhead * 12);
  const base       = 0.6 * wma + 0.4 * trendValue;

  return Math.max(0, Math.min(500, Math.round(base * seasonal)));
}

// ─── Delhi-NCR Road Adjacency Graph ──────────────────────────────────────────
const ADJACENCY = {
  "Connaught Place":  ["Karol Bagh", "Lajpat Nagar", "Rohini", "Civil Lines", "Paharganj"],
  "Karol Bagh":       ["Connaught Place", "Janakpuri", "Rohini", "Punjabi Bagh", "Paharganj"],
  "Paharganj":        ["Connaught Place", "Karol Bagh", "Civil Lines"],
  "Civil Lines":      ["Connaught Place", "Paharganj", "Rohini", "Shahdara"],
  "Rohini":           ["Karol Bagh", "Connaught Place", "Civil Lines", "Punjabi Bagh", "Bawana"],
  "Punjabi Bagh":     ["Karol Bagh", "Rohini", "Janakpuri", "Pitampura"],
  "Pitampura":        ["Rohini", "Punjabi Bagh", "Bawana"],
  "Bawana":           ["Rohini", "Pitampura", "Narela"],
  "Narela":           ["Bawana", "Sonipat"],
  "Janakpuri":        ["Karol Bagh", "Dwarka", "Vasant Kunj", "Punjabi Bagh", "Uttam Nagar"],
  "Uttam Nagar":      ["Janakpuri", "Dwarka", "Najafgarh"],
  "Dwarka":           ["Janakpuri", "Vasant Kunj", "Uttam Nagar", "Gurgaon"],
  "Najafgarh":        ["Uttam Nagar", "Dwarka", "Gurgaon"],
  "Vasant Kunj":      ["Janakpuri", "Dwarka", "Lajpat Nagar", "Saket", "Mehrauli"],
  "Saket":            ["Vasant Kunj", "Lajpat Nagar", "Mehrauli", "Faridabad"],
  "Mehrauli":         ["Vasant Kunj", "Saket", "Gurgaon"],
  "Lajpat Nagar":     ["Connaught Place", "Vasant Kunj", "Saket", "Okhla", "Shahdara"],
  "Okhla":            ["Lajpat Nagar", "Saket", "Faridabad", "Noida"],
  "Shahdara":         ["Civil Lines", "Lajpat Nagar", "Anand Vihar", "Patparganj"],
  "Anand Vihar":      ["Shahdara", "Patparganj", "Noida", "Ghaziabad"],
  "Patparganj":       ["Shahdara", "Anand Vihar", "Noida"],
  "Noida":            ["Okhla", "Anand Vihar", "Patparganj", "Greater Noida"],
  "Greater Noida":    ["Noida", "Ghaziabad", "Faridabad"],
  "Ghaziabad":        ["Anand Vihar", "Noida", "Greater Noida"],
  "Faridabad":        ["Saket", "Okhla", "Greater Noida"],
  "Gurgaon":          ["Dwarka", "Mehrauli", "Najafgarh", "Manesar"],
  "Manesar":          ["Gurgaon"],
  "Sonipat":          ["Narela"]
};

function findCleanRoute(from, to, stationAQIs) {
  const aqiMap = {};
  stationAQIs.forEach(s => { aqiMap[s.location] = s.predictedAQI || s.AQI; });

  const visited = new Set();
  const queue   = [[aqiMap[from] || 200, [from]]];
  while (queue.length > 0) {
    queue.sort((a, b) => a[0] - b[0]);
    const [cost, curPath] = queue.shift();
    const current = curPath[curPath.length - 1];
    if (current === to) return { path: curPath, totalAQI: cost };
    if (visited.has(current)) continue;
    visited.add(current);
    for (const neighbor of (ADJACENCY[current] || [])) {
      if (!visited.has(neighbor))
        queue.push([cost + (aqiMap[neighbor] || 200), [...curPath, neighbor]]);
    }
  }
  return null;
}

async function generateRouteAdvice(stations) {
  const aqiOf = s => s.predictedAQI ?? s.AQI;

  const sorted = [...stations].sort((a, b) => aqiOf(a) - aqiOf(b));
  const best   = sorted.slice(0, 3);
  const worst  = sorted.slice(-3);

  const advice = [
    {
      type: "avoid",
      areas:  worst.map(s => s.location),
      reason: `AQI ${worst.map(s => Math.round(aqiOf(s))).join(" / ")} — High pollution expected`,
    },
    {
      type: "prefer",
      areas:  best.map(s => s.location),
      reason: `AQI ${best.map(s => Math.round(aqiOf(s))).join(" / ")} — Relatively cleaner air`,
    }
  ];

  const routes = [];
  for (const [from, to] of [
    ["Rohini",          "Okhla"],
    ["Gurgaon",         "Ghaziabad"],
    ["Sonipat",         "Faridabad"],
    ["Dwarka",          "Noida"],
    ["Connaught Place", "Gurgaon"]
  ]) {
    const route = findCleanRoute(from, to, stations);
    if (route) routes.push({ from, to, ...route, avgAQI: Math.round(route.totalAQI / route.path.length) });
  }
  return { advice, routes };
}

<<<<<<< HEAD
// ─── Station Config ──────────────────────────────────────────────────────────
=======
// ─── Station Config — Full Delhi-NCR ─────────────────────────────────────────
>>>>>>> 9645c7ac4d3735b35660c0a0e2186ff014fd314d
const areas = [
  { name: "Connaught Place",  lat: 28.6328, lon: 77.2197 },
  { name: "Karol Bagh",       lat: 28.6465, lon: 77.2075 },
  { name: "Paharganj",        lat: 28.6448, lon: 77.2167 },
  { name: "Civil Lines",      lat: 28.6800, lon: 77.2219 },
  { name: "Rohini",           lat: 28.7032, lon: 77.1010 },
  { name: "Punjabi Bagh",     lat: 28.6679, lon: 77.1338 },
  { name: "Pitampura",        lat: 28.7005, lon: 77.1323 },
  { name: "Bawana",           lat: 28.7940, lon: 77.0380 },
  { name: "Narela",           lat: 28.8541, lon: 77.0940 },
  { name: "Janakpuri",        lat: 28.6185, lon: 77.0902 },
  { name: "Uttam Nagar",      lat: 28.6207, lon: 77.0587 },
  { name: "Dwarka",           lat: 28.5786, lon: 77.0421 },
  { name: "Najafgarh",        lat: 28.6092, lon: 76.9796 },
  { name: "Vasant Kunj",      lat: 28.5242, lon: 77.1667 },
  { name: "Saket",            lat: 28.5245, lon: 77.2066 },
  { name: "Mehrauli",         lat: 28.5213, lon: 77.1855 },
  { name: "Lajpat Nagar",     lat: 28.5673, lon: 77.2390 },
  { name: "Okhla",            lat: 28.5354, lon: 77.2713 },
  { name: "Shahdara",         lat: 28.6729, lon: 77.2940 },
  { name: "Anand Vihar",      lat: 28.6469, lon: 77.3152 },
  { name: "Patparganj",       lat: 28.6270, lon: 77.2960 },
  { name: "Noida",            lat: 28.5355, lon: 77.3910 },
  { name: "Greater Noida",    lat: 28.4744, lon: 77.5040 },
  { name: "Ghaziabad",        lat: 28.6692, lon: 77.4538 },
  { name: "Faridabad",        lat: 28.4089, lon: 77.3178 },
  { name: "Gurgaon",          lat: 28.4595, lon: 77.0266 },
  { name: "Manesar",          lat: 28.3588, lon: 76.9343 },
  { name: "Sonipat",          lat: 28.9931, lon: 77.0151 },
];

<<<<<<< HEAD
// ─── Fetch weather features ───────────────────────────────────────────────────
=======
>>>>>>> 9645c7ac4d3735b35660c0a0e2186ff014fd314d
function fetchWeatherFeatures(lat, lon) {
  return new Promise((resolve) => {
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}`;
    https.get(url, (apiRes) => {
      let data = "";
      apiRes.on("data", chunk => data += chunk);
      apiRes.on("end", () => {
        try {
          const json = JSON.parse(data);
          resolve({ T_MERRA: json.main?.temp ?? 298, RH: json.main?.humidity ?? 60, WS: json.wind?.speed ?? 2 });
        } catch { resolve({ T_MERRA: 298, RH: 60, WS: 2 }); }
      });
    }).on("error", () => resolve({ T_MERRA: 298, RH: 60, WS: 2 }));
  });
}

<<<<<<< HEAD
// ─── Fetch one station AQI ───────────────────────────────────────────────────
=======
>>>>>>> 9645c7ac4d3735b35660c0a0e2186ff014fd314d
async function fetchAreaAQI(area) {
  try {
    const airData = await new Promise((resolve, reject) => {
      const url = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${area.lat}&lon=${area.lon}&appid=${API_KEY}`;
      https.get(url, (apiRes) => {
        let data = "";
        apiRes.on("data", c => data += c);
        apiRes.on("end", () => { try { resolve(JSON.parse(data)); } catch(e) { reject(e); } });
      }).on("error", reject);
    });

    if (!airData.list?.length) return null;

    const mainData = airData.list[0];
    const rawPM25  = mainData.components.pm2_5;
    const rawPM10  = mainData.components.pm10;
    const ts       = new Date(mainData.dt * 1000);

    const weather  = await fetchWeatherFeatures(area.lat, area.lon);
    const rfResult = await runRFModel({
      AOD: rawPM25 * 0.013, RH: weather.RH, WS: weather.WS, T_MERRA: weather.T_MERRA
    });

    let finalPM25, finalPM10, modelUsed;
    if (rfResult) {
      finalPM25 = 0.7 * rfResult.PM2_5 + 0.3 * rawPM25;
      finalPM10 = 0.7 * rfResult.PM10  + 0.3 * rawPM10;
      modelUsed = "rf+sensor";
    } else {
      finalPM25 = rawPM25;
      finalPM10 = rawPM10;
      modelUsed = "sensor";
    }

    const finalAQI = Math.max(calcAQI_PM25(finalPM25), calcAQI_PM10(finalPM10));

    await saveReading({
      station:   area.name,
      aqi:       finalAQI,
      pm25:      parseFloat(finalPM25.toFixed(2)),
      pm10:      parseFloat(finalPM10.toFixed(2)),
      rawPM25:   parseFloat(rawPM25.toFixed(2)),
      rawPM10:   parseFloat(rawPM10.toFixed(2)),
      rfPM25:    rfResult ? parseFloat(rfResult.PM2_5.toFixed(2)) : null,
      rfPM10:    rfResult ? parseFloat(rfResult.PM10.toFixed(2))  : null,
      modelUsed,
      weather: {
        tempC:     parseFloat((weather.T_MERRA - 273.15).toFixed(1)),
        humidity:  weather.RH,
        windSpeed: weather.WS
      },
      hour: ts.getHours(),
      dow:  ts.getDay(),
    });

    return {
      location:    area.name,
      lat:         area.lat,
      lon:         area.lon,
      AQI:         finalAQI,
      pm25:        parseFloat(finalPM25.toFixed(2)),
      pm10:        parseFloat(finalPM10.toFixed(2)),
      rawPM25:     parseFloat(rawPM25.toFixed(2)),
      rawPM10:     parseFloat(rawPM10.toFixed(2)),
      rfPM25:      rfResult ? parseFloat(rfResult.PM2_5.toFixed(2)) : null,
      rfPM10:      rfResult ? parseFloat(rfResult.PM10.toFixed(2))  : null,
      modelUsed,
      weather: {
        tempC:     parseFloat((weather.T_MERRA - 273.15).toFixed(1)),
        humidity:  weather.RH,
        windSpeed: weather.WS
      },
      lastUpdated: ts.toISOString()
    };

  } catch (err) {
    console.error(`[${area.name}] fetch error:`, err.message);
    return null;
  }
}

<<<<<<< HEAD
// ─── Static + Logging Middleware ─────────────────────────────────────────────
app.use((req, res, next) => {
  console.log(req.method, req.url + "\t" + req.ip);
  next();
});

// ─── API Routes ─────────────────────────────────────────────────────────────

=======
// ─── API: Live AQI + Predictions ─────────────────────────────────────────────
>>>>>>> 9645c7ac4d3735b35660c0a0e2186ff014fd314d
app.get("/api/aqi", async (req, res) => {
  try {
    const raw = (await Promise.all(areas.map(fetchAreaAQI))).filter(Boolean);

    if (raw.length === 0) {
<<<<<<< HEAD
      console.error("[/api/aqi] No stations returned from OpenWeather");
=======
>>>>>>> 9645c7ac4d3735b35660c0a0e2186ff014fd314d
      return res.json({ city: "Delhi NCR", stations: [], advice: [], routes: [] });
    }

    let countMap = {};
    try {
      if (readings) {
        const counts = await readings.aggregate([
          { $group: { _id: "$station", count: { $sum: 1 } } }
        ]).toArray();
        counts.forEach(c => { countMap[c._id] = c.count; });
      }
<<<<<<< HEAD
    } catch(e) {
      console.warn("[/api/aqi] Count aggregation failed:", e.message);
    }
=======
    } catch(e) {}
>>>>>>> 9645c7ac4d3735b35660c0a0e2186ff014fd314d

    const stations = await Promise.all(raw.map(async s => {
      const pred3  = await predictAQI(s.location, 3);
      const pred6  = await predictAQI(s.location, 6);
      return {
        ...s,
        predictedAQI:   pred3,
        predictedAQI6h: pred6,
        historyCount:   countMap[s.location] ?? 0
      };
    }));

    const { advice, routes } = await generateRouteAdvice(stations);
<<<<<<< HEAD

    console.log(`[/api/aqi] OK — ${stations.length} stations, ${routes.length} routes, advice: ${advice.length}`);
    res.json({ city: "Delhi NCR", stations, advice, routes });

  } catch (err) {
    console.error("[/api/aqi] Fatal error:", err);
=======
    res.json({ city: "Delhi NCR", stations, advice, routes });

  } catch (err) {
>>>>>>> 9645c7ac4d3735b35660c0a0e2186ff014fd314d
    res.json({ city: "Delhi NCR", stations: [], advice: [], routes: [] });
  }
});

app.get("/api/history/:station", async (req, res) => {
  const name    = decodeURIComponent(req.params.station);
  const history = await getRecentReadings(name, 72);
  res.json({ station: name, history });
});

app.get("/api/chart-history", async (req, res) => {
  const points = Math.min(parseInt(req.query.points) || 24, 48);

  try {
    const result = await Promise.all(areas.map(async area => {
      const history = await getRecentReadings(area.name, points * 2);
      if (!history.length) return { station: area.name, readings: [] };

      const step    = Math.max(1, Math.floor(history.length / points));
      const sampled = history.filter((_, i) => i % step === 0).slice(-points);

      return {
<<<<<<< HEAD
        station:  area.name,   
        location: area.name,   
=======
        station:  area.name,
        location: area.name,
>>>>>>> 9645c7ac4d3735b35660c0a0e2186ff014fd314d
        readings: sampled.map(r => ({
          ts:  r.createdAt.toISOString(),
          aqi: r.aqi
        }))
      };
    }));

    res.json({ stations: result });
  } catch (err) {
<<<<<<< HEAD
    console.error("[chart-history]", err.message);
=======
>>>>>>> 9645c7ac4d3735b35660c0a0e2186ff014fd314d
    res.json({ stations: [] });
  }
});

function haversine(a, b) {
  const R = 6371;
  const dLat = (b.lat - a.lat) * Math.PI / 180;
  const dLon = (b.lon - a.lon) * Math.PI / 180;
  const x = Math.sin(dLat/2) ** 2 +
            Math.cos(a.lat * Math.PI/180) * Math.cos(b.lat * Math.PI/180) *
            Math.sin(dLon/2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

function findShortestRoute(from, to) {
  const coordMap = {};
  areas.forEach(a => { coordMap[a.name] = { lat: a.lat, lon: a.lon }; });

  const visited = new Set();
  const queue   = [[0, [from]]]; 
  while (queue.length > 0) {
    queue.sort((a, b) => a[0] - b[0]);
    const [cost, curPath] = queue.shift();
    const current = curPath[curPath.length - 1];
    if (current === to) return { path: curPath, totalKm: parseFloat(cost.toFixed(1)) };
    if (visited.has(current)) continue;
    visited.add(current);
    for (const neighbor of (ADJACENCY[current] || [])) {
      if (!visited.has(neighbor)) {
        const a = coordMap[current];
        const b = coordMap[neighbor];
        const d = (a && b) ? haversine(a, b) : 5;
        queue.push([cost + d, [...curPath, neighbor]]);
      }
    }
  }
  return null;
}

function buildDirections(path, stationAQIs, coordMap) {
  const aqiMap = {};
  stationAQIs.forEach(s => { aqiMap[s.location] = s.AQI; });

  return path.map((stop, i) => {
    const coord = coordMap[stop];
    const next  = path[i + 1];
    const dist  = (next && coordMap[next])
      ? parseFloat(haversine(coordMap[stop], coordMap[next]).toFixed(1))
      : 0;
    return {
      step:     i + 1,
      area:     stop,
      aqi:      Math.round(aqiMap[stop] ?? 150),
      lat:      coord?.lat,
      lon:      coord?.lon,
      distToNext: dist,
      instruction: i === 0
        ? `Start at ${stop}`
        : i === path.length - 1
          ? `Arrive at ${stop}`
          : `Continue through ${stop}`
    };
  });
}

app.get("/api/route", async (req, res) => {
  res.setTimeout(15000, () => res.json({ error: 'Route calculation timed out. Try again.' }));
  const { from, to } = req.query;
  if (!from || !to) return res.status(400).json({ error: "from and to required" });

  const validNames = new Set(areas.map(a => a.name));
  if (!validNames.has(from) || !validNames.has(to))
    return res.status(400).json({ error: `Unknown station. Use exact names from the station list.` });

  const coordMap = {};
  areas.forEach(a => { coordMap[a.name] = { lat: a.lat, lon: a.lon }; });

  let aqiMap = {};
  try {
    if (readings) {
      const latest = await readings.aggregate([
        { $sort: { createdAt: -1 } },
        { $group: { _id: "$station", aqi: { $first: "$aqi" } } }
      ]).toArray();
      latest.forEach(r => { aqiMap[r._id] = r.aqi; });
    }
<<<<<<< HEAD
  } catch(e) {
    console.warn("[/api/route] AQI snapshot failed:", e.message);
  }
=======
  } catch(e) {}
>>>>>>> 9645c7ac4d3735b35660c0a0e2186ff014fd314d

  const snap = areas.map(a => ({
    location:     a.name,
    AQI:          aqiMap[a.name] ?? 150,
    predictedAQI: aqiMap[a.name] ?? 150
  }));

  const shortest = findShortestRoute(from, to);
  const cleanest = findCleanRoute(from, to, snap);

  if (!shortest && !cleanest)
    return res.json({ error: "No route found between these areas" });

  const sameRoute = shortest && cleanest &&
    shortest.path.join(",") === cleanest.path.join(",");

  const enrichRoute = (route, type) => {
    if (!route) return null;
    const directions = buildDirections(route.path, snap, coordMap);
    const totalKm    = route.totalKm ??
      route.path.reduce((sum, stop, i) => {
        const next = route.path[i+1];
        if (!next) return sum;
        return sum + haversine(coordMap[stop], coordMap[next]);
      }, 0);
    const stopAQIs  = directions.map(d => d.aqi);
    const maxAQI    = Math.max(...stopAQIs);
    const avgAQI    = Math.round(stopAQIs.reduce((a,b)=>a+b,0) / stopAQIs.length);
<<<<<<< HEAD
    const estMins   = Math.round(totalKm / 30 * 60);
=======
    const estMins   = Math.round(totalKm / 30 * 60); 
>>>>>>> 9645c7ac4d3735b35660c0a0e2186ff014fd314d

    return {
      type,
      path:       route.path,
      directions,
      totalKm:    parseFloat(totalKm.toFixed(1)),
      totalStops: route.path.length,
      avgAQI,
      maxAQI,
      estMins,
      totalAQI:   route.totalAQI ?? null,
      sameAsOther: sameRoute
    };
  };

  res.json({
    from, to,
    sameRoute,
    shortest: enrichRoute(shortest, "shortest"),
    cleanest: enrichRoute(cleanest, "cleanest"),
    stationAQIs: snap.map(s => ({
      location: s.location,
      aqi: s.AQI,
      lat: coordMap[s.location]?.lat,
      lon: coordMap[s.location]?.lon
    }))
  });
});

<<<<<<< HEAD
app.get("/api/debug", async (req, res) => {
  try {
    const dbConnected = !!readings;
    let dbStats = null;

    if (dbConnected) {
      const total = await readings.countDocuments();
      const byStation = await readings.aggregate([
        { $group: { _id: "$station", count: { $sum: 1 }, lastAQI: { $last: "$aqi" }, lastTs: { $last: "$createdAt" } } },
        { $sort: { _id: 1 } }
      ]).toArray();
      dbStats = { total, byStation };
    }

    const testStation = areas[0].name;
    const pred3  = await predictAQI(testStation, 3);
    const pred6  = await predictAQI(testStation, 6);
    const recent = await getRecentReadings(testStation, 5);

    const dummyStations = areas.map(a => ({ location: a.name, AQI: 150, predictedAQI: 150 }));
    const testRoute = findCleanRoute("Rohini", "Okhla", dummyStations);

    res.json({
      timestamp:   new Date().toISOString(),
      mongoConnected: dbConnected,
      ttlHours:    TTL_HOURS,
      dbStats,
      predictionTest: {
        station:  testStation,
        recentReadingsCount: recent.length,
        recentAQIs: recent.map(r => r.aqi),
        predictedAQI_3h: pred3,
        predictedAQI_6h: pred6,
      },
      routeTest: {
        from: "Rohini", to: "Okhla",
        result: testRoute
      }
    });
  } catch(err) {
    res.json({ error: err.message, stack: err.stack });
  }
});

app.get("/api/model-test", async (req, res) => {
  const features = {
    AOD:     parseFloat(req.query.AOD ?? 0.5),
    RH:      parseFloat(req.query.RH  ?? 65),
    WS:      parseFloat(req.query.WS  ?? 2.5),
    T_MERRA: parseFloat(req.query.T   ?? 300)
  };
  const result = await runRFModel(features);
  res.json({
    input: features, output: result,
    status: result
      ? "✓ RF model active"
      : "✗ RF model unavailable — check predict.py and .joblib files"
  });
});

app.get("/api/db-status", async (req, res) => {
  try {
    const total    = await readings.countDocuments();
    const byStation = await readings.aggregate([
      { $group: { _id: "$station", count: { $sum: 1 }, lastAQI: { $last: "$aqi" } } },
      { $sort:  { _id: 1 } }
    ]).toArray();

    const oldest = await readings.findOne({}, { sort: { createdAt: 1 } });

    res.json({
      status:       "connected",
      database:     DB_NAME,
      collection:   COLLECTION,
      ttlHours:     TTL_HOURS,
      totalReadings: total,
      oldestReading: oldest?.createdAt ?? null,
      deleteAfter:   oldest
        ? new Date(oldest.createdAt.getTime() + TTL_HOURS * 3600000).toISOString()
        : null,
      stations: byStation
    });
  } catch (err) {
    res.json({ status: "error", message: err.message });
  }
});

// ─── API: Community Complaints ────────────────────────────────────────────────
// GET: Fetch all reports for the feed
app.get("/api/complaints", async (req, res) => {
  try {
    if (!complaints) return res.status(503).json({ error: "DB not connected" });
    const data = await complaints.find().sort({ timestamp: -1 }).toArray();
    res.json(data);
  } catch(e) { 
    res.status(500).json({error: e.message}); 
  }
});

// POST: Submit a new report (from post.html)
app.post("/api/complaints", upload.single("image"), async (req, res) => {
  try {
    if (!complaints) return res.status(503).json({ error: "DB not connected" });
    const { description, lat, lng } = req.body;
    
    // Save image path locally
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : "";
    
    const newPost = {
      description,
      lat: parseFloat(lat),
      lng: parseFloat(lng),
      imageUrl,
      status: "pending",
      timestamp: new Date()
    };
    
    await complaints.insertOne(newPost);
    res.json({ success: true });
  } catch(e) { 
    console.error(e);
    res.status(500).json({error: e.message}); 
  }
});

// PATCH: Update status (from admin.html)
app.patch("/api/complaints/:id/status", async (req, res) => {
  try {
    if (!complaints) return res.status(503).json({ error: "DB not connected" });
    const { status } = req.body;
    await complaints.updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: { status } }
    );
    res.json({ success: true });
  } catch(e) { 
    res.status(500).json({error: e.message}); 
  }
});

// ─── HTML Page Routes ─────────────────────────────────────────────────────────
app.get("/", (req, res) => res.sendFile(path.join(__dirname, "./server.html")));
app.get("/routes", (req, res) => res.sendFile(path.join(__dirname, "./routes.html")));
app.get("/CO2emissions", (req, res) => res.sendFile(path.join(__dirname, "./emissions.html")));
app.get("/simulator", (req, res) => res.sendFile(path.join(__dirname, "./simulator.html")));

// NEW: Serve the Community Feed pages
app.get("/feed", (req, res) => res.sendFile(path.join(__dirname, "./feed.html")));
app.get("/post", (req, res) => res.sendFile(path.join(__dirname, "./post.html")));
app.get("/admin", (req, res) => res.sendFile(path.join(__dirname, "./admin.html")));

=======
// ─── Static Routing + Image Serving ──────────────────────────────────────────
app.use((req, res, next) => {
  console.log(req.method, req.url);
  next();
});

// Serve uploaded images for the feed
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get("/", (req, res) => { res.sendFile(path.join(__dirname, "./server.html")); });
app.get("/routes", (req, res) => { res.sendFile(path.join(__dirname, "./routes.html")); });
app.get("/CO2emissions", (req, res) => { res.sendFile(path.join(__dirname, "./emissions.html")); });

// Serve the community reporting pages
app.get("/post", (req, res) => { res.sendFile(path.join(__dirname, "./post.html")); });
app.get("/feed", (req, res) => { res.sendFile(path.join(__dirname, "./feed.html")); });
app.get("/admin", (req, res) => { res.sendFile(path.join(__dirname, "./admin.html")); });

// ─── Community Reporting API ──────────────────────────────────────────────

// POST a new complaint
app.post('/api/complaints', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Image file is required" });
    }

    const newComplaint = {
      description: req.body.description,
      lat: parseFloat(req.body.lat),
      lng: parseFloat(req.body.lng),
      imageUrl: '/uploads/' + req.file.filename,
      timestamp: new Date(),
      status: 'pending' // Default status for new reports
    };

    if (complaintsCollection) {
      await complaintsCollection.insertOne(newComplaint);
    } else {
      console.warn("MongoDB not connected, skipping DB write for complaint.");
    }
    
    res.status(201).json({ success: true, complaint: newComplaint });
  } catch (err) {
    console.error("Complaint Upload Error:", err);
    res.status(500).json({ error: "Failed to process report" });
  }
});

// PATCH route to update status (Admin only)
app.patch('/api/complaints/:id/status', async (req, res) => {
  try {
    if (!complaintsCollection) return res.status(500).json({ error: "DB not connected" });
    
    const { status } = req.body; 
    await complaintsCollection.updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: { status: status } }
    );
    
    res.json({ success: true });
  } catch (err) {
    console.error("Status Update Error:", err);
    res.status(500).json({ error: "Failed to update status" });
  }
});

// GET the live feed of complaints
app.get('/api/complaints', async (req, res) => {
  try {
    if (!complaintsCollection) return res.json([]);
    
    const recentComplaints = await complaintsCollection
      .find({})
      .sort({ timestamp: -1 })
      .limit(50)
      .toArray();
      
    res.json(recentComplaints);
  } catch (err) {
    console.error("Feed Fetch Error:", err);
    res.status(500).json({ error: "Failed to load feed" });
  }
});
>>>>>>> 9645c7ac4d3735b35660c0a0e2186ff014fd314d

// ─── Boot: connect MongoDB first, then start server ──────────────────────────
connectMongo()
  .then(() => {
    app.listen(PORT, host, () => {
      console.log(`
  ┌──────────────────────────────────────────────────┐
<<<<<<< HEAD
  │  Delhi NCR AQI Server on port ${PORT}               │
  │                                                  │
  │  MongoDB:   ${MONGO_URI.substring(0, 35).padEnd(35)} │
  │  TTL:       Auto-delete after ${TTL_HOURS}h               │
  │  DB Status: GET /api/db-status                   │
  │  RF Model:  GET /api/model-test                  │
=======
  │  Delhi NCR AQI Server on port ${PORT}                │
  │  MongoDB:   ${MONGO_URI.substring(0, 35).padEnd(35)} │
>>>>>>> 9645c7ac4d3735b35660c0a0e2186ff014fd314d
  └──────────────────────────────────────────────────┘
      `);
    });
  })
  .catch(err => {
<<<<<<< HEAD
    // MongoDB unreachable — start anyway, DB writes silently skipped
    console.error(`⚠️  MongoDB connection failed: ${err.message}`);
    console.error("   Server starting without persistence. Set MONGO_URI env variable.");
=======
    console.error(`⚠️  MongoDB connection failed: ${err.message}`);
>>>>>>> 9645c7ac4d3735b35660c0a0e2186ff014fd314d
    app.listen(PORT, host, () => {
      console.log(`Server running on port ${PORT} (no MongoDB)`);
    });
  });