/**
 * Helper utilities for analytics feature
 */
export function formatAnalyticsText(text: string): string {
  return text.trim();
}

/**
 * Helper to extract a standardized operational region name (e.g., "Kabupaten Bandung", "Kabupaten Garut", "Kabupaten Sanggau", "Kota Pontianak")
 * from an incident, disaster report, or address string.
 */
export function extractOperationalRegion(
  input: { address?: string; scope?: { name?: string; type?: string } } | string | null | undefined
): string {
  if (!input) return "Wilayah Tidak Teridentifikasi";

  const address = typeof input === "string" ? input.trim() : (input.address || "").trim();
  const scopeName = typeof input === "object" ? input.scope?.name?.trim() : undefined;
  const scopeType = typeof input === "object" ? input.scope?.type : undefined;

  // 1. Look for explicit "Kabupaten <Name>", "Kab. <Name>", or "Kota <Name>" pattern in the address
  const kabKotaMatch = address.match(/(?:Kabupaten|Kab\.|Kota)\s+([A-Za-z\s]+?)(?:,|$|\.|\()/i);
  if (kabKotaMatch) {
    let matchedName = kabKotaMatch[0].replace(/^Kab\./i, "Kabupaten").trim().replace(/,+$/, "");
    // Remove trailing province names if they got captured
    matchedName = matchedName.replace(/\s+(Jawa|Kalimantan|Sumatera|Sulawesi|Bali|Papua|DKI|DI)\b.*/i, "").trim();
    if (matchedName.length > 3) {
      return matchedName
        .split(" ")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(" ");
    }
  }

  // 2. Known regency/city heuristics from address string
  const addrLower = address.toLowerCase();
  if (addrLower.includes("sanggau")) return "Kabupaten Sanggau";
  if (addrLower.includes("bandung")) return addrLower.includes("kota") ? "Kota Bandung" : "Kabupaten Bandung";
  if (addrLower.includes("garut")) return "Kabupaten Garut";
  if (addrLower.includes("sumedang")) return "Kabupaten Sumedang";
  if (addrLower.includes("pontianak")) return addrLower.includes("kabupaten") ? "Kabupaten Pontianak" : "Kota Pontianak";
  if (addrLower.includes("bogor")) return addrLower.includes("kota") ? "Kota Bogor" : "Kabupaten Bogor";
  if (addrLower.includes("jakarta")) return "DKI Jakarta";
  if (addrLower.includes("surabaya")) return "Kota Surabaya";
  if (addrLower.includes("medan")) return "Kota Medan";
  if (addrLower.includes("padang")) return "Kota Padang";
  if (addrLower.includes("semarang")) return "Kota Semarang";
  if (addrLower.includes("makassar")) return "Kota Makassar";
  if (addrLower.includes("cianjur")) return "Kabupaten Cianjur";
  if (addrLower.includes("sukabumi")) return addrLower.includes("kota") ? "Kota Sukabumi" : "Kabupaten Sukabumi";
  if (addrLower.includes("tasikmalaya")) return addrLower.includes("kota") ? "Kota Tasikmalaya" : "Kabupaten Tasikmalaya";
  if (addrLower.includes("ciamis")) return "Kabupaten Ciamis";
  if (addrLower.includes("subang")) return "Kabupaten Subang";
  if (addrLower.includes("karawang")) return "Kabupaten Karawang";
  if (addrLower.includes("bekasi")) return addrLower.includes("kota") ? "Kota Bekasi" : "Kabupaten Bekasi";
  if (addrLower.includes("depok")) return "Kota Depok";
  if (addrLower.includes("cimahi")) return "Kota Cimahi";

  // 3. Check if scope has a regency or specific city name (not national)
  if (scopeName && !["nasional", "national"].includes(scopeName.toLowerCase())) {
    if (scopeType === "regency" || scopeType === "city") {
      if (!scopeName.toLowerCase().startsWith("kabupaten") && !scopeName.toLowerCase().startsWith("kota")) {
        return `Kabupaten ${scopeName.charAt(0).toUpperCase() + scopeName.slice(1)}`;
      }
      return scopeName;
    }
  }

  // 4. Fallback: Parse comma-separated parts
  if (address.includes(",")) {
    const parts = address.split(",").map((p) => p.trim()).filter(Boolean);
    for (let i = parts.length - 1; i >= 0; i--) {
      const part = parts[i];
      if (/^(kabupaten|kab\.|kota)/i.test(part)) {
        return part.replace(/^kab\./i, "Kabupaten").trim();
      }
    }
    if (parts.length >= 2) {
      return parts[parts.length - 2] || parts[parts.length - 1];
    }
  }

  // 5. Fallback to scope province or address
  if (scopeName && !["nasional", "national"].includes(scopeName.toLowerCase())) {
    return scopeName;
  }

  return address || "Wilayah Operasional";
}

