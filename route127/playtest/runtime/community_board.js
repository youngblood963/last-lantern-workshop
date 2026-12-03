(() => {
 if(globalThis.ROUTE127_ENV?.name!=='PLAYTEST')return;
 const endpoint='/route127/devtest/api/community/';
 const entries=[['announcement','Wasteland Announcements'],['discussion','Survivor Discussions']];
 const categories=['Report a Bug','Suggest a Feature','Gameplay Balancing','Artwork or Visual Issue','General Feedback'];
 let dialog,renderVersion=0,returningFromBounties=false,settlementReturn=null;
 const make=(tag,text)=>{
  const node=document.createElement(tag);
  if(text!==undefined)node.textContent=text;
  return node;
 };
 const control=(label,action)=>{
  const button=make('button',label);
  button.type='button';button.addEventListener('click',action);return button;
 };
 const status=()=>{
  const line=make('p');line.setAttribute('role','status');return line;
 };
 const field=(form,label,node)=>{
  const wrapper=make('label',label);wrapper.append(node);form.append(wrapper);return node;
 };
 const required=(tag,max,value='')=>{
  const field=make(tag);field.required=true;field.maxLength=max;field.value=value;return field;
 };
 const select=options=>{
  const input=make('select');
  for(const name of options){const option=make('option',name);option.value=name;input.append(option);}
  return input;
 };
 const seenKey=(viewer,kind)=>'route127.community.seen.'+viewer+'.'+kind;
 function hasFresh(data,kind){
  try{return data.latest>Number(localStorage.getItem(seenKey(data.viewer,kind))||0);}catch{return !!data.latest;}
 }
 function markSeen(data,kind){
  try{localStorage.setItem(seenKey(data.viewer,kind),String(data.latest));}catch{}
 }
 async function request(path,payload){
  const reply=await fetch(endpoint+path,{
   method:payload?'POST':'GET',credentials:'same-origin',cache:'no-store',
   ...(payload?{headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}:{})
  });
  const data=await reply.json().catch(()=>null);
  if(!reply.ok||!data)throw new Error(data?.error||'The community service is temporarily unavailable.');
  return data;
 }
 function town(){
  dialog.close();
 }
 function page(title,back){
  const panel=make('section'),heading=make('h2',title);
  panel.className='community-paper';heading.id='community-board-title';heading.tabIndex=-1;
  panel.append(heading);
  if(back)panel.append(control('Back',back));
  dialog.replaceChildren(panel);
  dialog.scrollTop=0;
  heading.focus();
  return {panel,version:++renderVersion};
 }
 async function pvpRequest(path,payload){
  const reply=await fetch('/route127/devtest/api/pvp/'+path,{
   cache:'no-store',credentials:'same-origin',
   ...(payload?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}:{})
  });
  const data=await reply.json().catch(()=>null);
  if(!reply.ok||!data){
   const error=new Error(data?.error||'Combat records are unavailable.');
   error.status=reply.status;
   throw error;
  }
  return data;
 }
 async function bountyFeed(){
  const {panel,version}=page('Public Bounty Feed',home);
  const line=status();panel.append(line);line.textContent='Reading warrants…';
  try{
   const {notices}=await pvpRequest('bounty-feed');
   if(version!==renderVersion)return;
   line.textContent=notices.length?'':'No verified bounty notices.';
   for(const notice of notices){
    const item=make('article');
    item.append(make('strong',notice.name),
     make('p',(notice.change?notice.change+' · ':'')+notice.offense+' · '+notice.amount+' Bolts'),
     make('p',notice.outstanding>0?'Wanted · '+notice.outstanding+' Bolts outstanding':'Clear'));
    panel.append(item);
   }
  }catch(error){if(version===renderVersion)line.textContent=error.message;}
 }
 async function privateRecords(dialog,before){
  const panel=make('section');panel.className='community-paper';
  panel.append(make('h2','Private Combat Records'),control('Close',()=>dialog.close()));
  dialog.replaceChildren(panel);
  const line=status();panel.append(line);line.textContent='Reading combat records…';
  try{
   const data=await pvpRequest('history'+(before?'?before='+before:''));
   line.textContent=data.events.length?'':'No combat records yet.';
   for(const event of data.events){
    const attacker=event.attacker===data.characterId,won=event.winner===data.characterId;
    const previous=won?event.winner_level_before:event.loser_level_before;
    const next=won?event.winner_level_after:event.loser_level_after;
    const row=make('article');
    row.append(make('h3',attacker?event.defender_name:event.attacker_name),
     make('p',new Date(event.created_at).toLocaleString()+' · '+(won?'Victory':'Defeat')),
     make('p',event.bolts+' Bolts '+(won?'gained':'lost')));
    if(event.xp_transferred)row.append(make('p',event.xp_transferred+' XP '+(won?'gained':'lost')));
    if(previous!=null&&previous!==next)row.append(make('p','Level '+previous+' → '+next));
    if(event.assault)row.append(make('p',event.offense+' · '+event.assault+' Bolts assessed'));
    if(event.can_retaliate)row.append(make('p','Retaliation available in a shared settlement until '+new Date(event.retaliation_expires_at).toLocaleString()));
    else if(event.cooldown_expires_at>Date.now())row.append(make('p','Pair cooldown ends '+new Date(event.cooldown_expires_at).toLocaleString()));
    panel.append(row);
   }
   if(data.next)panel.append(control('Older Combat Records',()=>void privateRecords(dialog,data.next)));
  }catch(error){line.textContent=error.message;}
 }
 function home(){
  const {panel,version}=page('Community Bulletin Board');
  panel.classList.add('community-home');
  const wood=make('div'),objects=make('div');
  wood.className='community-wood';objects.className='community-objects';
  wood.append(objects);panel.append(wood);
  function notice(kind,label,action){
   const button=control('',action);
   button.className='community-notice community-'+kind;
   button.setAttribute('aria-label',label);
   if(kind==='wanted'){
    const portrait=make('img');portrait.className='community-notice-art';
    portrait.src='../devtest/assets/scenarios/terrible_billy.png';portrait.alt='';
    const caption=make('span',label);caption.className='community-notice-caption';
    button.append(make('strong','WANTED'),portrait,caption);
   }else{
    const title=make('strong',label);
    button.append(title);
    const lines=make('span');lines.className='community-clipping';lines.setAttribute('aria-hidden','true');
    button.append(lines);
   }
   objects.append(button);
   return button;
  }
  for(const [kind,label] of [['announcement','Wasteland News'],['discussion','Community Discussions']]){
   const button=notice(kind,label,()=>listing(kind));
   const stamp=make('span','NEW');stamp.className='community-stamp';stamp.hidden=true;
   button.append(stamp);
   request('board?kind='+kind).then(data=>{
    if(version===renderVersion&&hasFresh(data,kind)){stamp.hidden=false;button.setAttribute('aria-label',label+' · New notices');}
   }).catch(()=>{});
  }
  notice('feedback','Workshop Feedback',feedback);
  if(globalThis.Route127PvpSettlement?.active())notice('combat','Public Bounty Feed',bountyFeed);
  notice('wanted',"Wasteland's Most Wanted",()=>{
   returningFromBounties=true;dialog.close();
   if(globalThis.DailyBounties?.openBoard){
    DailyBounties.openBoard(()=>{
     returningFromBounties=false;
     dialog.showModal();home();
    });
   }else{
    returningFromBounties=false;dialog.showModal();
    panel.append(make('p','Wanted posters are temporarily unavailable.'));
   }
  });
  const back=control(settlementReturn?'Back to Motel':'Back to Town',town);back.className='community-exit';panel.append(back);
 }
 function mutation(form,values,onSuccess,path='board',label='Post Notice'){
  const send=make('button',label),line=status();
  send.type='submit';
  form.append(send,line);
  form.addEventListener('submit',async event=>{
   event.preventDefault();
   if(send.disabled)return;
   send.disabled=true;line.textContent='Sending…';
   try{await request(path,values());onSuccess();}
   catch(error){line.textContent=error.message||'Unable to send. Please retry.';send.disabled=false;}
  });
 }
 const when=post=>new Date(post.created_at).toLocaleString();
 const byline=post=>post.identity?'Official · '+post.identity+' · '+when(post):post.author+' · Level '+post.level+' · '+when(post);
 async function listing(kind,index=0){
  const {panel,version}=page(entries.find(entry=>entry[0]===kind)[1],home);
  const line=status();line.textContent='Reading the board…';panel.append(line);
  try{
   const data=await request('board?kind='+kind+'&page='+index);
   if(version!==renderVersion)return;
   markSeen(data,kind);
   line.textContent=data.posts.length?'':'There are no notices here yet.';
   if(kind==='discussion'||data.admin)panel.append(control(kind==='discussion'?'Leave a Note':'Publish an Announcement',()=>editor({kind})));
   for(const post of data.posts){
    const item=make('article');
    item.append(control((post.pinned?'Important Notice · ':'')+post.title,()=>thread(kind,post.id)),
     make('p',byline(post)+' · '+post.replies+(post.replies===1?' response':' responses')),make('p',post.preview));
    panel.append(item);
   }
   if(index>0)panel.append(control('Previous Notices',()=>listing(kind,index-1)));
   if(data.more)panel.append(control('More Notices',()=>listing(kind,index+1)));
  }catch(error){if(version===renderVersion){line.textContent=error.message;panel.append(control('Retry',()=>listing(kind,index)));}}
 }
 async function thread(kind,id,index=0){
  const {panel,version}=page('Notice',()=>listing(kind));
  const line=status();line.textContent='Reading the notice…';panel.append(line);
  try{
   const data=await request('board?id='+encodeURIComponent(id)+'&page='+index);
   if(version!==renderVersion)return;
   panel.querySelector('h2').textContent=(data.post.pinned?'Important Notice · ':'')+data.post.title;
   line.textContent=data.post.identity||data.post.locked?'Closed to responses.':'';
   for(const post of [data.post,...data.replies]){
    const item=make('article');
    if(post.identity)item.className='community-official';
    const message=make('p',post.message);message.className='community-message';
    item.append(make('strong',byline(post)),message);
    const actions=[];
    if(post.owned&&!post.identity||data.admin&&post.identity)
     item.append(control('Edit Notice',()=>editor({kind,parent:post.parent_id,post,threadId:id})));
    if(data.admin||post.owned&&!post.identity)actions.push(['Remove Notice',{action:'remove'}]);
    if(data.admin&&!post.parent_id){
     actions.push([post.pinned?'Unpin Notice':'Pin Notice',{action:'pinned',enabled:!post.pinned}]);
     if(!post.identity)actions.push([post.locked?'Unlock Responses':'Lock Responses',{action:'locked',enabled:!post.locked}]);
    }
    for(const [label,value] of actions)item.append(control(label,async event=>{
     if(value.action==='remove'&&!confirm('Remove this notice?'))return;
     const button=event.currentTarget;button.disabled=true;
     try{
      await request('board',{...value,id:post.id});
      if(version!==renderVersion)return;
      if(value.action==='remove'&&!post.parent_id)listing(kind);else thread(kind,id,index);
     }catch(error){line.textContent=error.message;button.disabled=false;}
    }));
    panel.append(item);
   }
   if(index>0)panel.append(control('Previous Responses',()=>thread(kind,id,index-1)));
   if(data.more)panel.append(control('More Responses',()=>thread(kind,id,index+1)));
   if(!data.post.identity&&!data.post.locked)panel.append(control('Write a Response',()=>editor({kind,parent:id,threadId:id})));
  }catch(error){if(version===renderVersion){line.textContent=error.message;panel.append(control('Retry',()=>thread(kind,id,index)));}}
 }
 function editor({kind,parent,post,threadId}){
  const back=()=>threadId?thread(kind,threadId):listing(kind);
  const {panel,version}=page(post?'Edit Notice':parent?'Write a Response':kind==='announcement'?'Publish an Announcement':'Leave a Note',back);
  const form=make('form');
  const title=parent?null:field(form,'Subject',required('input',100,post?.title));
  const identity=!parent&&!post&&kind==='announcement'?field(form,'Publish as',select(['Last Lantern Workshop','Luna'])):null;
  const message=field(form,'Message',required('textarea',4000,post?.message));message.rows=6;
  const id=post?.id||crypto.randomUUID();
  mutation(form,()=>({id,action:post?'edit':'create',parent,title:title?.value,message:message.value,identity:identity?.value}),
   ()=>{if(version===renderVersion)thread(kind,threadId||id);});
  panel.append(form);
 }
 function feedback(){
  const {panel,version}=page('Workshop Feedback');
  const form=make('form'),id=crypto.randomUUID();
  panel.append(make('p','This report goes privately to Last Lantern Workshop. Your character, location, game build, and basic browser information accompany it for troubleshooting.'));
  const category=field(form,'Feedback Category',select(['Choose a category',...categories]));
  category.options[0].value='';category.required=true;
  const subject=field(form,'Subject',required('input',100));
  const message=field(form,'Message',required('textarea',4000));message.rows=7;
  mutation(form,()=>({id,category:category.value,subject:subject.value,message:message.value,
   location:stage==='mercy'?'Solace':route127CurrentRegion(lanternState())||lanternState()?.nodeId,
   encounter:stage==='encounter'?currentEncounter()?.title:stage==='combat'?combatState?.name:undefined,
   build:globalThis.ROUTE127_ENV?.build||'community-board-1'
  }),()=>{
   if(version!==renderVersion)return;
   const {panel}=page('Message Sent to the Workshop');
   panel.append(make('p','Your message has been sent to Last Lantern Workshop. Thank you for helping improve Route 127.'),
    control('Return to Bulletin Board',home));
  },'feedback','Send to Workshop');
  form.append(control('Cancel',home));panel.append(form);
 }
 showBulletinBoard=function(onReturn){
  if(dialog?.open)return;
  settlementReturn=typeof onReturn==='function'?onReturn:null;
  mercyLocation='town';townWandererFocus=null;player.flags.solaceMenu='board';
  if(!dialog){
   dialog=make('dialog');dialog.className='route127-community-board';
   dialog.setAttribute('aria-labelledby','community-board-title');
   dialog.addEventListener('close',()=>{
    if(dialog.open||returningFromBounties)return;
    renderVersion++;if(settlementReturn)settlementReturn();else mercyMenu();
   });
   dialog.addEventListener('keydown',event=>event.stopPropagation());
   document.body.append(dialog);
  }
  if(!dialog.open)dialog.showModal();
  home();
 };
 globalThis.Route127Community=Object.freeze({settlement(onReturn){showBulletinBoard(onReturn);},close(){dialog?.close();}});
 const options=TravelerPanels.options;
 TravelerPanels.options=function(...args){
  const result=options.apply(this,args);
  if(this.which!=='options'||!globalThis.Route127PvpSettlement?.active())return result;
  const panel=this.body.querySelector('.traveler-detail');
  if(!panel)return result;
  const recordsButton=this.button('Private Combat Records',()=>{
   this.close();
   const records=make('dialog');records.className='route127-community-board';
   records.setAttribute('aria-label','Private Combat Records');
   records.addEventListener('close',()=>records.remove(),{once:true});
   document.body.append(records);records.showModal();
   void privateRecords(records);
  });
  const displayMode=Array.from(panel.children).find(node=>node.textContent==='Full Graphics');
  panel.insertBefore(recordsButton,displayMode||null);
  return result;
 };
})();
