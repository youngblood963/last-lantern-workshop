// Real SQLite SQL/constraints/transactions; NOT a Cloudflare D1 emulator.
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
export function database(path=':memory:'){
 const db=new DatabaseSync(path);
 for(const migration of ['0001_accounts.sql','0002_expedition.sql','0003_solace_presence.sql','0004_solace_activity.sql','0005_community.sql','0006_pvp.sql','0007_pvp_baseline.sql','0008_pvp_rooms.sql','0009_pvp_gameplay.sql','0010_pvp_experience.sql','0011_pvp_legacy_lodging.sql','0012_pvp_bank_periods.sql','0013_pvp_motel_lodging.sql'])
  db.exec(readFileSync(new URL('../migrations/'+migration,import.meta.url),'utf8'));
 return {
  sql:db,
  prepare(sql){return {sql,args:[],bind(...args){this.args=args;return this;},
   async first(){return db.prepare(sql).get(...this.args)||null;},
   async all(){return {results:db.prepare(sql).all(...this.args)};},
   async run(){const r=db.prepare(sql).run(...this.args);return {success:true,meta:{changes:Number(r.changes)}};}};},
  async batch(statements){db.exec('BEGIN IMMEDIATE');try{const out=[];for(const s of statements){const r=db.prepare(s.sql).run(...s.args);out.push({success:true,meta:{changes:Number(r.changes)}});}db.exec('COMMIT');return out;}catch(e){db.exec('ROLLBACK');throw e;}}
 };
}
