// Utility 7 — "What-If" Macro Scenario Simulator
// Sector sensitivity mapping is a curated, transparent rules table (not a
// black-box model) so every output cites the mechanical reason — this is
// standard sell-side "sensitivity ready-reckoner" logic, not a prediction.
import type { ScenarioInput, ScenarioImpact } from "@/lib/types";
import { queryRows } from "../db";

type Sensitivity = Omit<ScenarioImpact, "affectedNames"> & { sectorMatch: string[] };

function scenarioSensitivities(input: ScenarioInput): Sensitivity[] {
  if (input.variable === "crude_oil_pct") {
    return [
      { sector: "Energy", sectorMatch: ["energy", "oil", "gas"], direction: "positive", magnitude: "high", rationale: "Higher crude generally supports upstream realizations; this is a directional sensitivity, not a forecast." },
      { sector: "Automobile", sectorMatch: ["auto", "automobile"], direction: "negative", magnitude: "medium", rationale: "Crude-linked fuel and synthetic inputs can pressure auto demand and margins." },
      { sector: "Consumer", sectorMatch: ["consumer", "fmcg"], direction: "negative", magnitude: "low", rationale: "Packaging and logistics costs can rise with crude-linked inputs." },
    ];
  }
  if (input.variable === "repo_rate_bps") {
    return [
      { sector: "Financials", sectorMatch: ["financial", "bank", "nbfc"], direction: "positive", magnitude: "high", rationale: "A rate cut can improve loan demand and cost of funds, subject to deposit repricing." },
      { sector: "Realty", sectorMatch: ["realty", "real estate"], direction: "positive", magnitude: "high", rationale: "Lower borrowing costs improve housing affordability and transaction demand." },
      { sector: "Automobile", sectorMatch: ["auto", "automobile"], direction: "positive", magnitude: "medium", rationale: "Cheaper vehicle finance can support financed demand." },
    ];
  }
  return [
    { sector: "IT Services", sectorMatch: ["it", "technology"], direction: "positive", magnitude: "medium", rationale: "A weaker rupee can increase the INR value of export revenue, all else equal." },
    { sector: "Imported Inputs", sectorMatch: ["automobile", "consumer", "energy"], direction: "negative", magnitude: "medium", rationale: "A weaker rupee raises the INR cost of imported inputs and goods." },
  ];
}

export async function runScenario(input: ScenarioInput): Promise<ScenarioImpact[]> {
  const magnitudeScale = (base: ScenarioImpact["magnitude"], delta: number): ScenarioImpact["magnitude"] => {
    const scaled = Math.abs(delta);
    if (base === "high") return scaled > 20 ? "high" : scaled > 8 ? "medium" : "low";
    if (base === "medium") return scaled > 25 ? "medium" : "low";
    return "low";
  };

  const table = scenarioSensitivities(input);
  const assets = await queryRows<{ name: string; sector: string }>("SELECT name, sector FROM assets WHERE asset_class = 'equity'");

  // If delta is negative for crude (i.e. crude falling), flip direction.
  const flip = (input.variable === "crude_oil_pct" && input.delta < 0) || (input.variable === "repo_rate_bps" && input.delta > 0);
  return table.map((t) => ({
    ...t,
    affectedNames: assets.filter((asset) => t.sectorMatch.some((match) => asset.sector.toLowerCase().includes(match))).slice(0, 8).map((asset) => asset.name),
    sectorMatch: undefined,
    direction: flip ? (t.direction === "positive" ? "negative" : "positive") : t.direction,
    magnitude: magnitudeScale(t.magnitude, input.delta),
  })).map(({ sectorMatch: _sectorMatch, ...impact }) => impact);
}
