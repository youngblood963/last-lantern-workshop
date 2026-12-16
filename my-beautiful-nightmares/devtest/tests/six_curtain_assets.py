"""Check exact resting art, transparent animation dimensions and limited localized motion."""
from pathlib import Path
from PIL import Image, ImageChops
ART=Path(__file__).resolve().parents[1]/'art'
CASES=[
 ('doll','curtain-doll-blink',(208,31,271,88),2),
 ('bed-monster','curtain-bed-claws',(287,276,466,382),2),
 ('farm-spider','curtain-spider-twitch',(253,147,336,291),2),
 ('farm-medusa','curtain-medusa-tongue',(159,0,260,56),2),
 ('five-machine','curtain-machine-furnace',(378,217,474,296),4),
 ('six-abomination','curtain-abomination-blink',(460,133,650,287),2),
]
def composite(im):
 return Image.alpha_composite(Image.new('RGBA',im.size,'#211727'),im).convert('RGB')
for still,motion,region,min_frames in CASES:
 with Image.open(ART/f'{still}.webp') as original,Image.open(ART/f'{motion}.webp') as anim:
  source=original.convert('RGBA');reference=composite(source)
  assert anim.size==source.size and anim.n_frames>=min_frames and anim.info['loop']==0,motion
  total=0; changed=False
  for i in range(anim.n_frames):
   anim.seek(i); frame=anim.convert('RGBA');total+=anim.info['duration']
   assert frame.getbbox()==source.getbbox(),(motion,'alpha bounding box')
   diff=ImageChops.difference(composite(frame),reference)
   bounds=diff.getbbox()
   if i==0:
    assert bounds is None,(motion,'resting art altered',bounds)
   elif bounds:
    changed=True
    assert bounds[0]>=region[0] and bounds[1]>=region[1] and bounds[2]<=region[2] and bounds[3]<=region[3],(motion,bounds,region)
  assert changed and total<3650,motion
  print(motion,anim.n_frames,'frames,',total,'ms loop, exact resting artwork and localized motion')
