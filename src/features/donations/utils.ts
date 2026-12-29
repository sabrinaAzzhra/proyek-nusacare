/**
 * Helper utilities for donations feature & QRIS Dynamic Generation
 */

export function formatDonationsText(text: string): string {
  return text.trim();
}

/**
 * CRC16-CCITT calculation for EMVCo / QRIS standard (Polynomial 0x1021, Init 0xFFFF)
 */
export function calculateCRC16(str: string): string {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

/**
 * Base static QRIS string decoded directly from user's GoPay Merchant image:
 * Merchant: berdonasi di PONHUB
 * NMID: ID1026534004290
 * Acquirer: GoPay (COM.GO-JEK.WWW)
 */
export const GOPAY_MERCHANT_STATIC_QRIS =
  "00020101021126610014COM.GO-JEK.WWW01189360091438309351060210G8309351060303UMI51440014ID.CO.QRIS.WWW0215ID10265340042900303UMI5204839853033605802ID5919berdonasi di PONHUB6007BANDUNG61054025762140703A01110362163041D62";

/**
 * Converts a static QRIS string into a Dynamic QRIS string with the exact transaction amount locked in Tag 54.
 * When scanned by GoPay, BCA, Mandiri, BRI, Dana, OVO, etc., the nominal automatically pops up on user's phone!
 */
export function generateDynamicQRIS(
  amount: number,
  staticQR: string = GOPAY_MERCHANT_STATIC_QRIS
): string {
  // 1. Remove trailing Tag 63 (CRC16)
  let base = staticQR.slice(0, -8);
  const idx = staticQR.lastIndexOf("6304");
  if (idx !== -1) {
    base = staticQR.slice(0, idx);
  }

  // 2. Change Point of Initiation from 11 (Static) to 12 (Dynamic)
  base = base.replace("010211", "010212");

  // 3. Format Tag 54 (Transaction Amount in IDR)
  const amtStr = Math.max(1, Math.round(amount)).toString();
  const amtLen = amtStr.length.toString().padStart(2, "0");
  const tag54 = `54${amtLen}${amtStr}`;

  // 4. Inject Tag 54 before Tag 58 (Country Code '5802ID')
  const tag58Idx = base.indexOf("5802ID");
  if (tag58Idx !== -1) {
    base = base.slice(0, tag58Idx) + tag54 + base.slice(tag58Idx);
  } else {
    base = base + tag54;
  }

  // 5. Append Tag 6304 and recalculate CRC16
  const toChecksum = `${base}6304`;
  const checksum = calculateCRC16(toChecksum);
  return `${toChecksum}${checksum}`;
}
