const fs = require("fs");
const path = require("path");

const features = [
  "auth",
  "reports",
  "incidents",
  "assessments",
  "donations",
  "volunteers",
  "aid",
  "forum",
  "alerts",
  "notifications",
  "analytics",
  "field-operations",
  "partners",
  "administration",
];

const baseDir = path.join(__dirname, "../src/features");

features.forEach((feature) => {
  const featDir = path.join(baseDir, feature);
  const compDir = path.join(featDir, "components");
  const hooksDir = path.join(featDir, "hooks");

  fs.mkdirSync(compDir, { recursive: true });
  fs.mkdirSync(hooksDir, { recursive: true });

  // Write types.ts
  const typesContent = `/**
 * Architecture contract for ${feature} feature
 */
export interface ${capitalize(feature.replace(/-/g, ""))}FeatureState {
  isInitialized: boolean;
}
`;
  fs.writeFileSync(path.join(featDir, "types.ts"), typesContent);

  // Write schemas.ts
  const schemasContent = `/**
 * Validation schemas for ${feature} feature
 */
export const ${feature.replace(/-/g, "_")}_schema_placeholder = {};
`;
  fs.writeFileSync(path.join(featDir, "schemas.ts"), schemasContent);

  // Write utils.ts
  const utilsContent = `/**
 * Helper utilities for ${feature} feature
 */
export function format${capitalize(feature.replace(/-/g, ""))}Text(text: string): string {
  return text.trim();
}
`;
  fs.writeFileSync(path.join(featDir, "utils.ts"), utilsContent);

  // Write index.ts
  const indexContent = `export * from "./types";
export * from "./utils";
`;
  fs.writeFileSync(path.join(featDir, "index.ts"), indexContent);

  // Write a placeholder in components and hooks
  fs.writeFileSync(
    path.join(compDir, ".gitkeep"),
    ""
  );
  fs.writeFileSync(
    path.join(hooksDir, ".gitkeep"),
    ""
  );
});

console.log("Features scaffolded successfully.");

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
