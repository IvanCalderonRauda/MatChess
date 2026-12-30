-- MatChess: competition schema.

CREATE TABLE IF NOT EXISTS "Competition"."Rounds" (
  "roundID" UUID DEFAULT gen_random_uuid(),
  "tournamentID" UUID NOT NULL,
  "roundNumber" INTEGER NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW());

DO $$
  BEGIN
    IF NOT "devTools"."ConstraintExists"('Rounds', 'pk_Rounds') THEN
      ALTER TABLE "Competition"."Rounds"
        ADD CONSTRAINT "pk_Rounds" PRIMARY KEY ("roundID");
    END IF;
    IF NOT "devTools"."ConstraintExists"('Rounds', 'ck_Rounds_roundNumber') THEN
      ALTER TABLE "Competition"."Rounds"
        ADD CONSTRAINT "ck_Rounds_roundNumber" CHECK ("roundNumber" > 0);
    END IF;
    IF NOT "devTools"."ConstraintExists"('Rounds', 'ck_Rounds_status') THEN
      ALTER TABLE "Competition"."Rounds"
        ADD CONSTRAINT "ck_Rounds_status" CHECK (status IN ('DRAFT', 'PUBLISHED', 'FINISHED'));
    END IF;
    IF NOT "devTools"."ConstraintExists"('Rounds', 'un_Rounds_tournamentID_roundNumber') THEN
      ALTER TABLE "Competition"."Rounds"
        ADD CONSTRAINT "un_Rounds_tournamentID_roundNumber"
          UNIQUE ("tournamentID", "roundNumber");
    END IF;
    IF NOT "devTools"."ConstraintExists"('Rounds', 'fk_Rounds_tournamentID') THEN
      ALTER TABLE "Competition"."Rounds"
        ADD CONSTRAINT "fk_Rounds_tournamentID" FOREIGN KEY ("tournamentID")
          REFERENCES "Tournament"."Tournaments" ("tournamentID");
    END IF;
END $$;

COMMENT ON TABLE "Competition"."Rounds" IS 'Rounds scheduled within a tournament';
COMMENT ON COLUMN "Competition"."Rounds"."roundID" IS 'Round unique identifier';
COMMENT ON COLUMN "Competition"."Rounds"."tournamentID" IS 'Tournament that owns the round';
COMMENT ON COLUMN "Competition"."Rounds"."roundNumber" IS 'Sequential round number within the tournament';
COMMENT ON COLUMN "Competition"."Rounds".status IS 'Round lifecycle status: DRAFT, PUBLISHED or FINISHED';
COMMENT ON COLUMN "Competition"."Rounds"."createdAt" IS 'Timestamp when the round was created';
COMMENT ON COLUMN "Competition"."Rounds"."updatedAt" IS 'Timestamp of the last update to the round';

CREATE INDEX IF NOT EXISTS "ix_Rounds_tournamentID"
  ON "Competition"."Rounds" ("tournamentID");

DROP TRIGGER IF EXISTS "trg_Rounds_SetUpdatedAt" ON "Competition"."Rounds";
CREATE TRIGGER "trg_Rounds_SetUpdatedAt"
  BEFORE UPDATE ON "Competition"."Rounds"
  FOR EACH ROW EXECUTE FUNCTION "devTools"."SetUpdatedAt"();

ALTER TABLE "Competition"."Rounds" ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS "Competition"."Pairs" (
  "pairID" UUID DEFAULT gen_random_uuid(),
  "roundID" UUID NOT NULL,
  board INTEGER NOT NULL,
  "whitePlayerID" UUID NOT NULL,
  "blackPlayerID" UUID,
  result VARCHAR(20),
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW());

DO $$
  BEGIN
    IF NOT "devTools"."ConstraintExists"('Pairs', 'pk_Pairs') THEN
      ALTER TABLE "Competition"."Pairs"
        ADD CONSTRAINT "pk_Pairs" PRIMARY KEY ("pairID");
    END IF;
    IF NOT "devTools"."ConstraintExists"('Pairs', 'ck_Pairs_board') THEN
      ALTER TABLE "Competition"."Pairs"
        ADD CONSTRAINT "ck_Pairs_board" CHECK (board > 0);
    END IF;
    IF NOT "devTools"."ConstraintExists"('Pairs', 'ck_Pairs_result') THEN
      ALTER TABLE "Competition"."Pairs"
        ADD CONSTRAINT "ck_Pairs_result"
          CHECK (
            result IS NULL OR result IN (
              'WHITE_WIN',
              'DRAW',
              'BLACK_WIN',
              'BYE',
              'WHITE_WIN_FORFEIT',
              'BLACK_WIN_FORFEIT'
            )
          );
    END IF;
    IF NOT "devTools"."ConstraintExists"('Pairs', 'ck_Pairs_distinctPlayers') THEN
      ALTER TABLE "Competition"."Pairs"
        ADD CONSTRAINT "ck_Pairs_distinctPlayers"
          CHECK ("blackPlayerID" IS NULL OR "blackPlayerID" <> "whitePlayerID");
    END IF;
    IF NOT "devTools"."ConstraintExists"('Pairs', 'ck_Pairs_byeResult') THEN
      ALTER TABLE "Competition"."Pairs"
        ADD CONSTRAINT "ck_Pairs_byeResult"
          CHECK (
            ("blackPlayerID" IS NULL AND (result IS NULL OR result = 'BYE'))
            OR ("blackPlayerID" IS NOT NULL AND (result IS NULL OR result <> 'BYE'))
          );
    END IF;
    IF NOT "devTools"."ConstraintExists"('Pairs', 'un_Pairs_roundID_board') THEN
      ALTER TABLE "Competition"."Pairs"
        ADD CONSTRAINT "un_Pairs_roundID_board" UNIQUE ("roundID", board);
    END IF;
    IF NOT "devTools"."ConstraintExists"('Pairs', 'fk_Pairs_roundID') THEN
      ALTER TABLE "Competition"."Pairs"
        ADD CONSTRAINT "fk_Pairs_roundID" FOREIGN KEY ("roundID")
          REFERENCES "Competition"."Rounds" ("roundID");
    END IF;
    IF NOT "devTools"."ConstraintExists"('Pairs', 'fk_Pairs_whitePlayerID') THEN
      ALTER TABLE "Competition"."Pairs"
        ADD CONSTRAINT "fk_Pairs_whitePlayerID" FOREIGN KEY ("whitePlayerID")
          REFERENCES "Tournament"."TournamentPlayers" ("tournamentPlayerID");
    END IF;
    IF NOT "devTools"."ConstraintExists"('Pairs', 'fk_Pairs_blackPlayerID') THEN
      ALTER TABLE "Competition"."Pairs"
        ADD CONSTRAINT "fk_Pairs_blackPlayerID" FOREIGN KEY ("blackPlayerID")
          REFERENCES "Tournament"."TournamentPlayers" ("tournamentPlayerID");
    END IF;
END $$;

COMMENT ON TABLE "Competition"."Pairs" IS 'Board pairings for each round, including byes when blackPlayerID is null';
COMMENT ON COLUMN "Competition"."Pairs"."pairID" IS 'Pair unique identifier';
COMMENT ON COLUMN "Competition"."Pairs"."roundID" IS 'Round where the pairing is played';
COMMENT ON COLUMN "Competition"."Pairs".board IS 'Board number within the round';
COMMENT ON COLUMN "Competition"."Pairs"."whitePlayerID" IS 'Tournament player playing with white pieces';
COMMENT ON COLUMN "Competition"."Pairs"."blackPlayerID" IS 'Tournament player playing with black pieces, null for a bye';
COMMENT ON COLUMN "Competition"."Pairs".result IS 'Game result, null while the game is pending';
COMMENT ON COLUMN "Competition"."Pairs"."createdAt" IS 'Timestamp when the pairing was created';
COMMENT ON COLUMN "Competition"."Pairs"."updatedAt" IS 'Timestamp of the last update to the pairing';

CREATE INDEX IF NOT EXISTS "ix_Pairs_roundID"
  ON "Competition"."Pairs" ("roundID");
CREATE INDEX IF NOT EXISTS "ix_Pairs_whitePlayerID"
  ON "Competition"."Pairs" ("whitePlayerID");
CREATE INDEX IF NOT EXISTS "ix_Pairs_blackPlayerID"
  ON "Competition"."Pairs" ("blackPlayerID");

DROP TRIGGER IF EXISTS "trg_Pairs_SetUpdatedAt" ON "Competition"."Pairs";
CREATE TRIGGER "trg_Pairs_SetUpdatedAt"
  BEFORE UPDATE ON "Competition"."Pairs"
  FOR EACH ROW EXECUTE FUNCTION "devTools"."SetUpdatedAt"();

ALTER TABLE "Competition"."Pairs" ENABLE ROW LEVEL SECURITY;
