CREATE TABLE `custom_levels` (
	`id` text PRIMARY KEY NOT NULL,
	`create_key` text NOT NULL,
	`name` text NOT NULL,
	`name_key` text NOT NULL,
	`description` text NOT NULL,
	`nickname` text NOT NULL,
	`language` text NOT NULL,
	`search_text` text NOT NULL,
	`definition_json` text NOT NULL,
	`created_at` integer NOT NULL,
	`play_count` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `levels_create_key` ON `custom_levels` (`create_key`);--> statement-breakpoint
CREATE INDEX `levels_newest` ON `custom_levels` (`created_at`);--> statement-breakpoint
CREATE INDEX `levels_popular` ON `custom_levels` (`play_count`);--> statement-breakpoint
CREATE INDEX `levels_name` ON `custom_levels` (`name_key`);--> statement-breakpoint
CREATE TABLE `level_plays` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`level_id` text NOT NULL,
	`session_token` text NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`level_id`) REFERENCES `custom_levels`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `plays_once_per_session` ON `level_plays` (`level_id`,`session_token`);--> statement-breakpoint
CREATE TRIGGER `count_level_start` AFTER INSERT ON `level_plays`
BEGIN
 UPDATE `custom_levels` SET `play_count` = `play_count` + 1 WHERE `id` = NEW.`level_id`;
END;
