import QRCode from "qrcode";

const BASE_STATIC_QRIS =
  "00020101021126570014ID.CO.GOPAY.WWW01189360091431234567890215ID10200300405060303UMI51440014ID.CO.QRIS.WWW0215ID10200300405060303UMI5204839853033605802ID5917NUSACARE PEDULI ID6015JAKARTA SELATAN6105121906304";

/**
 * Computes standard EMVCo CRC-16/CCITT-FALSE checksum.
 */
export function computeEmvCrc16(payloadWithoutCrc: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payloadWithoutCrc.length; i++) {
    crc ^= payloadWithoutCrc.charCodeAt(i) << 8;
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
 * Generates dynamic EMVCo QRIS string embedding Tag 01 (dynamic 12) + Tag 54 (amount).
 */
export function generateDynamicQrisPayload(amount: number, baseQris = BASE_STATIC_QRIS): string {
  const cleanAmount = Math.max(0, Math.round(amount)).toString();
  let stripped = baseQris;
  if (stripped.length >= 4) {
    stripped = stripped.slice(0, -4);
  }
  if (stripped.endsWith("6304")) {
    stripped = stripped.slice(0, -4);
  }
  stripped = stripped.replace("010211", "010212");

  const tag54Length = cleanAmount.length.toString().padStart(2, "0");
  const tag54 = `54${tag54Length}${cleanAmount}`;
  const tag58Idx = stripped.indexOf("5802ID");

  const body =
    tag58Idx !== -1
      ? `${stripped.slice(0, tag58Idx)}${tag54}${stripped.slice(tag58Idx)}`
      : `${stripped}${tag54}`;

  const forCrc = `${body}6304`;
  return `${forCrc}${computeEmvCrc16(forCrc)}`;
}

export async function generateDynamicQrisDataUrl(amount: number): Promise<{
  qrisPayload: string;
  qrCodeUrl: string;
}> {
  const qrisPayload = generateDynamicQrisPayload(amount);
  const qrCodeUrl = await QRCode.toDataURL(qrisPayload, {
    width: 320,
    margin: 2,
    color: { dark: "#0F172A", light: "#FFFFFF" },
  });
  return { qrisPayload, qrCodeUrl };
}
