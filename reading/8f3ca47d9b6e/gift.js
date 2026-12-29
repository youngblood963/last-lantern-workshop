'use strict';
(()=>{
 const hostElement=document.querySelector('#gift');
 if(!globalThis.AdventureEngine||!globalThis.AdventurePackages?.[0]||!globalThis.AdventureBedtime||!globalThis.AdventureReader||!globalThis.AdventureNarration){
  const notice=document.createElement('p');notice.textContent='The storybook could not finish loading. Please reload this page; your saved progress is unchanged.';notice.setAttribute('role','alert');hostElement.append(notice);return;
 }
 const E=AdventureEngine,book=AdventurePackages[0],host=document.querySelector('#gift'),namespace='llw-gift:'+book.id+':gift-2026:';
 const storage={getItem:k=>localStorage.getItem(namespace+k),setItem:(k,v)=>localStorage.setItem(namespace+k,v)};
 const q=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
 const button=(text,fn,cls)=>{const b=q('button',text,cls);b.type='button';b.onclick=fn;return b;};let app;
 function cleanup(){app?.destroy();app=null;}
 function showCover(){cleanup();host.className='gift-cover';host.replaceChildren();
  const frame=q('div',undefined,'cover-frame');const image=q('img');image.src=book.assets[book.cover].src;image.alt='A snow-covered cottage glowing in the winter night';const art=q('figure',undefined,'cover-art');art.append(image);
  const panel=q('section',undefined,'cover-panel');panel.append(q('div','❦', 'cover-ornament'),q('h1',book.title),q('p',undefined,'cover-subtitle'));panel.lastChild.textContent='An illustrated winter adventure';
  const dedication=globalThis.GiftDedication;if(dedication){const d=q('p',dedication,'dedication');panel.append(d);}
  const bs=E.storage(book,storage,'bedtime').load(),as=E.storage(book,storage,'reader').load();
  panel.append(button(bs&&!bs.finished?'Continue Bedtime Story':'Begin Bedtime Story',()=>open('bedtime',!!bs&&!bs.finished),'gift-primary'),button(as&&!as.finished?'Continue Adventure Story':'Adventure Mode',()=>open('reader',true),'gift-secondary'));
  panel.append(q('p','Listen to a new journey, or choose your own path.','cover-note'),q('div','❦','cover-ornament'));
  frame.append(art,panel);host.append(frame);
 }
 function open(mode,auto){cleanup();host.className='gift-open';host.replaceChildren();const bar=q('div',undefined,'gift-nav');bar.append(button('← Book cover',showCover),q('span',book.title));host.append(bar);const target=q('div');host.append(target);
  if(mode==='bedtime'){app=AdventureBedtime.mount(target,book,{store:storage,onExit:showCover,listening:{tracks:globalThis.GiftAtmospheres||{}}});if(auto)target.querySelector('.bed-actions button').click();}
  else {app=AdventureReader.mount(target,book,{store:storage,listening:true});if(auto)target.querySelector('.story .primary')?.click();}
 }
 showCover();
 window.addEventListener('pagehide',cleanup);
 window.addEventListener('pageshow',e=>{if(e.persisted)showCover();});
})();
