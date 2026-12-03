-- Existing character progression converted to total XP for settlement.
CREATE TABLE r127_progression (
 level INTEGER PRIMARY KEY, total_xp INTEGER NOT NULL UNIQUE, base_hp INTEGER NOT NULL
);
INSERT INTO r127_progression VALUES
 (1,0,100),
 (2,100,120),
 (3,250,140),
 (4,475,160),
 (5,813,180),
 (6,1320,214),
 (7,2081,248),
 (8,3223,282),
 (9,4936,316),
 (10,7506,350),
 (11,11361,405),
 (12,15716,460),
 (13,20571,515),
 (14,25926,570),
 (15,31781,625),
 (16,38136,680),
 (17,44991,735),
 (18,52346,790),
 (19,60201,845),
 (20,68556,900),
 (21,77411,980),
 (22,86766,1060),
 (23,96621,1140),
 (24,106976,1220),
 (25,117831,1300),
 (26,129186,1380),
 (27,141041,1460),
 (28,153396,1540),
 (29,166251,1620),
 (30,179606,1700),
 (31,193461,1805),
 (32,207816,1910),
 (33,222671,2015),
 (34,238026,2120),
 (35,253881,2225),
 (36,270236,2330),
 (37,287091,2435),
 (38,304446,2540),
 (39,322301,2645),
 (40,340656,2750),
 (41,359511,2875),
 (42,378866,3000),
 (43,398721,3125),
 (44,419076,3250),
 (45,439931,3375),
 (46,461286,3500),
 (47,483141,3625),
 (48,505496,3750),
 (49,528351,3875),
 (50,551706,4000);
ALTER TABLE r127_pvp_profiles ADD COLUMN total_xp INTEGER NOT NULL DEFAULT 0
 CHECK(typeof(total_xp)='integer' AND total_xp BETWEEN 0 AND 1000000000);
ALTER TABLE r127_pvp_profiles ADD COLUMN equipment_level INTEGER NOT NULL DEFAULT 1;
ALTER TABLE r127_pvp_gameplay_receipts ADD COLUMN xp_delta INTEGER NOT NULL DEFAULT 0;
ALTER TABLE r127_pvp_gameplay_receipts ADD COLUMN equipment_level INTEGER NOT NULL DEFAULT 1;
ALTER TABLE r127_pvp_events ADD COLUMN xp_transferred INTEGER NOT NULL DEFAULT 0 CHECK(xp_transferred>=0);
ALTER TABLE r127_pvp_events ADD COLUMN winner_level_before INTEGER;
ALTER TABLE r127_pvp_events ADD COLUMN loser_level_before INTEGER;
ALTER TABLE r127_pvp_events ADD COLUMN winner_level_after INTEGER;
ALTER TABLE r127_pvp_events ADD COLUMN loser_level_after INTEGER;
UPDATE r127_pvp_profiles SET total_xp=MIN(1000000000,
 COALESCE((SELECT total_xp FROM r127_progression WHERE level=r127_pvp_profiles.level),0)+
 MAX(0,COALESCE((SELECT CAST(json_extract(payload,'$.player.xp') AS INTEGER)
 FROM r127_snapshots WHERE character_id=r127_pvp_profiles.character_id),0)));
DROP TRIGGER r127_pvp_baseline_apply;
CREATE TRIGGER r127_pvp_baseline_apply AFTER INSERT ON r127_pvp_baselines BEGIN
 UPDATE r127_authority SET wallet=NEW.wallet,bank=NEW.bank,authority_ready=1
 WHERE character_id=NEW.character_id AND authority_ready=0;
 SELECT CASE WHEN changes()<>1 THEN RAISE(ABORT,'Already enrolled') END;
 INSERT INTO r127_pvp_profiles(character_id,level,hp,attack,defense,total_xp)
 SELECT NEW.character_id,NEW.level,NEW.hp,NEW.attack,NEW.defense,
 MIN(1000000000,g.total_xp+MAX(0,COALESCE(CAST(json_extract(s.payload,'$.player.xp') AS INTEGER),0)))
 FROM r127_snapshots s JOIN r127_progression g ON g.level=NEW.level
 WHERE s.character_id=NEW.character_id;
END;

DROP TRIGGER r127_pvp_gameplay_apply;
CREATE TRIGGER r127_pvp_gameplay_apply AFTER INSERT ON r127_pvp_gameplay_receipts BEGIN
 UPDATE r127_authority SET wallet=MAX(0,wallet+NEW.delta)
 WHERE character_id=NEW.character_id AND authority_ready=1
  AND wallet<=9007199254740991-MAX(0,NEW.delta);
 SELECT CASE WHEN changes()<>1 THEN RAISE(ABORT,'Gameplay reconciliation failed') END;
 UPDATE r127_pvp_profiles SET total_xp=MAX(0,MIN(1000000000,total_xp+NEW.xp_delta)),
  equipment_level=NEW.equipment_level WHERE character_id=NEW.character_id;
 UPDATE r127_pvp_profiles SET
  level=(SELECT MAX(level) FROM r127_progression WHERE total_xp<=r127_pvp_profiles.total_xp),
  hp=MAX(1,NEW.hp+(SELECT base_hp FROM r127_progression WHERE level=(
   SELECT MAX(level) FROM r127_progression WHERE total_xp<=r127_pvp_profiles.total_xp))
   -(SELECT base_hp FROM r127_progression WHERE level=NEW.level)),
  attack=NEW.attack,defense=NEW.defense
 WHERE character_id=NEW.character_id;
END;

DROP TRIGGER IF EXISTS r127_pvp_apply;
CREATE TRIGGER r127_pvp_apply AFTER INSERT ON r127_pvp_events BEGIN
 UPDATE r127_authority SET wallet=wallet-NEW.bolts
  WHERE character_id=NEW.loser AND authority_ready=1 AND typeof(wallet)='integer' AND wallet>=NEW.bolts;
 SELECT CASE WHEN changes()<>1 THEN RAISE(ABORT,'PvP debit failed') END;
 UPDATE r127_authority SET wallet=wallet+NEW.bolts
  WHERE character_id=NEW.winner AND authority_ready=1 AND typeof(wallet)='integer' AND wallet<=9007199254740991-NEW.bolts;
 SELECT CASE WHEN changes()<>1 THEN RAISE(ABORT,'PvP credit failed') END;
 UPDATE r127_pvp_profiles SET
  total_xp=total_xp+CASE WHEN character_id=NEW.winner THEN NEW.xp_transferred ELSE -NEW.xp_transferred END,
  hp=MAX(1,hp+(SELECT base_hp FROM r127_progression WHERE level=
   CASE WHEN character_id=NEW.winner THEN NEW.winner_level_after ELSE NEW.loser_level_after END)
   -(SELECT base_hp FROM r127_progression WHERE level=
   CASE WHEN character_id=NEW.winner THEN NEW.winner_level_before ELSE NEW.loser_level_before END)),
  level=CASE WHEN character_id=NEW.winner THEN NEW.winner_level_after ELSE NEW.loser_level_after END
 WHERE character_id IN (NEW.winner,NEW.loser);
 SELECT CASE WHEN changes()<>2 THEN RAISE(ABORT,'PvP experience settlement failed') END;
 INSERT INTO r127_pvp_rescues
  SELECT NEW.event_id,NEW.loser,wallet/10+(wallet%10<>0),MAX(1,(hp+1)/2),2
  FROM r127_authority a JOIN r127_pvp_profiles p USING(character_id)
  WHERE a.character_id=NEW.loser AND NEW.lethal=1;
 UPDATE r127_authority SET wallet=wallet-(SELECT bolts_lost FROM r127_pvp_rescues WHERE event_id=NEW.event_id)
  WHERE character_id=NEW.loser AND NEW.lethal=1;
END;
