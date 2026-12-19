import { PREP_MINUTES_BY_SELLER, type DeliveryMode, type SellerType } from '@partlink/shared';

const EARTH_RADIUS_KM = 6371;
const ROAD_FACTOR = 1.35;
const AVG_MIDC_SPEED_KMH = 28;

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((EARTH_RADIUS_KM * c * ROAD_FACTOR).toFixed(2));
}

export function estimateEtaMinutes(
  distanceKm: number,
  sellerType: SellerType,
  mode: DeliveryMode = 'LOCAL_RIDER',
): number {
  const prep = PREP_MINUTES_BY_SELLER[sellerType] ?? 10;
  const travel = (distanceKm / AVG_MIDC_SPEED_KMH) * 60;
  const modeExtra = mode === 'SELF_PICKUP' ? 0 : mode === 'MILK_RUN' ? 45 : 10;
  return Math.max(5, Math.round(prep + travel + modeExtra));
}
