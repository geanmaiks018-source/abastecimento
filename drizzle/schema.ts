import { decimal, int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const fuelStations = mysqlTable("fuel_stations", {
  id: int("id").autoincrement().primaryKey(),
  corporateName: varchar("corporateName", { length: 180 }).notNull(),
  cnpj: varchar("cnpj", { length: 18 }).notNull(),
  networkName: varchar("networkName", { length: 120 }).notNull().default(""),
  city: varchar("city", { length: 100 }).notNull().default(""),
  state: varchar("state", { length: 2 }).notNull().default(""),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const vehicles = mysqlTable("vehicles", {
  id: int("id").autoincrement().primaryKey(),
  plate: varchar("plate", { length: 8 }).notNull(),
  fleet: varchar("fleet", { length: 40 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const drivers = mysqlTable("drivers", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 140 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const fuelRequests = mysqlTable("fuel_requests", {
  id: int("id").autoincrement().primaryKey(),
  requestCode: varchar("requestCode", { length: 32 }).notNull().unique(),
  stationId: int("stationId").notNull(),
  vehicleId: int("vehicleId").notNull(),
  driverId: int("driverId").notNull(),
  stationCorporateName: varchar("stationCorporateName", { length: 180 }).notNull(),
  stationCnpj: varchar("stationCnpj", { length: 18 }).notNull(),
  stationNetworkName: varchar("stationNetworkName", { length: 120 }).notNull().default(""),
  stationCity: varchar("stationCity", { length: 100 }).notNull().default(""),
  stationState: varchar("stationState", { length: 2 }).notNull().default(""),
  vehiclePlate: varchar("vehiclePlate", { length: 8 }).notNull(),
  vehicleFleet: varchar("vehicleFleet", { length: 40 }).notNull(),
  driverName: varchar("driverName", { length: 140 }).notNull(),
  fuelType: mysqlEnum("fuelType", ["ARLA", "DIESEL", "ARLA_DIESEL", "GASOLINA", "ETANOL"]).notNull(),
  vehicleKm: int("vehicleKm"),
  fuelLiters: decimal("fuelLiters", { precision: 8, scale: 2 }),
  fuelingDate: varchar("fuelingDate", { length: 10 }).notNull().default(""),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type FuelStation = typeof fuelStations.$inferSelect;
export type Vehicle = typeof vehicles.$inferSelect;
export type Driver = typeof drivers.$inferSelect;
export type FuelRequest = typeof fuelRequests.$inferSelect;
