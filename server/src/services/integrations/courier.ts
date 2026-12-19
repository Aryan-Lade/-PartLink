export interface CourierProvider {
  dispatch(
    pickup: { lat: number; lng: number; address: string },
    drop: { lat: number; lng: number; address: string },
  ): Promise<{ riderName: string; riderPhone: string; etaMin: number }>;
}

const RIDERS = [
  { riderName: 'Vikram Meshram', riderPhone: '9823055101' },
  { riderName: 'Sagar Deshmukh', riderPhone: '9823055102' },
  { riderName: 'Rohan Thakre', riderPhone: '9823055103' },
];

// TODO: real courier API
export class MockCourierProvider implements CourierProvider {
  async dispatch(
    pickup: { lat: number; lng: number; address: string },
    drop: { lat: number; lng: number; address: string },
  ): Promise<{ riderName: string; riderPhone: string; etaMin: number }> {
    const rider = RIDERS[Math.floor(Math.random() * RIDERS.length)];
    const dLat = Math.abs(pickup.lat - drop.lat);
    const dLng = Math.abs(pickup.lng - drop.lng);
    const approxKm = Math.max(2, (dLat + dLng) * 111);
    const etaMin = Math.round((approxKm / 28) * 60 + 10);
    return { ...rider, etaMin };
  }
}

export const courierProvider = new MockCourierProvider();
