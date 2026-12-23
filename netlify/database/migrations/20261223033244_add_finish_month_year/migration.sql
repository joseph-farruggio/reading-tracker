ALTER TABLE "books" ADD COLUMN "finish_month" integer;--> statement-breakpoint
ALTER TABLE "books" ADD COLUMN "finish_year" integer;--> statement-breakpoint
UPDATE "books"
SET
	"finish_month" = CAST(substring("finish_date" from 6 for 2) AS integer),
	"finish_year" = CAST(substring("finish_date" from 1 for 4) AS integer)
WHERE "finish_date" IS NOT NULL
	AND "finish_date" ~ '^[0-9]{4}-[0-9]{2}'
	AND "finish_month" IS NULL
	AND "finish_year" IS NULL;