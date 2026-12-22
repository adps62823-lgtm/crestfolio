import { getUniverseFacets, listScreenerPresets } from "@/server/repository";
import { ScreenerStudio } from "@/components/screener-studio";

export const dynamic = "force-dynamic";

export default async function ScreenerPage() {
  const [presets, facets] = await Promise.all([listScreenerPresets(), getUniverseFacets()]);
  return (
    <main className="fade-up stack">
      <ScreenerStudio presets={presets} facets={facets} />
    </main>
  );
}
