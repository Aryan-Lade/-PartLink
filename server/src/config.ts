import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: Number(process.env.PORT || 4000),
  timeScale: Number(process.env.TIME_SCALE || 1),
  databaseUrl: process.env.DATABASE_URL || 'file:./dev.db',
};
