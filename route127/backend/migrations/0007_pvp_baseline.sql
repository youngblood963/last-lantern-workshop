CREATE TABLE IF NOT EXISTS r127_pvp_baselines (
 character_id TEXT PRIMARY KEY REFERENCES r127_authority(character_id),
 snapshot_revision INTEGER NOT NULL CHECK(snapshot_revision>=0),
 level INTEGER NOT NULL CHECK(level BETWEEN 1 AND 50),
 hp INTEGER NOT NULL CHECK(hp>0),
 attack INTEGER NOT NULL CHECK(attack>0),
 defense INTEGER NOT NULL CHECK(defense>=0),
 wallet INTEGER NOT NULL CHECK(wallet>=0),
 bank INTEGER NOT NULL CHECK(bank>=0)
);

CREATE TRIGGER IF NOT EXISTS r127_pvp_baseline_apply AFTER INSERT ON r127_pvp_baselines BEGIN
 UPDATE r127_authority SET wallet=NEW.wallet,bank=NEW.bank,authority_ready=1
 WHERE character_id=NEW.character_id AND authority_ready=0;
 SELECT CASE WHEN changes()<>1 THEN RAISE(ABORT,'Already enrolled') END;
 INSERT INTO r127_pvp_profiles VALUES(NEW.character_id,NEW.level,NEW.hp,NEW.attack,NEW.defense);
END;

CREATE TABLE IF NOT EXISTS r127_pvp_bank_receipts (
 character_id TEXT NOT NULL REFERENCES r127_pvp_baselines(character_id),
 request_id TEXT NOT NULL,
 action TEXT NOT NULL CHECK(action IN ('deposit','withdraw')),
 amount INTEGER NOT NULL CHECK(typeof(amount)='integer' AND amount>0),
 PRIMARY KEY(character_id,request_id)
);
CREATE TRIGGER IF NOT EXISTS r127_pvp_bank_apply AFTER INSERT ON r127_pvp_bank_receipts BEGIN
 UPDATE r127_authority SET
  wallet=wallet+CASE WHEN NEW.action='withdraw' THEN NEW.amount ELSE -NEW.amount END,
  bank=bank+CASE WHEN NEW.action='deposit' THEN NEW.amount ELSE -NEW.amount END
 WHERE character_id=NEW.character_id AND authority_ready=1
  AND CASE WHEN NEW.action='deposit'
      THEN wallet>=NEW.amount AND bank<=9007199254740991-NEW.amount
      ELSE bank>=NEW.amount AND wallet<=9007199254740991-NEW.amount END;
 SELECT CASE WHEN changes()<>1 THEN RAISE(ABORT,'Bank balance changed') END;
END;

-- A test operator can certify an existing paid room. Client flags are ignored.
CREATE TABLE IF NOT EXISTS r127_pvp_lodging (
 character_id TEXT PRIMARY KEY REFERENCES r127_pvp_baselines(character_id),
 establishment TEXT NOT NULL CHECK(establishment IN ('solace','seaport')),
 protected_until INTEGER NOT NULL CHECK(protected_until>0)
);
CREATE TABLE IF NOT EXISTS r127_pvp_fine_receipts (
 character_id TEXT NOT NULL REFERENCES r127_pvp_baselines(character_id),
 request_id TEXT NOT NULL,
 through_event INTEGER NOT NULL REFERENCES r127_pvp_events(event_id),
 amount INTEGER NOT NULL CHECK(typeof(amount)='integer' AND amount>0),
 PRIMARY KEY(character_id,request_id)
);
CREATE TRIGGER IF NOT EXISTS r127_pvp_fine_apply AFTER INSERT ON r127_pvp_fine_receipts BEGIN
 UPDATE r127_authority SET wallet=wallet-NEW.amount
 WHERE character_id=NEW.character_id AND authority_ready=1 AND wallet>=NEW.amount;
 SELECT CASE WHEN changes()<>1 THEN RAISE(ABORT,'Fine balance changed') END;
END;

-- No player API can issue a hunting exemption. Link reviewed warrants to an
-- actual assault, and revoke eligibility automatically when that fine is paid.
CREATE TABLE IF NOT EXISTS r127_pvp_reviewed_warrants (
 assault_event INTEGER PRIMARY KEY REFERENCES r127_pvp_events(event_id),
 expires_at INTEGER NOT NULL CHECK(expires_at>0)
);
