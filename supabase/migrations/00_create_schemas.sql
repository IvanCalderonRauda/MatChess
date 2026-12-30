-- MatChess: schemas and shared database helper functions.

CREATE SCHEMA IF NOT EXISTS "devTools";
CREATE SCHEMA IF NOT EXISTS "Catalog";
CREATE SCHEMA IF NOT EXISTS "Security";
CREATE SCHEMA IF NOT EXISTS "Tournament";
CREATE SCHEMA IF NOT EXISTS "Competition";

CREATE OR REPLACE FUNCTION "devTools"."ConstraintExists"(
  p_table TEXT,
  p_constraint TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  v_schema TEXT;
  v_table TEXT;
BEGIN
  IF position('.' IN p_table) > 0 THEN
    v_schema := split_part(p_table, '.', 1);
    v_table := split_part(p_table, '.', 2);
  ELSE
    v_schema := NULL;
    v_table := p_table;
  END IF;

  RETURN EXISTS (
    SELECT 1
      FROM pg_constraint AS con
      JOIN pg_class AS rel ON rel.oid = con.conrelid
      JOIN pg_namespace AS nsp ON nsp.oid = rel.relnamespace
     WHERE con.conname = p_constraint
       AND rel.relname = v_table
       AND (v_schema IS NULL OR nsp.nspname = v_schema)
  );
END;
$$;

COMMENT ON FUNCTION "devTools"."ConstraintExists"(TEXT, TEXT)
  IS 'Returns TRUE when a named constraint exists on a table; table may be unqualified or schema-qualified';

CREATE OR REPLACE FUNCTION "devTools"."SetUpdatedAt"()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW."updatedAt" := NOW();
  RETURN NEW;
END;
$$;

COMMENT ON FUNCTION "devTools"."SetUpdatedAt"()
  IS 'BEFORE UPDATE trigger function that refreshes the updatedAt audit column';
