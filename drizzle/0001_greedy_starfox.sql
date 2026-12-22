CREATE TABLE `drivers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(140) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `drivers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `fuel_requests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`requestCode` varchar(32) NOT NULL,
	`stationId` int NOT NULL,
	`vehicleId` int NOT NULL,
	`driverId` int NOT NULL,
	`stationCorporateName` varchar(180) NOT NULL,
	`stationCnpj` varchar(18) NOT NULL,
	`vehiclePlate` varchar(8) NOT NULL,
	`vehicleFleet` varchar(40) NOT NULL,
	`driverName` varchar(140) NOT NULL,
	`fuelType` enum('ARLA','DIESEL','ARLA_DIESEL','GASOLINA','ETANOL') NOT NULL,
	`vehicleKm` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `fuel_requests_id` PRIMARY KEY(`id`),
	CONSTRAINT `fuel_requests_requestCode_unique` UNIQUE(`requestCode`)
);
--> statement-breakpoint
CREATE TABLE `fuel_stations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`corporateName` varchar(180) NOT NULL,
	`cnpj` varchar(18) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `fuel_stations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `vehicles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`plate` varchar(8) NOT NULL,
	`fleet` varchar(40) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `vehicles_id` PRIMARY KEY(`id`)
);
