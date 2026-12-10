// These patches use the same 1000×667 coordinate grid as the directory markers.
// Unlettered patches sample nearby material from the printed floor plan.
const patches={
 1:[
  {box:[385,151,38,33],sample:[450,382]},
  {box:[580,151,38,33],sample:[450,382]},
  {box:[207,440,38,34],sample:[270,444]},
  {box:[396,288,71,17],sample:[424,262]},
  {box:[539,288,72,17],sample:[551,260]},
  {box:[458,321,84,14],sample:[455,372]},
  {box:[443,155,114,20],id:'eastescalator',label:'Escalators'},
  {box:[195,273,101,17],id:'west1-0',label:'West Storefronts 1'},
  {box:[187,367,108,19],id:'west1-1',label:'West Storefronts 2'},
  {box:[682,273,106,17],id:'east1-0',label:'East Storefronts 1'},
  {box:[681,367,108,19],id:'east1-1',label:'East Storefronts 2'},
  {box:[903,476,71,18],label:'Food Court Restrooms'},
  {box:[188,425,89,17],label:'Employee Service Corridor'},
  {box:[666,554,83,17],label:'Food Court Restrooms'},
  {box:[666,576,92,18],label:'Escalators to Second Floor'}
 ],
 2:[
  {box:[569,140,76,54],sample:[873,138]},
  {box:[382,444,35,38],sample:[310,446]},
  {box:[588,444,42,38],sample:[684,445]},
  {box:[345,332,67,17],sample:[299,320]},
  {box:[588,332,67,17],sample:[700,319]},
  {box:[731,541,111,29],sample:[855,540]},
  {box:[449,247,102,18],id:'eastescalator',label:'Escalators'},
  {box:[226,304,97,18],id:'west2-0',label:'West Storefronts 1'},
  {box:[221,441,105,17],id:'west2-1',label:'West Storefronts 2'},
  {box:[676,304,96,18],id:'east2-0',label:'East Storefronts 1'},
  {box:[669,441,105,17],id:'east2-1',label:'East Storefronts 2'},
  {box:[779,255,40,16],label:'Little Sprouts'},
  {box:[766,563,119,28],label:'Escalators to Ground Floor'}
 ]
};

export const directoryLabelBox=(floor,id)=>patches[floor].find(patch=>patch.id===id)?.box;

export function syncDirectoryArtwork(stage,floor,source){
 for(const {box:[x,y,w,h],label,sample} of patches[floor]){
  const patch=document.createElement('span');
  patch.className=label?'map-directory-label':'map-directory-patch';
  patch.setAttribute('aria-hidden','true');
  Object.assign(patch.style,{left:x/10+'%',top:y/6.67+'%',width:w/10+'%',height:h/6.67+'%'});
  if(label)patch.textContent=label;
  else{
   const [sx,sy]=sample;
   patch.style.backgroundImage='url("'+source+'")';
   patch.style.backgroundSize=(100000/w)+'% '+(66700/h)+'%';
   patch.style.backgroundPosition=(100*sx/(1000-w))+'% '+(100*sy/(667-h))+'%';
  }
  stage.append(patch);
 }
}
