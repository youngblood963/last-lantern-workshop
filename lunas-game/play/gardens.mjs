const obj=(name,accept,anchor,why)=>({name,accept,anchor,why});
export const GARDEN_WORDS={
 WARM:{label:'WARM',effect:'Holds a gentle, living warmth.'},
 MOIST:{label:'MOIST',effect:'Retains a little life-giving moisture.'},
 POROUS:{label:'POROUS',effect:'Lets water pass through its material.'},
 TRANSPARENT:{label:'TRANSPARENT',effect:'Lets light pass through clearly.'},
 REFLECTIVE:{label:'REFLECTIVE',effect:'Returns incoming light from its surface.'},
 FRAGRANT:{label:'FRAGRANT',effect:'Releases a sweet scent.'},
 BLOOMING:{label:'BLOOMING',effect:'Opens the living flower.'}
};
export const GARDENS=[
 {id:'WBW-05',name:'The Glasshouse of Small Beginnings',goal:'Help the vine find its way up the trellis.',objects:{
 sunstone:obj('Sunstone',['WARM'],[19,66,21,20],'This stone retains warmth.'),
 moss:obj('Moss pad',['MOIST'],[35,82,19,18],'Moss can retain moisture.'),
 bed:obj('Climbing bed',['WARM','MOIST'],[59,77,25,24],'The seedling bed can hold warmth and moisture together.'),
 trellis:obj('Trellis and upper door',[],[76,37,28,46],'A sturdy fixed frame stands beneath the elevated door.')},initial:{WARM:'sunstone',MOIST:'moss'}},
 {id:'WBW-06',name:'The Garden of Rain',goal:'Guide the rain into the earth and cross the path.',objects:{
 vessel:obj('Sealed watering vessel',['WATERTIGHT'],[15,69,18,24],'A watering vessel can hold water without leaking.'),
 stone:obj('Garden sponge stone',['POROUS'],[28,85,19,20],'The garden stone can absorb water.'),
 trough:obj('Diversion trough',['WATERTIGHT','POROUS'],[41,44,25,25],'The conduit can seal or admit water, but not both.'),
 basin:obj('Planting basin',['WATERTIGHT','POROUS'],[68,35,30,26],'The soil can seal or admit water, but not both.'),
 sluice:obj('Sluice lever',[],[15,36,16,26],'The lever directs the water either over the path or toward the basin.'),
 path:obj('Stepping path',[],[75,72,33,30],'The stepping path leads to the mirror court.'),
 ledge:obj('Maintenance return ledge',[],[85,50,22,16],'A narrow maintenance ledge is reachable only from the far side.')},initial:{WATERTIGHT:'vessel',POROUS:'stone'}},
 {id:'WBW-07',name:'The Garden of Mirrors',goal:'Guide light through the court to the receiver.',objects:{
 crystal:obj('Crystal',['LUMINOUS'],[13,77,16,24],'The crystal can emit light.'),
 sample:obj('Glass sample',['TRANSPARENT'],[29,82,17,20],'The sample can transmit light.'),
 plate:obj('Metal plate',['REFLECTIVE'],[45,82,18,20],'Polished metal can reflect light.'),
 lamp:obj('Lamp',['LUMINOUS'],[14,39,19,29],'The lamp directs its emission toward the shutter.'),
 shutter:obj('Glass shutter',['TRANSPARENT'],[36,39,15,36],'Clear glass allows a beam to pass.'),
 mirror:obj('Pivoting mirror',['REFLECTIVE'],[62,38,20,33],'A reflective pivoting mirror can redirect a beam.'),
 receiver:obj('Receiver and garden door',[],[87,22,21,36],'The brass receiver opens the door only when reached by light.')},initial:{LUMINOUS:'crystal',TRANSPARENT:'sample',REFLECTIVE:'plate'}},
 {id:'WBW-08',name:'The Orchard of Lantern Moths',goal:'Restore the relationship between the light, flowers and moths.',objects:{
 crystal:obj('Twilight crystal',['LUMINOUS'],[14,67,17,26],'This crystal emits light.'),
 herbs:obj('Herb bundle',['FRAGRANT'],[31,81,19,20],'Herbs can release scent.'),
 pot:obj('Potted blossom',['BLOOMING'],[47,81,17,24],'The potted plant can open its flowers.'),
 lantern:obj('Hanging lantern',['LUMINOUS'],[63,27,18,28],'The lantern brings light to the nearby orchard blossom.'),
 blossom:obj('Orchard blossom',['FRAGRANT','BLOOMING'],[76,58,25,35],'The living blossom can open and release scent.'),
 moths:obj('Lantern moths',[],[22,35,26,23],'These moths seek illuminated open flowers with a strong scent.'),
 seed:obj('New seed',[],[87,81,15,18],'A seed is an ordinary physical result of pollination, not a magical word.')},initial:{LUMINOUS:'crystal',FRAGRANT:'herbs',BLOOMING:'pot'}}
];
export const warmBed=s=>s.owners.WARM==='bed'&&s.owners.MOIST==='bed';
export const dryPath=s=>s.owners.WATERTIGHT==='trough'&&s.owners.POROUS==='basin'&&s.sluice==='basin';
export const beam=s=>s.owners.LUMINOUS==='lamp'&&s.owners.TRANSPARENT==='shutter'&&s.owners.REFLECTIVE==='mirror'&&s.aligned;
export const orchardReady=s=>s.owners.LUMINOUS==='lantern'&&s.owners.FRAGRANT==='blossom'&&s.owners.BLOOMING==='blossom';
export const REFLECTION='A flower alone may have a name. A lantern alone may have a light. But when the light finds the flower, and the flower calls to the wings, something begins that none of them could have been alone. Meaning grows between things.';
const has=(s,id,w)=>s.owners[w]===id;
export function gardenDescribe(i,s,id){
 const t=(w,a,b)=>has(s,id,w)?a:b;
 if(i===4)return {sunstone:t('WARM','The sunstone radiates gentle warmth.','The sunstone feels cool.'),moss:t('MOIST','The moss glistens with moisture.','The moss is pale and dry.'),bed:(has(s,'bed','WARM')?'The soil is warm. ':'The soil is cold. ')+(has(s,'bed','MOIST')?'The soil is moist. ':'The soil is dry. ')+(s.grown?'A sturdy living vine reaches the upper door.':'A little seedling rests below the trellis.'),trellis:s.grown?'A sturdy vine winds up to the upper door.':'The bare trellis reaches toward an elevated door.'}[id];
 if(i===5)return {vessel:t('WATERTIGHT','Water stays within the vessel.','A harmless trickle leaks from the vessel.'),stone:t('POROUS','The stone absorbs water.','The stone is smooth and shedding rain.'),trough:t('WATERTIGHT','The trough carries water without leaks.','Water leaks through the trough.'),basin:t('POROUS','Water soaks into the soil.','Water pools on the compact surface.'),sluice:s.sluice==='basin'?'The lever directs water toward the basin.':'The lever diverts rain across the walkway.',path:dryPath(s)?'The stepping stones are dry and stable.':'Rain floods the stepping stones.',ledge:'A narrow, dry maintenance ledge leads back to the near side.'}[id];
 if(i===6)return {crystal:t('LUMINOUS','The crystal shines.','The crystal is dark.'),sample:t('TRANSPARENT','The glass is clear.','The glass is cloudy.'),plate:t('REFLECTIVE','The plate reflects the surroundings.','The plate is dull.'),lamp:t('LUMINOUS','A bright beam reaches toward the shutter.','The lamp is dark.'),shutter:t('TRANSPARENT','The shutter is transparent.','The shutter blocks light.'),mirror:(has(s,'mirror','REFLECTIVE')?'The mirror reflects light. ':'The mirror is tarnished. ')+(s.aligned?'It points toward the receiver.':'It points toward the empty wall.'),receiver:beam(s)?'The light reaches the receiver; the door is open.':!has(s,'lamp','LUMINOUS')?'No light leaves the lamp.':!has(s,'shutter','TRANSPARENT')?'The shutter obstructs the beam.':!has(s,'mirror','REFLECTIVE')?'The tarnished mirror cannot reflect light.':'The beam is directed away from the receiver.'}[id];
 return {crystal:t('LUMINOUS','The crystal gives off light.','The crystal is dark.'),herbs:t('FRAGRANT','The bundle smells sweet.','The herbs have no scent.'),pot:t('BLOOMING','The potted flower is open.','The potted flower has returned to bud.'),lantern:t('LUMINOUS','The lantern lights the nearby blossom.','The lantern is unlit.'),blossom:(has(s,'blossom','BLOOMING')?'Flowers are open. ':'The blossoms are closed buds. ')+(has(s,'blossom','FRAGRANT')?'A sweet fragrance fills the air. ':'The branches give off no scent. ')+(s.pollinated?'A small seed has formed.':''),moths:s.pollinated?'The moths have pollinated the flower.':orchardReady(s)?'The moths stir near the bright, fragrant flowers.':'The moths rest by the trees, seeking light, open flowers and fragrance.',seed:'A little seed lies beneath the pollinated flower.'}[id];
}
