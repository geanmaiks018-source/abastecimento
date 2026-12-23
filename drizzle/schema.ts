import {
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", ["user", "admin"]);
export const fuelTypeEnum = pgEnum("fuel_type", [
  "ARLA",
  "DIESEL",
  "ARLA_DIESEL",
  "GASOLINA",
  "ETANOL",
]);

export const users = pgTable("users", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: userRoleEnum("role").default("user").notNull(),
  createdAt: timestamp("createdAt", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updatedAt", { withTimezone: true }).defaultNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn", { withTimezone: true }).defaultNow().notNull(),
});

export const fuelStations = pgTable(
  "fuel_stations",
  {
    id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
    corporateName: varchar("corporateName", { length: 180 }).notNull(),
    cnpj: varchar("cnpj", { length: 18 }).notNull(),
    networkName: varchar("networkName", { length: 120 }).notNull().default(""),
    city: varchar("city", { length: 100 }).notNull().default(""),
    state: varchar("state", { length: 2 }).notNull().default(""),
    createdAt: timestamp("createdAt", { withTimezone: true }).defaultNow().notNull(),
  },
  table => [index("fuel_stations_cnpj_idx").on(table.cnpj)],
);

export const vehicles = pgTable(
  "vehicles",
  {
    id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
    plate: varchar("plate", { length: 8 }).notNull(),
    fleet: varchar("fleet", { length: 40 }).notNull(),
    createdAt: timestamp("createdAt", { withTimezone: true }).defaultNow().notNull(),
  },
  table => [index("vehicles_plate_idx").on(table.plate)],
);

export const drivers = pgTable(
  "drivers",
  {
    id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
    name: varchar("name", { length: 140 }).notNull(),
    createdAt: timestamp("createdAt", { withTimezone: true }).defaultNow().notNull(),
  },
  table => [index("drivers_name_idx").on(table.name)],
);

export const fuelRequests = pgTable(
  "fuel_requests",
  {
    id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
    requestCode: varchar("requestCode", { length: 32 }).notNull().unique(),
    stationId: integer("stationId")
      .notNull()
      .references(() => fuelStations.id, { onDelete: "restrict" }),
    vehicleId: integer("vehicleId")
      .notNull()
      .references(() => vehicles.id, { onDelete: "restrict" }),
    driverId: integer("driverId")
      .notNull()
      .references(() => drivers.id, { onDelete: "restrict" }),
    stationCorporateName: varchar("stationCorporateName", { length: 180 }).notNull(),
    stationCnpj: varchar("stationCnpj", { length: 18 }).notNull(),
    stationNetworkName: varchar("stationNetworkName", { length: 120 }).notNull().default(""),
    stationCity: varchar("stationCity", { length: 100 }).notNull().default(""),
    stationState: varchar("stationState", { length: 2 }).notNull().default(""),
    vehiclePlate: varchar("vehiclePlate", { length: 8 }).notNull(),
    vehicleFleet: varchar("vehicleFleet", { length: 40 }).notNull(),
    driverName: varchar("driverName", { length: 140 }).notNull(),
    fuelType: fuelTypeEnum("fuelType").notNull(),
    vehicleKm: integer("vehicleKm"),
    fuelLiters: numeric("fuelLiters", { precision: 8, scale: 2 }),
    fuelingDate: varchar("fuelingDate", { length: 10 }).notNull().default(""),
    createdAt: timestamp("createdAt", { withTimezone: true }).defaultNow().notNull(),
  },
  table => [
    index("fuel_requests_created_at_idx").on(table.createdAt),
    index("fuel_requests_station_id_idx").on(table.stationId),
    index("fuel_requests_vehicle_id_idx").on(table.vehicleId),
    index("fuel_requests_driver_id_idx").on(table.driverId),
    index("fuel_requests_fueling_date_idx").on(table.fuelingDate),
  ],
);

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type FuelStation = typeof fuelStations.$inferSelect;
export type Vehicle = typeof vehicles.$inferSelect;
export type Driver = typeof drivers.$inferSelect;
export type FuelRequest = typeof fuelRequests.$inferSelect;
