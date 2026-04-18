import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import fs from "fs/promises";
import path from "path";

const VAT_COMPLY_URL = "https://api.vatcomply.com";
const CACHE_DIR = path.join(process.cwd(), ".cache");

// Input validation schema
const QuerySchema = z.object({
  base: z.string().min(3).max(3).transform((v) => v.toUpperCase()).default("USD"),
});

// VatComply raw rates schema
const RawRateSchema = z.object({
  base: z.string(),
  date: z.string(),
  rates: z.record(z.string(), z.number()),
});

// Currency lookup schema (for name/symbol join)
const RawCurrencySchema = z.record(
  z.string(),
  z.object({
    name: z.string(),
    symbol: z.string(),
  })
);

async function getFromCache(filename: string) {
  try {
    const data = await fs.readFile(path.join(CACHE_DIR, filename), "utf-8");
    return JSON.parse(data);
  } catch {
    return null;
  }
}

async function saveToCache(filename: string, data: any) {
  try {
    await fs.mkdir(CACHE_DIR, { recursive: true });
    await fs.writeFile(path.join(CACHE_DIR, filename), JSON.stringify(data));
  } catch (e) {
    console.error(`[BFF] Cache save failed: ${filename}`, e);
  }
}

const DEFAULT_RATES = (base: string) => ({
  base,
  date: new Date().toISOString().split("T")[0],
  rates: [
    { code: "USD", rate: 1, name: "US Dollar", symbol: "$" },
    { code: "EUR", rate: 0.92, name: "Euro", symbol: "€" },
    { code: "GBP", rate: 0.79, name: "British Pound", symbol: "£" }
  ].filter(r => r.code !== base)
});

/**
 * GET /api/rates?base=[CURRENCY]
 * Fetches and transforms rates into an enriched array.
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const cacheKeyBase = searchParams.get("base")?.toUpperCase() || "USD";
  const cacheKey = `rates_${cacheKeyBase}.json`;

  try {
    // 1. Validate Input
    const { base } = QuerySchema.parse({
      base: searchParams.get("base") || undefined,
    });

    // 2. Fetch parallelly (VatComply)
    const [ratesRes, currenciesRes] = await Promise.all([
      fetch(`${VAT_COMPLY_URL}/rates?base=${base}`, { next: { revalidate: 300 } }),
      fetch(`${VAT_COMPLY_URL}/currencies`, { next: { revalidate: 3600 } }),
    ]);

    if (!ratesRes.ok || !currenciesRes.ok) throw new Error("Upstream API Error");

    const rawRates = RawRateSchema.parse(await ratesRes.json());
    const rawCurrencies = RawCurrencySchema.parse(await currenciesRes.json());

    // 3. Transformation (Clean Architecture Principle)
    const enrichedRates = Object.entries(rawRates.rates).map(([code, rate]) => ({
      code,
      rate,
      name: rawCurrencies[code]?.name || code,
      symbol: rawCurrencies[code]?.symbol || "",
    }));

    const result = {
      base: rawRates.base,
      date: rawRates.date,
      rates: enrichedRates,
    };

    // 4. Persistence
    void saveToCache(cacheKey, result);

    return NextResponse.json(result, {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=60",
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid currency parameter" }, { status: 400 });
    }

    // 5. Hard Fallback Mechanism
    console.error(`[BFF] Rates Error for ${cacheKeyBase}:`, error);
    const cached = await getFromCache(cacheKey);
    if (cached) return NextResponse.json(cached);

    return NextResponse.json(DEFAULT_RATES(cacheKeyBase));
  }
}
