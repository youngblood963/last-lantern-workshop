ALTER TABLE r127_pvp_baselines ADD COLUMN owns_solace_room INTEGER NOT NULL DEFAULT 0 CHECK(owns_solace_room IN (0,1));
ALTER TABLE r127_pvp_baselines ADD COLUMN owns_seaport_room INTEGER NOT NULL DEFAULT 0 CHECK(owns_seaport_room IN (0,1));
