// Size belongs to each restoration record, including the sections exposed by shared menus.
const groups={
 small:[
  '101','102','103','104','105','106','107','108','109','110',
  '111','112','113','114','115','116','117','118','119','120',
  '201','202','203','204','205','206','207','208','209','210',
  '211','212','213','214','215','216','217','218','219','220',
  'burger','citrus','pizza','taco','kitchen','sandwich'
 ],
 medium:[
  'restrooms1','restrooms2','service','service2','corridor2','maintenance',
  'west1-0','west1-1','east1-0','east1-1','west2-0','west2-1','east2-0','east2-1',
  'westescalator','eastescalator'
 ],
 large:[
  'atrium','balcony','entrance','food','department','supermarket','rink','cinema','arcade',
  'west1','east1','west2','east2','docks'
 ]
};
export const locationScale=Object.fromEntries(Object.entries(groups).flatMap(([size,ids])=>ids.map(id=>[id,size])));
