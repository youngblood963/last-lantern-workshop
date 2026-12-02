-- DEVTEST enrollment is provisioned by the operator from trusted data.
CREATE TABLE IF NOT EXISTS r127_pvp_profiles (
 character_id TEXT PRIMARY KEY REFERENCES r127_authority(character_id),
 level INTEGER NOT NULL CHECK(level BETWEEN 1 AND 10000),
 hp INTEGER NOT NULL CHECK(hp BETWEEN 1 AND 10000),
 attack INTEGER NOT NULL CHECK(attack BETWEEN 1 AND 10000),
 defense INTEGER NOT NULL CHECK(defense BETWEEN 0 AND 10000)
);

CREATE TABLE IF NOT EXISTS r127_pvp_events (
 event_id INTEGER PRIMARY KEY,
 attacker TEXT NOT NULL REFERENCES r127_pvp_profiles(character_id),
 defender TEXT NOT NULL REFERENCES r127_pvp_profiles(character_id),
 request_id TEXT NOT NULL,
 winner TEXT NOT NULL CHECK(winner IN (attacker,defender)),
 loser TEXT NOT NULL CHECK(loser IN (attacker,defender) AND loser<>winner),
 bolts INTEGER NOT NULL CHECK(typeof(bolts)='integer' AND bolts>=0),
 assault INTEGER NOT NULL CHECK(assault>=0),
 created_at INTEGER NOT NULL,
 retaliates TEXT,
 UNIQUE(attacker,request_id),
 FOREIGN KEY(defender,retaliates) REFERENCES r127_pvp_events(attacker,request_id),
 UNIQUE(defender,retaliates),
 CHECK(attacker<>defender),
 CHECK(retaliates IS NULL OR assault=0)
);
CREATE INDEX IF NOT EXISTS r127_pvp_defender ON r127_pvp_events(defender,created_at);
CREATE INDEX IF NOT EXISTS r127_pvp_pair ON r127_pvp_events(attacker,defender,created_at);

CREATE TRIGGER IF NOT EXISTS r127_pvp_apply AFTER INSERT ON r127_pvp_events BEGIN
 UPDATE r127_authority SET wallet=wallet-NEW.bolts
  WHERE character_id=NEW.loser AND authority_ready=1 AND typeof(wallet)='integer' AND wallet>=NEW.bolts;
 SELECT CASE WHEN changes()<>1 THEN RAISE(ABORT,'PvP debit failed') END;
 UPDATE r127_authority SET wallet=wallet+NEW.bolts
  WHERE character_id=NEW.winner AND authority_ready=1 AND typeof(wallet)='integer' AND wallet<=9007199254740991-NEW.bolts;
 SELECT CASE WHEN changes()<>1 THEN RAISE(ABORT,'PvP credit failed') END;
END;
