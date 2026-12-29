/**
 * Safe Environment Variable Access with defaults
 */
export const ENV = {
  APP_NAME: process.env.NEXT_PUBLIC_APP_NAME || "NusaCare",
  APP_TAGLINE: process.env.NEXT_PUBLIC_APP_TAGLINE || "Stronger Communities",
  NODE_ENV: process.env.NODE_ENV || "development",
  IS_PRODUCTION: process.env.NODE_ENV === "production",
};
