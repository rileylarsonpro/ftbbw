CREATE TABLE `lists` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`description` text,
	`img_src` text,
	`type` text DEFAULT 'RANKED',
	`visibility` text DEFAULT 'PUBLIC',
	`created_by_user_id` text NOT NULL,
	`answer_type` text DEFAULT 'MOVIE',
	`updated_at` text DEFAULT (current_timestamp) NOT NULL,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	FOREIGN KEY (`created_by_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `listItems` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`list_id` integer NOT NULL,
	`movie_id` text,
	`series_id` text,
	`person_id` text,
	`note` text,
	`img_src` text,
	`order` integer DEFAULT 1,
	`answer_type` text DEFAULT 'MOVIE',
	`updated_at` text DEFAULT (current_timestamp) NOT NULL,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	FOREIGN KEY (`list_id`) REFERENCES `lists`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`movie_id`) REFERENCES `movies`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`series_id`) REFERENCES `series`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`person_id`) REFERENCES `people`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `listItemMetrics` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`list_item_id` integer NOT NULL,
	`list_metric_id` integer NOT NULL,
	`value` integer,
	`updated_at` text DEFAULT (current_timestamp) NOT NULL,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	FOREIGN KEY (`list_item_id`) REFERENCES `listItems`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`list_metric_id`) REFERENCES `listMetrics`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `listMetrics` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`list_id` integer NOT NULL,
	`text` text NOT NULL,
	`description` text,
	`max_value` integer NOT NULL,
	`order` integer DEFAULT 1,
	`updated_at` text DEFAULT (current_timestamp) NOT NULL,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	FOREIGN KEY (`list_id`) REFERENCES `lists`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "max_value_check" CHECK("listMetrics"."max_value" IN (5, 10))
);
--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_answers` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`movie_id` text,
	`series_id` text,
	`person_id` text,
	`note` text,
	`question_id` integer NOT NULL,
	`questionnaire_id` integer,
	`podcast_guest_id` integer,
	`user_id` text,
	`order` integer DEFAULT 1,
	`answer_type` text DEFAULT 'MOVIE',
	`updated_at` text DEFAULT (current_timestamp) NOT NULL,
	`created_at` text DEFAULT (current_timestamp) NOT NULL,
	FOREIGN KEY (`movie_id`) REFERENCES `movies`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`series_id`) REFERENCES `series`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`person_id`) REFERENCES `people`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`question_id`) REFERENCES `questions`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`questionnaire_id`) REFERENCES `questionnaires`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`podcast_guest_id`) REFERENCES `podcast_guests`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_answers`("id", "movie_id", "series_id", "person_id", "note", "question_id", "questionnaire_id", "podcast_guest_id", "user_id", "order", "answer_type", "updated_at", "created_at") SELECT "id", "movie_id", "series_id", "person_id", "note", "question_id", "questionnaire_id", "podcast_guest_id", "user_id", "order", "answer_type", "updated_at", "created_at" FROM `answers`;--> statement-breakpoint
DROP TABLE `answers`;--> statement-breakpoint
ALTER TABLE `__new_answers` RENAME TO `answers`;--> statement-breakpoint
PRAGMA foreign_keys=ON;