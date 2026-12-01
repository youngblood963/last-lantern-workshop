/* DEVTEST roadside encounter. The deck helper is shared, but the game and its
   saved state are independent of settlement casino rounds. */
const DeadMansDraw=(()=>{
 'use strict';
 const art=document.currentScript&&new URL('../assets/scenarios/dead_mans_draw.webp',document.currentScript.src).href;
 const ranks=['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
 const suits={C:'♣',D:'♦',H:'♥',S:'♠'};
 const value=card=>ranks.indexOf(card.rank);
 const cardName=card=>card.rank+suits[card.suit];
 const revealMs=550;
 const basicChoices=['ACCEPT THE WAGER','INVESTIGATE THE GRAVES','THREATEN THE GAMBLER','LEAVE'];

 function offer(scene){
  if(!scene.deadMansDraw){
   scene.deadMansDraw={phase:'offer',purse:250+10*Math.floor(Math.random()*26),player:0,gambler:0,round:0};
   WO7.save();
  }
  return scene.deadMansDraw;
 }
 function pitch(scene){
  return 'Dead Man’s Draw — '+offer(scene).purse+' Bolts. “Bolts don’t mean much to the dead. Beat me and they’re yours. Lose, and you’ll be doing a little digging.”';
 }
 function deal(game){
  if(!game.deck||game.deck.length<5)game.deck=casinoDeck();
  game.cards=game.deck.splice(0,5);
  game.round++;
  game.phase='pick';
  delete game.pick;
  delete game.other;
  delete game.result;
  delete game.revealUntil;
 }
 function choices(scene){
  if(scene.done)return ['LEAVE'];
  const game=offer(scene);
  if(game.phase==='offer')return basicChoices;
  if(game.phase==='pick')return game.cards.map((_,i)=>'DRAW CARD '+(i+1));
  if(game.phase==='round')return ['NEXT ROUND'];
  if(game.phase==='won')return ['LEAVE WITH WINNINGS'];
  return ['DIG THE GRAVE','REFUSE TO DIG'];
 }
 function fight(scene){
  return WO7.combat(scene,'GRAVESIDE GAMBLER','human',1,{xp:WO7.xp(1.5),bolts:WO7.bolts(2)});
 }
 function refresh(){
  WO7.save();
  WO7.render('W8');
  GraphicalUI.schedule();
  return true;
 }
 function settleRound(game,index){
  if(game.phase!=='pick'||!game.cards[index])return false;
  const remaining=game.cards.map((_,i)=>i).filter(i=>i!==index);
  game.pick=index;
  game.other=remaining[Math.floor(Math.random()*remaining.length)];
  const delta=value(game.cards[game.pick])-value(game.cards[game.other]);
  game.result=delta>0?'You win the round.':delta<0?'The gambler wins the round.':'Tie. Play another round.';
  if(delta>0)game.player++;
  if(delta<0)game.gambler++;
  game.phase=game.player===2?'won':game.gambler===2?'debt':'round';
  game.revealUntil=Date.now()+revealMs;
  return true;
 }
 function draw(game,index){
  if(!settleRound(game,index))return false;
  if(game.phase==='won'){
   // The phase and the credited purse are written in the same checkpoint.
   gainBolts(game.purse);
   add('You win Dead Man’s Draw. The gambler slides '+game.purse+' Bolts across the stone.','reward');
   add('“Looks like the earth won’t be needing you today. Take your winnings, traveler.”','bright');
  }
  return refresh();
 }
 function act(scene,command){
  const game=offer(scene);
  if(Date.now()<(game.revealUntil||0))return false;
  switch(command){
   case 'ACCEPT THE WAGER':
    deal(game);
    return refresh();
   case 'INVESTIGATE THE GRAVES':
    return WO7.observe(scene,'graves','The new markers bear no names. A playing card is pinned beneath a stone beside an empty coat. Someone leaned a shovel against the only marker without a mound.');
   case 'THREATEN THE GAMBLER':
    return fight(scene);
   case 'NEXT ROUND':
    deal(game);
    return refresh();
   case 'LEAVE WITH WINNINGS':
    return WO7.finish(scene,'The gambler gathers his cards. You leave with the purse.');
   case 'REFUSE TO DIG':
    add('He slowly puts down his cards. “Funny. That’s what the last fellow said.”','danger');
    return fight(scene);
   case 'DIG THE GRAVE':{
    if(!spendTurns(3)){
     game.notice='You need 3 travel turns to dig. The agreement still stands.';
     WO7.save();
     add(game.notice,'system');
     WO7.render('W8');
     GraphicalUI.schedule();
     return false;
    }
    const find=Math.random()<.25;
    return WO7.finish(scene,find?
     'You dig until the gambler nods. A Pre-War Silver Coin turns up in the dirt. He lets you go.':
     'You dig until the gambler nods. He lets you leave without another word.',
     find?{items:[['Pre-War Silver Coin','valuable']]}:{});
   }
   default:{
    const match=/^DRAW CARD ([1-5])$/.exec(command);
    return match?draw(game,Number(match[1])-1):false;
   }
  }
 }

 let panel,signature='',timer;
 const node=(tag,className,text)=>GraphicalUI.node(tag,className,text);
 function button(label,command,className='',dispatch=handleCommand){
  const control=node('button',className,label);
  control.type='button';
  control.addEventListener('click',()=>dispatch(command.toLowerCase()));
  return control;
 }
 function render(){
  if(typeof HTMLDialogElement==='undefined')return;
  const scene=stage==='encounter'&&currentEncounter()?.wo7==='W8'?WO7.state('W8'):null;
  const game=scene&&!scene.done&&!scene.combat?scene.deadMansDraw:null;
  if(!game||game.phase==='offer'){
   clearTimeout(timer);
   panel?.remove();
   panel=null;
   signature='';
   return;
  }
  const waiting=Date.now()<(game.revealUntil||0);
  const key=[scene.key,game.round,game.phase,waiting,game.notice||''].join('|');
  if(signature===key)return;
  signature=key;
  clearTimeout(timer);
  if(!panel){
   panel=node('dialog','r127-dead-mans-draw');
   panel.setAttribute('aria-labelledby','dead-mans-draw-title');
   panel.addEventListener('cancel',event=>event.preventDefault());
   document.body.appendChild(panel);
  }
  paint(panel,scene,game,waiting,handleCommand);
  if(!panel.open)panel.showModal();
  if(waiting)timer=setTimeout(render,Math.max(0,game.revealUntil-Date.now())+1);
  else if(game.phase==='won'&&!rewardShown.has(game)){
   rewardShown.add(game);
   globalThis.Route127ScenarioResults?.showMinigameRewards('Dead Man’s Draw',['Bolts +'+game.purse]);
  }
 }
 const rewardShown=new WeakSet();
 function paint(target,scene,game,waiting,dispatch){
  const title=node('h2','','Dead Man’s Draw');
  title.id='dead-mans-draw-title';
  const header=node('header');
  header.append(title,node('p','r127-draw-purse',game.purse+' Bolts'));
  const pendingDelta=waiting?value(game.cards[game.pick])-value(game.cards[game.other]):0;
  const playerScore=game.player-Number(pendingDelta>0);
  const gamblerScore=game.gambler-Number(pendingDelta<0);
  const score=node('p','r127-draw-score','Round '+game.round+' · You '+playerScore+' – '+gamblerScore+' Gambler');
  const table=node('div','r127-draw-table');
  const picture=node('img');
  picture.src=art;
  picture.alt='Weathered gravestone used as a card table';
  table.append(picture);
  const cards=node('div','r127-draw-cards');
  game.cards.forEach((card,index)=>{
   const selected=index===game.pick||index===game.other;
   const owner=index===game.pick?'You':'Gambler';
   const face=selected&&!waiting;
   const control=button(face?cardName(card):'◆','DRAW CARD '+(index+1),'r127-draw-card',dispatch);
   control.disabled=game.phase!=='pick';
   control.setAttribute('aria-label',face?owner+' drew '+card.rank+' '+suits[card.suit]:'Draw card '+(index+1));
   if(face)control.dataset.suit=card.suit;
   if(selected)control.append(node('small','',owner));
   cards.append(control);
  });
  table.append(cards);
  const result=node('p','r127-draw-result',waiting?'The gambler turns the cards…':
   game.phase==='won'?'You won '+game.purse+' Bolts. The gambler honors the deal.':
   game.phase==='debt'?'The gambler wins. “A deal’s a deal. Best get started.”':
   game.result||'Choose a card. Aces are high. First to two wins.');
  result.setAttribute('aria-live','polite');
  const actions=node('footer');
  if(!waiting&&game.phase!=='pick')for(const command of choices(scene)){
   const label=command==='DIG THE GRAVE'?'Dig the grave · 3 turns':
    command==='LEAVE WITH WINNINGS'?'Leave with winnings':
    command==='REFUSE TO DIG'?'Refuse to dig':'Next round';
   actions.append(button(label,command,'',dispatch));
  }
  if(game.notice)actions.append(node('p','r127-draw-notice',game.notice));
  target.replaceChildren(header,score,table,result,actions);
 }
 function practice(host){
  const surface=node('section','r127-dead-mans-draw');
  host.append(surface);
  const scene={deadMansDraw:{phase:'offer',purse:250+10*Math.floor(Math.random()*26),player:0,gambler:0,round:0}};
  const game=scene.deadMansDraw;
  let reveal;
  deal(game);
  function update(){
   const waiting=Date.now()<(game.revealUntil||0);
   paint(surface,scene,game,waiting,dispatch);
   if(waiting)reveal=setTimeout(update,Math.max(0,game.revealUntil-Date.now())+1);
  }
  function dispatch(raw){
   const cmd=raw.toUpperCase();
   if(!choices(scene).includes(cmd)||Date.now()<(game.revealUntil||0))return;
   const match=/^DRAW CARD ([1-5])$/.exec(cmd);
   if(match)settleRound(game,Number(match[1])-1);
   else if(cmd==='NEXT ROUND')deal(game);
   else{
    const outcome=cmd==='DIG THE GRAVE'?'Practice complete. Digging would cost three travel turns.':
     cmd==='REFUSE TO DIG'?'Practice complete. Refusing would start elite combat.':
     'Practice complete. A real victory awards the advertised purse.';
    surface.replaceChildren(node('p','r127-draw-result',outcome));
    return;
   }
   update();
  }
  update();
  return ()=>clearTimeout(reveal);
 }
 const sync=GraphicalUI.sync;
 GraphicalUI.sync=function(...args){
  const result=sync.apply(this,args);
  render();
  return result;
 };
 return {pitch,choices,act,practice};
})();
