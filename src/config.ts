import "dotenv/config";

function numberFrom(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${name} must be a positive integer`);
  }
  return value;
}

const databaseUrl = process.env.DATABASE_URL ?? "postgres://meditation:meditation@localhost:5433/meditation";

export const config = {
  port: numberFrom("PORT", 4000),
  databaseUrl,
  frontendOrigin: process.env.FRONTEND_ORIGIN ?? "http://localhost:3000",
};
