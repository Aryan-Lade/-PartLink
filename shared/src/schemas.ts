import { z } from 'zod';
import {
  DELIVERY_MODES,
  MIDC_AREAS,
  PART_CONDITIONS,
  URGENCY_LEVELS,
} from './constants';

export const SearchQuerySchema = z.object({
  partText: z.string().min(1, 'Describe the part or enter a part number'),
  partNo: z.string().optional(),
  brand: z.string().optional(),
  qty: z.coerce.number().int().min(1).max(10000).default(1),
  urgency: z.enum(URGENCY_LEVELS).default('LINE_DOWN'),
  lat: z.coerce.number().min(-90).max(90).default(21.099),
  lng: z.coerce.number().min(-180).max(180).default(78.981),
  excludeSellerId: z.string().optional(),
  afterHoursMode: z.boolean().optional().default(false),
});

export const CreateRequestSchema = z.object({
  buyerName: z.string().min(2, 'Enter your name'),
  buyerFactory: z.string().min(2, 'Enter factory name'),
  buyerPhone: z.string().min(8, 'Enter a valid phone number'),
  buyerArea: z.enum(MIDC_AREAS).default('HINGNA'),
  buyerLat: z.coerce.number().default(21.099),
  buyerLng: z.coerce.number().default(78.981),
  partText: z.string().min(1, 'Describe the part'),
  partNo: z.string().optional(),
  machine: z.string().optional(),
  brand: z.string().optional(),
  qty: z.coerce.number().int().min(1).default(1),
  urgency: z.enum(URGENCY_LEVELS).default('LINE_DOWN'),
  downtimeCostPerHour: z.coerce.number().min(0).optional(),
  photoUrl: z.string().optional(),
  excludeSellerId: z.string().optional(),
  autoBroadcast: z.boolean().default(true),
  afterHoursMode: z.boolean().optional().default(false),
});

export const OfferRespondSchema = z.object({
  response: z.enum(['ACCEPT', 'DECLINE', 'CALL_ME']),
  note: z.string().max(300).optional(),
  qtyConfirmed: z.coerce.number().int().min(0).optional(),
});

export const DeliveryDispatchSchema = z.object({
  requestId: z.string().min(1),
  mode: z.enum(DELIVERY_MODES),
});

export const RatingCreateSchema = z.object({
  requestId: z.string().min(1),
  sellerId: z.string().min(1),
  stars: z.coerce.number().int().min(1).max(5),
  partMatched: z.boolean(),
  comment: z.string().max(500).optional(),
});

export const QuickAddInventorySchema = z
  .object({
    sellerId: z.string().min(1).optional(),
    name: z.string().optional(),
    partNo: z.string().optional(),
    qty: z.coerce.number().int().min(0).nullable().optional(),
    unit: z.string().default('pcs'),
    priceInr: z.coerce.number().min(0).nullable().optional(),
    condition: z.enum(PART_CONDITIONS).default('NEW'),
  })
  .refine((d) => Boolean(d.name?.trim() || d.partNo?.trim()), {
    message: 'Either part name or part number is required',
  });

export const UpdateInventorySchema = z.object({
  rawName: z.string().trim().min(1, 'Part name cannot be empty').optional(),
  rawPartNo: z.string().trim().nullable().optional(),
  qty: z.coerce.number().int().min(0).nullable().optional(),
  unit: z.string().trim().min(1).optional(),
  priceInr: z.coerce.number().min(0).nullable().optional(),
  condition: z.enum(PART_CONDITIONS).optional(),
});

export const LoginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const RegisterSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name'),
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  company: z.string().trim().min(2, 'Enter factory or shop name').optional(),
  role: z.enum(['BUYER', 'SELLER']).default('BUYER'),
  sellerId: z.string().optional(),
});
