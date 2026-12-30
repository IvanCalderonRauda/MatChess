-- MatChess: security schema.

CREATE TABLE IF NOT EXISTS "Security"."UserLevels" (
  "userLevelID" UUID DEFAULT gen_random_uuid(),
  name VARCHAR(50) NOT NULL,
  description TEXT);

DO $$
  BEGIN
    IF NOT "devTools"."ConstraintExists"('UserLevels', 'pk_UserLevels') THEN
      ALTER TABLE "Security"."UserLevels"
        ADD CONSTRAINT "pk_UserLevels" PRIMARY KEY ("userLevelID");
    END IF;
    IF NOT "devTools"."ConstraintExists"('UserLevels', 'un_UserLevels_name') THEN
      ALTER TABLE "Security"."UserLevels"
        ADD CONSTRAINT "un_UserLevels_name" UNIQUE (name);
    END IF;
END $$;

COMMENT ON TABLE "Security"."UserLevels" IS 'User levels that group users by role and will control permissions';
COMMENT ON COLUMN "Security"."UserLevels"."userLevelID" IS 'User level unique identifier';
COMMENT ON COLUMN "Security"."UserLevels".name IS 'User level name, unique across the table';
COMMENT ON COLUMN "Security"."UserLevels".description IS 'Description of the user level responsibilities';

MERGE INTO "Security"."UserLevels" AS c
    USING (
      SELECT '6c210c32-08c8-46b2-a686-6750a5e7bb7b', 'ADMIN', 'Application administrator, manages users and global configuration'
      UNION ALL
      SELECT '14156112-d110-4128-a456-504b2faba243', 'ORGANIZER', 'Tournament organizer, creates and manages tournaments'
      UNION ALL
      SELECT '9e8df963-4d19-4a42-9acf-e12b08328f20', 'ARBITER', 'Chess arbiter, manages pairings and results'
    )
      AS src ("userLevelID", name, description)
       ON (c."userLevelID" = src."userLevelID"::UUID)
    WHEN MATCHED THEN
      UPDATE SET
        name = src.name,
        description = src.description
    WHEN NOT MATCHED THEN
        INSERT ("userLevelID", name, description)
            VALUES (src."userLevelID"::UUID, src.name, src.description);

CREATE TABLE IF NOT EXISTS "Security"."Users" (
  "userID" UUID DEFAULT gen_random_uuid(),
  "userLevelID" UUID NOT NULL,
  "federationID" UUID,
  "fideID" VARCHAR(20),
  "titleFide" VARCHAR(10),
  email VARCHAR(254) NOT NULL,
  "passwordHash" TEXT,
  city VARCHAR(100),
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW());

DO $$
  BEGIN
    IF NOT "devTools"."ConstraintExists"('Users', 'pk_Users') THEN
      ALTER TABLE "Security"."Users"
        ADD CONSTRAINT "pk_Users" PRIMARY KEY ("userID");
    END IF;
    IF NOT "devTools"."ConstraintExists"('Users', 'un_Users_email') THEN
      ALTER TABLE "Security"."Users"
        ADD CONSTRAINT "un_Users_email" UNIQUE (email);
    END IF;
    IF NOT "devTools"."ConstraintExists"('Users', 'un_Users_fideID') THEN
      ALTER TABLE "Security"."Users"
        ADD CONSTRAINT "un_Users_fideID" UNIQUE ("fideID");
    END IF;
    IF NOT "devTools"."ConstraintExists"('Users', 'fk_Users_userLevelID') THEN
      ALTER TABLE "Security"."Users"
        ADD CONSTRAINT "fk_Users_userLevelID" FOREIGN KEY ("userLevelID")
          REFERENCES "Security"."UserLevels" ("userLevelID");
    END IF;
    IF NOT "devTools"."ConstraintExists"('Users', 'fk_Users_federationID') THEN
      ALTER TABLE "Security"."Users"
        ADD CONSTRAINT "fk_Users_federationID" FOREIGN KEY ("federationID")
          REFERENCES "Catalog"."Federations" ("federationID");
    END IF;
END $$;

COMMENT ON TABLE "Security"."Users" IS 'Application accounts, including local and Google sign-in users';
COMMENT ON COLUMN "Security"."Users"."userID" IS 'User unique identifier';
COMMENT ON COLUMN "Security"."Users"."userLevelID" IS 'User level that defines the user role';
COMMENT ON COLUMN "Security"."Users"."federationID" IS 'Federation the user belongs to, optional';
COMMENT ON COLUMN "Security"."Users"."fideID" IS 'FIDE player identifier, optional and unique';
COMMENT ON COLUMN "Security"."Users"."titleFide" IS 'FIDE title such as GM, IM, FM or CM';
COMMENT ON COLUMN "Security"."Users".email IS 'User email used as login identifier, unique';
COMMENT ON COLUMN "Security"."Users"."passwordHash" IS 'Hashed local password, null for Google-only accounts';
COMMENT ON COLUMN "Security"."Users".city IS 'City registered by the user';
COMMENT ON COLUMN "Security"."Users"."isActive" IS 'Defines whether the user account is active';
COMMENT ON COLUMN "Security"."Users"."createdAt" IS 'Timestamp when the user was created';
COMMENT ON COLUMN "Security"."Users"."updatedAt" IS 'Timestamp of the last update to the user';

CREATE INDEX IF NOT EXISTS "ix_Users_userLevelID"
  ON "Security"."Users" ("userLevelID");
CREATE INDEX IF NOT EXISTS "ix_Users_federationID"
  ON "Security"."Users" ("federationID");

DROP TRIGGER IF EXISTS "trg_Users_SetUpdatedAt" ON "Security"."Users";
CREATE TRIGGER "trg_Users_SetUpdatedAt"
  BEFORE UPDATE ON "Security"."Users"
  FOR EACH ROW EXECUTE FUNCTION "devTools"."SetUpdatedAt"();

ALTER TABLE "Security"."UserLevels" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Security"."Users" ENABLE ROW LEVEL SECURITY;
