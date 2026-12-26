import test from 'node:test';
import assert from 'node:assert/strict';
import {recordGameEvent} from './game-telemetry.mjs';

function fixture(overrides = {}) {
  const calls = [];
  const scope = {
    location: {hostname:'lastlanternworkshop.com', pathname:'/my-beautiful-nightmares/devtest/', href:'https://lastlanternworkshop.com/my-beautiful-nightmares/devtest/'},
    navigator: {}, fetch: (...args) => { calls.push(args); return Promise.resolve(); }, ...overrides
  };
  return {scope,calls};
}
test('only fixed anonymous events are requested', () => {
  const {scope,calls}=fixture();
  for(const event of ['new-game','continue','completed','unknown'])recordGameEvent(event,scope);
  assert.equal(calls.length,3);
  assert.equal(calls[0][0],'https://lastlanternworkshop.com/my-beautiful-nightmares/devtest/telemetry/new-game.txt');
  assert.equal(calls[0][1].credentials,'omit');
  assert.equal(calls[0][1].referrerPolicy,'no-referrer');
});
test('privacy signals and non-production environments suppress requests', () => {
  for(const overrides of [{navigator:{doNotTrack:'1'}},{navigator:{globalPrivacyControl:true}},{location:{hostname:'localhost',pathname:'/my-beautiful-nightmares/devtest/'}}]){
    const {scope,calls}=fixture(overrides);
    recordGameEvent('completed',scope);
    assert.equal(calls.length,0);
  }
});
test('network failures never interrupt gameplay', async () => {
  const {scope}=fixture({fetch:()=>Promise.reject(Error('offline'))});
  assert.doesNotThrow(()=>recordGameEvent('new-game',scope));
  await Promise.resolve();
  scope.fetch=()=>{throw Error('offline')};
  assert.doesNotThrow(()=>recordGameEvent('new-game',scope));
});
