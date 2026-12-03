CREATE TABLE IF NOT EXISTS r127_pvp_room_actions (
 character_id TEXT NOT NULL REFERENCES r127_pvp_baselines(character_id),
 request_id TEXT NOT NULL,
 establishment TEXT NOT NULL CHECK(establishment IN ('solace','seaport')),
 started_at INTEGER NOT NULL,
 protected_until INTEGER NOT NULL CHECK(protected_until>started_at),
 price INTEGER NOT NULL CHECK(price IN (0,2000,3000)),
 PRIMARY KEY(character_id,request_id)
);
CREATE INDEX IF NOT EXISTS r127_pvp_rooms_owned ON r127_pvp_room_actions(character_id,establishment);
CREATE TRIGGER IF NOT EXISTS r127_pvp_room_apply AFTER INSERT ON r127_pvp_room_actions BEGIN
 UPDATE r127_authority SET wallet=wallet-NEW.price
 WHERE character_id=NEW.character_id AND authority_ready=1 AND wallet>=NEW.price;
 SELECT CASE WHEN changes()<>1 THEN RAISE(ABORT,'Room balance changed') END;
 INSERT INTO r127_pvp_lodging VALUES(NEW.character_id,NEW.establishment,NEW.protected_until)
 ON CONFLICT(character_id) DO UPDATE SET establishment=excluded.establishment,protected_until=excluded.protected_until;
END;

ALTER TABLE r127_pvp_fine_receipts ADD COLUMN recorded_at INTEGER NOT NULL DEFAULT 0;
