import {hotspots,artworkPath} from './navigation-art.mjs';

const preferenceKey='llw.neon-in-the-snow.navigation';

export function navigationPreference(storage){
 try{return storage.getItem(preferenceKey)==='classic'?'classic':'point';}
 catch{return 'point';}
}

export function storeNavigationPreference(storage,value){
 try{storage.setItem(preferenceKey,value);return true;}
 catch{return false;}
}

export function sceneNavigation({layer,fallback,source,classic,actions,button}){
 layer.replaceChildren();
 const exits=fallback.querySelector('div');
 exits.replaceChildren();
 fallback.hidden=true;
 fallback.open=false;
 const view=source&&hotspots.get(artworkPath(source));
 return (id,title,action,{label=title,detail,sign}={})=>{
  if(sign){
   const signButton=button('',action,layer);
   signButton.className='restroom-sign';
   signButton.setAttribute('aria-label',detail?label+' sign · '+detail:label+' sign');
   signButton.style.setProperty('--sign-image','url('+JSON.stringify(sign)+')');
  }
  if(classic)return button(title,action,actions);
  const position=view?.[id];
  const backup=button(title,action,exits);
  fallback.hidden=false;
  if(!position)return backup;
  backup.dataset.artExit='';
  const [x,y,w,h,direction='↗']=position;
  const hotspot=button('',action,layer);
  hotspot.className='scene-hotspot';
  hotspot.setAttribute('aria-label',detail?label+' · '+detail:label);
  for(const [property,value] of Object.entries({left:x,top:y,width:w,height:h})){
   hotspot.style.setProperty('--'+property,value+'%');
  }
  const marker=document.createElement('span');
  marker.className='hotspot-marker';
  marker.setAttribute('aria-hidden','true');
  const arrow=document.createElement('span');
  arrow.className='hotspot-arrow';
  arrow.textContent=direction;
  marker.append(arrow,document.createTextNode(' '+label));
  hotspot.append(marker);
  return hotspot;
 };
}
