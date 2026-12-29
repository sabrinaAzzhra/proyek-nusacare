import { EmergencyAlert } from "@/types/alerts";

const BMKG_MAX_AGE_MS = 24 * 60 * 60 * 1000;

/**
 * Pure client/server-safe check for whether a BMKG/external alert is expired
 * (older than 24 hours without refresh or past its ISO validUntil timestamp).
 */
export function isBmkgAlertExpired(
  alert: Pick<EmergencyAlert, "createdAt" | "sentAt" | "validPeriod">,
  nowMs = Date.now()
): boolean {
  const refStr = alert.sentAt || alert.createdAt;
  const refMs = refStr ? Date.parse(refStr) : NaN;
  if (!Number.isNaN(refMs) && nowMs - refMs > BMKG_MAX_AGE_MS) {
    return true;
  }

  if (alert.validPeriod) {
    const isoMatch = alert.validPeriod.match(
      /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:?\d{2})?/g
    );
    if (isoMatch && isoMatch.length > 0) {
      const endCandidate = Date.parse(isoMatch[isoMatch.length - 1]);
      if (!Number.isNaN(endCandidate) && endCandidate < nowMs) {
        return true;
      }
    }
  }
  return false;
}
