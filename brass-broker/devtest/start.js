/* The introduction does not modify an existing save until acquisition is accepted. */
(() => {
  'use strict';
  const start=document.getElementById('start-screen'),game=document.getElementById('game-shell'),logo=document.getElementById('brand-replay'),cont=document.getElementById('continue-game'),opening=document.getElementById('opening-screen'),panel=document.getElementById('opening-panel');
  const confirmation=document.getElementById('new-game-confirm');
  let step=0,accepted=false;
  function menu(){
    game.hidden=true;resetSceneCues();window.CogsAudio.stopCues();
    if(document.getElementById('dialog').open)document.getElementById('dialog').close();
    document.getElementById('menu-logo').append(logo);
    game.hidden=true;opening.hidden=true;start.hidden=false;homeListening=false;window.CogsAudio.location('menu');
    cont.disabled=!hadSavedProgress;
    if(hadSavedProgress)document.getElementById('continue-detail').textContent=shopConfig().name+' · Day '+s.day;
  }
  function enter(newGame){
    if(newGame){if(accepted)return;accepted=true;s=fresh();openVisit();feedback='';lastCustomer=''}
    if(confirmation.open)confirmation.close();
    document.getElementById('game-brand-slot').append(logo);
    start.hidden=true;opening.hidden=true;game.hidden=false;window.CogsAudio.location(s.shop);
    render(true);if(!newGame&&s.evening?.day===s.day)homeDialog();if(!newGame&&auctionToday()&&!auctionToday().departed&&(currentLot()||auctionToday().review))auctionDialog();if(newGame){game.hidden=true;resetSceneCues();window.CogsAudio.stopCues();queueShopDoor()}hadSavedProgress=true;savedPayloadPresent=true;
  }
  function scene(){
    panel.replaceChildren();
    opening.style.backgroundImage='linear-gradient(0deg,#170c08a8,transparent),url('+ (step===0?'./rooms/opening-city.webp':'./rooms/rivals/apartment.webp') +')';
    if(step===0){panel.append(el('h1','A city of opportunity'),el('p','Steam rises over the rooftops. The city’s merchants are opening their doors. Somewhere among them is a place for a new business.'))}
    if(step===1){panel.append(el('h1','Your apartment'),el('p','Your savings amount to £3,000. The morning edition of The Clockwork Gazette has arrived.'))}
    if(step===2)panel.append(openingEdition());
    if(step===3){panel.append(el('h1','The Rusty Cog'),el('p','Acquire the retiring proprietor’s business, leasehold and equipment. The property is rented, not purchased.'),el('p','Personal savings · £3,000'),el('p','Business acquisition · −£1,000'),el('h2','Operating capital · £2,000'),el('p','Daily rent · '+money(shopConfig('rusty-cog').rent)))}
    btn(panel,step===0?'Continue to your apartment':step===1?'Read the Gazette':step===2?'Review the opportunity':'Accept acquisition',()=>{if(step===3){enter(true);return}step++;scene();if(step===2)window.CogsAudio.effect('newspaper')},'primary');
  }
  function begin(){if(confirmation.open)confirmation.close();if(document.getElementById('dialog').open)document.getElementById('dialog').close();step=0;accepted=false;start.hidden=true;game.hidden=true;opening.hidden=false;scene()}
  window.CogsStart={menu,restart:()=>{menu();confirmation.showModal()}};
  menu();
  cont.addEventListener('click',()=>{if(hadSavedProgress)enter(false)});
  document.getElementById('new-game').addEventListener('click',()=>{if(savedPayloadPresent)confirmation.showModal();else begin()});
  document.getElementById('new-game-no').addEventListener('click',()=>confirmation.close());
  document.getElementById('new-game-yes').addEventListener('click',begin);
})();
