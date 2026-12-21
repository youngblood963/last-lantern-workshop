from pathlib import Path
import json
from playwright.sync_api import sync_playwright
root=Path('lunas-game/adventure-lab')
fixture=json.loads(Path('lunas-game/devtest/chapter-five-preflight.json').read_text())
with sync_playwright() as pw:
 browser=pw.chromium.launch(args=['--no-sandbox'])
 for width,height,mobile in [(1440,900,False),(390,844,True)]:
  page=browser.new_page(viewport={'width':width,'height':height},is_mobile=mobile,has_touch=mobile)
  page.add_script_tag(content="globalThis.AdventurePackages=[];")
  for name in ['engine.js','wintermere.js']:page.add_script_tag(path=str(root/name))
  if mobile:
   cdp=page.context.new_cdp_session(page);cdp.send('Emulation.setCPUThrottlingRate',{'rate':4})
  summary=page.evaluate("""z=>{const E=AdventureEngine,d=E.appendChapter(AdventurePackages[0],z);const times=[];let g;for(let i=0;i<20;i++){let start=performance.now();const errors=E.validate(d).filter(x=>x.level==='error'||x.code==='analysis-limit'||x.code==='bedtime-limit');if(errors.length)throw Error(JSON.stringify(errors));g=E.autoGraph(d);times.push(performance.now()-start);}const counts=[];for(let i=0;i<100;i++){let s=E.initial(d);while(!E.chapterTerminal(d,E.map(d).get(s.passage))){if(!E.canFinish(d,s,g))throw Error('No finish');s=E.advance(d,s,E.autoSelect(d,s,g));}if(s.passage!=='C05-P14'||Object.values(s.flags).filter(Boolean).length!==12)throw Error('Bad checkpoint');counts.push(s.history);}return {states:g.states.size,cycles:g.cycle,truncated:g.truncated,p95Ms:times.sort((a,b)=>a-b)[18],routes:counts.length,maxHistory:Math.max(...counts)};}""",fixture)
  assert summary['states']==182 and not summary['cycles'] and not summary['truncated'] and summary['routes']==100 and summary['maxHistory']==51 and summary['p95Ms']<1000,summary
  print(f'{width}px {"4x CPU throttle" if mobile else "normal CPU"}: {summary}',flush=True)
  page.close()
 browser.close()
