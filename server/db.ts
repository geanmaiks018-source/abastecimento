import { asc, desc, eq } from "drizzle-orm";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../drizzle/schema";
import {
  drivers,
  fuelRequests,
  fuelStations,
  type InsertUser,
  users,
  vehicles,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

const globalForDb = globalThis as typeof globalThis & {
  __abastecePgClient?: ReturnType<typeof postgres>;
  __abasteceDb?: PostgresJsDatabase<typeof schema>;
};

function isLocalDatabaseUrl(connectionString: string) {
  try {
    const parsed = new URL(connectionString);
    return parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
  } catch {
    return false;
  }
}

export async function getDb() {
  if (!globalForDb.__abasteceDb && process.env.DATABASE_URL) {
    try {
      const connectionString = process.env.DATABASE_URL;
      const client =
        globalForDb.__abastecePgClient ??
        postgres(connectionString, {
          // Disable prepared statements for compatibility with Supabase Transaction Pooler (port 6543).
          prepare: false,
          max: 5,
          idle_timeout: 20,
          connect_timeout: 10,
          ssl: isLocalDatabaseUrl(connectionString) ? false : "require",
        });
      globalForDb.__abastecePgClient = client;
      globalForDb.__abasteceDb = drizzle(client, { schema });
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      globalForDb.__abasteceDb = undefined;
    }
  }
  return globalForDb.__abasteceDb ?? null;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = { updatedAt: new Date() };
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
  values.lastSignedIn ??= new Date();

  await db
    .insert(users)
    .values(values)
    .onConflictDoUpdate({ target: users.openId, set: updateSet });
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

export async function createFuelStation(
  corporateName: string,
  cnpj: string,
  networkName: string,
  city: string,
  state: string,
) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const rows = await db
    .insert(fuelStations)
    .values({ corporateName, cnpj, networkName, city, state })
    .returning();
  return rows[0];
}

export async function updateFuelStation(
  id: number,
  corporateName: string,
  cnpj: string,
  networkName: string,
  city: string,
  state: string,
) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const rows = await db
    .update(fuelStations)
    .set({ corporateName, cnpj, networkName, city, state })
    .where(eq(fuelStations.id, id))
    .returning();
  return rows[0];
}

export async function createVehicle(plate: string, fleet: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const rows = await db
    .insert(vehicles)
    .values({ plate, fleet })
    .returning();
  return rows[0];
}

export async function createDriver(name: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const rows = await db
    .insert(drivers)
    .values({ name })
    .returning();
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
  const rows = await db
    .insert(fuelRequests)
    .values(input)
    .returning();
  return rows[0];
}
