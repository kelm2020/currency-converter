import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { z } from "zod";
import fs from "fs/promises";

const app = express();
const PORT = 3000;
const VAT_COMPLY_URL = "https://api.vatcomply.com";
const CACHE_DIR = path.join(process.cwd(), ".cache");

// --- CACHE HELPERS ---
async function ensureCacheDir() {
  try {
    await fs.mkdir(CACHE_DIR, { recursive: true });
  } catch (e) {
    // Ignore if exists
  }
}

async function saveToCache(filename: string, data: any) {
  try {
    await ensureCacheDir();
    await fs.writeFile(path.join(CACHE_DIR, filename), JSON.stringify(data));
  } catch (e) {
    console.error(`Failed to save cache: ${filename}`, e);
  }
}

async function getFromCache(filename: string) {
  try {
    const filePath = path.join(CACHE_DIR, filename);
    const data = await fs.readFile(filePath, "utf-8");
    return JSON.parse(data);
  } catch (e) {
    return null;
  }
}

// --- STATIC FALLBACK DATA ---
const DEFAULT_CURRENCIES = {
  USD: { name: "US Dollar", symbol: "$" },
  EUR: { name: "Euro", symbol: "€" },
  GBP: { name: "British Pound", symbol: "£" }
};

const DEFAULT_RATES = (base: string) => ({
  base,
  date: new Date().toISOString().split("T")[0],
  rates: [
    { code: "USD", rate: 1, name: "US Dollar", symbol: "$" },
    { code: "EUR", rate: 0.92, name: "Euro", symbol: "€" },
    { code: "GBP", rate: 0.79, name: "British Pound", symbol: "£" }
  ].filter(r => r.code !== base)
});

// --- SCHEMAS ---
const RawCurrencySchema = z.record(
  z.string(),
  z.object({
    name: z.string(),
    symbol: z.string(),
  })
);

const RawRateSchema = z.object({
  base: z.string(),
  date: z.string(),
  rates: z.record(z.string(), z.number()),
});

// --- PURE LOGIC ---
const fetchExchangeRates = async (base: string) => {
  const [ratesRes, currenciesRes] = await Promise.all([
    fetch(`${VAT_COMPLY_URL}/rates?base=${base}`).catch(() => ({ ok: false })),
    fetch(`${VAT_COMPLY_URL}/currencies`).catch(() => ({ ok: false })),
  ]);

  if (!ratesRes.ok || !currenciesRes.ok) {
    throw new Error("External API failure");
  }

  const rawRates = RawRateSchema.parse(await (ratesRes as Response).json());
  const rawCurrencies = RawCurrencySchema.parse(await (currenciesRes as Response).json());

  const transformedRates = Object.entries(rawRates.rates).map(([code, rate]) => ({
    code,
    rate,
    name: rawCurrencies[code]?.name || code,
    symbol: rawCurrencies[code]?.symbol || "",
  }));

  const finalData = {
    base: rawRates.base,
    date: rawRates.date,
    rates: transformedRates,
  };

  // Persist for fallback
  await saveToCache(`rates_${base}.json`, finalData);
  
  return finalData;
};

// --- ENDPOINTS ---
app.get("/api/currencies", async (_req, res) => {
  const cacheKey = "currencies.json";
  try {
    const response = await fetch(`${VAT_COMPLY_URL}/currencies`);
    if (!response.ok) throw new Error("Upstream error");
    
    const data = RawCurrencySchema.parse(await response.json());
    await saveToCache(cacheKey, data);
    
    res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=600");
    res.json(data);
  } catch (error) {
    const cachedData = await getFromCache(cacheKey);
    if (cachedData) {
      console.log("Serving currencies from cache");
      return res.json(cachedData);
    }
    console.log("Serving default currencies");
    res.json(DEFAULT_CURRENCIES);
  }
});

app.get("/api/rates", async (req, res) => {
  let base = "USD";
  try {
    base = z.string().min(3).max(3).parse(req.query.base || "USD").toUpperCase();
    const data = await fetchExchangeRates(base);
    
    res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=60");
    res.json(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: "Invalid currency code" });
    }
    
    const cacheKey = `rates_${base}.json`;
    const cachedData = await getFromCache(cacheKey);
    
    if (cachedData) {
      console.log(`Serving rates for ${base} from cache`);
      return res.json(cachedData);
    }

    console.log(`Serving default rates for ${base}`);
    res.json(DEFAULT_RATES(base));
  }
});

// --- VITE MIDDLEWARE ---
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`BFF Server running at http://localhost:${PORT}`);
  });
}

setupVite();
