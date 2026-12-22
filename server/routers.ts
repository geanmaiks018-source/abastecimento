import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { nanoid } from "nanoid";
import {
  createDriver,
  createFuelRequest,
  createFuelStation,
  createVehicle,
  getDriver,
  getFuelStation,
  getVehicle,
  listDrivers,
  listFuelRequests,
  listFuelStations,
  listVehicles,
  updateFuelStation,
} from "./db";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";

const fuelTypeSchema = z.enum(["ARLA", "DIESEL", "ARLA_DIESEL", "GASOLINA", "ETANOL"]);

const cleanText = (value: string) => value.trim().replace(/\s+/g, " ");
const onlyDigits = (value: string) => value.replace(/\D/g, "");
const normalizePlate = (value: string) => value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  stations: router({
    list: publicProcedure.query(() => listFuelStations()),
    create: publicProcedure
      .input(z.object({ corporateName: z.string().trim().min(2).max(180), cnpj: z.string().trim().min(11).max(18), networkName: z.string().trim().max(120).default(""), city: z.string().trim().min(2).max(100), state: z.string().trim().length(2) }))
      .mutation(({ input }) => createFuelStation(cleanText(input.corporateName), onlyDigits(input.cnpj), cleanText(input.networkName), cleanText(input.city), input.state.toUpperCase())),
    update: publicProcedure
      .input(z.object({ id: z.number().int().positive(), corporateName: z.string().trim().min(2).max(180), cnpj: z.string().trim().min(11).max(18), networkName: z.string().trim().max(120).default(""), city: z.string().trim().min(2).max(100), state: z.string().trim().length(2) }))
      .mutation(({ input }) => updateFuelStation(input.id, cleanText(input.corporateName), onlyDigits(input.cnpj), cleanText(input.networkName), cleanText(input.city), input.state.toUpperCase())),
  }),

  vehicles: router({
    list: publicProcedure.query(() => listVehicles()),
    create: publicProcedure
      .input(z.object({ plate: z.string().trim().min(7).max(8), fleet: z.string().trim().min(1).max(40) }))
      .mutation(({ input }) => createVehicle(normalizePlate(input.plate), cleanText(input.fleet))),
  }),

  drivers: router({
    list: publicProcedure.query(() => listDrivers()),
    create: publicProcedure
      .input(z.object({ name: z.string().trim().min(2).max(140) }))
      .mutation(({ input }) => createDriver(cleanText(input.name))),
  }),

  requests: router({
    list: publicProcedure.query(() => listFuelRequests()),
    create: publicProcedure
      .input(z.object({
        stationId: z.number().int().positive(),
        vehicleId: z.number().int().positive(),
        driverId: z.number().int().positive(),
        fuelType: fuelTypeSchema,
        vehicleKm: z.number().int().nonnegative().max(9999999).nullable().optional(),
        fuelLiters: z.number().nonnegative().max(999999.99).nullable().optional(),
        fuelingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Informe uma data de abastecimento válida."),
      }))
      .mutation(async ({ input }) => {
        const [station, vehicle, driver] = await Promise.all([
          getFuelStation(input.stationId),
          getVehicle(input.vehicleId),
          getDriver(input.driverId),
        ]);
        if (!station || !vehicle || !driver) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Cadastro selecionado não encontrado." });
        }

        const created = await createFuelRequest({
          stationId: input.stationId,
          vehicleId: input.vehicleId,
          driverId: input.driverId,
          fuelType: input.fuelType,
          vehicleKm: input.vehicleKm ?? null,
          fuelLiters: input.fuelLiters == null ? null : input.fuelLiters.toFixed(2),
          fuelingDate: input.fuelingDate,
          requestCode: `REQ-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${nanoid(5).toUpperCase()}`,
          stationCorporateName: station.corporateName,
          stationCnpj: station.cnpj,
          stationNetworkName: station.networkName,
          stationCity: station.city,
          stationState: station.state,
          vehiclePlate: vehicle.plate,
          vehicleFleet: vehicle.fleet,
          driverName: driver.name,
        });
        return created;
      }),
  }),
});

export type AppRouter = typeof appRouter;
