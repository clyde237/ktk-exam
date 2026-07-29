DROP INDEX `tentatives_evaluation_etudiant`;--> statement-breakpoint
ALTER TABLE `tentatives` ADD `nom_normalise` text NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX `tentatives_evaluation_etudiant` ON `tentatives` (`evaluation_id`,`nom_normalise`);