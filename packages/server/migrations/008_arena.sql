-- The async arena (docs/design.md, "Arena"): one ladder row per character
-- that has entered the ring, and one per sparring echo (bot).

-- A character's row holds its echo: the build it had when it last visited the
-- ring (level and worn gear). A sparring echo has no level or gear; it takes
-- the challenger's level and gets gear by its rating (packages/shared/src/arena.ts).
CREATE TABLE arena_entries (
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  character_id  bigint UNIQUE REFERENCES characters(id) ON DELETE CASCADE,
  bot_id        text UNIQUE,
  name          text NOT NULL,
  race          text NOT NULL,
  archetype     text NOT NULL,
  profession    text,
  level         integer,
  gear          jsonb,
  rating        integer NOT NULL DEFAULT 1000 CHECK (rating >= 0),
  wins          integer NOT NULL DEFAULT 0,
  losses        integer NOT NULL DEFAULT 0,
  updated_at    timestamptz NOT NULL DEFAULT now(),
  CHECK ((character_id IS NULL) <> (bot_id IS NULL)),
  CHECK (character_id IS NULL OR (level IS NOT NULL AND gear IS NOT NULL))
);
CREATE INDEX arena_entries_level_idx ON arena_entries (level) WHERE character_id IS NOT NULL;
CREATE INDEX arena_entries_rating_idx ON arena_entries (rating DESC, id);
