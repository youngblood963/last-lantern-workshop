import { bios } from './world.mjs?v=playtester-repairs-20261227';

// Coordinates trace the visible figures on a 900 × 506 reference of each composition.
const scenes = [
  ['tea','Tea Party',[
    ['living-doll',246,300,'101,394 119,370 162,352 144,323 145,277 165,249 195,240 211,221 243,211 273,220 298,243 314,274 304,300 327,311 304,372 340,396 363,419 356,461 338,489 303,482 294,451 278,480 250,483 233,437 176,427 131,440 99,429'],
    ['monster-under-the-bed',724,406,'618,433 630,390 655,362 691,351 716,337 763,360 796,402 824,425 809,458 779,456 749,469 715,466 696,450 677,464 644,465'],
    ['shadow-creature',111,177,'2,310 28,268 2,265 36,237 2,223 28,193 22,169 50,151 27,140 77,136 104,96 122,107 140,79 161,82 184,88 202,102 208,127 194,151 170,162 154,184 143,218 151,243 178,255 161,279 143,306 151,335 129,349 98,339 75,359 57,342 17,348 0,330'],
    ['doppelganger',819,176,'637,249 668,236 689,208 693,151 703,121 723,100 751,88 777,91 801,119 799,141 788,155 803,180 815,164 808,142 812,118 838,102 859,107 874,119 880,144 877,183 866,207 866,231 844,260 815,272 801,252 783,278 742,277 693,298 664,317 615,316'],
    ['werewolf',570,112,'454,86 475,62 489,57 499,31 531,44 553,29 582,46 609,36 610,65 599,83 571,101 603,105 626,92 665,101 684,124 696,146 674,169 661,191 647,208 633,240 603,265 574,271 557,252 549,227 581,213 580,199 572,195 557,202 535,220 501,233 501,207 489,175 470,156 448,157 433,151'],
    ['undertaker',306,121,'191,205 211,188 215,150 239,111 225,103 234,75 254,56 279,39 309,42 338,61 350,109 377,121 387,147 372,169 344,203 330,245 336,283 355,305 331,325 309,309 310,277 296,244 273,221 238,211 211,221'],
  ]],
  ['forest','Forest Picnic',[
    ['skeleton',141,157,'0,264 23,232 31,190 54,163 73,130 94,113 111,81 104,65 84,47 107,51 122,6 158,5 172,15 188,36 198,67 188,79 182,97 229,100 271,92 298,110 286,121 254,113 219,130 244,145 234,173 213,192 204,225 182,247 171,296 130,313 99,316 78,310 53,325 22,318 2,338'],
    ['zombie',348,161,'263,222 257,195 273,164 289,139 327,124 337,104 365,85 396,89 415,111 415,133 440,132 432,155 419,181 398,194 370,217 352,245 348,279 339,328 310,340 285,325 283,270'],
    ['siren',211,341,'7,409 19,379 37,352 62,338 92,325 124,310 165,296 182,268 203,240 229,224 260,228 280,243 290,266 296,300 312,331 306,374 279,388 248,395 222,419 187,428 193,443 237,461 296,484 339,505 209,505 181,493 132,477 94,455 70,443 30,445 16,432'],
    ['gargoyle',584,78,'449,144 455,104 484,47 514,21 532,47 554,34 545,14 574,30 599,22 615,9 638,0 676,8 723,41 753,81 748,113 722,78 701,104 678,125 662,118 645,140 598,137 556,129 521,143 504,154 493,134 470,129'],
    ['banshee',598,264,'489,221 495,199 518,183 517,164 541,173 564,180 592,164 628,179 646,197 651,215 674,220 684,240 683,266 674,292 686,322 688,349 676,388 683,426 650,434 625,428 603,407 594,383 569,361 563,337 540,312 530,289 557,274 573,272 559,255 530,251 511,232'],
    ['troll',795,213,'653,262 672,229 697,206 703,171 724,142 726,124 746,106 776,90 802,95 832,105 869,107 895,124 899,146 899,329 870,351 829,365 801,391 766,415 733,447 681,452 666,439 700,419 708,383 684,356 688,319 674,293 687,275'],
  ]],
  ['picnic','Garden Picnic',[
    ['witch',182,129,'5,172 47,123 92,106 123,91 91,66 69,55 93,34 110,12 135,17 164,43 195,43 218,36 264,35 296,38 298,58 275,94 246,110 275,116 269,143 292,155 312,174 330,216 313,242 305,280 279,314 241,305 236,268 213,226 181,217 149,188 111,182 81,191 58,213 28,222'],
    ['spider-creature',410,130,'263,172 270,134 284,106 302,83 318,68 344,46 363,47 364,69 390,56 424,61 451,78 463,98 477,83 496,94 522,132 546,174 535,188 516,163 501,148 478,151 464,189 473,219 454,226 433,209 399,203 376,204 350,212 331,216 320,189 309,173 308,143 324,119 339,102 345,78 321,94 307,117 294,145 291,165'],
    ['living-scarecrow',567,273,'464,329 463,307 492,268 484,257 508,227 518,203 541,180 550,149 577,145 603,163 624,164 663,147 678,155 648,174 643,197 637,219 651,234 666,256 673,293 666,329 663,366 642,394 614,420 602,446 525,451 507,433 523,414 532,388 505,372 479,354'],
    ['medusa',145,307,'0,369 20,323 9,296 31,276 22,251 41,219 70,208 85,194 111,193 137,178 160,187 153,206 175,208 187,222 209,216 221,231 207,245 222,258 241,270 247,288 223,299 222,319 245,308 266,315 279,341 286,373 314,399 291,428 253,435 231,440 216,466 191,473 168,448 130,444 103,429 84,411 58,385 24,386'],
    ['living-machine',802,287,'692,257 707,232 727,215 737,230 748,252 769,246 774,228 758,214 750,191 762,170 788,148 817,134 835,141 864,167 860,199 874,209 897,197 900,367 888,383 850,401 813,423 800,453 751,460 712,446 690,448 650,467 626,453 641,426 652,390 651,360 670,343 674,315 695,292 715,293 725,276 708,281'],
    ['the-hollow-stag',669,98,'512,42 528,19 539,26 539,10 554,0 553,27 568,21 579,0 592,5 579,39 596,57 607,41 615,14 629,0 647,0 632,19 646,16 657,0 679,0 666,25 708,20 731,24 761,15 795,27 828,45 857,66 899,106 899,199 878,190 860,181 867,168 847,143 819,129 798,139 776,146 761,169 746,174 723,224 682,238 673,221 689,187 696,161 680,155 659,170 630,164 607,158 592,147 581,119 585,92 569,71 538,58'],
  ]],
  ['meadow','Enchanted Meadow',[
    ['marionettist',146,136,'4,271 32,230 38,186 50,153 77,112 103,101 120,72 108,66 119,48 148,48 160,24 183,11 223,18 241,28 230,54 227,78 234,96 210,101 194,94 198,126 225,133 247,104 269,92 287,97 297,117 282,146 259,165 280,185 283,210 317,242 313,252 279,235 295,270 272,301 260,333 245,335 224,305 183,296 135,316 111,335 102,366 64,361 49,343 29,338 11,324'],
    ['living-slime',181,376,'43,394 63,373 89,367 104,349 122,338 143,312 174,302 209,297 234,307 250,330 264,357 267,377 292,397 282,417 319,433 288,439 265,437 237,424 216,412 187,411 168,422 143,410 110,407 91,397 64,406'],
    ['vampire',391,128,'279,174 303,149 313,114 300,80 324,101 342,99 335,80 343,59 362,45 390,40 408,52 422,85 450,76 446,115 465,140 477,108 474,96 469,79 483,64 488,84 497,111 509,135 505,157 531,144 551,152 580,188 590,214 562,212 543,201 521,197 499,214 477,234 461,237 447,216 409,199 383,195 355,208 335,228 325,258 307,268 307,245 284,225'],
    ['abomination',749,168,'603,216 635,193 655,152 682,138 681,110 691,91 714,78 752,81 773,97 784,114 818,118 851,129 877,157 900,180 900,286 877,271 850,267 819,276 791,293 758,315 731,309 713,293 681,275 648,259 637,244 615,235'],
    ['ghost',628,74,'506,144 523,123 515,100 526,81 543,65 524,63 513,56 540,45 564,48 581,29 590,12 618,3 649,11 673,29 703,36 725,28 754,22 779,20 794,37 774,47 773,37 749,38 732,64 713,75 689,84 680,108 665,125 651,149 628,160 603,184 577,184 557,158 539,147 529,142'],
    ['hellhound',677,353,'503,269 517,253 524,227 513,211 524,200 547,206 567,217 591,189 607,204 614,235 633,249 658,257 703,254 697,278 717,299 741,313 775,316 813,324 845,335 874,358 894,388 900,414 885,441 853,457 815,466 802,486 816,505 705,505 682,493 683,476 711,453 748,440 744,424 710,407 683,431 666,457 623,463 585,444 580,433 553,434 522,419 512,399 528,379 545,358 555,341 549,314 529,291'],
  ]],
];

export function showCollection({state,page,el,button,image,art,openPanel,sanctuary,openHide,onDiscover = () => {},signatureRecording,toggleSignatureVoice,voiceEnabled}) {
  const [artId,title,figures] = scenes[page];
  const display = el('div','collection');
  display.append(image(art(artId),null,title));
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 900 506');
  svg.setAttribute('preserveAspectRatio','none');
  svg.setAttribute('aria-hidden','true');
  svg.classList.add('mask');
  for (const [id,x,y,points] of figures) {
    const known = state.found.includes(id);
    if (!known) {
      const mask = document.createElementNS(svg.namespaceURI,'polygon');
      mask.setAttribute('points',points);
      mask.setAttribute('fill','#000');
      mask.dataset.mask = id;
      svg.append(mask);
    }
    const marker = known ? button(bios[id][0],() => discover(id),'collectible') : el('span','collectible locked','???');
    if (!known) marker.setAttribute('aria-label','Undiscovered creature');
    marker.style.left = `${x/9}%`;
    marker.style.top = `${y/5.06}%`;
    display.append(marker);
  }
  if (page === 0) {
    const known = state.found.includes('mumbles');
    const portrait = image(art('mumbles'),`sanctuary-mumbles${known ? '' : ' unrecruited'}`,'');
    portrait.setAttribute('aria-hidden','true');
    const marker = known ? button('Mumbles',() => discover('mumbles'),'collectible') : el('span','collectible locked','???');
    if (!known) marker.setAttribute('aria-label','Undiscovered creature');
    marker.style.left = '61%';
    marker.style.top = '76%';
    if (known && state.tutorial) marker.classList.add('tutorial-focus');
    display.append(portrait,marker);
  }
  display.prepend(svg);
  const tabs = el('nav');
  tabs.setAttribute('aria-label','Sanctuary scenes');
  for (const [,name] of scenes) {
    const index = tabs.children.length;
    const tab = button(name,() => sanctuary(index));
    tab.setAttribute('aria-pressed',String(page === index));
    tabs.append(tab);
  }
  if(openHide)tabs.append(button("Lottie's Hide-and-Seek",openHide,'hide-unlock-button'));
  openPanel('Sanctuary',tabs,display);
  function discover(id) {
    if(!state.found.includes(id))return;
    onDiscover(id);
    const [name,artId,ability,description,story,likes,dislikes,location,quote] = bios[id];
    const bio = el('div','bio');
    const details = el('div');
    for (const [label,value] of [['Ability',`${ability} · ${description}`],['Likes',likes],['Dislikes',dislikes],['Discovered',location]]) {
      const p = el('p');
      p.append(el('strong',null,`${label} · `),value);
      details.append(p);
    }
    details.prepend(el('p',null,story));
    details.append(el('blockquote',null,`“${quote}”`));
    const portrait=el('div','bio-portrait');
    portrait.append(image(art(artId),null,name));
    const recording=signatureRecording(id);
    if(recording){
      const speak=button('',()=>toggleSignatureVoice(id,state.found,update),'sanctuary-speaker');
      speak.type='button';
      const icon=document.createElementNS(svg.namespaceURI,'svg');
      icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');
      const path=document.createElementNS(svg.namespaceURI,'path');
      path.setAttribute('d','M3 9h4l5-4v14l-5-4H3z M15 9a4 4 0 0 1 0 6 M18 6a8 8 0 0 1 0 12');
      path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');
      path.setAttribute('stroke-width','1.8');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');
      icon.append(path);speak.append(icon);
      speak.disabled=!voiceEnabled();
      function update(playing){
        const label=`${playing?'Stop':'Play'} ${name}'s signature recording`;
        speak.setAttribute('aria-pressed',String(playing));
        speak.setAttribute('aria-label',label);
        speak.title=speak.disabled?'Voice is disabled in Options':label;
      }
      update(false);portrait.append(speak);const wait=el('p','signature-wait');wait.setAttribute('role','status');portrait.append(wait);
    }
    bio.append(portrait,details);
    openPanel(name,bio,button('Back to Sanctuary',() => sanctuary(page)));
  }
}

