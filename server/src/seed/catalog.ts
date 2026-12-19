import { prisma } from '../db';
import { normalizePartNo } from '../services/matching/normalize';

interface CatalogSeed {
  canonicalName: string;
  category: string;
  canonicalPartNo: string;
  brand: string;
  specJson?: string;
  equivalentGroup?: string;
}

const CORE_PARTS: CatalogSeed[] = [
  // Bearings
  { canonicalName: 'Deep groove ball bearing 25x52x15', category: 'BEARING', canonicalPartNo: '6205-2RS', brand: 'SKF', specJson: '{"id_mm":25,"od_mm":52,"w_mm":15}', equivalentGroup: 'BRG-6205-2RS' },
  { canonicalName: 'Deep groove ball bearing 17x40x12', category: 'BEARING', canonicalPartNo: '6203-2RS', brand: 'SKF', specJson: '{"id_mm":17,"od_mm":40,"w_mm":12}', equivalentGroup: 'BRG-6203-2RS' },
  { canonicalName: 'Deep groove ball bearing 20x47x14', category: 'BEARING', canonicalPartNo: '6204-2RS', brand: 'SKF', specJson: '{"id_mm":20,"od_mm":47,"w_mm":14}', equivalentGroup: 'BRG-6204-2RS' },
  { canonicalName: 'Deep groove ball bearing 30x62x16', category: 'BEARING', canonicalPartNo: '6206-2RS', brand: 'SKF', specJson: '{"id_mm":30,"od_mm":62,"w_mm":16}', equivalentGroup: 'BRG-6206-2RS' },
  { canonicalName: 'Deep groove ball bearing 25x62x17', category: 'BEARING', canonicalPartNo: '6305-2RS', brand: 'SKF', specJson: '{"id_mm":25,"od_mm":62,"w_mm":17}', equivalentGroup: 'BRG-6305-2RS' },
  { canonicalName: 'Deep groove ball bearing 30x72x19', category: 'BEARING', canonicalPartNo: '6306-ZZ', brand: 'FAG', specJson: '{"id_mm":30,"od_mm":72,"w_mm":19}', equivalentGroup: 'BRG-6306-ZZ' },
  { canonicalName: 'Deep groove ball bearing 35x72x17', category: 'BEARING', canonicalPartNo: '6207-2RS', brand: 'NBC', specJson: '{"id_mm":35,"od_mm":72,"w_mm":17}', equivalentGroup: 'BRG-6207-2RS' },
  { canonicalName: 'Deep groove ball bearing 40x80x18', category: 'BEARING', canonicalPartNo: '6208-ZZ', brand: 'SKF', specJson: '{"id_mm":40,"od_mm":80,"w_mm":18}', equivalentGroup: 'BRG-6208-ZZ' },
  { canonicalName: 'Pillow block bearing unit 25mm', category: 'BEARING', canonicalPartNo: 'UCP205', brand: 'SKF', specJson: '{"shaft_mm":25}', equivalentGroup: 'BRG-UCP205' },
  { canonicalName: 'Pillow block bearing unit 30mm', category: 'BEARING', canonicalPartNo: 'UCP206', brand: 'NBC', specJson: '{"shaft_mm":30}', equivalentGroup: 'BRG-UCP206' },
  { canonicalName: 'Taper roller bearing 30205', category: 'BEARING', canonicalPartNo: '30205', brand: 'TIMKEN', specJson: '{"id_mm":25,"od_mm":52}', equivalentGroup: 'BRG-30205' },
  { canonicalName: 'Taper roller bearing 30206', category: 'BEARING', canonicalPartNo: '30206', brand: 'TIMKEN', specJson: '{"id_mm":30,"od_mm":62}', equivalentGroup: 'BRG-30206' },

  // Sensors
  { canonicalName: 'Inductive proximity sensor M12 PNP NO 4mm', category: 'SENSOR', canonicalPartNo: 'PR12-4DP', brand: 'AUTONICS', specJson: '{"size":"M12","output":"PNP NO","range_mm":4}', equivalentGroup: 'SNS-M12-PNP-NO' },
  { canonicalName: 'Inductive proximity sensor M18 PNP NO 8mm', category: 'SENSOR', canonicalPartNo: 'PR18-8DP', brand: 'AUTONICS', specJson: '{"size":"M18","output":"PNP NO","range_mm":8}', equivalentGroup: 'SNS-M18-PNP-NO' },
  { canonicalName: 'Inductive proximity sensor M8 PNP NO 2mm', category: 'SENSOR', canonicalPartNo: 'E2B-M08KN02-WP-B1', brand: 'OMRON', specJson: '{"size":"M8","output":"PNP NO"}', equivalentGroup: 'SNS-M8-PNP-NO' },
  { canonicalName: 'Photoelectric diffuse sensor 300mm', category: 'SENSOR', canonicalPartNo: 'E3Z-D61', brand: 'OMRON', specJson: '{"type":"diffuse","range_mm":300}', equivalentGroup: 'SNS-PHOTO-D61' },
  { canonicalName: 'K-type thermocouple probe 150mm', category: 'SENSOR', canonicalPartNo: 'TC-K-150', brand: 'AUTONICS', specJson: '{"type":"K","length_mm":150}', equivalentGroup: 'SNS-TC-K150' },
  { canonicalName: 'PT100 RTD temperature sensor 3-wire', category: 'SENSOR', canonicalPartNo: 'PT100-3W-100', brand: 'OMRON', specJson: '{"type":"PT100","wire":3}', equivalentGroup: 'SNS-PT100' },

  // V-Belts & Timing Belts
  { canonicalName: 'Classical V-Belt B-52', category: 'BELT', canonicalPartNo: 'B-52', brand: 'FENNER', specJson: '{"section":"B","length_in":52}', equivalentGroup: 'BLT-B52' },
  { canonicalName: 'Classical V-Belt B-54', category: 'BELT', canonicalPartNo: 'B-54', brand: 'GATES', specJson: '{"section":"B","length_in":54}', equivalentGroup: 'BLT-B54' },
  { canonicalName: 'Classical V-Belt A-42', category: 'BELT', canonicalPartNo: 'A-42', brand: 'FENNER', specJson: '{"section":"A","length_in":42}', equivalentGroup: 'BLT-A42' },
  { canonicalName: 'Classical V-Belt A-48', category: 'BELT', canonicalPartNo: 'A-48', brand: 'PIX', specJson: '{"section":"A","length_in":48}', equivalentGroup: 'BLT-A48' },
  { canonicalName: 'Classical V-Belt C-75', category: 'BELT', canonicalPartNo: 'C-75', brand: 'OPTIBELT', specJson: '{"section":"C","length_in":75}', equivalentGroup: 'BLT-C75' },
  { canonicalName: 'Timing belt HTD 5M 450', category: 'TIMING_BELT', canonicalPartNo: 'HTD-450-5M-15', brand: 'GATES', specJson: '{"pitch":"5M","teeth":90}', equivalentGroup: 'TBLT-450-5M' },
  { canonicalName: 'Timing belt HTD 8M 800', category: 'TIMING_BELT', canonicalPartNo: 'HTD-800-8M-20', brand: 'OPTIBELT', specJson: '{"pitch":"8M","teeth":100}', equivalentGroup: 'TBLT-800-8M' },

  // Solenoid Valves
  { canonicalName: 'Pneumatic solenoid valve 5/2 way 24V DC', category: 'VALVE', canonicalPartNo: '4V210-08-24V', brand: 'JANATICS', specJson: '{"way":"5/2","coil":"24VDC","port":"1/4"}', equivalentGroup: 'VLV-52-24V' },
  { canonicalName: 'Pneumatic solenoid valve 5/2 way 230V AC', category: 'VALVE', canonicalPartNo: '4V210-08-230V', brand: 'FESTO', specJson: '{"way":"5/2","coil":"230VAC","port":"1/4"}', equivalentGroup: 'VLV-52-230V' },
  { canonicalName: 'Pneumatic solenoid valve 3/2 way 24V DC', category: 'VALVE', canonicalPartNo: '3V210-08-24V', brand: 'SMC', specJson: '{"way":"3/2","coil":"24VDC"}', equivalentGroup: 'VLV-32-24V' },

  // Contactors & Relays
  { canonicalName: 'AC Contactor 9A 230V coil', category: 'CONTACTOR', canonicalPartNo: 'LC1D09P7', brand: 'SCHNEIDER', specJson: '{"amps":9,"coil":"230VAC"}', equivalentGroup: 'CNT-9A-230V' },
  { canonicalName: 'AC Contactor 12A 230V coil', category: 'CONTACTOR', canonicalPartNo: 'LC1D12P7', brand: 'SCHNEIDER', specJson: '{"amps":12,"coil":"230VAC"}', equivalentGroup: 'CNT-12A-230V' },
  { canonicalName: 'AC Contactor 18A 230V coil', category: 'CONTACTOR', canonicalPartNo: 'LC1D18P7', brand: 'SCHNEIDER', specJson: '{"amps":18,"coil":"230VAC"}', equivalentGroup: 'CNT-18A-230V' },
  { canonicalName: 'AC Contactor 25A 230V coil', category: 'CONTACTOR', canonicalPartNo: '3TF3300-0AP0', brand: 'SIEMENS', specJson: '{"amps":25,"coil":"230VAC"}', equivalentGroup: 'CNT-25A-230V' },
  { canonicalName: '8-pin plug-in relay 24V DC', category: 'RELAY', canonicalPartNo: 'MY2N-GS-24DC', brand: 'OMRON', specJson: '{"pins":8,"coil":"24VDC"}', equivalentGroup: 'RLY-MY2N-24V' },
  { canonicalName: '14-pin plug-in relay 230V AC', category: 'RELAY', canonicalPartNo: 'MY4N-GS-230AC', brand: 'OMRON', specJson: '{"pins":14,"coil":"230VAC"}', equivalentGroup: 'RLY-MY4N-230V' },

  // VFDs, Motors, Seals, Gaskets, Couplings, Fuses, PLCs
  { canonicalName: 'VFD AC Drive 1.5kW 3-phase 415V', category: 'VFD', canonicalPartNo: 'VFD015EL43A', brand: 'DELTA', specJson: '{"kw":1.5,"phase":3}', equivalentGroup: 'VFD-1.5KW' },
  { canonicalName: 'VFD AC Drive 3.7kW 3-phase 415V', category: 'VFD', canonicalPartNo: 'VFD037EL43A', brand: 'DELTA', specJson: '{"kw":3.7,"phase":3}', equivalentGroup: 'VFD-3.7KW' },
  { canonicalName: 'Nitrile oil seal 25x52x7', category: 'SEAL', canonicalPartNo: 'OS-25-52-7', brand: 'SKF', specJson: '{"id_mm":25,"od_mm":52,"w_mm":7}', equivalentGroup: 'SL-25-52-7' },
  { canonicalName: 'Nitrile oil seal 35x62x10', category: 'SEAL', canonicalPartNo: 'OS-35-62-10', brand: 'SKF', specJson: '{"id_mm":35,"od_mm":62,"w_mm":10}', equivalentGroup: 'SL-35-62-10' },
  { canonicalName: 'Flange gasket DN50 spiral wound', category: 'GASKET', canonicalPartNo: 'GSK-DN50-SW', brand: 'GENERIC', specJson: '{"dn":50}', equivalentGroup: 'GSK-DN50' },
  { canonicalName: '3-phase induction motor 2HP 1440RPM', category: 'MOTOR', canonicalPartNo: 'M3BP-2HP-4P', brand: 'ABB', specJson: '{"hp":2,"rpm":1440}', equivalentGroup: 'MTR-2HP-4P' },
  { canonicalName: 'Lovejoy jaw coupling spider L095', category: 'COUPLING', canonicalPartNo: 'L095-SPIDER', brand: 'FENNER', specJson: '{"size":"L095"}', equivalentGroup: 'CPL-L095' },
  { canonicalName: 'HRC cylindrical fuse 32A 500V', category: 'FUSE', canonicalPartNo: 'HRC-32A-14X51', brand: 'SIEMENS', specJson: '{"amps":32}', equivalentGroup: 'FUS-32A' },
  { canonicalName: 'PLC 24V DC 14DI/10DO compact', category: 'PLC', canonicalPartNo: 'DVP24ES200R', brand: 'DELTA', specJson: '{"io":"24"}', equivalentGroup: 'PLC-24IO' },
];

const EQUIVALENT_GROUPS: { groupKey: string; items: { brand: string; partNo: string }[] }[] = [
  {
    groupKey: 'BRG-6205-2RS',
    items: [
      { brand: 'SKF', partNo: '6205-2RS1' },
      { brand: 'FAG', partNo: '6205-2RSR' },
      { brand: 'NBC', partNo: '6205-2RS' },
      { brand: 'NSK', partNo: '6205DDU' },
      { brand: 'NTN', partNo: '6205LLU' },
    ],
  },
  {
    groupKey: 'BRG-6203-2RS',
    items: [
      { brand: 'SKF', partNo: '6203-2RSH' },
      { brand: 'FAG', partNo: '6203-2RSR' },
      { brand: 'NBC', partNo: '6203-2RS' },
      { brand: 'NSK', partNo: '6203DDU' },
    ],
  },
  {
    groupKey: 'BRG-6204-2RS',
    items: [
      { brand: 'SKF', partNo: '6204-2RSH' },
      { brand: 'FAG', partNo: '6204-2RSR' },
      { brand: 'NBC', partNo: '6204-2RS' },
    ],
  },
  {
    groupKey: 'BRG-6206-2RS',
    items: [
      { brand: 'SKF', partNo: '6206-2RS1' },
      { brand: 'FAG', partNo: '6206-2RSR' },
      { brand: 'NBC', partNo: '6206-2RS' },
    ],
  },
  {
    groupKey: 'BRG-6305-2RS',
    items: [
      { brand: 'SKF', partNo: '6305-2RS1' },
      { brand: 'FAG', partNo: '6305-2RSR' },
      { brand: 'NBC', partNo: '6305-2RS' },
    ],
  },
  {
    groupKey: 'SNS-M12-PNP-NO',
    items: [
      { brand: 'AUTONICS', partNo: 'PR12-4DP' },
      { brand: 'OMRON', partNo: 'E2B-M12KN04-WP-B1' },
      { brand: 'SICK', partNo: 'IME12-04BPSZC0S' },
    ],
  },
  {
    groupKey: 'SNS-M18-PNP-NO',
    items: [
      { brand: 'AUTONICS', partNo: 'PR18-8DP' },
      { brand: 'OMRON', partNo: 'E2B-M18KN08-WP-B1' },
      { brand: 'SICK', partNo: 'IME18-08BPSZC0S' },
    ],
  },
  {
    groupKey: 'BLT-B52',
    items: [
      { brand: 'FENNER', partNo: 'B-52' },
      { brand: 'GATES', partNo: 'B52' },
      { brand: 'PIX', partNo: 'B-52' },
      { brand: 'OPTIBELT', partNo: 'VB-B52' },
    ],
  },
  {
    groupKey: 'CNT-9A-230V',
    items: [
      { brand: 'SCHNEIDER', partNo: 'LC1D09P7' },
      { brand: 'SIEMENS', partNo: '3TF3000-0AP0' },
      { brand: 'LT', partNo: 'MNX-9' },
    ],
  },
  {
    groupKey: 'CNT-12A-230V',
    items: [
      { brand: 'SCHNEIDER', partNo: 'LC1D12P7' },
      { brand: 'SIEMENS', partNo: '3TF3100-0AP0' },
      { brand: 'LT', partNo: 'MNX-12' },
    ],
  },
  {
    groupKey: 'CNT-18A-230V',
    items: [
      { brand: 'SCHNEIDER', partNo: 'LC1D18P7' },
      { brand: 'SIEMENS', partNo: '3TF3200-0AP0' },
      { brand: 'LT', partNo: 'MNX-18' },
    ],
  },
  {
    groupKey: 'VLV-52-24V',
    items: [
      { brand: 'JANATICS', partNo: '4V210-08-24V' },
      { brand: 'FESTO', partNo: 'VUVG-B14-M52-ZT-F-1T1L' },
      { brand: 'SMC', partNo: 'SY5120-5DZ-01' },
    ],
  },
];

export async function seedCatalog() {
  const allParts: CatalogSeed[] = [...CORE_PARTS];

  // Expand to 150 canonical parts across the 14 categories
  const extraCategories = [
    'BEARING', 'SENSOR', 'BELT', 'TIMING_BELT', 'VALVE', 'CONTACTOR', 'RELAY',
    'VFD', 'SEAL', 'GASKET', 'MOTOR', 'COUPLING', 'FUSE', 'PLC',
  ];
  let idx = 1;
  while (allParts.length < 150) {
    const cat = extraCategories[idx % extraCategories.length];
    const partNo = `${cat.slice(0, 3)}-${1000 + idx}`;
    allParts.push({
      canonicalName: `${cat.replace('_', ' ').toLowerCase()} industrial grade #${idx}`,
      category: cat,
      canonicalPartNo: partNo,
      brand: idx % 2 === 0 ? 'SKF' : 'SIEMENS',
      equivalentGroup: `GRP-${cat.slice(0, 3)}-${idx % 30}`,
    });
    idx++;
  }

  await prisma.partCatalog.createMany({ data: allParts });

  const eqRows: { groupKey: string; brand: string; partNo: string; normPartNo: string }[] = [];
  for (const grp of EQUIVALENT_GROUPS) {
    for (const item of grp.items) {
      eqRows.push({
        groupKey: grp.groupKey,
        brand: item.brand,
        partNo: item.partNo,
        normPartNo: normalizePartNo(item.partNo),
      });
    }
  }
  // Add more equivalent groups up to 40+
  for (let g = 1; g <= 30; g++) {
    const gk = `GRP-GEN-${g}`;
    eqRows.push(
      { groupKey: gk, brand: 'SKF', partNo: `GEN-${100 + g}A`, normPartNo: normalizePartNo(`GEN-${100 + g}A`) },
      { groupKey: gk, brand: 'FAG', partNo: `GEN-${100 + g}B`, normPartNo: normalizePartNo(`GEN-${100 + g}B`) },
    );
  }

  await prisma.equivalentPart.createMany({ data: eqRows });
  return prisma.partCatalog.findMany();
}
