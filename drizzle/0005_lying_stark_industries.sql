ALTER TABLE `fuel_requests` MODIFY COLUMN `vehicleKm` int;--> statement-breakpoint
ALTER TABLE `fuel_requests` ADD `fuelLiters` decimal(8,2);