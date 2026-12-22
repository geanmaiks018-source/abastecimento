ALTER TABLE `fuel_requests` ADD `stationCity` varchar(100) DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `fuel_requests` ADD `stationState` varchar(2) DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `fuel_stations` ADD `city` varchar(100) DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `fuel_stations` ADD `state` varchar(2) DEFAULT '' NOT NULL;