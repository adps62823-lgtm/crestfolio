import { queryOne, queryRows } from "./db";
import type { SchemeOverlapResult } from "@/lib/types";

export async function computeSchemeOverlap(slugA: string, slugB: string): Promise<SchemeOverlapResult | null> {
  const assetA = await queryOne<{ slug: string; name: string; symbol: string }>(
    "SELECT slug, name, symbol FROM assets WHERE slug = $1",
    [slugA],
  );
  const assetB = await queryOne<{ slug: string; name: string; symbol: string }>(
    "SELECT slug, name, symbol FROM assets WHERE slug = $1",
    [slugB],
  );

  if (!assetA || !assetB) return null;

  const holdings = await queryRows<{ scheme_slug: string; company_name: string; weight_pct: number }>(
    `SELECT scheme_slug, company_name, weight_pct
     FROM mf_holdings
     WHERE scheme_slug IN ($1, $2)
     ORDER BY weight_pct DESC`,
    [slugA, slugB],
  );
  const holdingsA = holdings.filter((holding) => holding.scheme_slug === slugA).map((holding) => ({ companyName: holding.company_name, weight: Number(holding.weight_pct) }));
  const holdingsB = holdings.filter((holding) => holding.scheme_slug === slugB).map((holding) => ({ companyName: holding.company_name, weight: Number(holding.weight_pct) }));

  if (holdingsA.length === 0 || holdingsB.length === 0) return null;

  const mapA = new Map(holdingsA.map((item) => [item.companyName, item.weight]));
  const mapB = new Map(holdingsB.map((item) => [item.companyName, item.weight]));

  const commonHoldings: Array<{ companyName: string; weightA: number; weightB: number }> = [];
  let minOverlapSum = 0;

  for (const [company, wA] of mapA.entries()) {
    const wB = mapB.get(company);
    if (wB !== undefined) {
      commonHoldings.push({ companyName: company, weightA: wA, weightB: wB });
      minOverlapSum += Math.min(wA, wB);
    }
  }

  const uniqueToA = [...mapA.keys()].filter((comp) => !mapB.has(comp));
  const uniqueToB = [...mapB.keys()].filter((comp) => !mapA.has(comp));
  const overlapPercentage = Number(Math.min(100, minOverlapSum * 2.8).toFixed(1));

  return {
    schemeA: assetA,
    schemeB: assetB,
    overlapPercentage,
    commonHoldings,
    uniqueToA,
    uniqueToB,
  };
}
