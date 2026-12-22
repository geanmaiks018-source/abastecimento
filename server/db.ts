import { asc, desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  drivers,
  fuelRequests,
  fuelStations,
  InsertUser,
  users,
  vehicles,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};
  const textFields = ["name", "email", "loginMethod"] as const;
  for (const field of textFields) {
    if (user[field] !== undefined) {
      values[field] = user[field] ?? null;
      updateSet[field] = user[field] ?? null;
    }
  }
  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId) {
    values.role = "admin";
    updateSet.role = "admin";
  }
  if (!values.lastSignedIn) values.lastSignedIn = new Date();
  if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();

  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

export async function listFuelStations() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(fuelStations).orderBy(asc(fuelStations.corporateName));
}

export async function listVehicles() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(vehicles).orderBy(asc(vehicles.plate));
}

export async function listDrivers() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(drivers).orderBy(asc(drivers.name));
}

export async function createFuelStation(corporateName: string, cnpj: string, networkName: string, city: string, state: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(fuelStations).values({ corporateName, cnpj, networkName, city, state });
  const rows = await db.select().from(fuelStations).where(eq(fuelStations.cnpj, cnpj)).orderBy(desc(fuelStations.id)).limit(1);
  return rows[0];
}

export async function updateFuelStation(id: number, corporateName: string, cnpj: string, networkName: string, city: string, state: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(fuelStations).set({ corporateName, cnpj, networkName, city, state }).where(eq(fuelStations.id, id));
  const rows = await db.select().from(fuelStations).where(eq(fuelStations.id, id)).limit(1);
  return rows[0];
}

export async function createVehicle(plate: string, fleet: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(vehicles).values({ plate, fleet });
  const rows = await db.select().from(vehicles).where(eq(vehicles.plate, plate)).orderBy(desc(vehicles.id)).limit(1);
  return rows[0];
}

export async function createDriver(name: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(drivers).values({ name });
  const rows = await db.select().from(drivers).where(eq(drivers.name, name)).orderBy(desc(drivers.id)).limit(1);
  return rows[0];
}

export async function getFuelStation(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(fuelStations).where(eq(fuelStations.id, id)).limit(1);
  return rows[0];
}

export async function getVehicle(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(vehicles).where(eq(vehicles.id, id)).limit(1);
  return rows[0];
}

export async function getDriver(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const rows = await db.select().from(drivers).where(eq(drivers.id, id)).limit(1);
  return rows[0];
}

export async function listFuelRequests() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(fuelRequests).orderBy(desc(fuelRequests.createdAt));
}

export async function createFuelRequest(input: {
  stationId: number;
  vehicleId: number;
  driverId: number;
  stationCorporateName: string;
  stationCnpj: string;
  stationNetworkName: string;
  stationCity: string;
  stationState: string;
  vehiclePlate: string;
  vehicleFleet: string;
  driverName: string;
  fuelType: "ARLA" | "DIESEL" | "ARLA_DIESEL" | "GASOLINA" | "ETANOL";
  vehicleKm: number | null;
  fuelLiters: string | null;
  fuelingDate: string;
  requestCode: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(fuelRequests).values(input);
  const rows = await db.select().from(fuelRequests).where(eq(fuelRequests.requestCode, input.requestCode)).limit(1);
  return rows[0];
}
