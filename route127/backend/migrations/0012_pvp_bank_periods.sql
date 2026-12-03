CREATE TABLE r127_pvp_bank_periods (
 character_id TEXT PRIMARY KEY REFERENCES r127_pvp_baselines(character_id),
 interest INTEGER NOT NULL CHECK(interest>=0),
 basis INTEGER NOT NULL CHECK(basis BETWEEN 0 AND 5000),
 rate INTEGER NOT NULL CHECK(rate BETWEEN 100 AND 300 AND rate%50=0),
 next_rate INTEGER NOT NULL CHECK(next_rate BETWEEN 100 AND 300 AND next_rate%50=0),
 period_start INTEGER NOT NULL CHECK(period_start>=0 AND period_start%86400000=0)
);
CREATE TRIGGER r127_pvp_bank_interest AFTER UPDATE OF interest ON r127_pvp_bank_periods
 WHEN NEW.interest>OLD.interest BEGIN
 UPDATE r127_authority SET bank=bank+(NEW.interest-OLD.interest)
 WHERE character_id=NEW.character_id AND authority_ready=1
  AND bank<=9007199254740991-(NEW.interest-OLD.interest);
 SELECT CASE WHEN changes()<>1 THEN RAISE(ABORT,'Bank interest overflow') END;
END;
DROP TRIGGER r127_pvp_bank_apply;
CREATE TRIGGER IF NOT EXISTS r127_pvp_bank_apply AFTER INSERT ON r127_pvp_bank_receipts BEGIN
 UPDATE r127_authority SET
  wallet=wallet+CASE WHEN NEW.action='withdraw' THEN NEW.amount ELSE -NEW.amount END,
  bank=bank+CASE WHEN NEW.action='deposit' THEN NEW.amount ELSE -NEW.amount END
 WHERE character_id=NEW.character_id AND authority_ready=1
  AND CASE WHEN NEW.action='deposit'
      THEN wallet>=NEW.amount AND bank<=9007199254740991-NEW.amount
      ELSE bank>=NEW.amount AND wallet<=9007199254740991-NEW.amount END;
 SELECT CASE WHEN changes()<>1 THEN RAISE(ABORT,'Bank balance changed') END;
 UPDATE r127_pvp_bank_periods SET interest=MAX(0,interest-NEW.amount),
  basis=MIN(basis,(SELECT bank FROM r127_authority WHERE character_id=NEW.character_id)-MAX(0,interest-NEW.amount))
 WHERE character_id=NEW.character_id AND NEW.action='withdraw';
END;
