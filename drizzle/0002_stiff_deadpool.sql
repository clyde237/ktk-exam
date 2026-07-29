CREATE TABLE `parametres` (
	`cle` text PRIMARY KEY NOT NULL,
	`valeur` text NOT NULL,
	`mis_a_jour_le` integer DEFAULT (unixepoch()) NOT NULL
);
