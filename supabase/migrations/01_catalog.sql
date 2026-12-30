-- MatChess: catalog schema.

CREATE TABLE IF NOT EXISTS "Catalog"."Federations" (
  "federationID" UUID DEFAULT gen_random_uuid(),
  code VARCHAR(20) NOT NULL,
  name VARCHAR(150) NOT NULL);

DO $$
  BEGIN
    IF NOT "devTools"."ConstraintExists"('Federations', 'pk_Federations') THEN
      ALTER TABLE "Catalog"."Federations"
        ADD CONSTRAINT "pk_Federations" PRIMARY KEY ("federationID");
    END IF;
    IF NOT "devTools"."ConstraintExists"('Federations', 'un_Federations_code') THEN
      ALTER TABLE "Catalog"."Federations"
        ADD CONSTRAINT "un_Federations_code" UNIQUE (code);
    END IF;
END $$;

COMMENT ON TABLE "Catalog"."Federations" IS 'Chess federations that sanction tournaments and players';
COMMENT ON COLUMN "Catalog"."Federations"."federationID" IS 'Federation unique identifier';
COMMENT ON COLUMN "Catalog"."Federations".code IS 'Federation short code, unique across the catalog';
COMMENT ON COLUMN "Catalog"."Federations".name IS 'Federation display name';

CREATE TABLE IF NOT EXISTS "Catalog"."TimeControlTypes" (
  "timeControlTypeID" UUID DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  "baseTimeMinutes" INTEGER NOT NULL,
  "incrementSeconds" INTEGER NOT NULL);

DO $$
  BEGIN
    IF NOT "devTools"."ConstraintExists"('TimeControlTypes', 'pk_TimeControlTypes') THEN
      ALTER TABLE "Catalog"."TimeControlTypes"
        ADD CONSTRAINT "pk_TimeControlTypes" PRIMARY KEY ("timeControlTypeID");
    END IF;
    IF NOT "devTools"."ConstraintExists"('TimeControlTypes', 'ck_TimeControlTypes_baseTimeMinutes') THEN
      ALTER TABLE "Catalog"."TimeControlTypes"
        ADD CONSTRAINT "ck_TimeControlTypes_baseTimeMinutes" CHECK ("baseTimeMinutes" >= 0);
    END IF;
    IF NOT "devTools"."ConstraintExists"('TimeControlTypes', 'ck_TimeControlTypes_incrementSeconds') THEN
      ALTER TABLE "Catalog"."TimeControlTypes"
        ADD CONSTRAINT "ck_TimeControlTypes_incrementSeconds" CHECK ("incrementSeconds" >= 0);
    END IF;
END $$;

COMMENT ON TABLE "Catalog"."TimeControlTypes" IS 'Reusable time control definitions for tournaments';
COMMENT ON COLUMN "Catalog"."TimeControlTypes"."timeControlTypeID" IS 'Time control type unique identifier';
COMMENT ON COLUMN "Catalog"."TimeControlTypes".name IS 'Time control display name';
COMMENT ON COLUMN "Catalog"."TimeControlTypes"."baseTimeMinutes" IS 'Initial clock time in minutes';
COMMENT ON COLUMN "Catalog"."TimeControlTypes"."incrementSeconds" IS 'Clock increment per move in seconds';

CREATE TABLE IF NOT EXISTS "Catalog"."TiebreakTypes" (
  "tiebreakTypeID" UUID DEFAULT gen_random_uuid(),
  code VARCHAR(30) NOT NULL,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE);

DO $$
  BEGIN
    IF NOT "devTools"."ConstraintExists"('TiebreakTypes', 'pk_TiebreakTypes') THEN
      ALTER TABLE "Catalog"."TiebreakTypes"
        ADD CONSTRAINT "pk_TiebreakTypes" PRIMARY KEY ("tiebreakTypeID");
    END IF;
    IF NOT "devTools"."ConstraintExists"('TiebreakTypes', 'un_TiebreakTypes_code') THEN
      ALTER TABLE "Catalog"."TiebreakTypes"
        ADD CONSTRAINT "un_TiebreakTypes_code" UNIQUE (code);
    END IF;
END $$;

COMMENT ON TABLE "Catalog"."TiebreakTypes" IS 'Available tiebreak systems used to rank players';
COMMENT ON COLUMN "Catalog"."TiebreakTypes"."tiebreakTypeID" IS 'Tiebreak type unique identifier';
COMMENT ON COLUMN "Catalog"."TiebreakTypes".code IS 'Tiebreak system code, unique across the catalog';
COMMENT ON COLUMN "Catalog"."TiebreakTypes".name IS 'Tiebreak system display name';
COMMENT ON COLUMN "Catalog"."TiebreakTypes".description IS 'Explanation of how the tiebreak is calculated';
COMMENT ON COLUMN "Catalog"."TiebreakTypes"."isActive" IS 'Defines whether the tiebreak can be selected in new tournaments';

MERGE INTO "Catalog"."TiebreakTypes" AS c
    USING (
      SELECT 'af99a6c3-2490-48f8-b492-e64ba6ee9c40', 'BUCHHOLZ', 'Buchholz', 'Sum of all opponents'' scores', TRUE
      UNION ALL
      SELECT '9864f687-6ac0-4f21-8c67-c3c118625b5a', 'BUCHHOLZ_CUT_1', 'Buchholz-1', 'Buchholz excluding the lowest opponent score', TRUE
      UNION ALL
      SELECT 'cf4077a3-8faf-409f-b87e-52bd23640e8d', 'MEDIAN_BUCHHOLZ', 'Median Buchholz', 'Buchholz excluding the highest and lowest opponent scores', TRUE
      UNION ALL
      SELECT '4055e8bd-e915-4b71-a170-dc3703733270', 'SONNEBORN_BERGER', 'Sonneborn-Berger', 'Sum of defeated and drawn opponents'' scores weighted by result', TRUE
      UNION ALL
      SELECT '7469bbc1-b2af-4c0d-8701-a2f47325dcf8', 'PROGRESSIVE', 'Progressive', 'Sum of cumulative scores after each round', TRUE
      UNION ALL
      SELECT '74f5a3b2-e356-45d3-ae27-05f5d32311c7', 'DIRECT_ENCOUNTER', 'Direct encounter', 'Result between tied players', TRUE
      UNION ALL
      SELECT 'c029652e-302f-4a9d-b9c5-74d00a7e8cec', 'WINS', 'Wins', 'Number of games won', TRUE
      UNION ALL
      SELECT '1d067790-e69b-4486-b2f5-b368c44fd686', 'BLACK_GAMES', 'Black games', 'Number of games played with black pieces', TRUE
    )
      AS src ("tiebreakTypeID", code, name, description, "isActive")
       ON (c."tiebreakTypeID" = src."tiebreakTypeID"::UUID)
    WHEN MATCHED THEN
      UPDATE SET
        code = src.code,
        name = src.name,
        description = src.description,
        "isActive" = src."isActive"
    WHEN NOT MATCHED THEN
        INSERT ("tiebreakTypeID", code, name, description, "isActive")
            VALUES (src."tiebreakTypeID"::UUID, src.code, src.name, src.description, src."isActive");

ALTER TABLE "Catalog"."Federations" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Catalog"."TimeControlTypes" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Catalog"."TiebreakTypes" ENABLE ROW LEVEL SECURITY;
