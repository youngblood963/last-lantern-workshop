import {Game,OBJECTS,wordsAt,book,describe} from './engine.mjs';
import {paint} from './art.mjs';
const game=new Game(), $=id=>document.getElementById(id);
let selected=null, token=null;
function button(text,action,attrs={}){const b=document.createElement('button');b.type='button';b.textContent=text;for(const [k,v] of Object.entries(attrs))b.setAttribute(k,v);b.addEventListener('click',action);return b;}
function feedback(r){$('feedback').textContent=r.message;$('feedback').classList.toggle('error',!r.ok);}
function act(action){const r=game.act(action);feedback(r);if(r.ok){if(action.type==='extract')token=action.word;if(action.type==='apply')token=null;$('hint-box').hidden=true;}render();}
function render(){
 const s=game.state, held=book(s);
 if(!held.includes(token))token=null;
 paint($('art'),s);
 document.querySelectorAll('.object').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.id===selected));b.disabled=s.escaped;if(b.dataset.id==='statue')b.classList.toggle('moved',s.moved);});
 $('word-count').textContent=held.length+' word'+(held.length===1?'':'s')+' held';
 $('words').replaceChildren(...held.map(w=>button(w,()=>{token=token===w?null:w;render();},{class:'token','data-word':w,'aria-pressed':String(w===token)})));
 $('selection-note').textContent=token?token+' selected. Choose a recipient.':held.length?'Select a word to transfer.':'Extract a word to hold it here.';
 $('undo').disabled=!game.history.length;$('hint').disabled=s.escaped;
 $('victory').hidden=!s.escaped;
 $('properties').replaceChildren();$('actions').replaceChildren();
 if(!selected){$('object-name').textContent='Choose an object';$('object-description').textContent='Click or tap anything marked in the courtyard.';return;}
 $('object-name').textContent=selected==='guard'&&!wordsAt(s,selected).includes('SLEEPING')?'Awakened Guard':OBJECTS[selected].name;
 $('object-description').textContent=describe(s,selected);
 for(const w of wordsAt(s,selected)){const row=document.createElement('div');row.className='property';const name=document.createElement('span');name.textContent=w;const b=button('Extract',()=>act({type:'extract',id:selected,word:w}),{'aria-label':'Extract '+w,'data-extract':w});b.disabled=s.escaped;row.append(name,b);$('properties').append(row);}
 if(!wordsAt(s,selected).length){const p=document.createElement('p');p.className='empty';p.textContent='No magical words on this object.';$('properties').append(p);}
 if(s.escaped)return;
 if(token)$('actions').append(button('Apply '+token,()=>act({type:'apply',id:selected,word:token}),{class:'primary',id:'apply'}));
 if(selected==='statue')$('actions').append(button('Try moving the statue',()=>act({type:'move'}),{id:'move'}));
 if(selected==='gate')$('actions').append(button('Try leaving the courtyard',()=>act({type:'exit'}),{id:'exit'}));
}
document.querySelectorAll('.object').forEach(b=>b.addEventListener('click',()=>{selected=b.dataset.id;render();feedback({ok:true,message:'Inspecting '+$('object-name').textContent+'.'});}));
$('undo').addEventListener('click',()=>{feedback(game.undo());$('hint-box').hidden=true;render();});
$('reset').addEventListener('click',()=>{feedback(game.reset());selected=null;token=null;$('hint-box').hidden=true;render();});
$('hint').addEventListener('click',()=>{$('hint-text').textContent=game.hint();$('hint-box').hidden=false;$('hint-box').scrollIntoView({block:'nearest'});});
render();
