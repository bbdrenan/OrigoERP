CREATE TABLE `customers` (
	`id` varchar(36) NOT NULL,
	`businessId` varchar(36) NOT NULL,
	`name` varchar(255) NOT NULL,
	`email` varchar(255),
	`phone` varchar(20),
	`cpfCnpj` varchar(18),
	`address` text,
	`city` varchar(100),
	`state` varchar(2),
	`zipCode` varchar(10),
	`isActive` int DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `customers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ingredient_usage` (
	`id` varchar(36) NOT NULL,
	`productId` varchar(36) NOT NULL,
	`ingredientId` varchar(36) NOT NULL,
	`quantity` decimal(15,3) NOT NULL,
	`unitId` varchar(36) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `ingredient_usage_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `ingredients` (
	`id` varchar(36) NOT NULL,
	`businessId` varchar(36) NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`quantity` decimal(15,3) NOT NULL DEFAULT '0',
	`unitId` varchar(36) NOT NULL,
	`cost` decimal(10,2),
	`supplier` varchar(255),
	`minStock` decimal(15,3) DEFAULT '0',
	`isActive` int DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `ingredients_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `measurement_units` (
	`id` varchar(36) NOT NULL,
	`businessId` varchar(36) NOT NULL,
	`name` varchar(50) NOT NULL,
	`abbreviation` varchar(10) NOT NULL,
	`type` enum('weight','volume','length','quantity','other') NOT NULL,
	`isActive` int DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `measurement_units_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `products` (
	`id` varchar(36) NOT NULL,
	`businessId` varchar(36) NOT NULL,
	`name` varchar(255) NOT NULL,
	`sku` varchar(100) NOT NULL,
	`description` text,
	`category` varchar(100),
	`price` decimal(10,2) NOT NULL,
	`cost` decimal(10,2),
	`quantity` decimal(15,3) NOT NULL DEFAULT '0',
	`unitId` varchar(36) NOT NULL,
	`minStock` decimal(15,3) DEFAULT '0',
	`maxStock` decimal(15,3),
	`supplier` varchar(255),
	`barcode` varchar(100),
	`isActive` int DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `products_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sale_items` (
	`id` varchar(36) NOT NULL,
	`saleId` varchar(36) NOT NULL,
	`productId` varchar(36) NOT NULL,
	`quantity` decimal(15,3) NOT NULL,
	`unitId` varchar(36) NOT NULL,
	`unitPrice` decimal(10,2) NOT NULL,
	`totalPrice` decimal(10,2) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `sale_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sales` (
	`id` varchar(36) NOT NULL,
	`businessId` varchar(36) NOT NULL,
	`customerId` varchar(36) NOT NULL,
	`totalAmount` decimal(10,2) NOT NULL,
	`status` enum('pending','completed','cancelled') DEFAULT 'pending',
	`paymentMethod` varchar(50),
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `sales_id` PRIMARY KEY(`id`)
);
