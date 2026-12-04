import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';

const migration=name=>readFileSync(new URL('../migrations/'+name+'.sql',import.meta.url),'utf8');

test('PvP migrations preserve preexisting identity, backup payload, and authority balances',t=>{
 const db=new DatabaseSync(':memory:');
 t.after(()=>db.close());
 for(const name of ['0001_accounts','0002_expedition','0003_solace_presence','0004_solace_activity','0005_community'])
  db.exec(migration(name));
 db.prepare('INSERT INTO r127_accounts VALUES(?,?,?,?,?)').run('a','survivor','stored-hash','stored-salt',1);
 db.prepare('INSERT INTO r127_characters VALUES(?,?,?,?)').run('c','a','Legacy Survivor',2);
 const payload=JSON.stringify({version:38,stage:'mercy',player:{characterId:'c',handle:'Legacy Survivor',
  bolts:900,bankBolts:50,level:7,weapon:'Tire Iron',flags:{quest:'complete'}}});
 db.prepare('INSERT INTO r127_snapshots VALUES(?,?,?,?)').run('c',17,payload,3);
 db.prepare('INSERT INTO r127_authority VALUES(?,?,?,?,?)').run('c',900,50,25,0);
 const oldRows=table=>db.prepare('SELECT * FROM '+table).all();
 const protectedTables=['r127_accounts','r127_characters','r127_snapshots','r127_authority'];
 const before=protectedTables.map(oldRows);
 for(const name of ['0006_pvp','0007_pvp_baseline','0008_pvp_rooms','0009_pvp_gameplay','0010_pvp_experience','0011_pvp_legacy_lodging','0012_pvp_bank_periods'])
  db.exec(migration(name));
 assert.deepEqual(protectedTables.map(oldRows),before);
 db.prepare(`INSERT INTO r127_pvp_baselines
  (character_id,snapshot_revision,level,hp,attack,defense,wallet,bank,owns_solace_room,owns_seaport_room)
  VALUES('c',17,7,100,15,4,5000,50,0,0)`).run();
 db.prepare("UPDATE r127_authority SET wallet=5000,authority_ready=1 WHERE character_id='c'").run();
 db.prepare("INSERT INTO r127_pvp_room_actions VALUES('c','prior','seaport',10,100,3000)").run();
 const upgradedTables=[...protectedTables,'r127_pvp_room_actions','r127_pvp_lodging'];
 const populated=upgradedTables.map(oldRows);
 db.exec(migration('0013_pvp_motel_lodging'));
 assert.deepEqual(upgradedTables.map(oldRows),populated);
 assert.equal(db.prepare('SELECT count(*) AS n FROM r127_pvp_baselines').get().n,1);
 assert.equal(db.prepare('PRAGMA foreign_key_check').all().length,0);
});
