CREATE TABLE `choix` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`question_id` integer NOT NULL,
	`texte` text NOT NULL,
	`est_correct` integer DEFAULT false NOT NULL,
	`ordre` integer NOT NULL,
	FOREIGN KEY (`question_id`) REFERENCES `questions`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `choix_question_ordre` ON `choix` (`question_id`,`ordre`);--> statement-breakpoint
CREATE TABLE `evaluations` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`titre` text NOT NULL,
	`slug` text NOT NULL,
	`duree_minutes` integer NOT NULL,
	`description` text,
	`consignes` text,
	`actif` integer DEFAULT true NOT NULL,
	`cree_le` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `evaluations_slug_unique` ON `evaluations` (`slug`);--> statement-breakpoint
CREATE TABLE `questions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`evaluation_id` integer NOT NULL,
	`texte` text NOT NULL,
	`section` text,
	`ordre` integer NOT NULL,
	FOREIGN KEY (`evaluation_id`) REFERENCES `evaluations`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `questions_evaluation_ordre` ON `questions` (`evaluation_id`,`ordre`);--> statement-breakpoint
CREATE TABLE `reponses` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`tentative_id` integer NOT NULL,
	`question_id` integer NOT NULL,
	`choix_id` integer NOT NULL,
	FOREIGN KEY (`tentative_id`) REFERENCES `tentatives`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`question_id`) REFERENCES `questions`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`choix_id`) REFERENCES `choix`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `reponses_tentative_question` ON `reponses` (`tentative_id`,`question_id`);--> statement-breakpoint
CREATE TABLE `tentatives` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`evaluation_id` integer NOT NULL,
	`token` text NOT NULL,
	`nom_etudiant` text NOT NULL,
	`demarre_le` integer DEFAULT (unixepoch()) NOT NULL,
	`soumis_le` integer,
	`note` real,
	`bonnes_reponses` integer,
	`statut` text DEFAULT 'en_cours' NOT NULL,
	FOREIGN KEY (`evaluation_id`) REFERENCES `evaluations`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tentatives_token_unique` ON `tentatives` (`token`);--> statement-breakpoint
CREATE INDEX `tentatives_evaluation_idx` ON `tentatives` (`evaluation_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `tentatives_evaluation_etudiant` ON `tentatives` (`evaluation_id`,`nom_etudiant`);