CREATE TABLE `accounts_payable` (
	`id` varchar(36) NOT NULL,
	`businessId` varchar(36) NOT NULL,
	`supplierId` varchar(36),
	`purchaseId` varchar(36),
	`description` varchar(255) NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`dueDate` timestamp NOT NULL,
	`status` enum('pending','partial','paid','overdue','cancelled') DEFAULT 'pending',
	`paymentDate` timestamp,
	`paidAmount` decimal(10,2) DEFAULT '0',
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `accounts_payable_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `accounts_receivable` (
	`id` varchar(36) NOT NULL,
	`businessId` varchar(36) NOT NULL,
	`customerId` varchar(36),
	`saleId` varchar(36),
	`description` varchar(255) NOT NULL,
	`amount` decimal(10,2) NOT NULL,
	`dueDate` timestamp NOT NULL,
	`status` enum('pending','partial','paid','overdue','cancelled') DEFAULT 'pending',
	`paymentDate` timestamp,
	`paidAmount` decimal(10,2) DEFAULT '0',
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `accounts_receivable_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `audit_log` (
	`id` varchar(36) NOT NULL,
	`businessId` varchar(36) NOT NULL,
	`userId` int NOT NULL,
	`action` varchar(100) NOT NULL,
	`entityType` varchar(50) NOT NULL,
	`entityId` varchar(36),
	`oldValue` text,
	`newValue` text,
	`ipAddress` varchar(45),
	`userAgent` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `audit_log_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `backups` (
	`id` varchar(36) NOT NULL,
	`businessId` varchar(36) NOT NULL,
	`userId` int NOT NULL,
	`backupUrl` text,
	`size` int,
	`status` enum('pending','completed','failed') DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`completedAt` timestamp,
	CONSTRAINT `backups_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `business_users` (
	`id` varchar(36) NOT NULL,
	`businessId` varchar(36) NOT NULL,
	`userId` int NOT NULL,
	`role` enum('admin','manager','seller','viewer') NOT NULL DEFAULT 'viewer',
	`permissions` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `business_users_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `businesses` (
	`id` varchar(36) NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`cnpj` varchar(18),
	`size` enum('mei','me','epp') NOT NULL,
	`businessType` varchar(100),
	`currency` varchar(3) DEFAULT 'BRL',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `businesses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `invoices` (
	`id` varchar(36) NOT NULL,
	`businessId` varchar(36) NOT NULL,
	`saleId` varchar(36),
	`number` varchar(50) NOT NULL,
	`series` varchar(10),
	`type` enum('nfe','rps','receipt') NOT NULL,
	`status` enum('draft','issued','cancelled','denied') DEFAULT 'draft',
	`nfeKey` varchar(44),
	`customerId` varchar(36),
	`totalAmount` decimal(10,2) NOT NULL,
	`issueDate` timestamp,
	`xmlUrl` text,
	`pdfUrl` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `invoices_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `purchase_items` (
	`id` varchar(36) NOT NULL,
	`purchaseId` varchar(36) NOT NULL,
	`productId` varchar(36) NOT NULL,
	`quantity` int NOT NULL,
	`unitPrice` decimal(10,2) NOT NULL,
	`totalPrice` decimal(10,2) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `purchase_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `purchases` (
	`id` varchar(36) NOT NULL,
	`businessId` varchar(36) NOT NULL,
	`supplierId` varchar(36) NOT NULL,
	`totalAmount` decimal(10,2) NOT NULL,
	`status` enum('pending','received','cancelled') DEFAULT 'pending',
	`expectedDelivery` timestamp,
	`actualDelivery` timestamp,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `purchases_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `suppliers` (
	`id` varchar(36) NOT NULL,
	`businessId` varchar(36) NOT NULL,
	`name` varchar(255) NOT NULL,
	`cnpj` varchar(18),
	`email` varchar(255),
	`phone` varchar(20),
	`address` text,
	`city` varchar(100),
	`state` varchar(2),
	`zipCode` varchar(10),
	`paymentTerms` varchar(100),
	`averageDeliveryDays` int,
	`isActive` int DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `suppliers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sync_log` (
	`id` varchar(36) NOT NULL,
	`businessId` varchar(36) NOT NULL,
	`userId` int NOT NULL,
	`deviceId` varchar(100),
	`action` varchar(50) NOT NULL,
	`entityType` varchar(50) NOT NULL,
	`entityId` varchar(36) NOT NULL,
	`changes` text,
	`status` enum('pending','synced','failed') DEFAULT 'pending',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`syncedAt` timestamp,
	CONSTRAINT `sync_log_id` PRIMARY KEY(`id`)
);
