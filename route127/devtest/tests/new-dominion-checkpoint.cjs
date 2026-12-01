const assert=require('node:assert/strict');
const {run}=require('./helpers/devtest.cjs')();
const act=cmd=>run('handleCommandCore('+JSON.stringify(cmd)+')');
const evaluate=script=>run(script);
const check=(script,expected=true)=>assert.equal(evaluate(script),expected,script);
function reset(){
 evaluate("updateHud=()=>{};globalThis.notice=[];add=(str)=>notice.push(str);v49Autosave=()=>{};resetPlayer();player.handle='Test';player.bolts=1500;lanternMigrate();busy=false;");
}
const atGate=()=>evaluate("lanternState().nodeId='abandoned-motel';lanternState().currentEdgeId=null;Route127Dominion.showCheckpoint();");
const atBank=()=>evaluate("lanternState().nodeId='solace';stage='mercy';mercyLocation='amii';player.flags.v48BankPage='main';");
const activate=()=>evaluate("player.flags.chapterOneComplete=true;player.flags.tomorrowProjectChoice='yes';player.flags.chapterTwoTransmission=true;");
const chance=value=>evaluate('Math.random=()=>'+value);
(async()=>{
 for(const answer of ['yes','no']){
  reset();evaluate("player.flags.seaport55={freed:true};player.flags.r11Quests={lights:'done'};stage='port55TomorrowTerminal'");
  await act("what's next?");await act(answer);
  check('Route127Dominion.eligible()');
  check('player.flags.tomorrowProjectChoice',answer);
  check('notice.indexOf("DEMO COMPLETE")<notice.indexOf("INCOMING TRANSMISSION")&&notice.indexOf("INCOMING TRANSMISSION")<notice.indexOf("NEW QUEST — Papers, Please")');
  check("Route127JournalFix.build('active').some(x=>x.title==='Papers, Please')");
  check("gameplayStageForSave()",'seaport');
 }
 reset();evaluate("player.flags.chapterOneComplete=true;player.flags.tomorrowProjectChoice='no';stage='port55TomorrowBackRoom'");
 await act('use computer');check('Route127Dominion.eligible()');check('player.flags.tomorrowProjectChoice','no');
 reset();evaluate('player.flags.chapterOneComplete=true');
 atGate();await act('challenge the checkpoint');check('combatState==null');
 await act('sneak behind the motel');check('stage','dominionRear');
 await act('purchase entry permit');await act('motel vendors');check('stage','dominionRear');check('player.bolts',1500);
 await act('back');check('stage','dominionCheckpoint');
 evaluate("Route127Motel.open('jessica')");check('stage','dominionCheckpoint');
 atBank();await act('forge a permit');check('player.bolts',1500);
 activate();chance(.1);await act('forge a permit');check("v52Crime().bounty",50);check('player.bolts',1500);
 chance(.8);await act('forge a permit');check('player.bolts',1000);check("player.pack.some(i=>i.name==='New Dominion Entry Permit'&&i.qty===1)");
 atGate();chance(.1);await act('present entry permit');check('v52Crime().bounty',100);check("!player.pack.some(i=>i.name==='New Dominion Entry Permit')");
 atBank();await act("your permit didn't work!");await act('request refund');await act('request refund');check('player.bolts',1500);
 chance(.8);await act('forge a permit');atGate();chance(.1);await act('present entry permit');
 atBank();await act("your permit didn't work!");chance(.8);await act('request replacement permit');check('player.flags.newDominion.permit.price',0);
 atGate();chance(.1);await act('present entry permit');atBank();await act("your permit didn't work!");await act('request refund');check('player.bolts',1000);
 atGate();await act('sneak behind the motel');chance(.1);await act('purchase entry permit');check('player.bolts',500);check("player.flags.newDominion.permit.provider",'rehash');
 await act('back');chance(.8);await act('present entry permit');check('Route127Dominion.cleared()');check("Route127JournalFix.build('completed').some(x=>x.title==='Papers, Please')");
 await act('enter abandoned motel');check('stage','motelHome');await act('new dominion checkpoint');check('stage','dominionCheckpoint');
 reset();activate();
 evaluate("lanternState().nodeId='seaport';player.flags.seaport55={freed:true};stage='r18Fence'");
 await act('purchase entry permit');check('player.bolts',1500);
 evaluate("player.flags.r18SilasOutcome='released';stage='r18Fence'");chance(.1);
 await act('purchase entry permit');check('player.flags.newDominion.permit.provider','silas');check('v52Crime().bounty',0);
 reset();activate();
 evaluate("lanternState().nodeId='seaport';player.flags.seaport55={freed:true};stage='port55Service';player.flags.portStaffUI={role:'bank',page:'main'};");
 await act('forge a permit');check('player.bolts',1500);
 evaluate("const staff=portStaffState();const employee=wanderers[0].name; staff.hired.push(employee);staff.assignments.bank=employee;stage='port55Service';player.flags.portStaffUI={role:'bank',page:'main'};");
 chance(.8);await act('forge a permit');check("player.flags.newDominion.permit.provider.startsWith('bank:')");
 reset();activate();atGate();evaluate('player.level=10');await act('challenge the checkpoint');check('combatState.enemies.length',5);
 evaluate("globalThis.savedFight=combatState;globalThis.prize=combatState.bolts;finishCombatVictory(savedFight);finishCombatVictory(savedFight);");
 check('Route127Dominion.cleared()');check('player.bolts===1500+prize');
 console.log('PASS Seaport YES/NO and returning saves, ordering, journal, gate, permit, failure, refund, replacement, rear, clearance, revisitation and one-time combat rewards');
})().catch(error=>{console.error(error);process.exitCode=1;});
