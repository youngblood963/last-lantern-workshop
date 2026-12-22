import {Game,ROOMS,SEMANTICS,FINAL,wordsAt,book,has,describe,accessible,commands,complete,gateOpen,doorOpen,seaworthy,canRead,initialRoom} from './engine.mjs';
import {paintScene} from './scenes.mjs';
const $=id=>document.getElementById(id);let storage=null;try{storage=localStorage;}catch{}
const game=new Game(storage);let selected=null,token=null,textMode=false,hintLevel=0,lastRoom=game.state.room,endedDismissed=false,inGame=false,animation=0;
const B=(label,fn,attrs={})=>{let b=document.createElement('button');b.type='button';b.textContent=label;for(const[k,v]of Object.entries(attrs))b.setAttribute(k,v);b.addEventListener('click',fn);return b;};
const feedback=r=>{$('feedback').textContent=r.message;$('feedback').classList.toggle('error',!r.ok);};
function enter(){inGame=true;$('launch').hidden=true;$('game').hidden=false;$('tools').hidden=false;render();$('location').focus();}
function act(a){let before=game.state.rooms[game.state.room];let r;if(a.type==='undo')r=game.undo();else if(a.type==='reset'){if(!confirm('Restore this location only? Other pages remain unchanged.'))return;r=game.act(a);}else r=game.act(a);
 if(r.ok){if(a.type==='extract')token=a.word;if(a.type==='apply')token=null;if(['undo','reset','forward','back','cross'].includes(a.type)){selected=null;token=null;}if(a.type==='read')endedDismissed=false;hintLevel=0;$('hint-box').hidden=true;}feedback(r);render();if(r.ok&&a.type==='cross'&&!textMode&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const current=game.state.rooms[2],start=before.boatSide==='near'?350:646,end=current.boatSide==='near'?350:646,t=performance.now();const frame=(now)=>{const p=Math.min(1,(now-t)/550);paintScene($('art'),2,current,start+(end-start)*(p*p*(3-2*p)));if(p<1)animation=requestAnimationFrame(frame);};animation=requestAnimationFrame(frame);}if(r.ok&&['forward','back'].includes(a.type)&&!textMode)$('location').focus();}
function inspect(id){const i=game.state.room,s=game.state.rooms[i];if(!accessible(i,s,id)){feedback({ok:false,message:'That object cannot be reached from here.'});return;}selected=id;feedback({ok:true,message:'Inspecting '+ROOMS[i].objects[id].name+'.'});render();}
function execute(input){let parts=input.trim().split(/\s+/),cmd=parts[0]?.toLowerCase();if(cmd==='inspect'&&parts.length===2)return inspect(parts[1].toLowerCase());if(['extract','apply'].includes(cmd)&&parts.length===3)return act({type:cmd,id:parts[1].toLowerCase(),word:parts[2].toUpperCase()});if(['move','cross','recall','read','back','forward','undo','reset'].includes(cmd)&&parts.length===1)return act({type:cmd});feedback({ok:false,message:'Unknown command. Choose an action from the selector or use an exact listed command.'});render();}
function render(){
 if(!inGame)return;cancelAnimationFrame(animation);const st=game.state,i=st.room,s=st.rooms[i],room=ROOMS[i];if(lastRoom!==i){selected=null;token=null;lastRoom=i;}if(!accessible(i,s,selected))selected=null;if(!book(s).includes(token))token=null;
 const active=document.activeElement,focusId=active?.dataset?.focus||null;
 $('location').textContent=room.name;$('goal').textContent=room.goal;$('side').textContent=i===2?(s.side==='near'?'Near bank':'Far bank')+' · Boat on '+s.boatSide+' bank':'';
 paintScene($('art'),i,s);
 $('objects').replaceChildren(...Object.entries(room.objects).filter(([id])=>accessible(i,s,id)).map(([id,o])=>{let [x,y,w,h]=o.anchor;if(i===0&&id==='statue'&&s.moved){x=65;y=65;}if(i===2&&id==='boat'){x=s.boatSide==='near'?36.5:67.3;y=has(s,'boat','FLOATING')?72:78;}if(i===2&&id==='rope'&&s.side==='far')x=79;let b=B('',()=>inspect(id),{'data-id':id,'data-focus':'object-'+id,'aria-label':o.name,'aria-pressed':String(id===selected),class:'object'});b.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%';let span=document.createElement('span');span.textContent=o.name;b.append(span);return b;}));
 $('word-count').textContent=book(s).length+' / 2 words held';$('page-note').textContent='Page '+(i+1)+' · Words stay in their location when you travel.';
 $('words').replaceChildren(...book(s).map(w=>B(w,()=>{token=token===w?null:w;render();},{class:'token','aria-pressed':String(w===token),'data-focus':'word-'+w})));
 $('selection-note').textContent=token?token+' selected. Choose a recipient.':book(s).length?'Select a word to transfer.':'Extract a word to hold it here.';
 $('undo').disabled=!game.history.length;$('storage-note').hidden=!game.storageError;
 const nav=[];if(i>0)nav.push(B('← Return',()=>act({type:'back'}),{'data-focus':'back'}));if(i<3)nav.push(B(i===0?'Leave courtyard →':i===1?'Pass listening door →':'Follow archive path →',()=>act({type:'forward'}),{'data-focus':'forward',class:'primary'}));$('nav').replaceChildren(...nav);
 $('properties').replaceChildren();$('actions').replaceChildren();
 $('object-name').textContent=selected?room.objects[selected].name:'Choose an object';
 $('object-description').textContent=selected?describe(i,s,selected):'Click or tap an object marked in the environment.';
 if(selected){for(const w of wordsAt(s,selected)){let row=document.createElement('div');row.className='property';let name=document.createElement('span');name.textContent=w;row.append(name,B('Extract',()=>act({type:'extract',id:selected,word:w}),{'aria-label':'Extract '+w,'data-focus':'extract-'+w}));$('properties').append(row);}
 if(!wordsAt(s,selected).length){let p=document.createElement('p');p.className='empty';p.textContent='No magical words on this object.';$('properties').append(p);}
 if(token)$('actions').append(B('Apply '+token,()=>act({type:'apply',id:selected,word:token}),{class:'primary','data-focus':'apply'}));
 const use=(label,type)=>$('actions').append(B(label,()=>act({type}),{'data-focus':type}));
 if(i===0&&selected==='statue')use('Try moving the statue','move');
 if(i===0&&selected==='gate')use('Try leaving the courtyard','forward');
 if(i===1&&selected==='door')use('Pass through the listening door','forward');
 if(i===2&&selected==='boat')use('Launch / Cross','cross');
 if(i===2&&selected==='rope')use('Recall boat','recall');
 if(i===2&&selected==='bank')use('Follow the archive path','forward');
 if(i===3&&selected==='manuscript')use('Read manuscript','read');
 }
 let done=complete(st);$('victory').hidden=!done||endedDismissed;$('manuscript').textContent=done?FINAL:'';
 let cmd=commands(st);let lines=[room.name,room.goal,'Page '+(i+1)+' · book: '+(book(s).join(', ')||'empty')+' ('+book(s).length+'/2)',i===2?'You: '+s.side+' bank; boat: '+s.boatSide+' bank.':'','Objects within reach:'];for(const [id,o]of Object.entries(room.objects))if(accessible(i,s,id))lines.push(id+' — '+o.name+' ['+(wordsAt(s,id).join(', ')||'no words')+']\n  '+describe(i,s,id));lines.push('Recent outcome: '+$('feedback').textContent,'Available commands (attempts can be rejected):',...cmd.map(a=>a.cmd+' — '+a.label));if(done)lines.push('Chapter One complete. '+FINAL);$('world-state').textContent=lines.filter(Boolean).join('\n');
 let prev=$('command-select').value;$('command-select').replaceChildren(...cmd.map(a=>{let o=document.createElement('option');o.value=a.cmd;o.textContent=a.cmd+' — '+a.label;return o;}));if(cmd.some(a=>a.cmd===prev))$('command-select').value=prev;
 if(focusId){const b=[...document.querySelectorAll('[data-focus]')].find(x=>x.dataset.focus===focusId);if(b)b.focus();else if(!textMode)($('actions').querySelector('button')||$('words').querySelector('button')||$('objects').querySelector('[aria-pressed=true]')||$('location')).focus();}
}
$('continue').hidden=!game.loaded;$('new-game').addEventListener('click',()=>{if((game.loaded||game.history.length)&&!confirm('Start a new chapter and replace this game’s saved progress?'))return;game.resetChapter();endedDismissed=false;selected=null;token=null;feedback({ok:true,message:'Your book is empty. Examine the courtyard to begin.'});enter();});$('continue').addEventListener('click',enter);
$('home').addEventListener('click',()=>{inGame=false;cancelAnimationFrame(animation);$('launch').hidden=false;$('game').hidden=true;$('tools').hidden=true;$('continue').hidden=false;$('continue').focus();});
$('undo').addEventListener('click',()=>act({type:'undo'}));$('reset').addEventListener('click',()=>act({type:'reset'}));
$('text-toggle').addEventListener('click',()=>{textMode=!textMode;$('text-toggle').setAttribute('aria-pressed',String(textMode));$('text-view').hidden=!textMode;$('layout').classList.toggle('text-only',textMode);render();if(textMode)$('command-select').focus();});
$('command-form').addEventListener('submit',e=>{e.preventDefault();execute($('command-select').value);});$('typed-form').addEventListener('submit',e=>{e.preventDefault();execute($('command-input').value);$('command-input').select();});
$('copy-state').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('world-state').textContent);feedback({ok:true,message:'Current visible state copied.'});}catch{let range=document.createRange();range.selectNodeContents($('world-state'));getSelection().removeAllRanges();getSelection().addRange(range);feedback({ok:true,message:'Current state selected. Copy it using your browser.'});}render();});
$('dismiss-ending').addEventListener('click',()=>{endedDismissed=true;render();$('location').focus();});
const HINTS=[['The gate is more than its lock. Look at the physical mechanism.','A weighted counterweight could lift it; the statue is still in the path.','Extract LOCKED and HEAVY, move the statue, apply HEAVY to the counterweight, leave.'],['Listen with your eyes. Two instruments have distinct roles.','A muffled ringing instrument cannot sound clearly.','Extract RINGING from the chime and MUFFLED from the bell, apply RINGING to the bell and pass the door.'],['A boat needs more than flotation.','A safe hull needs to keep water out as well as float.','Extract FLOATING from the buoy and WATERTIGHT from the vessel; apply both to the boat and cross.'],['Reading requires light and understanding.','A light on the desk and a legible manuscript work together.','Apply LUMINOUS from the crystal to the lamp and LEGIBLE from the plaque to the manuscript, then read.']];
$('hint').addEventListener('click',()=>{const i=game.state.room;$('hint-text').textContent=HINTS[i][Math.min(hintLevel++,2)];$('hint-box').hidden=false;$('hint-box').scrollIntoView({block:'nearest'});});
paintScene($('cover'),0,initialRoom(0));
