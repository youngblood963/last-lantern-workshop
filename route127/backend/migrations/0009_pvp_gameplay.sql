CREATE TABLE IF NOT EXISTS r127_pvp_gameplay_receipts (
 character_id TEXT NOT NULL REFERENCES r127_pvp_baselines(character_id),
 revision INTEGER NOT NULL,
 delta INTEGER NOT NULL,
 level INTEGER NOT NULL,
 hp INTEGER NOT NULL,
 attack INTEGER NOT NULL,
 defense INTEGER NOT NULL,
 wanted INTEGER NOT NULL,
 PRIMARY KEY(character_id,revision)
);
CREATE TRIGGER IF NOT EXISTS r127_pvp_gameplay_apply AFTER INSERT ON r127_pvp_gameplay_receipts BEGIN
 UPDATE r127_authority SET wallet=MAX(0,wallet+NEW.delta)
 WHERE character_id=NEW.character_id AND authority_ready=1
  AND wallet<=9007199254740991-MAX(0,NEW.delta);
 SELECT CASE WHEN changes()<>1 THEN RAISE(ABORT,'Gameplay reconciliation failed') END;
 UPDATE r127_pvp_profiles SET level=NEW.level,hp=NEW.hp,attack=NEW.attack,defense=NEW.defense
 WHERE character_id=NEW.character_id;
END;
CREATE TABLE IF NOT EXISTS r127_pvp_ordinary_feed (
 character_id TEXT NOT NULL REFERENCES r127_pvp_baselines(character_id),
 event_key TEXT NOT NULL,
 offense TEXT NOT NULL,
 amount INTEGER NOT NULL,
 recorded_at INTEGER NOT NULL,
 PRIMARY KEY(character_id,event_key)
);

ALTER TABLE r127_pvp_events ADD COLUMN lethal INTEGER NOT NULL DEFAULT 0 CHECK(lethal IN (0,1));
ALTER TABLE r127_pvp_events ADD COLUMN offense TEXT NOT NULL DEFAULT 'Assault';
CREATE TABLE IF NOT EXISTS r127_pvp_rescues (
 event_id INTEGER PRIMARY KEY REFERENCES r127_pvp_events(event_id),
 character_id TEXT NOT NULL REFERENCES r127_pvp_baselines(character_id),
 bolts_lost INTEGER NOT NULL,
 restored_hp INTEGER NOT NULL,
 turns_lost INTEGER NOT NULL
);
DROP TRIGGER IF EXISTS r127_pvp_apply;
CREATE TRIGGER r127_pvp_apply AFTER INSERT ON r127_pvp_events BEGIN
 UPDATE r127_authority SET wallet=wallet-NEW.bolts
  WHERE character_id=NEW.loser AND authority_ready=1 AND typeof(wallet)='integer' AND wallet>=NEW.bolts;
 SELECT CASE WHEN changes()<>1 THEN RAISE(ABORT,'PvP debit failed') END;
 UPDATE r127_authority SET wallet=wallet+NEW.bolts
  WHERE character_id=NEW.winner AND authority_ready=1 AND typeof(wallet)='integer' AND wallet<=9007199254740991-NEW.bolts;
 SELECT CASE WHEN changes()<>1 THEN RAISE(ABORT,'PvP credit failed') END;
 INSERT INTO r127_pvp_rescues
  SELECT NEW.event_id,NEW.loser,wallet/10+(wallet%10<>0),MAX(1,(hp+1)/2),2
  FROM r127_authority a JOIN r127_pvp_profiles p USING(character_id)
  WHERE a.character_id=NEW.loser AND NEW.lethal=1;
 UPDATE r127_authority SET wallet=wallet-(SELECT bolts_lost FROM r127_pvp_rescues WHERE event_id=NEW.event_id)
  WHERE character_id=NEW.loser AND NEW.lethal=1;
END;
