import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import fs from "fs/promises";
import path from "path";

const VAT_COMPLY_URL = "https://api.vatcomply.com";
const CACHE_DIR = path.join(process.cwd(), ".cache");

// Schema to match VatComply's raw response
const RawCurrencySchema = z.record(
  z.string(),
  z.object({
    name: z.string(),
    symbol: z.string(),
  })
);

// Fallback data if everything fails
const DEFAULT_CURRENCIES = {
  USD: { name: "US Dollar", symbol: "$" },
  EUR: { name: "Euro", symbol: "€" },
  GBP: { name: "British Pound", symbol: "£" },
};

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

/**
 * GET /api/currencies
 * Fetches the master list of currencies.
 */
export async function GET(req: NextRequest) {
  const cacheKey = "currencies.json";
  
  // Future API Key check (placeholders)
  const apiKey = process.env.VAT_COMPLY_API_KEY; 

  try {
    const response = await fetch(`${VAT_COMPLY_URL}/currencies`, {
      next: { revalidate: 3600 }, // Next.js level fetch cache
    });

    if (!response.ok) throw new Error("Upstream error");

    const rawData = await response.json();
    const validatedData = RawCurrencySchema.parse(rawData);

    // Save to disk for hard fallback
    void saveToCache(cacheKey, validatedData);

    return NextResponse.json(validatedData, {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=600",
      },
    });
  } catch (error) {
    console.error("[BFF] Currencies Fetch Error:", error);
    
    const cached = await getFromCache(cacheKey);
    if (cached) return NextResponse.json(cached);

    return NextResponse.json(DEFAULT_CURRENCIES);
  }
}
