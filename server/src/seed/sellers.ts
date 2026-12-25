import seedrandom from 'seedrandom';
import { AREA_CENTERS, type MidcArea, type SellerType } from '@partlink/shared';
import { prisma } from '../db';

const rng = seedrandom('partlink-sellers-2027');

function jitter(val: number, spread = 0.018): number {
  return Number((val + (rng() - 0.5) * 2 * spread).toFixed(5));
}

interface SeedSellerInput {
  id?: string;
  name: string;
  type: SellerType;
  area: MidcArea;
  address: string;
  phone: string;
  gstin?: string;
  verified: boolean;
  privateMode: boolean;
  trustScore: number;
  avgResponseSec: number;
  fillRate: number;
  stockAccuracy: number;
}

const SELLERS: SeedSellerInput[] = [
  // Explicit Demo Trio + Buyer
  {
    id: 'seller-sharma-auto',
    name: 'Sharma Auto Components',
    type: 'FACTORY',
    area: 'HINGNA',
    address: 'Plot E-14, MIDC Hingna, Nagpur 440016',
    phone: '9823011001',
    gstin: '27AABCS1429B1Z5',
    verified: true,
    privateMode: false,
    trustScore: 88,
    avgResponseSec: 240,
    fillRate: 0.9,
    stockAccuracy: 0.92,
  },
  {
    id: 'seller-butibori-factory',
    name: 'Butibori Precision Gears Pvt Ltd',
    type: 'FACTORY',
    area: 'BUTIBORI',
    address: 'Plot B-22, MIDC Butibori, Nagpur 441122',
    phone: '9823011002',
    gstin: '27AAACB4821M1Z2',
    verified: true,
    privateMode: true,
    trustScore: 98,
    avgResponseSec: 60,
    fillRate: 0.98,
    stockAccuracy: 0.98,
  },
  {
    id: 'seller-hingna-dealer',
    name: 'Vidarbha Bearings & Tools',
    type: 'DEALER',
    area: 'HINGNA',
    address: 'Shop 7, Hingna T-Point Market, Nagpur 440016',
    phone: '9823011003',
    gstin: '27AADCV9012K1Z8',
    verified: true,
    privateMode: false,
    trustScore: 86,
    avgResponseSec: 300,
    fillRate: 0.89,
    stockAccuracy: 0.88,
  },
  {
    id: 'seller-hingna-repair',
    name: 'Hingna Motor Rewinders',
    type: 'REPAIR_SHOP',
    area: 'HINGNA',
    address: 'Gala 3, Electronic Zone, MIDC Hingna, Nagpur',
    phone: '9823011004',
    verified: false,
    privateMode: false,
    trustScore: 74,
    avgResponseSec: 420,
    fillRate: 0.78,
    stockAccuracy: 0.76,
  },
  // Additional Factories (13 more = 15 total)
  {
    name: 'Nagpur Forgings & Castings',
    type: 'FACTORY',
    area: 'HINGNA',
    address: 'Plot C-41, MIDC Hingna, Nagpur',
    phone: '9823011005',
    gstin: '27AABCN3310P1Z1',
    verified: true,
    privateMode: true,
    trustScore: 84,
    avgResponseSec: 360,
    fillRate: 0.85,
    stockAccuracy: 0.87,
  },
  {
    name: 'Vidarbha Agro Machines',
    type: 'FACTORY',
    area: 'HINGNA',
    address: 'Plot D-9, MIDC Hingna, Nagpur',
    phone: '9823011006',
    gstin: '27INVALIDGST001',
    verified: false,
    privateMode: true,
    trustScore: 68,
    avgResponseSec: 600,
    fillRate: 0.72,
    stockAccuracy: 0.70,
  },
  {
    name: 'Deccan Wire & Cable Co',
    type: 'FACTORY',
    area: 'HINGNA',
    address: 'Plot F-18, MIDC Hingna, Nagpur',
    phone: '9823011007',
    gstin: '27AABCD7712L1Z4',
    verified: true,
    privateMode: true,
    trustScore: 81,
    avgResponseSec: 310,
    fillRate: 0.83,
    stockAccuracy: 0.85,
  },
  {
    name: 'Orange City Polymers',
    type: 'FACTORY',
    area: 'BUTIBORI',
    address: 'Plot A-11, MIDC Butibori, Nagpur',
    phone: '9823011008',
    gstin: '27AABCO5519R1Z9',
    verified: true,
    privateMode: true,
    trustScore: 79,
    avgResponseSec: 450,
    fillRate: 0.80,
    stockAccuracy: 0.82,
  },
  {
    name: 'Mahagenco Ancillary Works',
    type: 'FACTORY',
    area: 'BUTIBORI',
    address: 'Plot H-3, MIDC Butibori, Nagpur',
    phone: '9823011009',
    verified: false,
    privateMode: true,
    trustScore: 64,
    avgResponseSec: 720,
    fillRate: 0.65,
    stockAccuracy: 0.68,
  },
  {
    name: 'Satpura Packaging Industries',
    type: 'FACTORY',
    area: 'BUTIBORI',
    address: 'Plot K-12, MIDC Butibori, Nagpur',
    phone: '9823011010',
    gstin: '27AABCS8821E1Z3',
    verified: true,
    privateMode: true,
    trustScore: 83,
    avgResponseSec: 290,
    fillRate: 0.86,
    stockAccuracy: 0.84,
  },
  {
    name: 'MIHAN Aero Composites',
    type: 'FACTORY',
    area: 'MIHAN',
    address: 'Sector 4, MIHAN SEZ, Nagpur',
    phone: '9823011011',
    gstin: '27AABCM1029F1Z6',
    verified: true,
    privateMode: true,
    trustScore: 90,
    avgResponseSec: 210,
    fillRate: 0.91,
    stockAccuracy: 0.93,
  },
  {
    name: 'Wardha Valley Textiles',
    type: 'FACTORY',
    area: 'MIHAN',
    address: 'Sector 8, MIHAN, Nagpur',
    phone: '9823011012',
    verified: false,
    privateMode: true,
    trustScore: 71,
    avgResponseSec: 540,
    fillRate: 0.75,
    stockAccuracy: 0.73,
  },
  {
    name: 'Kalmeshwar Steel Rolling',
    type: 'FACTORY',
    area: 'KALMESHWAR',
    address: 'Plot 19, MIDC Kalmeshwar, Nagpur',
    phone: '9823011013',
    gstin: '27AABCK4490G1Z7',
    verified: true,
    privateMode: true,
    trustScore: 80,
    avgResponseSec: 390,
    fillRate: 0.82,
    stockAccuracy: 0.81,
  },
  {
    name: 'Gondwana Hydraulics',
    type: 'FACTORY',
    area: 'KALMESHWAR',
    address: 'Plot 27, MIDC Kalmeshwar, Nagpur',
    phone: '9823011014',
    verified: false,
    privateMode: true,
    trustScore: 66,
    avgResponseSec: 660,
    fillRate: 0.69,
    stockAccuracy: 0.71,
  },
  {
    name: 'Central India Fasteners',
    type: 'FACTORY',
    area: 'HINGNA',
    address: 'Plot G-25, MIDC Hingna, Nagpur',
    phone: '9823011015',
    gstin: '27AABCC9920H1Z2',
    verified: true,
    privateMode: true,
    trustScore: 85,
    avgResponseSec: 270,
    fillRate: 0.87,
    stockAccuracy: 0.89,
  },
  // Dealers (5 more = 6 total)
  {
    name: 'Orange City Pneumatics',
    type: 'DEALER',
    area: 'HINGNA',
    address: 'MIDC Hingna Main Road, Nagpur',
    phone: '9823011016',
    gstin: '27AADCO1122J1Z5',
    verified: true,
    privateMode: false,
    trustScore: 89,
    avgResponseSec: 190,
    fillRate: 0.92,
    stockAccuracy: 0.90,
  },
  {
    name: 'Butibori Mill Stores',
    type: 'DEALER',
    area: 'BUTIBORI',
    address: 'Near MIDC Gate, Butibori, Nagpur',
    phone: '9823011017',
    gstin: '27AADCB3344K1Z1',
    verified: true,
    privateMode: false,
    trustScore: 82,
    avgResponseSec: 260,
    fillRate: 0.84,
    stockAccuracy: 0.85,
  },
  {
    name: 'Nagpur Industrial Belts & Seals',
    type: 'DEALER',
    area: 'HINGNA',
    address: 'Wadi-Hingna Link Road, Nagpur',
    phone: '9823011018',
    verified: false,
    privateMode: false,
    trustScore: 76,
    avgResponseSec: 340,
    fillRate: 0.79,
    stockAccuracy: 0.77,
  },
  {
    name: 'MIHAN Automation & Sensors',
    type: 'DEALER',
    area: 'MIHAN',
    address: 'Central Facility Bldg, MIHAN, Nagpur',
    phone: '9823011019',
    gstin: '27AADCM5566L1Z8',
    verified: true,
    privateMode: false,
    trustScore: 91,
    avgResponseSec: 150,
    fillRate: 0.93,
    stockAccuracy: 0.94,
  },
  {
    name: 'Kalmeshwar Hardware & Spares',
    type: 'DEALER',
    area: 'KALMESHWAR',
    address: 'Station Road, Kalmeshwar, Nagpur',
    phone: '9823011020',
    verified: false,
    privateMode: false,
    trustScore: 73,
    avgResponseSec: 410,
    fillRate: 0.76,
    stockAccuracy: 0.75,
  },
  // Repair Shops (3 more = 4 total)
  {
    name: 'Sai Baba Bearing & Shaft Works',
    type: 'REPAIR_SHOP',
    area: 'BUTIBORI',
    address: 'Service Lane 2, MIDC Butibori',
    phone: '9823011021',
    verified: false,
    privateMode: false,
    trustScore: 72,
    avgResponseSec: 480,
    fillRate: 0.74,
    stockAccuracy: 0.72,
  },
  {
    name: 'Shree Ganesh Electricals & Rewind',
    type: 'REPAIR_SHOP',
    area: 'KALMESHWAR',
    address: 'MIDC Chowk, Kalmeshwar',
    phone: '9823011022',
    verified: false,
    privateMode: false,
    trustScore: 70,
    avgResponseSec: 510,
    fillRate: 0.71,
    stockAccuracy: 0.73,
  },
  {
    name: 'Apex Pneumatic & Valve Repair',
    type: 'REPAIR_SHOP',
    area: 'MIHAN',
    address: 'Khapri Naka, Near MIHAN, Nagpur',
    phone: '9823011023',
    verified: false,
    privateMode: false,
    trustScore: 75,
    avgResponseSec: 390,
    fillRate: 0.77,
    stockAccuracy: 0.78,
  },
];

export async function seedSellers() {
  const created = [];
  for (let idx = 0; idx < SELLERS.length; idx++) {
    const s = SELLERS[idx];
    const center = AREA_CENTERS[s.area];
    const isFactory = s.type === 'FACTORY';
    const isRepair = s.type === 'REPAIR_SHOP';
    const open24x7 =
      s.id === 'seller-butibori-factory' ||
      s.id === 'seller-sharma-auto' ||
      (isFactory && idx % 3 !== 0);
    const nightBinReady =
      s.id === 'seller-butibori-factory' ||
      s.id === 'seller-sharma-auto' ||
      (open24x7 && idx % 2 === 0);
    const nightAutoApproveLimitInr = nightBinReady ? 2500 : 0;
    const nightSupervisorName =
      open24x7
        ? s.id === 'seller-butibori-factory'
          ? 'Sanjay Kulkarni (Night-Shift Lead)'
          : `Shift Supervisor (${s.name.split(' ')[0]})`
        : isRepair && idx % 2 === 1
          ? `On-Call Mechanic (${s.name.split(' ')[0]})`
          : null;
    const nightSupervisorPhone = nightSupervisorName ? `98239${s.phone.slice(5)}` : null;

    const row = await prisma.seller.create({
      data: {
        ...(s.id ? { id: s.id } : {}),
        name: s.name,
        type: s.type,
        area: s.area,
        address: s.address,
        lat: jitter(center.lat),
        lng: jitter(center.lng),
        phone: s.phone,
        whatsapp: `91${s.phone}`,
        gstin: s.gstin ?? null,
        verified: s.verified,
        privateMode: s.privateMode,
        trustScore: s.trustScore,
        avgResponseSec: s.avgResponseSec,
        fillRate: s.fillRate,
        stockAccuracy: s.stockAccuracy,
        open24x7,
        nightBinReady,
        nightAutoApproveLimitInr,
        nightSupervisorName,
        nightSupervisorPhone,
      },
    });
    created.push(row);
  }
  return created;
}
