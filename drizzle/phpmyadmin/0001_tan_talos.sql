-- LankaSave migration 0001_tan_talos — phpMyAdmin / mysql CLI version.
-- Generated from drizzle/0001_tan_talos.sql. Import ONLY if you cannot run
-- `node migrate.mjs` (or `npm run db:migrate`), and only on a database that
-- already has migration 0000 applied — it adds the two-factor table and the
-- flag on `user`, it does not create the rest of the schema.
-- The last statements record the migration so the migrator will not re-apply it.

SET NAMES utf8mb4;

CREATE TABLE `two_factor` (
	`id` varchar(36) NOT NULL,
	`user_id` varchar(36) NOT NULL,
	`secret` varchar(255) NOT NULL,
	`backup_codes` text NOT NULL,
	`verified` boolean NOT NULL DEFAULT true,
	`failed_verification_count` int NOT NULL DEFAULT 0,
	`locked_until` datetime(3),
	CONSTRAINT `two_factor_id` PRIMARY KEY(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE `user` ADD `two_factor_enabled` boolean DEFAULT false NOT NULL;

ALTER TABLE `two_factor` ADD CONSTRAINT `two_factor_user_id_user_id_fk` FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON DELETE cascade ON UPDATE no action;

CREATE INDEX `two_factor_user_id_idx` ON `two_factor` (`user_id`);

CREATE TABLE IF NOT EXISTS `__drizzle_migrations` (
	`id` serial primary key,
	`hash` text not null,
	`created_at` bigint
);

INSERT INTO `__drizzle_migrations` (`hash`, `created_at`) VALUES ('50a3261535396343616786b7ba05b10c070b18eef1191a582aafd282fed40f2b', 1795106309333);
