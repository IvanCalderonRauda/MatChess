-- MatChess: tournament schema.

CREATE TABLE IF NOT EXISTS "Tournament"."Tournaments" (
  "tournamentID" UUID DEFAULT gen_random_uuid(),
  name VARCHAR(200) NOT NULL,
  "tournamentType" VARCHAR(20) NOT NULL,
  "federationID" UUID NOT NULL,
  location VARCHAR(200),
  "timeControlTypeID" UUID NOT NULL,
  "baseTimeMinutes" INTEGER NOT NULL,
  "incrementSeconds" INTEGER NOT NULL,
  "startDate" DATE NOT NULL,
  "endDate" DATE NOT NULL,
  "totalRounds" INTEGER NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW());

DO $$
  BEGIN
    IF NOT "devTools"."ConstraintExists"('Tournaments', 'pk_Tournaments') THEN
      ALTER TABLE "Tournament"."Tournaments"
        ADD CONSTRAINT "pk_Tournaments" PRIMARY KEY ("tournamentID");
    END IF;
    IF NOT "devTools"."ConstraintExists"('Tournaments', 'ck_Tournaments_tournamentType') THEN
      ALTER TABLE "Tournament"."Tournaments"
        ADD CONSTRAINT "ck_Tournaments_tournamentType"
          CHECK ("tournamentType" IN ('SWISS', 'ROUND_ROBIN'));
    END IF;
    IF NOT "devTools"."ConstraintExists"('Tournaments', 'ck_Tournaments_baseTimeMinutes') THEN
      ALTER TABLE "Tournament"."Tournaments"
        ADD CONSTRAINT "ck_Tournaments_baseTimeMinutes" CHECK ("baseTimeMinutes" >= 0);
    END IF;
    IF NOT "devTools"."ConstraintExists"('Tournaments', 'ck_Tournaments_incrementSeconds') THEN
      ALTER TABLE "Tournament"."Tournaments"
        ADD CONSTRAINT "ck_Tournaments_incrementSeconds" CHECK ("incrementSeconds" >= 0);
    END IF;
    IF NOT "devTools"."ConstraintExists"('Tournaments', 'ck_Tournaments_totalRounds') THEN
      ALTER TABLE "Tournament"."Tournaments"
        ADD CONSTRAINT "ck_Tournaments_totalRounds" CHECK ("totalRounds" > 0);
    END IF;
    IF NOT "devTools"."ConstraintExists"('Tournaments', 'ck_Tournaments_dateRange') THEN
      ALTER TABLE "Tournament"."Tournaments"
        ADD CONSTRAINT "ck_Tournaments_dateRange" CHECK ("endDate" >= "startDate");
    END IF;
    IF NOT "devTools"."ConstraintExists"('Tournaments', 'fk_Tournaments_federationID') THEN
      ALTER TABLE "Tournament"."Tournaments"
        ADD CONSTRAINT "fk_Tournaments_federationID" FOREIGN KEY ("federationID")
          REFERENCES "Catalog"."Federations" ("federationID");
    END IF;
    IF NOT "devTools"."ConstraintExists"('Tournaments', 'fk_Tournaments_timeControlTypeID') THEN
      ALTER TABLE "Tournament"."Tournaments"
        ADD CONSTRAINT "fk_Tournaments_timeControlTypeID" FOREIGN KEY ("timeControlTypeID")
          REFERENCES "Catalog"."TimeControlTypes" ("timeControlTypeID");
    END IF;
END $$;

COMMENT ON TABLE "Tournament"."Tournaments" IS 'Chess tournaments organized under a federation';
COMMENT ON COLUMN "Tournament"."Tournaments"."tournamentID" IS 'Tournament unique identifier';
COMMENT ON COLUMN "Tournament"."Tournaments".name IS 'Tournament display name';
COMMENT ON COLUMN "Tournament"."Tournaments"."tournamentType" IS 'Pairing system: SWISS or ROUND_ROBIN';
COMMENT ON COLUMN "Tournament"."Tournaments"."federationID" IS 'Federation that sanctions the tournament';
COMMENT ON COLUMN "Tournament"."Tournaments".location IS 'Tournament venue or city';
COMMENT ON COLUMN "Tournament"."Tournaments"."timeControlTypeID" IS 'Time control type used by the tournament';
COMMENT ON COLUMN "Tournament"."Tournaments"."baseTimeMinutes" IS 'Tournament base time in minutes';
COMMENT ON COLUMN "Tournament"."Tournaments"."incrementSeconds" IS 'Tournament increment per move in seconds';
COMMENT ON COLUMN "Tournament"."Tournaments"."startDate" IS 'Tournament start date';
COMMENT ON COLUMN "Tournament"."Tournaments"."endDate" IS 'Tournament end date';
COMMENT ON COLUMN "Tournament"."Tournaments"."totalRounds" IS 'Number of rounds scheduled for the tournament';
COMMENT ON COLUMN "Tournament"."Tournaments"."createdAt" IS 'Timestamp when the tournament was created';
COMMENT ON COLUMN "Tournament"."Tournaments"."updatedAt" IS 'Timestamp of the last update to the tournament';

CREATE INDEX IF NOT EXISTS "ix_Tournaments_federationID"
  ON "Tournament"."Tournaments" ("federationID");
CREATE INDEX IF NOT EXISTS "ix_Tournaments_timeControlTypeID"
  ON "Tournament"."Tournaments" ("timeControlTypeID");

DROP TRIGGER IF EXISTS "trg_Tournaments_SetUpdatedAt" ON "Tournament"."Tournaments";
CREATE TRIGGER "trg_Tournaments_SetUpdatedAt"
  BEFORE UPDATE ON "Tournament"."Tournaments"
  FOR EACH ROW EXECUTE FUNCTION "devTools"."SetUpdatedAt"();

ALTER TABLE "Tournament"."Tournaments" ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS "Tournament"."TournamentOrganizerRoles" (
  "tournamentOrganizerRoleID" UUID DEFAULT gen_random_uuid(),
  "tournamentID" UUID NOT NULL,
  "userID" UUID NOT NULL,
  role VARCHAR(30) NOT NULL);

DO $$
  BEGIN
    IF NOT "devTools"."ConstraintExists"('TournamentOrganizerRoles', 'pk_TournamentOrganizerRoles') THEN
      ALTER TABLE "Tournament"."TournamentOrganizerRoles"
        ADD CONSTRAINT "pk_TournamentOrganizerRoles" PRIMARY KEY ("tournamentOrganizerRoleID");
    END IF;
    IF NOT "devTools"."ConstraintExists"('TournamentOrganizerRoles', 'ck_TournamentOrganizerRoles_role') THEN
      ALTER TABLE "Tournament"."TournamentOrganizerRoles"
        ADD CONSTRAINT "ck_TournamentOrganizerRoles_role"
          CHECK (role IN ('ORGANIZER', 'MAIN_ARBITER', 'ARBITER'));
    END IF;
    IF NOT "devTools"."ConstraintExists"('TournamentOrganizerRoles', 'un_TournamentOrganizerRoles_tournamentID_userID_role') THEN
      ALTER TABLE "Tournament"."TournamentOrganizerRoles"
        ADD CONSTRAINT "un_TournamentOrganizerRoles_tournamentID_userID_role"
          UNIQUE ("tournamentID", "userID", role);
    END IF;
    IF NOT "devTools"."ConstraintExists"('TournamentOrganizerRoles', 'fk_TournamentOrganizerRoles_tournamentID') THEN
      ALTER TABLE "Tournament"."TournamentOrganizerRoles"
        ADD CONSTRAINT "fk_TournamentOrganizerRoles_tournamentID" FOREIGN KEY ("tournamentID")
          REFERENCES "Tournament"."Tournaments" ("tournamentID");
    END IF;
    IF NOT "devTools"."ConstraintExists"('TournamentOrganizerRoles', 'fk_TournamentOrganizerRoles_userID') THEN
      ALTER TABLE "Tournament"."TournamentOrganizerRoles"
        ADD CONSTRAINT "fk_TournamentOrganizerRoles_userID" FOREIGN KEY ("userID")
          REFERENCES "Security"."Users" ("userID");
    END IF;
END $$;

COMMENT ON TABLE "Tournament"."TournamentOrganizerRoles" IS 'Users assigned to an organizer or arbiter role in a tournament';
COMMENT ON COLUMN "Tournament"."TournamentOrganizerRoles"."tournamentOrganizerRoleID" IS 'Tournament organizer role unique identifier';
COMMENT ON COLUMN "Tournament"."TournamentOrganizerRoles"."tournamentID" IS 'Tournament where the role is assigned';
COMMENT ON COLUMN "Tournament"."TournamentOrganizerRoles"."userID" IS 'User that holds the role';
COMMENT ON COLUMN "Tournament"."TournamentOrganizerRoles".role IS 'Role in the tournament: ORGANIZER, MAIN_ARBITER or ARBITER';

CREATE INDEX IF NOT EXISTS "ix_TournamentOrganizerRoles_tournamentID"
  ON "Tournament"."TournamentOrganizerRoles" ("tournamentID");
CREATE INDEX IF NOT EXISTS "ix_TournamentOrganizerRoles_userID"
  ON "Tournament"."TournamentOrganizerRoles" ("userID");

ALTER TABLE "Tournament"."TournamentOrganizerRoles" ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS "Tournament"."TournamentTiebreaks" (
  "tournamentID" UUID NOT NULL,
  "tiebreakTypeID" UUID NOT NULL,
  priority INTEGER NOT NULL);

DO $$
  BEGIN
    IF NOT "devTools"."ConstraintExists"('TournamentTiebreaks', 'pk_TournamentTiebreaks') THEN
      ALTER TABLE "Tournament"."TournamentTiebreaks"
        ADD CONSTRAINT "pk_TournamentTiebreaks" PRIMARY KEY ("tournamentID", "tiebreakTypeID");
    END IF;
    IF NOT "devTools"."ConstraintExists"('TournamentTiebreaks', 'ck_TournamentTiebreaks_priority') THEN
      ALTER TABLE "Tournament"."TournamentTiebreaks"
        ADD CONSTRAINT "ck_TournamentTiebreaks_priority" CHECK (priority > 0);
    END IF;
    IF NOT "devTools"."ConstraintExists"('TournamentTiebreaks', 'un_TournamentTiebreaks_tournamentID_priority') THEN
      ALTER TABLE "Tournament"."TournamentTiebreaks"
        ADD CONSTRAINT "un_TournamentTiebreaks_tournamentID_priority"
          UNIQUE ("tournamentID", priority);
    END IF;
    IF NOT "devTools"."ConstraintExists"('TournamentTiebreaks', 'fk_TournamentTiebreaks_tournamentID') THEN
      ALTER TABLE "Tournament"."TournamentTiebreaks"
        ADD CONSTRAINT "fk_TournamentTiebreaks_tournamentID" FOREIGN KEY ("tournamentID")
          REFERENCES "Tournament"."Tournaments" ("tournamentID");
    END IF;
    IF NOT "devTools"."ConstraintExists"('TournamentTiebreaks', 'fk_TournamentTiebreaks_tiebreakTypeID') THEN
      ALTER TABLE "Tournament"."TournamentTiebreaks"
        ADD CONSTRAINT "fk_TournamentTiebreaks_tiebreakTypeID" FOREIGN KEY ("tiebreakTypeID")
          REFERENCES "Catalog"."TiebreakTypes" ("tiebreakTypeID");
    END IF;
END $$;

COMMENT ON TABLE "Tournament"."TournamentTiebreaks" IS 'Tiebreak order configured per tournament';
COMMENT ON COLUMN "Tournament"."TournamentTiebreaks"."tournamentID" IS 'Tournament that owns the tiebreak configuration';
COMMENT ON COLUMN "Tournament"."TournamentTiebreaks"."tiebreakTypeID" IS 'Tiebreak system selected for the tournament';
COMMENT ON COLUMN "Tournament"."TournamentTiebreaks".priority IS 'Evaluation order of the tiebreak, lower values are applied first';

CREATE INDEX IF NOT EXISTS "ix_TournamentTiebreaks_tournamentID"
  ON "Tournament"."TournamentTiebreaks" ("tournamentID");
CREATE INDEX IF NOT EXISTS "ix_TournamentTiebreaks_tiebreakTypeID"
  ON "Tournament"."TournamentTiebreaks" ("tiebreakTypeID");

ALTER TABLE "Tournament"."TournamentTiebreaks" ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS "Tournament"."Categories" (
  "categoryID" UUID DEFAULT gen_random_uuid(),
  "tournamentID" UUID NOT NULL,
  name VARCHAR(100) NOT NULL,
  "maxAge" SMALLINT,
  gender VARCHAR(10) NOT NULL DEFAULT 'ANY');

DO $$
  BEGIN
    IF NOT "devTools"."ConstraintExists"('Categories', 'pk_Categories') THEN
      ALTER TABLE "Tournament"."Categories"
        ADD CONSTRAINT "pk_Categories" PRIMARY KEY ("categoryID");
    END IF;
    IF NOT "devTools"."ConstraintExists"('Categories', 'ck_Categories_maxAge') THEN
      ALTER TABLE "Tournament"."Categories"
        ADD CONSTRAINT "ck_Categories_maxAge" CHECK ("maxAge" > 0);
    END IF;
    IF NOT "devTools"."ConstraintExists"('Categories', 'ck_Categories_gender') THEN
      ALTER TABLE "Tournament"."Categories"
        ADD CONSTRAINT "ck_Categories_gender" CHECK (gender IN ('ANY', 'MALE', 'FEMALE'));
    END IF;
    IF NOT "devTools"."ConstraintExists"('Categories', 'fk_Categories_tournamentID') THEN
      ALTER TABLE "Tournament"."Categories"
        ADD CONSTRAINT "fk_Categories_tournamentID" FOREIGN KEY ("tournamentID")
          REFERENCES "Tournament"."Tournaments" ("tournamentID");
    END IF;
END $$;

COMMENT ON TABLE "Tournament"."Categories" IS 'Participant categories defined for a tournament';
COMMENT ON COLUMN "Tournament"."Categories"."categoryID" IS 'Category unique identifier';
COMMENT ON COLUMN "Tournament"."Categories"."tournamentID" IS 'Tournament that owns the category';
COMMENT ON COLUMN "Tournament"."Categories".name IS 'Category display name';
COMMENT ON COLUMN "Tournament"."Categories"."maxAge" IS 'Maximum allowed age in years, null when there is no age limit';
COMMENT ON COLUMN "Tournament"."Categories".gender IS 'Allowed gender: ANY, MALE or FEMALE';

CREATE INDEX IF NOT EXISTS "ix_Categories_tournamentID"
  ON "Tournament"."Categories" ("tournamentID");

ALTER TABLE "Tournament"."Categories" ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS "Tournament"."Players" (
  "playerID" UUID DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  "lastName" VARCHAR(100) NOT NULL,
  club VARCHAR(150),
  city VARCHAR(100),
  "fideRating" INTEGER,
  "nationalRating" INTEGER,
  "birthDate" DATE,
  "fideID" VARCHAR(20));

DO $$
  BEGIN
    IF NOT "devTools"."ConstraintExists"('Players', 'pk_Players') THEN
      ALTER TABLE "Tournament"."Players"
        ADD CONSTRAINT "pk_Players" PRIMARY KEY ("playerID");
    END IF;
    IF NOT "devTools"."ConstraintExists"('Players', 'un_Players_fideID') THEN
      ALTER TABLE "Tournament"."Players"
        ADD CONSTRAINT "un_Players_fideID" UNIQUE ("fideID");
    END IF;
END $$;

COMMENT ON TABLE "Tournament"."Players" IS 'Chess player master records';
COMMENT ON COLUMN "Tournament"."Players"."playerID" IS 'Player unique identifier';
COMMENT ON COLUMN "Tournament"."Players".name IS 'Player first name';
COMMENT ON COLUMN "Tournament"."Players"."lastName" IS 'Player last name';
COMMENT ON COLUMN "Tournament"."Players".club IS 'Club the player represents';
COMMENT ON COLUMN "Tournament"."Players".city IS 'City where the player is registered';
COMMENT ON COLUMN "Tournament"."Players"."fideRating" IS 'FIDE rating';
COMMENT ON COLUMN "Tournament"."Players"."nationalRating" IS 'National federation rating';
COMMENT ON COLUMN "Tournament"."Players"."birthDate" IS 'Player birth date';
COMMENT ON COLUMN "Tournament"."Players"."fideID" IS 'FIDE player identifier, optional and unique';

ALTER TABLE "Tournament"."Players" ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS "Tournament"."TournamentPlayers" (
  "tournamentPlayerID" UUID DEFAULT gen_random_uuid(),
  "tournamentID" UUID NOT NULL,
  "playerID" UUID NOT NULL,
  "categoryID" UUID,
  points NUMERIC(4, 1) NOT NULL DEFAULT 0);

DO $$
  BEGIN
    IF NOT "devTools"."ConstraintExists"('TournamentPlayers', 'pk_TournamentPlayers') THEN
      ALTER TABLE "Tournament"."TournamentPlayers"
        ADD CONSTRAINT "pk_TournamentPlayers" PRIMARY KEY ("tournamentPlayerID");
    END IF;
    IF NOT "devTools"."ConstraintExists"('TournamentPlayers', 'un_TournamentPlayers_tournamentID_playerID') THEN
      ALTER TABLE "Tournament"."TournamentPlayers"
        ADD CONSTRAINT "un_TournamentPlayers_tournamentID_playerID"
          UNIQUE ("tournamentID", "playerID");
    END IF;
    IF NOT "devTools"."ConstraintExists"('TournamentPlayers', 'fk_TournamentPlayers_tournamentID') THEN
      ALTER TABLE "Tournament"."TournamentPlayers"
        ADD CONSTRAINT "fk_TournamentPlayers_tournamentID" FOREIGN KEY ("tournamentID")
          REFERENCES "Tournament"."Tournaments" ("tournamentID");
    END IF;
    IF NOT "devTools"."ConstraintExists"('TournamentPlayers', 'fk_TournamentPlayers_playerID') THEN
      ALTER TABLE "Tournament"."TournamentPlayers"
        ADD CONSTRAINT "fk_TournamentPlayers_playerID" FOREIGN KEY ("playerID")
          REFERENCES "Tournament"."Players" ("playerID");
    END IF;
    IF NOT "devTools"."ConstraintExists"('TournamentPlayers', 'fk_TournamentPlayers_categoryID') THEN
      ALTER TABLE "Tournament"."TournamentPlayers"
        ADD CONSTRAINT "fk_TournamentPlayers_categoryID" FOREIGN KEY ("categoryID")
          REFERENCES "Tournament"."Categories" ("categoryID");
    END IF;
END $$;

COMMENT ON TABLE "Tournament"."TournamentPlayers" IS 'Players registered in a tournament with their category and score';
COMMENT ON COLUMN "Tournament"."TournamentPlayers"."tournamentPlayerID" IS 'Tournament player registration unique identifier';
COMMENT ON COLUMN "Tournament"."TournamentPlayers"."tournamentID" IS 'Tournament where the player is registered';
COMMENT ON COLUMN "Tournament"."TournamentPlayers"."playerID" IS 'Registered player';
COMMENT ON COLUMN "Tournament"."TournamentPlayers"."categoryID" IS 'Category assigned to the player in the tournament, optional';
COMMENT ON COLUMN "Tournament"."TournamentPlayers".points IS 'Accumulated score in points';

CREATE INDEX IF NOT EXISTS "ix_TournamentPlayers_tournamentID"
  ON "Tournament"."TournamentPlayers" ("tournamentID");
CREATE INDEX IF NOT EXISTS "ix_TournamentPlayers_playerID"
  ON "Tournament"."TournamentPlayers" ("playerID");
CREATE INDEX IF NOT EXISTS "ix_TournamentPlayers_categoryID"
  ON "Tournament"."TournamentPlayers" ("categoryID");

ALTER TABLE "Tournament"."TournamentPlayers" ENABLE ROW LEVEL SECURITY;
