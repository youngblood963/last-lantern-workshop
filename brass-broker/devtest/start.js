/* Entry screen owns the decision to load or overwrite progress. */
(() => {
  'use strict';
  const start=document.getElementById('start-screen'),game=document.getElementById('game-shell'),logo=document.getElementById('brand-replay'),cont=document.getElementById('continue-game');
  const confirmation=document.getElementById('new-game-confirm');
  document.getElementById('menu-logo').append(logo);
  game.hidden=true;start.hidden=false;
  cont.disabled=!hadSavedProgress;
  if(hadSavedProgress)document.getElementById('continue-detail').textContent=shopConfig().name+' · Day '+s.day;
  function enter(newGame){
    if(newGame){s=fresh();openVisit();feedback='';lastCustomer=''}
    if(confirmation.open)confirmation.close();
    document.getElementById('game-brand-slot').append(logo);
    start.hidden=true;game.hidden=false;window.CogsAudio.location(s.shop);
    render(true);
  }
  cont.addEventListener('click',()=>{if(hadSavedProgress)enter(false)});
  document.getElementById('new-game').addEventListener('click',()=>{if(savedPayloadPresent)confirmation.showModal();else enter(true)});
  document.getElementById('new-game-no').addEventListener('click',()=>confirmation.close());
  document.getElementById('new-game-yes').addEventListener('click',()=>enter(true));
})();
