ALTER TABLE `fuel_requests` ADD `stationNetworkName` varchar(120) DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `fuel_stations` ADD `networkName` varchar(120) DEFAULT '' NOT NULL;