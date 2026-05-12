CREATE TABLE `revoked_tokens` (
	`id` varchar(36) NOT NULL,
	`userId` int NOT NULL,
	`refreshToken` text NOT NULL,
	`revokedAt` timestamp NOT NULL DEFAULT (now()),
	`expiresAt` timestamp NOT NULL,
	CONSTRAINT `revoked_tokens_id` PRIMARY KEY(`id`)
);
