import { NextResponse } from 'next/server';
import { z } from 'zod';

const VatComplyCurrenciesSchema = z.record(z.object({
  name: z.string(),
  symbol: z.string(),
}));

export async function GET() {
  try {
    const response = await fetch('https://api.vatcomply.com/currencies', {
      next: { revalidate: 3600 }, // Cache for 1 hour
    });
    
    if (!response.ok) {
      throw new Error('Upstream API error');
    }

    const data = await response.json();
    const validatedData = VatComplyCurrenciesSchema.parse(data);
    
    return NextResponse.json(validatedData);
  } catch (error) {
    console.error('BFF Error [Currencies]:', error);
    return NextResponse.json(
      { error: 'Failed to fetch currencies' },
      { status: 500 }
    );
  }
}
