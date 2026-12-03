const images=new Map();
let current, planned;
export function artworkSource(source){
 return globalThis.LastLanternArtwork?.resolve(source,document.baseURI)??source;
}
export function prepare(source,priority='high'){
 source=artworkSource(source);
 if(!source)return Promise.resolve(null);
 if(images.has(source)){
  const entry=images.get(source);
  entry.image.fetchPriority=priority;
  return entry.ready;
 }
 const image=new Image();
 image.alt='';image.decoding='async';image.fetchPriority=priority;
 const entry={image,loading:true};
 entry.ready=new Promise(resolve=>{
  const settle=result=>{entry.loading=false;entry.failed=!result;image.onload=image.onerror=null;resolve(result);};
  entry.cancel=()=>{settle(null);image.removeAttribute('src');};
  image.onload=async()=>{
   try{await image.decode();}catch{}
   if(entry.loading)settle(image.naturalWidth?image:null);
  };
  image.onerror=()=>settle(null);
 });
 images.set(source,entry);
 image.src=source;
 return entry.ready;
}
export function useArtwork(source,next){
 current=artworkSource(source);planned=artworkSource(next);
 for(const [url,entry] of images){
  if(url===current||url===planned)continue;
  if(entry.loading){entry.cancel();images.delete(url);}
  else if(entry.failed||images.size>6)images.delete(url);
 }
}
