import {recordGameEvent} from './game-telemetry.mjs';
import {beginWomanDeparture,mountWomanDeparture} from './farm-woman-departure.mjs?v=playtester-repairs-20261227';
import {mountFinalPolish,finalAmbientChoice} from './final-environment-polish.mjs?v=final-playtest-1';
import {createStreetGust} from './street-gust.mjs?v=1';
import {beginSiblingDeparture,cancelSiblingDeparture,mountSiblingDeparture} from './sibling-departure.mjs?v=final-1';
import {mountRoundFour,assetHref,resetAmbientClock,createRoomAmbience,createBirdScheduler} from './round-four-ambient.mjs?v=final-playtest-1';
import {mountApprovedAmbient} from './approved-ambient.mjs?v=round3-private';
import {beginDeparture,cancelDeparture,mountDeparture} from './workshop-departure.mjs?v=1';
import {ordinaryDialogue,dialogueBlocks,interactionView,retireOrdinaryDialogue} from './dialogue-flow.mjs?v=dialogue-flow-1';
import {navigationPreference,setNavigationPreference,navigationOpacity} from './navigation-preference.mjs?v=spectral-1';
import {center,spectralClickBounds,spectralRevealBounds,fitNavigationBounds,nearestReveal,resolvedNavigationHit} from './navigation-geometry.mjs?v=spectral-1';
import {motionPreference,setMotionPreference,initializeMotionPreference} from './motion-preference.mjs';
import {environmentalMotions,phaseWalkEffect} from './environmental-motion.mjs?v=layered-2';
import {abilityFeedback,inventoryFeedback} from './ability-feedback.mjs';
import {achievements,futureAchievements,hideAchievements,readAchievements,mergeAchievements,completionEvidence,alternateProbe,alternateDialogue,alternateInventory} from './achievements.mjs?v=final-playtest-1';
import {interactionBounds,navigationBounds,interactionClip} from "./interaction-geometry.mjs?v=final-polish-review-1";
import {interactionHighlightsEnabled, setInteractionHighlightsEnabled, interactionHighlightsActive} from "./highlight-preference.mjs?v=highlight-preference-1";
import {sceneryTargets} from "./environmental-interactions.mjs?v=final-playtest-1";
import {newCampaignTutorial,chapterOneStart,nextCampaignChapter,prepareNextChapter} from './campaign.mjs?v=playtester-repairs-20261227';
import { chapterIllustration, musicIllustration } from './chapter-illustrations.mjs?v=chapter-art-1';
import { groups, rosterIds, readProfile, mergeProfile, chapterCount, replayOptions, makeReplay, replayAllowsRoom, roomChapter, curtainCards, earnedDiscoveries, sanctuaryDiscoveries } from './postgame.mjs?v=playtester-repairs-20261227';
import { epiloguePages, epilogueState, showEpiloguePage, nextEpiloguePage } from './epilogue.mjs?v=look-closer-1';
import { castleLocations, canStartChapterSix, startChapterSix, forgePlaqueBounds, castleCharacterSprites, castleFlowerCinematic, castleExitAllowed, castleSceneArt, castleFootprints, castleSceneProps, castleTargetSpecs, applyCastleInventoryAbility, castle, storageDark } from './chapter-six.mjs?v=final-polish-review-1';
import { advanceSlime, applyWorkshopInventoryAbility, gearboxParts, installGearboxPart, chapterFiveMonsters, chapterFiveRooms, openWorkshopContainer,
  startChapterFive, workshop, workshopBounds, workshopExitAllowed, workshopExits, workshopLocations,
  workshopTargets } from './chapter-five.mjs?v=final-playtest-1';
import { assetPath } from './asset-path.mjs';
import { renderWorkshop } from './render-workshop.mjs?v=final-playtest-1';
import { clearDialogueVoice, setVoiceEnabled, voiceVolume, setVoiceVolume, syncDialogueVoice, voiceEnabled, suspendVoiceForSanctuary, stopSignatureVoice, signatureRecording, toggleSignatureVoice, dialogueVoiceActive, dialogueVoiceStatus, abortDialogueVoice, dialogueVoiceProgress, forgetDialogueVoice } from './voice.mjs?v=playtester-repairs-20261227';
import { interactionHighlight, highlightMasks } from './interaction-highlights.mjs?v=final-playtest-1';
import { playEffect, stopActiveEffects, deferredEffect, selectSoundtrack, prepareEpilogueSoundtrack, setMusicEnabled, musicEnabled, setEffectsEnabled, soundEnabled, effectVolume, setEffectVolume, unlockSound, availableMusicLibraryTracks, hideSeekLibraryTrack, musicVolume, setMusicVolume, enterMusicLibrary, fadeCampaignSoundtrack } from './audio.mjs?v=final-audio-audit-1';
import { playEnvironmentalEffect, stopEnvironmentalEffect, lateCueSnapshot, lateInteractionCue } from './environment-sfx.mjs?v=final-audio-audit-1';
import { manualSlots, getSave, putSave, deleteSave, unlockMumbles, applyTutorialReward } from './saves.mjs?v=playtester-repairs-20261227';
import { speak, rooms, items, bios, mainIds, chapters, chapterLabel, newGame, opening, combine, combinationPlan, advance, travel, inspect, interaction, visibleTarget, porchOpen, hint } from './world.mjs?v=playtester-repairs-20261227';
import { hellhoundBark } from './signature-audio.mjs?v=final-playtest-1';
import { showCollection } from './sanctuary.mjs?v=playtester-repairs-20261227';
import { unlockHideSeek } from './hide-seek.mjs?v=hide-dialogue-unified-1';
import { openHideSeek } from './hide-seek-ui.mjs?v=hide-dialogue-unified-1';
import { itemArt, loadoutEntries } from './loadout.mjs?v=playtester-repairs-20261227';
import { actions, dollShelf, exits, shadows } from './scene-layout.mjs?v=street-porch-arrow-1';
import { tutorialTitle, study, lessons, newTutorial, studyTargets, studyExit, tutorialInteraction,
  examineTutorial, tutorialHint, bellCombined, visitedMumbles, exitStudy, tutorialHighlight } from './tutorial.mjs?v=playtester-repairs-20261227';
import { chapterTwoRooms, chapterTwoExits, chapterTwoTargets, chapterTwoMonsters, cemetery,
  chapterTwoExitAllowed, cottageSideExits, chapterOneDepartureReady, requestChapterOneDeparture, enterChapterTwoRoom, teddyBounds, teddyAtCottage } from './chapter-two.mjs?v=final-playtest-1';

import { chapterThreeRooms, chapterThreeTargets, chapterThreeExits, chapterThreeMonsters,
  cathedral, cathedralPlacement, bubblesActive } from './chapter-three.mjs?v=final-polish-review-1';

import { chapterFourRooms, chapterFourMonsters, farm, farmExits, farmTargets, farmTargetBounds,
  startChapterFour, farmExitAllowed, closeCrowSight } from './chapter-four.mjs?v=playtester-repairs-20261227';
import { towerClueVisible, createTowerCue, towerWindowBounds } from './farm-tower-cue.mjs?v=playtester-repairs-20261227';
import { farmBackground, renderFarm } from './render-farm.mjs?v=playtester-repairs-20261227';

const $ = id => document.getElementById(id);
const stage = $('stage');
let navigationVisibility=navigationPreference();
let navigationPointer=null,navigationFocus=null;
let navigationRoutes=[];
const panel = $('panel');
const art = name => assetPath(`./art/${name}.webp`);
let state = newGame();
let profile=readProfile();
let replay=null,replayOrigin=null;
let hideActive=null;
let achievementProfile=readAchievements(),replaySeed=new Set();
const achievementQueue=[];
let achievementToast=null,achievementElapsed=0,achievementTick=0;
function awardAchievements(evidence={},quiet=false){
  const result=mergeAchievements(achievementProfile,evidence,rosterIds);
  achievementProfile=result.profile;
  if(!quiet)achievementQueue.push(...result.newly);
}
function trackAchievements(quiet=false){
  if(replayOrigin===8)return;
  const found=earnedDiscoveries(state.found,replaySeed);
  awardAchievements({found,earned:completionEvidence(state,{replay:replayOrigin}),
    recruited:Boolean(state.tutorial&&state.found.includes('mumbles'))},quiet);
  eligibleHide();
}
function backfillAchievements(){
  const earned=profile.unlocked?['chapter-1','chapter-2','chapter-3','chapter-4','chapter-5','chapter-6','epilogue']:[];
  const ids=[...profile.found];
  let recruited=false;
  for(const slot of ['auto',...Array.from({length:manualSlots},(_,i)=>i+1)]){
    const saved=getSave(slot)?.progress;
    if(!saved)continue;
    ids.push(...saved.found);
    earned.push(...completionEvidence(saved,{legacy:true}));
    recruited ||= Boolean(saved.tutorial&&saved.found.includes('mumbles'));
  }
  awardAchievements({found:ids,earned,recruited},true);
}
function achievementArtwork(a){
  const frame=el('div','achievement-art');
  if(a.art){
    const img=image(art(a.art),'achievement-image','');
    img.style.objectPosition=a.position;img.loading='lazy';if(a.art.startsWith('item-'))frame.classList.add('achievement-item');frame.append(img);
    if(a.icon){const icon=image(art(a.icon),'achievement-image achievement-emblem','');icon.loading='lazy';frame.classList.add('achievement-composed');frame.append(icon);}
  }else frame.append(el('span','achievement-mystery','?'));
  return frame;
}
function showAchievements(){
  const fromTitle=$('game').hidden;
  const list=el('div','achievement-gallery');
  const unlockedHide=eligibleHide().unlocked;
  const availableAchievements=unlockedHide?[...achievements,...hideAchievements]:achievements;
  const total=availableAchievements.length;
  const count=availableAchievements.filter(a=>achievementProfile.earned.includes(a.id)).length;
  const summary=el('div','achievement-summary');
  const meter=el('progress');meter.max=total;meter.value=count;meter.setAttribute('aria-label','Achievement completion');
  summary.append(el('p',null,count+' / '+total+' unlocked · '+Math.round(100*count/total)+'%'),meter);
  for(const a of unlockedHide?availableAchievements:[...achievements,futureAchievements[0]]){
    const available=unlockedHide||a.id!=='hide-unlock',unlocked=available&&achievementProfile.earned.includes(a.id);
    const card=el('article','achievement-card '+(unlocked?'earned':'locked'));
    card.dataset.achievement=a.id;
    const copy=el('div','achievement-copy');
    copy.append(el('h3',null,a.secret&&!unlocked?'???':a.title));
    if(a.secret&&!unlocked)copy.append(el('p',null,'???'));else if(a.description)copy.append(el('p',null,a.description));
    copy.append(el('small','achievement-status',available?(unlocked?'Unlocked':'Locked'):'Locked'));
    card.append(achievementArtwork(a.secret&&!unlocked?{...a,art:'',icon:null}:a),copy);list.append(card);
  }
  openPanel('Achievements',summary,list,button(fromTitle?'Back to Main Menu':'Back to Options',fromTitle?()=>panel.close():options));
  panel.classList.add('achievement-panel');
}
function safeAchievementNotification(){
  return !hideActive&&!document.hidden&&!panel.open&&!campaignHandoff&&
    (!$('title-screen').hidden||(!$('game').hidden&&!state.dialogue&&!abilityPlayback&&!spriteTransition&&!state.finished&&!state.story.castle?.homecoming&&!(state.chapter===1&&state.story.endingReady)&&!selection&&completionTimer===null&&!stage.querySelector('.encounter-departure,.siren-dive,.farm-fade-to-black')));
}
function tickAchievements(){
  const now=performance.now(),delta=Math.min(250,now-achievementTick);achievementTick=now;
  const safe=safeAchievementNotification();
  if(!safe){if(achievementToast)achievementToast.hidden=true;return;}
  if(achievementToast){
    achievementToast.hidden=false;achievementElapsed+=delta;
    if(achievementElapsed>=3600){achievementToast.remove();achievementToast=null;}
    else achievementToast.classList.toggle('achievement-fade',achievementElapsed>=3250);
    return;
  }
  if(eligibleHide().unlocked&&!hideUnlockAcknowledged){
    hideUnlockAcknowledged=true;
    openPanel('Easter Egg Unlocked!',el('p',null,'Something special is waiting for you in the Sanctuary.'),button('OK',()=>{try{localStorage.setItem('llw-mbn-hide-notified','1');}catch{}panel.close();}));
    return;
  }
  const id=achievementQueue.shift();if(!id)return;
  const a=[...achievements,...hideAchievements].find(a=>a.id===id);if(!a)return;
  const toast=el('aside','achievement-toast');
  toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');
  const copy=el('div');copy.append(el('small',null,'Achievement Unlocked'),el('strong',null,a.title));
  toast.append(achievementArtwork(a),copy);document.body.append(toast);
  achievementToast=toast;achievementElapsed=0;
}

let libraryAudio=null;
let curtainTimer,curtainKey=null,curtainState=null;
function registerDiscoveries(){profile=mergeProfile(profile,earnedDiscoveries(state.found,replaySeed));}
function updateProfileFromSaves(){
  const ids=[];
  for(const slot of ['auto',...Array.from({length:manualSlots},(_,i)=>i+1)])ids.push(...(getSave(slot)?.progress.found??[]));
  profile=mergeProfile(profile,ids);
}
function clearCurtain(){clearTimeout(curtainTimer);curtainTimer=null;curtainKey=null;curtainState=null;}
function stopLibrary(){if(!libraryAudio)return;libraryAudio.pause();libraryAudio.removeAttribute('src');libraryAudio.load();libraryAudio=null;selectSoundtrack('title');}
function illustratedChapter(n, label, selectable=false){
  const figure=el(selectable?'span':'figure','chapter-illustration');
  const img=image(art(chapterIllustration(n)),'chapter-illustration-image','');
  img.width=1600;img.height=900;img.decoding='async';
  const caption=el(selectable?'span':'figcaption','chapter-illustration-caption',label);
  figure.append(img,caption);
  return figure;
}
function chapterSelection(){
  if(!profile.unlocked)return;
  const list=el('div','replay-list');
  replayOptions.forEach((name,n)=>{
    const label=n<=6?name+' · '+chapterCount(profile,n)+' / '+groups[n].length:name;
    const choice=button(label,()=>startReplay(n),n<=6?'chapter-select-card':null);
    if(n<=6){
      choice.textContent='';
      choice.setAttribute('aria-label',label);
      const card=illustratedChapter(n,name,true);
      card.firstChild.loading='lazy';
      card.lastChild.append(el('small','chapter-discovery-count',chapterCount(profile,n)+' / '+groups[n].length));
      choice.append(card);
    }
    list.append(choice);
  });
  openPanel('Chapter Selection',list,button('Back to Main Menu',titleScreen));
}
function startReplay(n){
  if(!profile.unlocked)return;
  replay=replayOrigin=n;clearCurtain();
  const motion=motionPreference(getSave('auto')?.progress.reduceMotion??false);
  const initial=makeReplay(n,profile,motion);replaySeed=new Set(initial.found);
  launch(initial,'replay');
  if(n===8)beginCurtain();
}
function showMusicLibrary(){
  const libraryTracks=availableMusicLibraryTracks(profile.unlocked,eligibleHide().unlocked);
  if(!libraryTracks.length)return;
  const coverFor=(i)=>libraryTracks[i]===hideSeekLibraryTrack?libraryTracks[i][1]:musicIllustration(i,libraryTracks[i][1]);
  stopLibrary();enterMusicLibrary();
  const layout=el('div','music-library');
  const cover=image(art(coverFor(0)),'music-cover',libraryTracks[0][0]);
  const heading=el('h3',null,libraryTracks[0][0]);
  const player=el('audio');player.controls=true;player.preload='metadata';player.volume=musicVolume();player.muted=!musicEnabled();libraryAudio=player;
  const volumeLabel=el('label',null,'Music volume');
  const slider=el('input');slider.type='range';slider.min='0';slider.max='1';slider.step='.01';slider.value=musicVolume();volumeLabel.append(slider);
  slider.addEventListener('input',()=>{setMusicVolume(slider.value);player.volume=musicVolume();});
  player.addEventListener('volumechange',()=>{if(libraryAudio!==player)return;if(player.volume!==musicVolume()){setMusicVolume(player.volume);slider.value=musicVolume();}if(player.muted===musicEnabled()){setMusicEnabled(!player.muted);sound.textContent=musicEnabled()?'Music: ON':'Music: OFF';}});
  const sound=button(musicEnabled()?'Music: ON':'Music: OFF',()=>{setMusicEnabled(!musicEnabled());player.muted=!musicEnabled();sound.textContent=musicEnabled()?'Music: ON':'Music: OFF';});
  const tracks=el('div','music-tracks');let active=0;
  const choose=(i,play)=>{const [name,,url]=libraryTracks[i];active=i;cover.src=art(coverFor(i));cover.alt=name;heading.textContent=name;player.src=url;for(const [idx,b] of [...tracks.children].entries())b.setAttribute('aria-pressed',String(i===idx));if(play)player.play().catch(()=>{});};
  libraryTracks.forEach(([name],i)=>tracks.append(button(name,()=>choose(i,true))));
  layout.append(cover,heading,player,volumeLabel,sound,tracks);
  choose(active,false);openPanel('Music Library',layout,button('Back to Main Menu',titleScreen));
}
function beginCurtain(){
  const e=epilogueState(state);if(!e?.complete)return;
  if(!Array.isArray(e.curtainFound))e.curtainFound=[...profile.found];
  e.curtainIndex=0;clearEpiloguePresentation();clearCurtain();render();
}
const curtainAnimations={"living-doll":"curtain-doll-blink","monster-under-the-bed":"curtain-bed-claws","spider-creature":"curtain-spider-twitch","medusa":"curtain-medusa-tongue","living-machine":"curtain-machine-furnace","abomination":"curtain-abomination-blink","mumbles":"curtain-mumbles-motion","hellhound":"curtain-hellhound-motion","shadow-creature":"curtain-shadow-motion","doppelganger":"curtain-double-motion","the-hollow-stag":"curtain-five-wendigo-motion","banshee":"curtain-banshee-motion","gargoyle":"curtain-gargoyle-motion","ghost":"curtain-six-ghost-motion","vampire":"curtain-six-vampire-motion","witch":"curtain-farm-witch-motion","living-slime":"curtain-five-slime-motion","undertaker":"curtain-undertaker-true-motion","siren":"curtain-siren-motion","zombie":"curtain-zombie-motion","werewolf":"curtain-werewolf-well-motion","troll":"curtain-troll-motion","marionettist":"curtain-five-marionettist-motion","skeleton":"curtain-skeleton-motion","living-scarecrow":"curtain-farm-scarecrow-motion"}; // Only visually accepted illustrated animation assets are registered below.
function renderCurtain(e){
  const cards=curtainCards(e.curtainFound??[]);const i=Math.max(0,Math.min(cards.length-1,e.curtainIndex));const card=cards[i];
  const key=i+':'+state.reduceMotion;if(curtainState===state&&curtainKey===key)return;
  clearCurtain();curtainState=state;curtainKey=key;
  stage.replaceChildren();stage.classList.remove('epilogue-animate');stage.dataset.cursor='hand';
  $('scene-layout').style.setProperty('--ratio','1.7777777778');
  const page=el('section','curtain-page curtain-'+card.type);
  page.setAttribute('aria-label',card.type==='monster'?card.name:'Closing credits');
  if(card.type==='monster'){
    const figure=el('div','curtain-figure');
    const still=state.reduceMotion||reducedMotion.matches;
    const motion=curtainAnimations[card.id];
    const artwork=motion&&!still?motion:card.art;
    figure.append(image(art(artwork),'curtain-portrait',card.name));
    const copy=el('div','curtain-copy');copy.append(el('h2',null,card.name),el('p','curtain-ability',card.ability),el('small',null,card.credit[0]),el('h3',null,card.credit[1]));
    if(card.special){const special=el('div','curtain-special');special.append(el('small',null,'Special Voice Performances'),el('h3',null,card.special[0]),el('p',null,card.special[1]));copy.append(special);}
    page.append(figure,copy);
  }else if(card.type==='opening'||card.type==='credit'){
    page.append(el('h2',null,card.credit[0]),el('p',null,card.credit[1]));
  }else if(card.type==='thanks'){
    page.append(el('h2',null,card.lines[0]),el('p',null,card.lines[1]),el('p',null,card.lines[2]));
  }else if(card.type==='lottie'){
    const wave=el('div','curtain-lottie-wave');
    wave.append(image(art(state.reduceMotion||reducedMotion.matches?'curtain-lottie-idle':'curtain-lottie-wave'),'curtain-farewell-portrait','Lottie'));
    page.append(wave,el('h2',null,'Lottie'));
  }else if(card.type==='results'){
    page.append(el('h2',null,'Monsters Discovered: '+String(card.count).padStart(2,'0')+' / '+rosterIds.length),el('p',null,'Thank you for playing.'),el('p','curtain-goodnight',"And don't be afraid of the dark."));
  }else{
    profile=mergeProfile(profile,[],true);
    page.append(button('Return to Main Menu',titleScreen));
  }
  stage.append(page);
  if(card.type!=='secret'){
    const advanceCard=()=>{if(curtainState!==state||curtainKey!==key)return;e.curtainIndex=i+1;render();};
    const duration=card.type==='monster'?(card.special?5600:3650):card.type==='lottie'?5500:card.type==='thanks'?11500:card.type==='results'?7200:4500;
    const next=button('Continue',advanceCard,'curtain-next');if(card.type==='results')next.hidden=true;
    page.append(next);
    const tick=()=>{if(panel.open||hideActive){curtainTimer=setTimeout(tick,250);return;}advanceCard();};
    const portrait=page.querySelector('img');
    if(portrait&&!portrait.complete){
      let started=false;const schedule=()=>{if(started||curtainState!==state||curtainKey!==key)return;started=true;clearTimeout(curtainTimer);curtainTimer=setTimeout(tick,duration);};
      portrait.addEventListener('load',schedule,{once:true});portrait.addEventListener('error',schedule,{once:true});curtainTimer=setTimeout(schedule,4500);
    }else curtainTimer=setTimeout(tick,duration);
  }
}

let mode = 'hand';
let selection = null;
let feedback = '';
let collectionPage = 0;
let storageBlocked = false;
let spriteTransition = false;
let rooftopBoyTimer;
let epilogueTimer, epilogueDecodeTimer, epilogueRenderKey, epilogueRenderState, epilogueReadyAt=0;
const optionsHome=$('options').parentElement;
const epiloguePreloads=new Map();
function preloadEpilogueArt(name) {
  if(!name)return;
  if(!epiloguePreloads.has(name)){
    const img=image(art(name),'');
    epiloguePreloads.set(name,img);
  }
}
function clearEpiloguePresentation() {
  clearTimeout(epilogueTimer);clearTimeout(epilogueDecodeTimer);
  epilogueRenderKey=null;epilogueRenderState=null;epilogueReadyAt=0;
}
function epilogueLater(delay,fn) {
  const current=state,key=epilogueRenderKey;
  clearTimeout(epilogueTimer);
  epilogueTimer=setTimeout(()=>{
    if(state===current&&epilogueRenderKey===key&&!$('game').hidden)fn();
  },delay);
}

let savedSnapshot = null;
let persistedSnapshot = null;
let campaignHandoff=null;
let completionTimer=null;
let finalVoiceWait=null;
const campaignScreen=$('campaign-screen');
function clearCampaignPresentation(){
  clearTimeout(completionTimer);completionTimer=null;
  clearTimeout(finalVoiceWait);finalVoiceWait=null;
  if(campaignHandoff)clearTimeout(campaignHandoff.timer);
  campaignHandoff=null;
  campaignScreen.hidden=true;campaignScreen.inert=false;
  $('game').inert=false;
  $('game').classList.remove('campaign-fading');
}
function showCampaignCard(n,actions){
  const label=n===0?tutorialTitle:chapterLabel({chapter:n});
  const card=illustratedChapter(n,label);
  card.classList.add('ornamented');
  const nav=el('nav','campaign-actions');
  nav.append(...actions);
  campaignScreen.replaceChildren(card,nav);
  campaignScreen.setAttribute('aria-label',label);
  $('game').hidden=true;
  $('title-screen').hidden=true;
  campaignScreen.hidden=false;campaignScreen.inert=false;
  nav.querySelector('button')?.focus({preventScroll:true});
}
function startCampaignHandoff(next){
  if(!next||campaignHandoff||replay!==null)return;
  clearTimeout(completionTimer);completionTimer=null;
  registerDiscoveries();trackAchievements();
  profile=mergeProfile(profile,next.found);
  if(state.tutorial||next.chapter===1)unlockMumbles();
  // Commit the next starting state before any fade, navigation, or refresh.
  const record={next,saved:putSave('auto','Autosave',next),timer:null};
  campaignHandoff=record;stopRoundFourAudio();campaignScreen.inert=true;syncWorkshopAnimation();
  if(record.saved){savedSnapshot=persistedSnapshot=JSON.stringify(next);}
  stopEnvironmentalEffect();stopActiveEffects();
  towerCue.stop();clearDialogueVoice();
  stopSignatureVoice();
  cathedralMoan.pause();playerHum.pause();
  clearTimeout(bubbleTimer);clearTimeout(chestMoanTimer);
  gearboxInspection=false;
  if(panel.open)panel.close();
  $('game').inert=true;
  const delay=fadeCampaignSoundtrack();
  const motion=!(state.reduceMotion||reducedMotion.matches);
  if(motion&&!$('game').hidden)$('game').classList.add('campaign-fading');
  const present=()=>{
    if(campaignHandoff!==record)return;
    replayOrigin=null;replaySeed=new Set();
    state=next;
    const resume=button('Continue to Next Chapter',()=>launch(next,record.saved?'auto':undefined),'start');
    const leave=button('Return to Title Screen',titleScreen);
    leave.disabled=!record.saved;
    const retry=button('Retry Save',()=>{
      record.saved=putSave('auto','Autosave',next);
      if(record.saved){savedSnapshot=persistedSnapshot=JSON.stringify(next);leave.disabled=false;retry.remove();notice.remove();}
    });
    const notice=el('p','campaign-save-warning','Browser storage is unavailable. Retry saving before returning to the title screen.');
    showCampaignCard(next.chapter,record.saved?[resume,leave]:[resume,leave,retry]);
    if(!record.saved)campaignScreen.append(notice);
  };
  record.timer=setTimeout(present,Math.max(delay,motion&&!$('game').hidden?650:0));
}
function scheduleCampaignCompletion(){
  if(replay!==null||campaignHandoff||completionTimer!==null||$('game').hidden||state.dialogue||abilityPlayback||spriteTransition)return;
  if(!nextCampaignChapter(state)||(!state.tutorial&&state.chapter===1&&!state.story.chapterOneComplete))return;
  const completed=state;
  completionTimer=setTimeout(()=>{
    completionTimer=null;
    if(state!==completed||$('game').hidden||campaignHandoff)return;
    if(panel.open||abilityPlayback||spriteTransition){scheduleCampaignCompletion();return;}
    startCampaignHandoff(prepareNextChapter(state));
  },state.reduceMotion||reducedMotion.matches?100:1000);
}
function beginTrackedGame(start){
  start();
  recordGameEvent('new-game');
}
function newGameChoice(){
  const motion=motionPreference(getSave('auto')?.progress.reduceMotion??false);
  if(panel.open)panel.close();
  // No save is overwritten until the player explicitly begins or skips.
  showCampaignCard(0,[
    button('Begin Adventure',()=>beginTrackedGame(()=>launch(newCampaignTutorial(motion))),'start'),
    button('Skip Tutorial',()=>beginTrackedGame(()=>startCampaignHandoff(chapterOneStart(motion))))
  ]);
}

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const abilityAnimations = {
  'doll-porch': {bounds:[56,62,13,27],duration:3200,porch:true},
  'mumbles-porch': {bounds:[56,72,14,17],duration:3200,porch:true},
  'cemetery-dig': {bounds:[0,0,100,100],duration:3570,asset:'ability-dig-grave',ext:'webp',cutaway:true},
  'cathedral-dig': {bounds:[0,0,100,100],duration:3720,asset:'ability-dig-cathedral',ext:'webp',cutaway:true},
  'six-dig': {bounds:[0,0,100,100],duration:3720,asset:'ability-dig-garden',ext:'webp',cutaway:true},
  'shadow-keyhole': {bounds:[0,0,100,100],duration:2630,asset:'ability-keyhole-still',mist:true,ext:'webp',cutaway:true,cue:'key-turn',cueAtEnd:true},
  'chest-shadow': {bounds:[0,0,100,100],duration:2630,asset:'ability-keyhole-still',mist:true,ext:'webp',cutaway:true,cue:'key-turn',cueAtEnd:true},
  'six-shadow': {bounds:[0,0,100,100],duration:2630,asset:'ability-keyhole-still',mist:true,ext:'webp',cutaway:true,cue:'key-turn',cueAtEnd:true},
  'six-furry-friends': {bounds:[0,0,100,100],duration:2380,asset:'ability-furry-friends',ext:'webp',cutaway:true},
  'six-mechanical': {bounds:[0,0,100,100],duration:6000,asset:'ability-mechanism',ext:'webp',cutaway:true},
  'razor-claws': {bounds:[55,21,29,49],duration:3200},
  'five-clear-growth': {bounds:[55,30,33,48],duration:3200,asset:'razor-claws',settle:800},
  'wolf-startle': {bounds:[44,28,26,55],duration:3200},
  'doll-crawl': {bounds:[35.5,61,17,28],duration:3600,occlude:true},
  'bed-dig': {bounds:[69,53,24,26],duration:3800},
  'six-crawl': {bounds:[78,55,9,20],duration:3200,asset:'doll-porch'},
  'six-shrink': {bounds:[78,60,9,15],duration:3200,asset:'mumbles-porch'},
  'six-tear': {bounds:[54,20,24,44],duration:3200,asset:'razor-claws'},
  'bucket-shrink':{bounds:[64,65,9,17],duration:3200,asset:'mumbles-porch'},
  'bucket-crawl':{bounds:[63,58,12,23],duration:3200,asset:'doll-porch'},
  'farm-hand-closeup':{bounds:[0,0,100,100],duration:2800,asset:'ability-hand-bonnet',ext:'webp',cutaway:true},
  'five-hand-closeup':{bounds:[0,0,100,100],duration:2800,asset:'ability-hand-glue',ext:'webp',cutaway:true},
  'six-hand-closeup':{bounds:[0,0,100,100],duration:2800,asset:'ability-hand-key',ext:'webp',cutaway:true},
  'six-marionettist':{bounds:[0,0,100,100],duration:2600,asset:'ability-castle-puppeteer-still',ext:'webp',cutaway:true},
};
let abilityPlayback = null;
let mausoleumRattle = null;

let bubbleTimer;
let chestMoanTimer;

function stopAbilityAnimation() {
  if (!abilityPlayback) return;
  clearTimeout(abilityPlayback.timer);
  abilityPlayback.node.remove();
  abilityPlayback = null;
}

// Preserve existing puzzle results before display. Old artwork is used only
// as a visual layer; all DOM controls remain disabled during playback.
function playFeedback(plan,prior,box,cue){
  if(!plan||plan.effect||state.reduceMotion||reducedMotion.matches)return false;
  const layer=pos(el('div','ability-feedback feedback-'+plan.kind),[0,0,100,100]);
  layer.style.setProperty('--fx-duration',plan.duration+'ms');
  if(plan.from){
    const frame=el('div','ability-item-frame');
    const old=image(itemArt(plan.from),'ability-item-old',items[plan.from]);
    const next=image(itemArt(plan.to),'ability-item-new',items[plan.to]);
    const name=el('span','ability-item-result',items[plan.to]);
    frame.append(old,next,name);
    if(plan.kind==='slime')frame.append(image(art('five-slime'),'ability-slime-sweep'));
    layer.append(frame);
  } else if(prior&&box&&!plan.art){
    // Restrict the pre-transaction visual to the actual affected target.
    const [x,y,w,h]=box;
    layer.style.clipPath=`inset(${y}% ${100-x-w}% ${100-y-h}% ${x}%)`;
    const old=el('div','ability-old-scene');
    old.append(...prior);layer.append(old);
    if(plan.kind==='slime')layer.append(pos(image(art('five-slime'),'ability-slime-sweep'),[x,y,w,h]));
  }
  if(plan.kind==='web'&&box){
    const [x,y,w,h]=box;const strands=pos(el('div','ability-web-strands'),box);
    for(let i=0;i<8;i++){const strand=el('i');strand.style.setProperty('--strand-angle',((i%2?1:-1)*(12+i*9))+'deg');strand.style.setProperty('--strand-delay',(i*170)+'ms');strand.style.top=(8+i*11)+'%';strands.append(strand);}
    layer.append(strands);
  }
  const playback={node:layer,dialogue:state.dialogue,visual:plan,timer:null};
  abilityPlayback=playback;
  if(cue)playEnvironmentalEffect(cue);
  const finish=()=>{if(abilityPlayback!==playback)return;stopAbilityAnimation();render();};
  // All assets are decorative: a failed decode may shorten the illustration,
  // but the already committed reward and scene remain available.
  playback.timer=setTimeout(finish,plan.duration);
  return true;
}
// Full-scene artwork is reused by both sofa retrieval abilities. The original
// room remains in place until BOTH decorative layers decode, so an unavailable
// asset cannot block the puzzle or reveal an incomplete background.
let sofaPreload;
function preloadSofaLayers() {
  if (!sofaPreload) sofaPreload = ['background','foreground'].map(layer => {
    const img = image(art('living-sofa-'+layer),'');
    return img;
  });
}
function addSofaLayers(node, actor) {
  const background = image(art('living-sofa-background'),'sofa-layer sofa-background');
  const foreground = image(art('living-sofa-foreground'),'sofa-layer sofa-foreground');
  node.append(background,actor,foreground);
  // Pick one rendering mode before starting the character motion; a late
  // artwork response may not restart or interrupt the animation.
  return Promise.race([
    Promise.all([background.decode(),foreground.decode()]).then(() => true).catch(() => false),
    new Promise(resolve => setTimeout(() => resolve(false),500))
  ]).then(ready => {
    if (ready) node.classList.add('sofa-layered-ready');
  });
}

// Decorative, independent of dialogue and save state. The full-scene layer for
// Phase Walk temporarily covers the already committed destination, not the room state.
function playLayeredMotion(effect, cue, prior) {
  const config=environmentalMotions[effect];
  if(!config || state.reduceMotion || reducedMotion.matches)return false;
  const node=pos(el('div','sprite ability-animation environmental-motion '+effect),[0,0,100,100]);
  const assets=[];
  const addImage=(name,cls,bounds)=>{const img=image(assetPath('./art/'+name),'environmental-layer '+cls);if(bounds)pos(img,bounds);node.append(img);assets.push(img);return img;};
  if(config.phase||config.transition){
    addImage(config.scene+'.webp','environmental-old');
    for(const old of prior??[])if(!old.classList.contains('scene'))node.append(old);
  }
  const count=config.spiders?3:1;
  for(let i=0;i<count;i++){
    const actor=addImage(config.actor,'environmental-actor'+(config.phase?' spectral-actor':''));
    if(config.spiders)actor.classList.add('castle-grayscale');
    for(const [j,k] of ['x','y','w','h'].entries()){
      actor.style.setProperty('--start-'+k,(config.start[j]+(config.spiders&&j===0?i*2.5:0))+'%');
      actor.style.setProperty('--end-'+k,(config.end[j]+(config.spiders&&j===0?i*1.1:0))+'%');
    }
    actor.style.setProperty('--actor-delay',config.spiders?(i*180)+'ms':'0ms');
    if(config.fallback)actor.dataset.fallback=config.fallback;
  }
  const fg=config.prop?addImage(config.prop.art+'.webp','environmental-foreground',config.prop.bounds):addImage(config.scene+'.webp','environmental-foreground');
  fg.style.clipPath=config.prop?.mask??config.mask;
  if(config.prop)fg.classList.add('environmental-prop');
  node.style.setProperty('--ability-duration',config.duration+'ms');
  const playback={node,dialogue:state.dialogue,timer:null,environmental:true};
  abilityPlayback=playback;
  const finish=()=>{if(abilityPlayback!==playback)return;stopAbilityAnimation();render();};
  playback.timer=setTimeout(finish,config.duration+900);
  Promise.race([Promise.all(assets.map(a=>a.decode().catch(e=>{if(!a.dataset.fallback)throw e;a.src=assetPath('./art/'+a.dataset.fallback);return a.decode();}))).then(()=>true).catch(()=>false),new Promise(resolve=>setTimeout(()=>resolve(false),700))]).then(ready=>{
    if(abilityPlayback!==playback)return;
    if(cue)playEnvironmentalEffect(cue);
    if(!ready){finish();return;}
    clearTimeout(playback.timer);node.classList.add('playing');
    playback.timer=setTimeout(finish,config.duration);
  });
  return true;
}

function playAbilityAnimation(effect, cue, plan, prior) {
  effect=plan?.effect??effect;
  if(playLayeredMotion(effect,cue,prior))return;
  const animation = abilityAnimations[effect];
  cue = animation?.cue ?? cue;
  const playCue = () => {
    if (cue) playEnvironmentalEffect(cue);
    cue = null;
  };
  if (!animation || state.reduceMotion || reducedMotion.matches) {
    playCue();
    return;
  }
  const node = pos(el('div',`sprite ability-animation ${effect}${animation.cutaway?' ability-cutaway':''}`),(animation.occlude || animation.porch) ? [0,0,100,100] : animation.bounds);
  const gif = el('img');
  gif.alt = '';
  gif.draggable = false;
  let sofaReady;
  if (animation.occlude || animation.porch) {
    const track = pos(el('div',animation.porch ? 'porch-track' : 'doll-crawl-track'),animation.bounds);
    track.append(gif);
    if (animation.occlude) sofaReady = addSofaLayers(node,track);
    else node.append(track);
  } else node.append(gif);
  if(effect==='six-marionettist'){
    for(let i=0;i<3;i++){const thread=pos(el('span','puppeteer-thread'),[54+i*1.15,36+i*2.2,.13,26-i*4]);thread.style.setProperty('--thread-delay',i*140+'ms');node.append(thread);}
  }
  if(animation.mist){
    for(let i=0;i<9;i++){
      const cloud=pos(el('span','keyhole-mist'),[15+(i%3)*4,39+Math.floor(i/3)*10,22,31]);
      cloud.style.setProperty('--mist-delay',`${i*65}ms`);
      cloud.style.setProperty('--mist-rotation',`${(i%2?1:-1)*(30+i*13)}deg`);
      cloud.style.setProperty('--mist-shift-x',`${(72-(15+(i%3)*4)-11)/22*100}%`);
      cloud.style.setProperty('--mist-shift-y',`${(48-(39+Math.floor(i/3)*10)-15.5)/31*100}%`);
      node.append(cloud);
    }
  }
  const playback = {node,dialogue:state.dialogue,timer:null,crow:Boolean(plan?.crow)};
  abilityPlayback = playback;
  const finish = () => {
    if (abilityPlayback !== playback) return;
    playCue();
    if (animation.settle && !playback.clearing) {
      playback.clearing = true;
      playback.node.remove();
      playback.timer = setTimeout(finish,animation.settle);
      render();
      return;
    }
    stopAbilityAnimation();
    render();
  };
  // Fall back to dialogue if art is unavailable or cannot be loaded in time.
  playback.timer = setTimeout(finish,7000);
  gif.addEventListener('load',() => {
    if (abilityPlayback !== playback) return;
    clearTimeout(playback.timer);
    node.style.setProperty('--ability-duration',`${animation.duration}ms`);
    node.classList.add('playing');
    if(!animation.cueAtEnd)playCue();
    playback.timer = setTimeout(finish,animation.duration);
  },{once:true});
  gif.addEventListener('error',finish,{once:true});
  const asset = animation.asset ?? effect;
  const source=assetPath(`./art/${asset}.${animation.ext??'gif'}?v=ability-visuals-3`);
  if(plan?.crow){
    node.classList.add('ability-crow-prelude');
    for(const [artId,wing] of [['crow','up'],['crow-down','down']])node.append(pos(image(art(artId),'ability-study-crow '+wing),[37,39,8,13]));
    clearTimeout(playback.timer);
    playback.timer=setTimeout(()=>{
      if(abilityPlayback!==playback)return;
      node.querySelectorAll('.ability-study-crow').forEach(c=>c.remove());node.classList.remove('ability-crow-prelude');
      playback.timer=setTimeout(finish,7000);gif.src=source;
    },900);
  }else if(sofaReady) sofaReady.then(()=>{if(abilityPlayback===playback)gif.src=source;});
  else gif.src=source;
}

reducedMotion.addEventListener('change',() => {
  updateNavigationMotion();
  if (reducedMotion.matches && abilityPlayback) stopAbilityAnimation();
  if (!$('game').hidden) render();
});

let containerInspection=null;
const actionFor = target => {const view=interactionView(state);return state.tutorial
  ? tutorialInteraction(view,target,mode,selection) : interaction(view,target,mode,selection);};
// Ordinary feedback has no automatic expiry. Retire only on player action;
// never execute advance() or its callbacks.
function retireFeedback(){
  if(!retireOrdinaryDialogue(state))return false;
  forgetDialogueVoice();return true;
}
// Some inventory operations historically require a null dialogue. Temporarily
// detach only ordinary feedback, restoring it if the operation produces none.
function inventoryAction(action){
  const previous=ordinaryDialogue(state)?state.dialogue:null;
  if(previous)state.dialogue=null;
  try{return action();}finally{if(previous&&!state.dialogue)state.dialogue=previous;}
}

function autosave() {
  if (campaignHandoff || replayOrigin!==null) return;
  const snapshot = JSON.stringify(state);
  if (snapshot === savedSnapshot) return;
  storageBlocked = !putSave('auto','Autosave',state);
  if (!storageBlocked) {
    savedSnapshot = snapshot;
    persistedSnapshot = snapshot;
  }
}

function hasUnsavedProgress() {
  return JSON.stringify(state) !== persistedSnapshot;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}
function button(text, action, className) {
  const node = el('button',className,text);
  node.type = 'button';
  node.addEventListener('click',action);
  return node;
}
function image(src, className, alt = '') {
  const node = el('img',className);
  node.src = src;
  node.alt = alt;
  node.draggable = false;
  return node;
}
function pos(node,[x,y,w,h]) {
  Object.assign(node.style,{left:`${x}%`,top:`${y}%`,width:`${w}%`,height:`${h}%`});
  return node;
}
function failedInteraction(context) {
  selection = null;
  feedback = '';
  if (panel.open) panel.close();
  const lines = ['I don’t think that’ll work.','I wouldn’t do that if I were you.','Maybe try something else?'];
  const line = context && context !== 'That doesn’t seem to work here.' ? context : lines[Math.floor(Math.random()*lines.length)];
  state.dialogue = {lines:[['Lottie',line]],index:0,hint:true,temporary:true};
}

function environmentalCue(target) {
  switch (target) {
    case 'study-chest':
      return state.tutorial === lessons.gather ? 'chest-open' : null;
    case 'gate':
      return cemetery(state).gate ? 'cemetery-gate' : null;
    case 'farm-window':
      return farm(state).windowOpen ? 'basement-window' : null;
    case 'couch':
      return state.dialogue?.sceneEffect === 'doll-crawl' ? 'doll-crawl' : null;
    case 'soil':
      return state.dialogue?.sceneEffect === 'bed-dig' ? 'dig-earth' : null;
    case 'cathedral-soil':
      return state.dialogue?.sceneEffect === 'cathedral-dig' ? 'dig-earth' : null;
    case 'grave':
      return cemetery(state).excavated ? 'dig-earth' : null;
    case 'sacristy-chest':
      return state.dialogue?.after === 'banshee' ? 'chest-open' : null;
    default:
      return null;
  }
}

let gearboxInspection = false;
let slimePresentation;
function playSlimePresentation(phase,duration,complete = render) {
  if (state.reduceMotion || reducedMotion.matches) return false;
  const presentation = {dialogue:state.dialogue,phase};
  slimePresentation = presentation;
  setTimeout(() => {
    if (slimePresentation !== presentation) return;
    slimePresentation = null;
    if (state.dialogue === presentation.dialogue) complete();
  },duration);
  return true;
}
function activate(target) {
  if (spriteTransition || abilityPlayback) return;
  if ((dialogueBlocks(state) && target !== 'elbow') || state.finished) return;
  // Validate against the actual scene before retiring feedback.
  const candidate=actionFor(target);
  if(!selection&&!candidate&&!(mode==='hand'&&target==='cottage-toolbox'&&state.room==='gravedigger-shed-interior'))return;
  retireFeedback();
  if (state.chapter === 3 && state.room === 'cathedral-rooftop' && target === 'brother' &&
    ['hand','talk'].includes(mode) && !cathedral(state).brotherTurned) {
    cathedral(state).brotherTurned = true;
    spriteTransition = true;
    render();
    clearTimeout(rooftopBoyTimer);
    rooftopBoyTimer = setTimeout(() => {
      spriteTransition = false;
      activate(target);
    },320);
    return;
  }
  if (mode==='hand'&&!selection&&((target==='study-chest'&&state.tutorial===lessons.gather)||(target==='cottage-toolbox'&&state.room==='gravedigger-shed-interior'))) {
    containerInspection=state.tutorial?'study-chest':'cottage-toolbox'; render();return;
  }
  const visualAbility=selection?.type==='ability'?selection.id:null;
  const previous=visualAbility?structuredClone(state):null;
  const prior=visualAbility?[...stage.querySelectorAll('.scene,.sprite,.prop')].map(n=>n.cloneNode(true)):[];
  const targetNode=[...stage.querySelectorAll('[data-target]')].find(n=>n.dataset.target===target);
  const visualBox=targetNode?['left','top','width','height'].map(k=>parseFloat(targetNode.style[k])):null;
  const alternative=alternateProbe(state,target,selection);
  const action = actionFor(target);
  let cue;
  if (!selection && !action) return;
  if (action?.kind === 'invalid' || (selection && (!action || selection.parts))) failedInteraction();
  else {
    const before = mode === 'hand' ? environmentalCue(target) : null;
    const lateBefore = mode === 'hand' ? lateCueSnapshot(state,target) : null;
    const message = state.tutorial ? examineTutorial(state,target,mode,selection) : inspect(state,target,mode,selection);
    if(target==='study-chest'&&state.tutorial===lessons.gather)containerInspection='study-chest';
    if(alternative())awardAchievements({earned:['alternate']});
    if ((selection || state.chapter >= 4) && message) failedInteraction(message);
    else feedback = selection ? '' : message;
    if (mode === 'hand' && !message) {
      const after = environmentalCue(target);
      if (after !== before) cue = after;
      cue = lateInteractionCue(state,target,lateBefore,selection) ?? cue;
    }
  }
  const opensGearbox = state.room === 'factory-basement' && target === 'machine' &&
    selection?.id === 'screwdriver' && state.inventory.includes('screwdriver') && workshop(state).panel && !state.dialogue && !workshop(state).awake;
  const effect = phaseWalkEffect(previous,state,target,visualAbility)??state.dialogue?.sceneEffect;
  if(effect==='cemetery-chop')playEffect(cemeteryChop);
  if (effect === 'five-slime-restore') playSlimePresentation('reveal',720);
  if (effect === 'teddy-purr' || (target === 'teddy' && mode === 'hand' && !selection && !state.dialogue)) {
    playAnimalEffect(teddyPurr);
  }
  if (effect === 'farm-gracie-play' && mode === 'hand') playAnimalEffect(gracieTouchBark);
  if (effect === 'crow-caw') playAnimalEffect(crowCaw);
  if (effect === 'player-humming') playEffect(playerHum);
  const visual=abilityFeedback(previous,state,target,visualAbility);
  const box=visualBox?.every(Number.isFinite)?visualBox:null;
  if(!playFeedback(visual,prior,box,cue))playAbilityAnimation(effect,cue,visual,prior);
  if (effect === 'last-memory') {
    openPanel('Last Memory',image(art('last-memory'),'memory-art','The Undertaker digs. His ointment tin slips into the grave.'));
  }
  selection = null;
  if (state.chapter === 1 && !state.dialogue && state.story.endingReady && !state.story.endingOffered && !state.finished) {
    state.story.endingOffered = true;
  }
  if (effect === 'farm-gracie-play' && mode === 'talk') playFarmSound('farm-dog-bark');
  if (effect === 'farm-medusa-breakout' || (effect === 'farm-cabinet-open' && farm(state).cabinet === 'broken')) playFarmSound('farm-metal-break');
  if (effect === 'farm-crow-sight') {
    if (state.reduceMotion || reducedMotion.matches) showCrowSight();
    else {
      const vision = state.dialogue;
      setTimeout(() => { if (state.dialogue === vision) showCrowSight(); },750);
    }
  }
  if (effect === 'five-awakening') {
    if (!state.reduceMotion && !reducedMotion.matches) {
      const awakening = state.dialogue;
      spriteTransition = true;
      setTimeout(() => {
        spriteTransition = false;
        if (state.dialogue === awakening) {
          render();
        }
      },1140);
    }
  }
  if (effect === 'five-crow-startle' || effect === 'five-cog-drop') playAnimalEffect(crowCaw);
  if (opensGearbox) showGearbox();
  if (effect === 'five-puppet-memory') showPuppetMemory();
  if (effect === 'five-woodland-view') {
    const view = el('div','five-panorama');
    view.append(image(art('five-woods'),null,'The woods below'),image(art('five-wendigo'),'five-distant-wendigo','A figure slips through the trees'));
    openPanel('Above the Ferris Wheel',view);
  }
  if (effect === 'chest-memory') {
    openPanel('Last Memory',image(art('chest-memory'),'memory-art','A priest sits beside the water in the moonlight.'));
  }
  render();
}
function go(room) {
  containerInspection=null;
  if (campaignHandoff || spriteTransition || abilityPlayback || !replayAllowsRoom(replay,room)) return;
  if(replay===null&&!state.tutorial&&roomChapter(room)!==state.chapter){
    if(roomChapter(room)===state.chapter+1&&(nextCampaignChapter(interactionView(state))===roomChapter(room)||(state.chapter===1&&chapterOneDepartureReady(state))))complete();
    return;
  }
  const previous=ordinaryDialogue(state)?state.dialogue:null;
  if(previous)state.dialogue=null;
  if (!(state.tutorial ? exitStudy(state) : travel(state,room))) {if(previous&&!state.dialogue)state.dialogue=previous;return;}
  cancelDeparture(state);cancelSiblingDeparture(state);
  towerCue.stop();clearDialogueVoice();
  stopEnvironmentalEffect();stopActiveEffects();
  if (state.dialogue?.sceneEffect === 'five-crow-startle') playAnimalEffect(crowCaw);
  mausoleumRattle = room === 'mausoleum' && cemetery(state).zombieActive ? performance.now() : null;
  if (room !== 'sacristy') cathedralMoan.pause();
  
  feedback = '';
  render();
  $('room').focus();
}
function select(id,type) {
  if (dialogueBlocks(state) || state.finished || spriteTransition || abilityPlayback) return;
  const inventoryBefore=type==='item'&&selection?.type==='ability'?structuredClone(state):null;
  if(state.chapter===6 && type==='item' && selection?.type==='ability' && applyCastleInventoryAbility(state,selection.id,id)){
    const plan=inventoryFeedback(inventoryBefore,state,id,selection.id);if(plan)playFeedback(plan,null,null,null);
    if(alternateInventory(state.chapter,selection.id,id))awardAchievements({earned:['alternate']});
    selection=null;if(panel.open)panel.close();render();return;
  }
  if (id === 'captured-slime' && gearboxInspection) return;
  if (type === 'item' && (id === 'toolbox' || id === 'gloves-box') && inventoryAction(()=>openWorkshopContainer(state,id))) {
    selection = null;
    feedback = id === 'toolbox' ? 'The toolbox contained Wire and a Screwdriver.' : 'The box contained Work Gloves.';
    render();
    openLoadout('item',id === 'toolbox' ? 'wire' : 'work-gloves');
    return;
  }
  if (type === 'item' && (inventoryAction(()=>openWorkshopContainer(state,id)) ||
      (selection?.type === 'ability' && inventoryAction(()=>applyWorkshopInventoryAbility(state,selection.id,id))))) {
    if(inventoryBefore&&selection?.type==='ability'){const plan=inventoryFeedback(inventoryBefore,state,id,selection.id);if(plan)playFeedback(plan,null,null,null);}
    if(selection?.type==='ability'&&alternateInventory(state.chapter,selection.id,id)&&!state.inventory.includes(id))awardAchievements({earned:['alternate']});
    selection = null;
    gearboxInspection = false;
    if (panel.open) panel.close();
    if (state.dialogue?.sceneEffect === 'five-slime-restore') playSlimePresentation('reveal',720);
    render();
    return;
  }
  const beforeSelectionDialogue=state.dialogue;
  let focusId = id;
  if (type === 'item' && selection?.type === 'item' && selection.id !== id) {
    const parts = [...(selection.parts ?? [selection.id]),id];
    const plan = combinationPlan(state,parts);
    const result = combine(state,...parts);
    if (result) {
      selection = null;
      feedback = `Combined into ${items[result]}.`;
      focusId = result;
      if(state.chapter===6 && state.dialogue && panel.open) panel.close();
      if (state.tutorial) {
        bellCombined(state);
        if (state.dialogue) panel.close();
      }
    } else if (plan && parts.length < plan.parts.length && (!plan.recipe || cemetery(state).recipe)) {
      selection = {...selection,id,parts};
      if (plan.recipe && !state.inventory.includes('tonic')) {
        failedInteraction('Ewww! We need something to put that gooey stuff in!');
      } else feedback = 'Select the last ingredient to combine them.';
    } else failedInteraction(plan?.recipe && !cemetery(state).recipe ? 'Check the book in the cottage first.' : null);
  } else {
    selection = selection?.id === id ? null : { id,type };
    feedback = selection ? type==='ability' ? 'Choose a scene target, or open Inventory and select a suitable item.' : 'Choose a target or clear the selection.' : '';
  }
  if (selection) mode = 'hand';
  render();
  if (!dialogueBlocks(state) && (!state.dialogue||state.dialogue===beforeSelectionDialogue)) openLoadout(type,focusId);
}
let activeHighlight;
let lastScenePointerWasTouch = false;
function updateHighlightPresentation() {
  clearHighlight();
  document.documentElement.classList.toggle('interaction-highlights-on',interactionHighlightsActive());
}
updateHighlightPresentation();
function clearHighlight() {
  activeHighlight?.classList.remove('interaction-lit');
  activeHighlight = null;
}

function hotspot(label, bounds, onClick, target, cue) {
  const region=interactionBounds(state,target,bounds);
  const node = pos(button('',onClick,'hotspot'),region);
  const clip=interactionClip(state,target,region);
  if(clip)node.style.clipPath=clip;
  node.setAttribute('aria-label',cue.secret ? 'Interact here' : label);
  node.dataset.target = target;
  if (cue.secret) node.dataset.secret = '';
  const visual = cue.highlight && !cue.secret && (cue.mask
    ? pos(image(`./art/highlights/${cue.mask}.png?v=hotspot-corrections-1`,'interaction-mask'),highlightMasks[cue.mask])
    : [...stage.querySelectorAll('[data-scene-art]')].find(candidate => cue.art.includes(candidate.dataset.sceneArt)));
  if (visual) {
    node.dataset.highlight = '';
    if (cue.mask) stage.append(visual);
    const light = () => {
      if (!interactionHighlightsActive()) return;
      clearHighlight();
      visual.classList.add('interaction-lit');
      activeHighlight = visual;
    };
    const unlight = () => { if (activeHighlight === visual) clearHighlight(); };
    node.addEventListener('pointerenter',event => {
      lastScenePointerWasTouch = event.pointerType === 'touch';
      if (event.pointerType === 'mouse' || (event.pointerType === 'pen' && !event.buttons)) light();
    });
    node.addEventListener('pointerleave',unlight);
    node.addEventListener('focus',() => {
      if (!lastScenePointerWasTouch && node.matches(':focus-visible')) light();
    });
    node.addEventListener('blur',unlight);
  }
  stage.append(node);
}
stage.addEventListener('pointerdown',event => { lastScenePointerWasTouch = event.pointerType === 'touch'; clearHighlight(); },{capture:true});
stage.addEventListener('keydown',()=>{lastScenePointerWasTouch = false;},{capture:true});
stage.addEventListener('pointercancel',clearHighlight);
window.addEventListener('blur',clearHighlight);
// A distinct visual layer never receives pointer input. Only the existing native
// exit button can move the player; the generous reveal geometry is observational.
function navigationArrow(destination, [direction,bounds], navigate=go, label=null) {
  if(!replayAllowsRoom(replay,destination))return;
  if(replay===null&&!state.tutorial&&roomChapter(destination)<state.chapter)return;
  const original=navigationBounds(state,destination,bounds);
  const click=spectralClickBounds(state.room,destination,original);
  const name=state.tutorial?'Exit the Study':rooms[destination][0];
  const node=pos(button('',()=>navigate(destination),'exit-arrow'),click);
  node.dataset.direction=direction;node.dataset.target=destination;
  node.setAttribute('aria-label',label??(state.tutorial?name:'Go to '+name));
  const visual=el('span','spectral-navigation-art');
  visual.setAttribute('aria-hidden','true');visual.dataset.direction=direction;visual.dataset.destination=destination;
  const glyph=el('span','exit-arrow-glyph');
  const img=image(art(state.reduceMotion||reducedMotion.matches?'navigation-spectral-static':'navigation-spectral-animated'),'spectral-arrow-image');
  glyph.append(img);visual.append(glyph,el('span','spectral-destination',name));
  stage.append(node,visual);
  const route={destination,node,visual,img,bounds:click,reveal:spectralRevealBounds(state.room,destination,click)};
  navigationRoutes.push(route);
  node.addEventListener('focus',()=>{if(node.matches(':focus-visible')){navigationFocus=route;refreshNavigation();}});
  node.addEventListener('blur',()=>{if(navigationFocus===route){navigationFocus=null;refreshNavigation();}});
}
function elementBounds(node){return ['left','top','width','height'].map(k=>parseFloat(node.style[k]));}
function finalizeNavigation(){
  navigationRoutes=navigationRoutes.filter(r=>r.node.isConnected);
  const targets=[...stage.querySelectorAll('.hotspot[data-target]:not([data-target="environment"])')].filter(n=>actionFor(n.dataset.target)?.kind!=='invalid');
  stage.classList.toggle('spectral-crowded',navigationRoutes.length>=4);
  let layer=stage.querySelector('.spectral-navigation-layer');
  if(navigationRoutes.length&&!layer){layer=el('div','spectral-navigation-layer');layer.setAttribute('aria-hidden','true');stage.append(layer);}
  for(const route of navigationRoutes){
    const before=route.bounds;
    const candidates=targets.map(n=>({bounds:elementBounds(n),above:!!(route.node.compareDocumentPosition(n)&Node.DOCUMENT_POSITION_FOLLOWING)})).filter(t=>t.bounds.every(Number.isFinite));
    const fitted=fitNavigationBounds(before,candidates);
    route.bounds=fitted;pos(route.node,fitted);
    const p=center(fitted),v=route.visual;
    // Visual and label placement is clamped at scene edges, independent of hitbox.
    const x=Math.max(fitted[0],Math.min(fitted[0]+fitted[2],Math.max(8,Math.min(92,p.x))));
    const y=Math.max(fitted[1],Math.min(fitted[1]+fitted[3],Math.max(9,Math.min(84,p.y))));
    v.style.left=x+'%';v.style.top=y+'%';
    v.dataset.edge=x<12?'left':x>88?'right':'center';v.dataset.vertical=y>77?'bottom':y<16?'top':'middle';
    // Clip artwork to the scene frame without clipping interaction buttons or dialogue.
    layer.append(v);
  }
  refreshNavigation();
}
function updateNavigationMotion(){
  const src=art(state.reduceMotion||reducedMotion.matches?'navigation-spectral-static':'navigation-spectral-animated');
  for(const r of navigationRoutes)if(r.img.getAttribute('src')!==src)r.img.src=src;
}
function pointerStack(x,y){
  const stack=[];
  for(const node of document.elementsFromPoint(x,y)){
    if(node===stage)break;
    if(!stage.contains(node))continue;
    if(node.classList.contains('exit-arrow'))stack.push({kind:'exit',node});
    else if(node.classList.contains('hotspot')&&node.dataset.target!=='environment')stack.push({kind:'target',node,valid:!!actionFor(node.dataset.target)&&actionFor(node.dataset.target)?.kind!=='invalid'&&!selection?.parts});
    else if(node.classList.contains('hotspot'))stack.push({kind:'background',node});
    else if(node.closest('.bubble')){stack.push({kind:'blocked',node});break;}
  }
  return stack;
}
function refreshNavigation(){
  const preference=navigationVisibility;
  let active=navigationFocus,revealed=null;
  if(navigationPointer&&!active){
    const box=stage.getBoundingClientRect();
    const {x,y}=navigationPointer;
    if(box.width&&box.height&&x>=box.left&&x<=box.right&&y>=box.top&&y<=box.bottom){
      const stack=pointerStack(x,y);const hit=resolvedNavigationHit(stack,Boolean(selection));
      active=hit?.kind==='exit'?navigationRoutes.find(r=>r.node===hit.node):null;
      revealed=active??navigationRoutes.find(r=>stack.some(h=>h.kind==='exit'&&h.node===r.node))??nearestReveal(navigationRoutes,{x:(x-box.left)/box.width*100,y:(y-box.top)/box.height*100});
    }
  }
  for(const route of navigationRoutes){
    const opacity=navigationOpacity(preference,{active:active===route,revealed:revealed===route});
    route.visual.dataset.opacity=String(storageDark(state)?Math.max(.3,opacity):opacity);
  }
}
function clearNavigationPointer(){navigationPointer=null;navigationFocus=null;refreshNavigation();}
stage.addEventListener('pointermove',e=>{if(e.pointerType==='touch'&&!e.buttons)return;navigationFocus=null;navigationPointer={x:e.clientX,y:e.clientY};refreshNavigation();});
stage.addEventListener('pointerdown',e=>{navigationFocus=null;navigationPointer={x:e.clientX,y:e.clientY};refreshNavigation();});
stage.addEventListener('pointerup',e=>{if(e.pointerType==='touch')clearNavigationPointer();});
stage.addEventListener('pointerleave',clearNavigationPointer);
stage.addEventListener('pointercancel',clearNavigationPointer);
window.addEventListener('blur',clearNavigationPointer);
window.addEventListener('resize',refreshNavigation);
stage.addEventListener('click',e=>{
  // A scene click during visible protected dialogue is only Continue. Consume
  // it before any hotspot, route resolver or selected item can process it.
  if(e.detail && dialogueBlocks(state) && !panel.open && !abilityPlayback && !spriteTransition &&
     !slimePresentation && stage.querySelector('button.bubble') && !e.target.closest('button.bubble')) {
    e.preventDefault();e.stopImmediatePropagation();finishDialogue();return;
  }
  // A pointer click on an exit must use the same resolver as the visual cue.
  // Keyboard Enter still follows the explicitly focused native button.
  if(!e.detail||!selection||!e.target.closest('.exit-arrow'))return;
  const hit=resolvedNavigationHit(pointerStack(e.clientX,e.clientY),true);
  if(hit?.kind==='target'){e.preventDefault();e.stopImmediatePropagation();activate(hit.node.dataset.target);}
},{capture:true});
function sprite(name,bounds,style = '') {
  const animatedCrow=name==='farm-crow'&&!state.reduceMotion&&!reducedMotion.matches&&!style.includes('landing');
  const gracieRun=name==='farm-gracie'&&style.includes('farm-dog-run');
  const displayArt=gracieRun?'farm-gracie-run':animatedCrow?'ability-crow-idle':name;
  const node = pos(name ? image(art(displayArt),`sprite ${style}`) : el('div',`sprite ${style}`),bounds);
  if(animatedCrow&&state.dialogue?.sceneEffect==='crow-caw')node.src=assetHref('crow-caw.webp');
  if(gracieRun){node.addEventListener('error',()=>{node.src=art(name);},{once:true});node.classList.add('farm-articulated-run');}
  const fallback={'farm-scarecrow-base':'farm-scarecrow','farm-scarecrow-dormant':'farm-scarecrow-base','farm-scarecrow-dormant-gloves':'farm-scarecrow-dormant','farm-woman-stones':'farm-woman','six-broken-gargoyle':'gargoyle','six-restored-gargoyle':'gargoyle'}[name];
  if(fallback)node.addEventListener('error',()=>{node.src=art(fallback)},{once:true});
  if (name) node.dataset.sceneArt = name;
  else node.setAttribute('aria-hidden','true');
  if(name&&abilityPlayback?.visual?.art===name){node.classList.add('ability-form-'+abilityPlayback.visual.kind);node.style.setProperty('--fx-duration',abilityPlayback.visual.duration+'ms');}
  stage.append(node);
  return node;
}
function enlarged([x,y,w,h],factor = 1.25) {
  return [Math.max(0,Math.min(100-w*factor,x-w*(factor-1)/2)),
    Math.max(0,Math.min(100-h*factor,y-h*(factor-1)/2)),w*factor,h*factor];
}
function prop(name,bounds) {
  const node = pos(image(itemArt(name),state.tutorial ? 'prop tutorial-item' : 'prop'),enlarged(bounds));
  node.dataset.sceneArt = name;
  stage.append(node);
}
// The same purple departure animation applies to recruits in the farmhouse.
const departureArt = {
  'living-scarecrow':'farm-scarecrow','spider-creature':'farm-spider',medusa:'farm-medusa',witch:'farm-witch',
  'living-doll':'doll','monster-under-the-bed':'bed-monster','shadow-creature':'shadow',
  doppelganger:'double','skeleton-reveal':'skeleton','undertaker-reveal':'undertaker-true',
  gargoyle:'gargoyle', banshee:'banshee', troll:'troll',
  'living-machine':'five-machine','the-hollow-stag':'five-wendigo-cuddle',marionettist:'five-marionettist-boy',
  'zombie-reveal':'zombie','werewolf-recruit':'werewolf-well','mumbles-recruit':'mumbles',
};
function departingSprite(dialogue) {
  const artName = departureArt[dialogue?.after] ?? departureArt[dialogue?.sceneEffect];
  if (!artName || state.reduceMotion || reducedMotion.matches) return null;
  return stage.querySelector(`.sprite[src*="/${artName}.webp"]`)?.cloneNode() ?? null;
}
function finishDialogue(slimeFadeComplete = false) {
  if(epilogueState(state)&&(performance.now()<epilogueReadyAt||panel.open))return;
  const d=state.dialogue;
  const finalLine=d&&d.index+1===d.lines.length;
  const boundary=state.tutorial===lessons.complete||['ending','troll','farm-complete','five-complete','six-homecoming','six-gargoyle-ready'].includes(d?.after)
    ||d?.sceneEffect==='razor-claws'||(state.chapter===4&&d?.after==='witch');
  if(replay===null&&finalLine&&boundary&&dialogueVoiceActive(d)){
    if(finalVoiceWait===null){
      const started=performance.now();
      const wait=()=>{
        finalVoiceWait=null;
        if(state.dialogue!==d||$('game').hidden)return;
        if(dialogueVoiceActive(d)&&performance.now()-started<30000){finalVoiceWait=setTimeout(wait,100);return;}
        if(dialogueVoiceActive(d))clearDialogueVoice();
        finishDialogue(slimeFadeComplete);
      };
      finalVoiceWait=setTimeout(wait,100);
    }
    return;
  }
  clearTimeout(finalVoiceWait);finalVoiceWait=null;
  clearDialogueVoice();
  const wasFinished = state.finished;
  const finishedHedge = state.dialogue?.sceneEffect === 'razor-claws';
  const descent = state.dialogue?.after === 'siren' && !state.reduceMotion && !reducedMotion.matches
    ? stage.querySelector('.sprite.siren-rise')?.cloneNode() : null;
  const isLastLine = state.dialogue && state.dialogue.index + 1 === state.dialogue.lines.length;
  const departure = isLastLine ? departingSprite(state.dialogue) : null;
  if (isLastLine && state.dialogue.after === 'living-slime' && slimeFadeComplete !== true &&
      playSlimePresentation('departing',900,() => finishDialogue(true))) {
    render();
    return;
  }
  if (state.dialogue?.sceneEffect === 'player-humming') playerHum.pause();
  const womanLeaving = state.dialogue?.after === 'farm-woman-gone';
  const boyDeparting=isLastLine&&d.after==='five-younger-left'&&state.room==='carousel-rear'&&!state.reduceMotion&&!reducedMotion.matches;
  const siblingsDeparting=isLastLine&&d.after==='five-children-gone'&&state.room==='funhouse';
  advance(state);
  const scriptedMemory=d?.after==='undertaker-memory'&&cemetery(state).memory;
  if(siblingsDeparting){const adventure=state;beginSiblingDeparture(adventure,()=>{if(state===adventure&&state.room==='funhouse'&&!$('game').hidden)render();},{reduced:state.reduceMotion||reducedMotion.matches});}
  if(boyDeparting){const adventure=state;beginDeparture(adventure,()=>{if(state===adventure&&state.room==='carousel-rear'&&!$('game').hidden)render();});}
  if(alternateDialogue(state,d))awardAchievements({earned:['alternate']});
  if(state.dialogue?.sceneEffect==='six-hellhound-play'&&state.dialogue.index%2===1)playAnimalEffect(gracieTouchBark);
  if (womanLeaving && !state.dialogue) {farm(state).crowArrival = true;beginWomanDeparture(state,{reduced:state.reduceMotion||reducedMotion.matches});}
  if(d?.after==='witch'&&state.dialogue?.sceneEffect==='farm-stew')playEffect(polishSlurp);
  if (replay!==null && finishedHedge && !state.dialogue) complete();

  if (state.chapter === 1 && !state.dialogue && state.story.endingReady && !state.story.endingOffered) {
    state.story.endingOffered = true;
  }
  render();
  if(scriptedMemory)openPanel('Last Memory',image(art('last-memory'),'memory-art','The Undertaker digs. His ointment tin slips into the grave.'));
  if (departure && (!state.dialogue || state.chapter === 5)) {
    departure.className = 'sprite encounter-departure';
    stage.append(departure);
    departure.addEventListener('animationend',() => departure.remove(),{once:true});
  }
  if (!state.dialogue && descent) {
    descent.className = 'sprite siren-dive';
    stage.append(descent);
    descent.addEventListener('animationend',() => descent.remove(),{once:true});
    const tail = sprite('siren-tail',cathedralPlacement.tail,'siren-tail');
    tail.addEventListener('animationend',() => tail.remove(),{once:true});
  }
  if (replay!==null && !wasFinished && state.chapter >= 4 && state.finished) {
    if (state.reduceMotion || reducedMotion.matches) complete();
    else {
      const completedGame = state;
      stage.querySelector('.farm-fade-to-black')?.addEventListener('animationend',() => {
        if (state === completedGame) complete();
      },{once:true});
    }
  } else if (replay!==null && !wasFinished && state.chapter === 3 && state.finished) complete();
  if (!state.dialogue && !panel.open) $('room').focus();
}
function mumblesRetrieval(bounds,item,animation) {
  const journey = pos(el('div',`sprite mumbles-shrink ${animation}`),bounds);
  journey.append(image(art('mumbles'),'mumbles-body'),image(itemArt(item),'carried-key'));
  if (animation === 'mumbles-couch' && !state.reduceMotion && !reducedMotion.matches) {
    const layers = pos(el('div','sprite sofa-mumbles'),[0,0,100,100]);
    addSofaLayers(layers,journey).then(()=>layers.classList.add('sofa-started'));
    stage.append(layers);
  } else if(animation==='mumbles-hole'&&!state.reduceMotion&&!reducedMotion.matches){
    const layers=pos(el('div','sprite tutorial-opening-layers'),[0,0,100,100]);
    const foreground=image(art('study'),'tutorial-opening-foreground');
    layers.append(journey,foreground);stage.append(layers);
    foreground.decode().then(()=>layers.classList.add('tutorial-opening-ready')).catch(()=>{});
  } else stage.append(journey);
}

function renderStudy(dialogue) {
  sprite('lottie',studyTargets['study-lottie']);
  if (state.tutorial === lessons.hand) prop('chest-key',[40,42,4,5]);
  if (state.tutorial >= lessons.talk) {
    const shrinking = dialogue?.lines[dialogue.index]?.[0] === 'Mumbles' && state.tutorial === lessons.hint;
    if (shrinking) {
      mumblesRetrieval(studyTargets.mumbles,'study-key','mumbles-hole');
    } else if (!state.found.includes('mumbles') || dialogue?.sceneEffect === 'mumbles-recruit') {
      sprite('mumbles',studyTargets.mumbles);
      if (state.found.includes('mumbles')) prop('repaired-bell',[52.3,75,2,3]);
    }
  }
  if (state.tutorial >= lessons.gather) sprite('study-chest-open',[61.5,30,20.7,42.5],'study-overlay');

  sprite('study-door-opening',studyTargets['study-opening'],'study-overlay');
  if (state.tutorial === lessons.shrink) prop('study-key',[93.6,71,1.7,3]);
  if (state.tutorial === lessons.leave && !dialogueBlocks(state)) navigationArrow('study-exit',studyExit);
}

const studyChapterTwo = room => Object.hasOwn(chapterTwoRooms,room);
function chapterTwoBackground(room,q) {
  if(room==='burial-grounds')return q.treeCleared&&!(state.dialogue?.sceneEffect==='cemetery-chop'&&!state.reduceMotion&&!reducedMotion.matches)?'burial-grounds-cleared':'burial-grounds-blocked';
  if(room==='cottage-rear')return 'cottage-rear-axe-free';
  if (room === 'cemetery-entrance' && q.gate) return 'cemetery-entrance-open';
  if (room === 'casket' && state.found.includes('skeleton')) return 'casket-empty';
  if (room === 'meadow' && q.hedge && !abilityPlayback) return 'meadow-cleared';
  if (room === 'mausoleum' && (q.coffin || q.zombieActive)) return 'mausoleum-lidless';
  return room === 'meadow' ? 'wolf-meadow' : room;
}
function renderCemetery(room,dialogue) {
  const q = cemetery(state);
  if (room === 'mausoleum' && !q.keyLit) sprite('bench-shadow',[13,59,19,16],'bench-shadow');
  const crows = room==='cemetery-entrance'?[[[21,6.3,9,14],false],[[69.5,6.8,9,14],true]]:room==='graveyard'?[[[2.7,10.4,6.1,8.4],false],[[18.5,16,4,7],true]]:room==='cottage-front'?[[[92,63,7.5,10.4],true]]:[];
  for(const [i,[bounds,flip]] of crows.entries()){
    const crow=sprite('farm-crow',bounds,`decorative-crow ${flip?'crow-flip':''}`);
    if(i&&!state.reduceMotion&&!reducedMotion.matches&&state.dialogue?.sceneEffect!=='crow-caw')crow.src=art('ability-crow-idle')+'?phase=right';
  }
  const props = {
    'cemetery-entrance':{toy:[81,80,4,5],toe:[13.375,85.5,3,4]},
    'cottage-rear':{rib:[26,83.625,4,5]},
    'cottage-interior':{tonic:[36,40,5,8]},
    mausoleum:{nightshade:[11,69,5,9],...(q.keyLit && !q.door ? {'cottage-key':[22,64,4,5]} : {})},
    meadow:{jaw:[16,80,5,5]},casket:{ointment:[23,69,5,6]},
  };
  for (const [id,bounds] of Object.entries(props[room] ?? {})) {
    if (!state.acquired.includes(id)) prop(id,bounds);
  }
  if(room==='casket'&&q.excavated&&!q.casketWorm)sprite('item-worm',[10,56,6,5],'casket-worm');
  if(room==='cottage-rear'){
    if(!state.acquired.includes('axe')&&!q.treeCleared)sprite('cemetery-axe',[26,68,9,13]);
  }
  if(room==='gravedigger-shed-interior'&&!state.acquired.includes('shovel'))sprite('cemetery-shovel',[54,34,22,57]);
  if(room==='burial-grounds'&&dialogue?.sceneEffect==='cemetery-chop'&&!state.reduceMotion&&!reducedMotion.matches)sprite('cemetery-axe',[38,40,20,36],'cemetery-chop-motion');
  if (room === 'graveyard') sprite(q.excavated ? 'grave-open' : 'grave-filled',[48,52,26,36]);
  if (room === 'graveyard' && dialogue?.lines[dialogue.index]?.[0] === 'Lottie' && !dialogue.hint && !abilityPlayback) sprite('lottie',[22,41,16,46]);
  if (room === 'cottage-interior') {
    if (teddyAtCottage(state) || dialogue?.sceneEffect === 'undertaker-reveal') sprite('teddy',teddyBounds);
    if (dialogue?.sceneEffect === 'undertaker-reveal') sprite('undertaker-true',[57,31,19,57],'reveal');
    else if (!state.found.includes('undertaker')) {
      sprite('undertaker-human',[57,31,19,57]);
      if(!state.reduceMotion&&!reducedMotion.matches){const vapor=pos(el('span','polish-held-steam'),[68,35,2.2,8]);vapor.setAttribute('aria-hidden','true');stage.append(vapor);}
    }
  }
  if (room === 'graveyard' && dialogue?.sceneEffect === 'skeleton-reveal') sprite('skeleton',[65,43,13,40],'skeleton-rise');
  if (room === 'mausoleum' && q.coffin) {
    sprite('sarcophagus-lid',[28,58,32,15],'lid-displaced');
    if (dialogue?.sceneEffect === 'zombie-reveal') sprite('zombie',[75,40,17,45],'reveal');
  } else if (room === 'mausoleum' && q.zombieActive) {
    const elapsed = mausoleumRattle === null ? Infinity : performance.now() - mausoleumRattle;
    const animate = elapsed < 1250 && !state.reduceMotion && !reducedMotion.matches;
    const lid = sprite('sarcophagus-lid',[36,44,36,16],animate ? `coffin-rattle cue-${q.zombieActive}` : '');
    if (animate) {
      lid.style.animationDelay = `-${elapsed}ms`;
      const dust = pos(el('div','coffin-dust'),[37,50,36,11]);
      dust.style.animationDelay = `-${elapsed}ms`;
      stage.append(dust);
    }
  }
  if (room === 'meadow' && q.wolf && !abilityPlayback && (!q.cured || dialogue?.sceneEffect === 'werewolf-recruit')) sprite(q.cured ? 'werewolf-well' : 'werewolf-itchy',q.cured ? [43,26,23,59] : [45,30,23,54]);
  if (room === 'meadow' && !q.wolf) {
    sprite('werewolf-itchy',[46,35,20,43],'silhouette');
  }
}

// Cat Purring wav by Belhene (CC0): https://freesound.org/people/Belhene/sounds/157837/
const teddyPurr = deferredEffect('https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/69d436681ea5497f6e0d95f57937528b19e6c42b65fa8ae0b22d788bca0108be/teddy-purr.mp3');
const gracieTouchBark = deferredEffect(hellhoundBark);
gracieTouchBark.volume = 0.4;
const crowCaw = deferredEffect('https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/4e3155aa2547e66a6577782d303e3155eb40df05e802531fad78c34b1340327f/crow-caw.mp3');
crowCaw.volume = 0.6;
const playerHum = deferredEffect('https://assets.lastlanternworkshop.com/my-beautiful-nightmares/audio/fc247e02a1137a4c4ebd35ac98ae5a48a86b739702758cd75ecbcf818259570f/player-hum.mp3');
playerHum.volume = 0.42;
const activeAnimalEffects = new Set([teddyPurr, gracieTouchBark, crowCaw]);
const farmEffectInstances = new Map();
const cemeteryChop=deferredEffect('./ambient-assets/cemetery-chop.ogg');cemeteryChop.volume=.45;
const polishSlurp=deferredEffect('./ambient-assets/polish-slurp.ogg');polishSlurp.volume=.20;
function playAnimalEffect(effect) {
  for (const active of activeAnimalEffects) if (active !== effect) active.pause();
  if (!activeAnimalEffects.has(effect)) activeAnimalEffects.add(effect);
  playEffect(effect);
}

const cathedralMoan = deferredEffect('./art/sacristy-moan.wav');
cathedralMoan.volume = 0.13;

function scheduleCathedralEvents() {
  clearTimeout(bubbleTimer);
  clearTimeout(chestMoanTimer);
  if (state.chapter !== 3) return;
  const q = cathedral(state);
  if (state.room === 'sacristy' && !state.found.includes('banshee') && !state.dialogue) {
    chestMoanTimer = setTimeout(() => {
      if ($('game').hidden || document.hidden || panel.open) return;
      playEffect(cathedralMoan);
      scheduleCathedralEvents();
    },11000 + Math.random()*9000);
  }
}

function renderCathedral(room, dialogue) {
  const q = cathedral(state);
  const speaker = dialogue?.lines[dialogue.index]?.[0];
  if (room === 'cathedral-exterior' && dialogue?.sceneEffect === 'cathedral-intro') {
    sprite('lottie',[13,43,18,50]);
  }
  if (room === 'cathedral-interior' && !q.sisterGone) {
    const conversation = dialogue?.sceneEffect === 'sister-conversation';
    sprite(conversation ? 'sister-talk' : 'sister',cathedralPlacement.sister);
    if (conversation) sprite('lottie',[24,43,17,50]);
  }
  if (room === 'sacristy') {
    sprite('spiderweb',[77,30,15,17],'sacristy-collectible-web');
    if (!state.acquired.includes('spider')) sprite('sacristy-spider',[81,36,3,5]);
    if (dialogue?.after === 'banshee') sprite('banshee',[45,22,37,60],'reveal');
  }
  if (room === 'cathedral-rooftop') {
    if (!q.brotherGone) {
      if (q.brotherTurned && spriteTransition && !state.reduceMotion && !reducedMotion.matches) {
        sprite('brother',cathedralPlacement.brother,'brother-turn-out');
        sprite('brother-talk',cathedralPlacement.brother,'brother-turn-in');
      } else {
        sprite(q.brotherTurned ? 'brother-talk' : 'brother',cathedralPlacement.brother);
      }
    }
    sprite('worm-bucket',cathedralPlacement.bucket);
    sprite('fishing-pole',cathedralPlacement.pole);
    if (q.sisterGone && !state.found.includes('gargoyle')) sprite('gargoyle',cathedralPlacement.gargoyle);
  }
  if (room === 'moonlit-dock') {
    if (!q.fisherGone) {
      const angry = dialogue?.after === 'fisher-gone';
      sprite(angry ? 'fisher-angry' : 'fisher',angry ? [43,30,27,60] : cathedralPlacement.fisher);
    }
    if (bubblesActive(q)) sprite(state.reduceMotion||reducedMotion.matches?'lake-bubbles':'siren-bubbles-final',cathedralPlacement.water,'siren-bubbles-review');
    if (dialogue?.after === 'siren') sprite('siren',cathedralPlacement.siren,'siren-rise');
  }
  if (room === 'aerial-lake') {
    const sky = el('div','lake-flight-layer');
    for (const [index,bounds] of [[0,[31,14,9,9]],[1,[42,17,9,9]],[2,[51,8,8,8]]]) {
      const crow = pos(el('div','flying-crow'),bounds);
      crow.style.setProperty('--flap-delay',`${index * -110}ms`);
      crow.append(image(art('crow'),'crow-frame crow-up'),image(art('crow-down'),'crow-frame crow-down'));
      sky.append(crow);
    }
    if (!state.acquired.includes('crow-feather')) {
      const feather = pos(image(art('lake-feather'),'sprite dropping-feather'),[44,32,4,8]);
      feather.dataset.sceneArt = 'lake-feather';
      sky.append(feather);
    }
    stage.append(sky);
  }
  if (room === 'under-bridge' && !state.found.includes('troll')) {
    const appearance = !q.trollRevealed ? 'silhouette' : dialogue?.sceneEffect === 'troll-laugh' ? 'troll-laugh' : '';
    sprite('troll',cathedralPlacement.troll,appearance);
    if(!q.trollRevealed)for(const [x,y] of [[33.5,52.8],[36.3,52.8]])stage.append(pos(el('span','troll-hidden-eye'),[x,y,1.05,1.45]));
    if (dialogue?.index === 0 && ['tooth-tug','tooth-rot'].includes(dialogue.sceneEffect) &&
      !state.reduceMotion && !reducedMotion.matches) {
      const tooth = sprite('troll-tooth',[35,55,4,7],dialogue.sceneEffect);
      tooth.addEventListener('animationend',() => tooth.remove(),{once:true});
    }
    if (speaker === 'Lottie' && dialogue?.after === 'troll') sprite('lottie',[53,42,16,53],'lottie-facing-troll reveal');
  }
}

function renderDialogueBubble(dialogue,room,canPinch = false) {
    const [speaker,lineText] = dialogue.lines[dialogue.index ?? 0];
    const ordinary=ordinaryDialogue(state,dialogue);
    const bubble = ordinary?el('div',canPinch?'bubble neighbor-warning ordinary-dialogue':'bubble ordinary-dialogue'):button('',finishDialogue,canPinch ? 'bubble neighbor-warning' : 'bubble');
    if(ordinary){bubble.setAttribute('role','status');bubble.setAttribute('aria-live','polite');}
    if(epilogueState(state))bubble.classList.add('epilogue-dialogue');
    const anchors = { 'You':[52,2], 'Lottie':dialogue.hint ? [67,5] : room === 'backyard' ? [64,8] : [48,10],
      'Living Doll':[70,25], 'Monster Under the Bed':[32,17], 'Shadow Creature':[52,14],
      'Neighbor':[51,6], 'Doppelgänger':[51,6], 'Zombie':[65,5], 'Skeleton':[63,7],
      'Teddy':[78,7], 'Gracie':[48,7], 'Crow':room === 'farm-woods' ? [7,3] : [39,2] };
    const towerClue=towerClueVisible(state,dialogue);
    if(towerClue)bubble.classList.add('tower-clue-dialogue');
    const [left,top] = epilogueState(state)?[50,4]:towerClue?[32,10]:anchors[speaker] ?? [50,8];
    bubble.style.setProperty('--left',`${left}%`);
    bubble.style.setProperty('--top',`${top}%`);
    const label=state.chapter===5?({'Fishing Boy':'Older Brother','Upstairs Brother':'Younger Brother','Balcony Boy':'Younger Brother'}[speaker]??speaker):speaker==='Broken Gargoyle'&&castle(state).gargoyleRestored?'Restored Gargoyle':speaker;
    if(dialogue.sceneEffect==='six-forge-plaque'){bubble.classList.add('plaque-dialogue');bubble.style.setProperty('--left','50%');bubble.style.setProperty('--top','2%');}
    bubble.append(el('strong',null,label),el('span',null,lineText));
    if (!ordinary) bubble.append(el('small',null,'Continue'));
    stage.append(bubble);
    if (!ordinary&&!panel.open) bubble.focus({preventScroll:true});
}

function revealEpiloguePage(){
  const shown=showEpiloguePage(state);
  if(shown&&replay===null&&epilogueState(state)?.complete)recordGameEvent('completed');
  return shown;
}
function renderEpilogue(e) {
  const p=epiloguePages[e.page],d=state.dialogue;
  // Retain the current animation on incidental renders; saved pages replay only their own transition.
  const key=e.page+':'+e.phase+':'+(d?.index??'-');
  if(epilogueRenderState===state&&epilogueRenderKey===key)return;
  clearEpiloguePresentation();
  epilogueRenderState=state;epilogueRenderKey=key;
  stage.replaceChildren();clearHighlight();
  stage.dataset.cursor='hand';
  stage.classList.remove('tutorial-study');
  $('scene-layout').style.setProperty('--ratio','1.7777777778');
  const currentArt=()=>p.title?image(art('wordmark'),'epilogue-title',p.alt):image(art(p.art),'scene epilogue-art',p.alt);
  preloadEpilogueArt(epiloguePages[e.page+1]?.art);
  if(e.phase==='transition'){
    const prev=epiloguePages[e.page-1];
    const outgoing=image(art(prev?.art??castleSceneArt(state)),'scene epilogue-art epilogue-out',prev?.alt??'The snowy castle rooftop');
    const incoming=currentArt();incoming.classList.add('epilogue-in');
    stage.append(outgoing,incoming);
    const still=state.reduceMotion||reducedMotion.matches;
    const out=still?120:(e.page===0?2500:e.page===8?2600:1100);
    const pause=prev?.afterHold??0;
    const hold=e.page===0?1000:e.page===4?950:350;
    const fadeIn=still?120:(e.page===4?2900:1500);
    stage.style.setProperty('--ep-out',out+'ms');
    stage.style.setProperty('--ep-pause',pause+'ms');
    stage.style.setProperty('--ep-hold',hold+'ms');
    stage.style.setProperty('--ep-in',fadeIn+'ms');
    // Do not begin a fade until the actual next illustration is decoded.
    stage.classList.remove('epilogue-animate');
    const activeState=state,activeKey=key;
    const decoded=Promise.allSettled([incoming.decode(),outgoing.decode()]);
    let decodeTimer;
    Promise.race([decoded,new Promise(resolve=>{decodeTimer=epilogueDecodeTimer=setTimeout(()=>resolve([{status:'rejected'}]),12000);})]).then(([next])=>{
      clearTimeout(decodeTimer);
      if(state!==activeState||epilogueRenderKey!==activeKey||$('game').hidden)return;
      if(next.status==='rejected'){
        const retry=button('Retry illustration',()=>{clearEpiloguePresentation();render();},'epilogue-retry');
        const proceed=button('Continue without illustration',()=>{if(state===activeState&&epilogueRenderKey===activeKey){revealEpiloguePage();render();}},'curtain-next');
        const recovery=el('div','epilogue-recovery');recovery.append(retry,proceed);stage.append(recovery);retry.focus({preventScroll:true});return;
      }
      stage.classList.add('epilogue-animate');
      epilogueLater(pause+out+hold+fadeIn,()=>{revealEpiloguePage();render();});
    });
    return;
  }
  stage.classList.remove('epilogue-animate');
  stage.append(currentArt());
  if(p.title){
    if(replay===7){stage.append(button('Return to Chapter Selection',()=>{titleScreen();chapterSelection();},'curtain-next'));return;}
    stage.append(button('Continue',beginCurtain,'curtain-next'));
    epilogueLater(2200,beginCurtain);
    return;
  }
  if(!d){
    epilogueLater(p.hold,()=>{nextEpiloguePage(state);render();});
    return;
  }
  const delay=d.index===0?(p.introHold??0):(e.page===0&&d.index===4?900:0);
  const reveal=()=>{
    renderDialogueBubble(d,state.room);
    epilogueReadyAt=performance.now()+650;
    $('options').disabled=false;
    syncVisibleVoice();
  };
  if(delay){$('options').disabled=true;epilogueLater(delay,reveal);}
  else reveal();
}
function renderOrdinaryScenery(priority=false) {
  for(const {id,bounds,name} of sceneryTargets(interactionView(state),mode,selection)) {
    if(priority!==(state.room==='farm-tower'&&name==='High window'))continue;
    const action=actionFor(id);
    if(action)hotspot(action.label,bounds,()=>activate(id),id,interactionHighlight(state.room,id));
  }
}

// Subtle scene-relative musical notes for successful singing only. No audio replacement.
const singingEffects = {'three-hypnosis':[62,43,6,-5],'farm-hypnosis':[38,51,10,-4],'five-hypnosis':[32,53,1,-8],'six-hypnosis':[21,40,-12,-4]};
const singingSeen=new WeakSet();
function renderSingingNotes(dialogue){
  const coords=singingEffects[dialogue?.sceneEffect];
  if(!coords||dialogue.index!==0||singingSeen.has(dialogue)||state.reduceMotion||reducedMotion.matches)return;
  singingSeen.add(dialogue);
  const [x,y,dx,dy]=coords;
  for(let i=0;i<3;i++){
    const note=pos(el('span','ability-singing-note',i===1?'♫':'♪'),[x+i*1.6,y+i*2.5,3.5,6]);
    note.setAttribute('aria-hidden','true');
    note.style.setProperty('--song-x',`${dx/3.5*100}%`);
    note.style.setProperty('--song-y',`${dy/6*100}%`);
    note.style.setProperty('--song-delay',`${i*220}ms`);
    stage.append(note);
  }
}

function renderContainerInspection(){
  const chest=containerInspection==='study-chest';
  clearHighlight();stage.replaceChildren(image(art(chest?'study-chest-interior':'cottage-toolbox-filled'),'scene',chest?'Inside the Chest':'Inside the Toolbox'));
  stage.dataset.cursor=mode; $('scene-layout').style.setProperty('--ratio',16/9);
  const contents=chest?{'broken-bell':[28,49,15,20],clapper:[60,54,9,12]}:{crowbar:[48,43,42,26]};
  for(const [id,bounds] of Object.entries(contents)){
    if(state.acquired.includes(id))continue;
    if(id==='crowbar')sprite('cemetery-crowbar-horizontal',bounds);else prop(id,bounds);
    if(!dialogueBlocks(state)&&['hand','eye'].includes(mode)&&!selection){const action=actionFor(id);if(action)hotspot(action.label,bounds,()=>activate(id),id,{highlight:true,secret:false,art:[id==='crowbar'?'cemetery-crowbar-horizontal':id]});}
  }
  if(!chest&&!dialogueBlocks(state)&&['eye','hand'].includes(mode)&&!selection){
    hotspot('Other tools',[9,27,34,35],()=>{retireFeedback();speak(state,[['You',mode==='eye'?'A hammer, wrench and pliers lie in the old toolbox.':'These tools can stay here.']]);render();},'toolbox-ordinary',{highlight:false,secret:false,art:[]});
  }
  if(state.dialogue)renderDialogueBubble(state.dialogue,state.room);
  if(!dialogueBlocks(state)) {const back=pos(button('↓ Return',()=>{retireFeedback();containerInspection=null;selection=null;render();},'container-return'),[39,84,22,12]);back.setAttribute('aria-label','Return');stage.append(back);}
}
function renderStage() {
  if (abilityPlayback?.node.isConnected) return;
  navigationRoutes=[];navigationFocus=null;
  const room = state.room;
  if(containerInspection){renderContainerInspection();return;}
  const storybook=epilogueState(state);
  if(storybook){if(Number.isInteger(storybook.curtainIndex))renderCurtain(storybook);else renderEpilogue(storybook);return;}
  if (state.chapter === 6 && !state.tutorial) {
    const scene = castleLocations[room];
    if(storageDark(state)){
      clearHighlight();stage.replaceChildren(el('div','scene storage-blackout'));
      stage.dataset.cursor=mode;
      $('scene-layout').style.setProperty('--ratio',rooms[room][1]);
      if(abilityPlayback){stage.append(abilityPlayback.node);return;}
      if(!dialogueBlocks(state)){
        const action=actionFor('storage-dark');
        if(action)hotspot(action.label,[24,0,76,100],()=>activate('storage-dark'),'storage-dark',{highlight:false,secret:false,art:[]});
        for(const [destination,exit] of Object.entries(scene.exits))if(castleExitAllowed(state,destination))navigationArrow(destination,exit);
      }
      if(state.dialogue?.lines.length)renderDialogueBubble(state.dialogue,room);
      return;
    }
    if(['six-homecoming','six-gargoyle-ready'].includes(state.dialogue?.after)){preloadEpilogueArt(epiloguePages[0].art);prepareEpilogueSoundtrack();}
    clearHighlight();
    stage.replaceChildren(image(art(state.dialogue?.sceneEffect==='six-den-peek'?'six-den-occupied-fire-static':state.dialogue?.sceneEffect==='six-mechanical'&&!abilityPlayback?'six-study-open-empty':castleSceneArt(state)==='six-den'?'six-den-fire-static':castleSceneArt(state)),'scene',scene.name));
    const sceneBackground=state.dialogue?.sceneEffect==='six-den-peek'?'six-den-occupied':castleSceneArt(state);
    if(sceneBackground!=='six-castle-garden')mountApprovedAmbient(stage,sceneBackground,{reduced:state.reduceMotion||reducedMotion.matches});
    mountRoundFour(stage,sceneBackground,{reduced:state.reduceMotion||reducedMotion.matches});
    mountFinalPolish(stage,sceneBackground,state,{reduced:state.reduceMotion||reducedMotion.matches});
    stage.dataset.cursor = mode;
    stage.classList.remove('tutorial-study');
    $('scene-layout').style.setProperty('--ratio',rooms[room][1]);
    const flowerCloseup=castleFlowerCinematic(state);
    if(flowerCloseup){
      const cinematic=el('div','castle-flower-closeup');
      cinematic.append(image(art(flowerCloseup.art),'castle-flower-portrait'+(flowerCloseup.grayscale?' castle-grayscale':''),'The Abomination gently holding the little flower'));
      stage.replaceChildren(cinematic);
      renderDialogueBubble(state.dialogue,room);
      return;
    }
    for (const pose of castleCharacterSprites(state)) {
      const node=sprite(pose.art,pose.bounds,pose.grayscale ? 'castle-character castle-grayscale' : 'castle-character');
      node.dataset.castleCharacter=pose.id;
      node.alt=pose.name;
      if(['abomination','hellhound'].includes(pose.id)&&state.dialogue?.sceneEffect==='six-recruited-'+pose.id)node.classList.add('castle-recruit-color');
      if(pose.silhouette)node.classList.add('castle-silhouette');
      if(pose.peeking){
        node.classList.add('castle-peeking');
        const foreground=sprite('six-castle-garden',[0,0,100,100],'castle-garden-foreground');
        node.style.visibility='hidden';
        foreground.decode().then(()=>{node.style.visibility='';}).catch(()=>foreground.remove());
      }
    }
    for(const prop of castleSceneProps(state))if(!(abilityPlayback?.crow&&prop.art==='farm-crow'))sprite(prop.art,prop.bounds,prop.style);
    if(room==='six-rooftop'&&!state.reduceMotion){
      const snow=el('div','castle-snow');snow.setAttribute('aria-hidden','true');for(let i=0;i<14;i++){let f=el('i');f.style.setProperty('--x',((i*37)%100)+'%');f.style.setProperty('--delay',(-i*1.3)+'s');f.style.setProperty('--duration',(7+i%5)+'s');snow.append(f);}stage.append(snow);
    }
    const effect=state.dialogue?.sceneEffect;
    // The occupied cutaway uses its own illustration; the empty Den remains untouched.
    if(effect==='six-den-peek')stage.querySelector('.scene').addEventListener('error',e=>{e.currentTarget.src=art('six-den');sprite('six-caretaker-reading',[42,43,24,39]);sprite('six-housekeeper-standing',[30,36,15,46]);sprite('six-german-shepherd',[27,72,19,17]);},{once:true});
    if(['six-den-retreat','six-den-safe','six-spider-safe'].includes(effect)||effect==='six-spiders'&&state.dialogue.index>0)sprite('lottie',[36,45,12,47]);
    if(effect==='six-castle-intro'||effect==='six-bridge-intro'){sprite('lottie',[29,42,14,50]);sprite('gargoyle',[59,32,23,58]);}
    if(room==='six-rooftop'){sprite(castle(state).gargoyleRestored?'six-restored-gargoyle':'six-broken-gargoyle',[75,30,17,34]);sprite('gargoyle',[29,35,16,38]);sprite('lottie',[19,52,12,45]);}
    if(effect==='six-forge-plaque')stage.append(image(art('six-forge-plaque'),'castle-plaque-closeup','Installed by Forge — Never Serviced'));
    if(effect==='six-telescope')stage.append(image(art('six-rooftop-battlements'),'castle-telescope','View through telescope'));
    if(['six-stone','six-masonry','six-flight'].includes(effect))stage.append(el('div','castle-cinematic '+effect));
    if(effect==='six-masonry')sprite('six-prop-rubble',room==='six-boiler'?[82,50,14,19]:[65,33,18,17],'castle-rubble');
    // Spidercraft is illustrated once by the scene-relative environmental motion.
    if(effect==='six-tear'&&abilityPlayback)sprite('six-prop-tapestry',[67,12,17,33],'castle-grayscale');
    if(effect==='six-memory')stage.append(image(art(room==='six-caretaker'?'six-memory-bedroom':'six-memory-basement'),'castle-memory','A faded memory of the concealed passage'));
    if(effect==='six-footprints') (castleFootprints[room]??[]).forEach(([x,y,w,h,angle],index)=>{
      const print=sprite('six-bootprint',[x,y,w,h],'castle-footprint');
      print.style.setProperty('--footprint-angle',`${angle}deg`);
      print.style.setProperty('--footprint-delay',`${index*180}ms`);
      print.style.setProperty('--footprint-mirror',index%2===0?'1':'-1');
    });
    
    renderSingingNotes(state.dialogue);
    if(abilityPlayback){stage.append(abilityPlayback.node);return;}
    if (!dialogueBlocks(state)) {
      renderOrdinaryScenery();
      for(const target of castleTargetSpecs(state,selection)){const action=actionFor(target.id);if(action)hotspot(action.label,target.bounds,()=>activate(target.id),target.id,{highlight:!['dog','ghost','hellhound','caretaker','abomination','forge-plaque','basement-wall'].includes(target.id),secret:false,art:[target.id==='six-flower-bulb'?'six-prop-bulb':target.id.startsWith('six-')?'six-item-'+target.id.slice(4):({'tapestry':'six-prop-tapestry','bulb':'six-prop-bulb','stone-button':'six-prop-button','forge-plaque':'six-forge-plaque','floorboard':'six-prop-floorboard'})[target.id]??target.id]});}
      for (const [destination,exit] of Object.entries(scene.exits)) if(castleExitAllowed(state,destination)&&!(room==='six-upper'&&destination==='six-housekeeper'&&(selection||castle(state).dogIn&&mode==='hand')))navigationArrow(destination,exit);
    }
    if (state.dialogue?.lines.length) renderDialogueBubble(state.dialogue,room);
    return;
  }
  const dialogue = state.dialogue;
  const line = dialogue?.index ?? 0;
  const slimePhase = slimePresentation?.dialogue === dialogue ? slimePresentation?.phase : null;
  const pending = state.pending;
  const chapterFive = Object.hasOwn(chapterFiveRooms,room);
  const chapterFour = Object.hasOwn(chapterFourRooms,room);
  const chapterThree = Object.hasOwn(chapterThreeRooms,room);
  const chapterTwo = studyChapterTwo(room);
  const background = chapterFive ? workshopLocations[room].art : chapterFour ? farmBackground(state) : chapterTwo ? chapterTwoBackground(room,cemetery(state))
    : room === 'porch' && porchOpen(state) ? 'door' : room;
  clearHighlight();
  const finalBackground=({'cathedral-interior':'cathedral-interior-dim','cottage-interior':'cottage-interior-fire-static','living':'living-fire-static','gravedigger-shed-interior':'gravedigger-shed-interior-toolbox'})[background]??background;
  stage.replaceChildren(image(art(finalBackground),'scene',state.tutorial ? study.name : rooms[room][0]));
  mountApprovedAmbient(stage,background==='cottage-rear-axe-free'?'cottage-rear':background,{reduced:state.reduceMotion||reducedMotion.matches,tutorial:!!state.tutorial});
  mountRoundFour(stage,background==='cottage-rear-axe-free'?'cottage-rear':background,{reduced:state.reduceMotion||reducedMotion.matches,tutorial:!!state.tutorial});
  mountFinalPolish(stage,background,state,{reduced:state.reduceMotion||reducedMotion.matches});
  const environment = actionFor('environment');
  if (environment) {
    // Append before the object and exit buttons so they take pointer priority.
    const scenery = pos(button('',() => activate('environment'),'hotspot'),[0,0,100,100]);
    scenery.dataset.target = 'environment';
    scenery.setAttribute('aria-label',environment.label);
    stage.append(scenery);
  }
  stage.dataset.cursor = mode;
  stage.classList.toggle('tutorial-study',Boolean(state.tutorial));
  $('scene-layout').style.setProperty('--ratio',state.tutorial ? study.ratio : rooms[room][1]);
  if (state.tutorial) renderStudy(dialogue);
  if (chapterTwo) renderCemetery(room,dialogue);
  if (chapterThree) renderCathedral(room,dialogue);
  if (chapterFive) {
    const foliagePhase = abilityPlayback ? (abilityPlayback.clearing ? 'falling' : 'cutting') : null;
    if(state.reduceMotion||reducedMotion.matches)cancelSiblingDeparture(state);
    renderWorkshop(state,sprite,spriteTransition,foliagePhase);
    if(!state.reduceMotion&&!reducedMotion.matches){mountDeparture(stage,state);mountSiblingDeparture(stage,state,art);}else cancelDeparture(state);
    if (state.finished) stage.append(el('div','farm-fade-to-black'));
  }
  if (dialogue?.sceneEffect === 'five-slime-restore') {
    const fromStone = dialogue.slimeRelease === 'stone';
    const bounds = fromStone ? workshopBounds(state,'slime') : [39,55,22,36];
    if (slimePhase === 'reveal') {
      sprite(null,bounds,`five-ooze-pool five-slime-spill ${fromStone ? 'five-ooze-stone' : ''}`);
    }
    const appearance = slimePhase === 'reveal' ? 'five-slime-emerge'
      : slimePhase === 'departing' ? 'encounter-departure' : '';
    sprite('five-slime',bounds,appearance);
  }
  if (chapterFour) {
    renderFarm(state,sprite);
    mountWomanDeparture(stage,state,art,{reduced:state.reduceMotion||reducedMotion.matches});
    if (state.finished) stage.append(el('div','farm-fade-to-black'));
  }
  if (room === 'street' && !state.intro) sprite('lottie',[36,28,22,64]);
  if (room === 'bedroom') {
    sprite(state.found.includes(mainIds.doll) || pending === mainIds.doll ? 'shelf-empty':'shelf',dollShelf.sprite,'shelf-dolls');
    if (dialogue?.lines[line]?.[0] === 'Lottie' && !dialogue.hint) sprite('lottie',[68,31,15,61]);
    if (!state.acquired.includes('flashlight')) prop('flashlight',[51,46,5,5]);
    if (pending === mainIds.doll) sprite('doll',[69,44,14,50],line === 0 ? 'silhouette' : line === 1 ? 'reveal' : '');
    if (state.story.bedSeen && !state.found.includes(mainIds.bed)) {
      if (pending === mainIds.bed && line > 0) sprite('bed-monster',[14,55,36,35],line === 1 ? 'reveal' : '');
      else {
        sprite('bed-monster',[14,60,25,13],'silhouette under-bed');
        const skirt = image(art('bedroom'),'skirt');
        stage.append(skirt);
        for (const x of [24.4,27.4]) stage.append(pos(el('div','bed-eye'),[x,65.3,1.5,2.6]));
      }
    }
  }
  if (room === 'living') {
    preloadSofaLayers();
    if (!state.acquired.includes('battery')) prop('battery',[16,77,2.5,3]);
    if (dialogue?.sceneEffect === 'mumbles-couch') mumblesRetrieval([34,64,13,24],'battery','mumbles-couch');
  }
  if (room === 'backyard' && dialogue?.after === 'ending' && !abilityPlayback) sprite('lottie',[59,25,22,69]);
  if (room === 'backyard' && pending === mainIds.shadow) {
    sprite('shadow',[43,31,23,63],line === 0 ? 'shadow-appear' : '');
  } else if (!state.tutorial && !chapterTwo && !chapterThree && !chapterFour && !chapterFive && visibleTarget(state,'shadow')) {
    stage.append(pos(el('div','concealed-shadow'),shadows[room]));
  }
  if (room === 'porch' && porchOpen(state) && !state.found.includes(mainIds.double)) {
    const double = state.found.includes(mainIds.double) || (pending === mainIds.double && line > 0);
    sprite(double ? 'double' : 'neighbor',[42,29,21,55],
      pending === mainIds.double && line === 0 ? 'flicker' : pending === mainIds.double && line === 1 ? 'reveal' : '');
  }
  if (!state.tutorial && !dialogueBlocks(state) && !state.finished) {
    const links = chapterFive ? workshopExits[room] : chapterFour ? farmExits[room] : chapterThree ? chapterThreeExits[room] : chapterTwo ? chapterTwoExits[room] : exits[room];
    for (const [destination,exit] of Object.entries(links)) {
      if (chapterTwoExitAllowed(state,destination) && farmExitAllowed(state,destination) && workshopExitAllowed(state,destination)) navigationArrow(destination,exit);
    }
    if (cottageSideExits[room]) navigationArrow(...cottageSideExits[room]);
    if (room === 'street' && chapterOneDepartureReady(state)) navigationArrow('cemetery-entrance',['up',[43,8,14,28]]);
  }
  renderOrdinaryScenery();
  const targets = chapterFive ? Object.fromEntries(Object.keys(workshopTargets[room] ?? {}).map(id => [id,workshopBounds(state,id)]))
    : chapterFour ? Object.fromEntries(Object.keys(farmTargets[room]).map(id => [id,farmTargetBounds(state,id)]))
    : chapterThree || chapterTwo ? Object.fromEntries(
    Object.entries(chapterThree ? chapterThreeTargets[room] : chapterTwoTargets(room)).map(([id,[,bounds]]) => [id,bounds]))
    : state.tutorial ? studyTargets : {...actions,shadow:shadows[room]};
  const enlargedTargets = chapterTwo ? new Set(['toy','toe','rib','crowbar','tonic','cottage-key','nightshade','jaw','ointment'])
    : state.tutorial ? new Set(['chest-key','broken-bell','clapper','study-opening'])
    : chapterFour ? new Set(['gloves-box','worn-shoes']) : null;
  const revealed = {
    wolfRevealed: room === 'meadow' && cemetery(state).wolf,
    trollRevealed: room === 'under-bridge' && cathedral(state).trollRevealed,
    dollRecruited: state.found.includes(mainIds.doll),
  };
  for (const [target,bounds] of Object.entries(targets)) {
    if((state.tutorial&&['broken-bell','clapper'].includes(target))||(state.room==='gravedigger-shed-interior'&&target==='crowbar'))continue;
    const action = actionFor(target);
    // An unlocked shed door is native navigation, not an overlapping inspection.
    const doorExit = ((target === 'gate' && cemetery(state).gate) || (target === 'cottage-door' && cemetery(state).door) ||
      (state.room === 'gravedigger-shed' && target === 'shed-door' && cemetery(state).shedUnlocked));
    const towerExit = !selection && (target === 'distant-tower' || target === 'tower' && farm(state).towerAccess);
    if (action && !doorExit && !towerExit) {
      hotspot(action.label,enlargedTargets?.has(target) ? enlarged(bounds) : bounds,() => activate(target),target,
        interactionHighlight(state.tutorial ? 'study' : room,target,revealed));
      if (target === 'crow-feather') stage.lastElementChild.classList.add('dropping-feather');
    }
  }
  renderOrdinaryScenery(true);
  renderSingingNotes(dialogue);
  if (abilityPlayback) {
    if (!abilityPlayback.clearing) stage.append(abilityPlayback.node);
    return;
  }
  const canPinch = !state.tutorial && !chapterTwo && !chapterThree && !chapterFour && !chapterFive && visibleTarget(state,'elbow');
  if (!slimePhase && dialogue?.lines.length && dialogue.sceneEffect !== 'farm-crow-sight' && !(spriteTransition && dialogue.sceneEffect === 'five-awakening')) {
    renderDialogueBubble(dialogue,room,canPinch);
  }
}

function openLoadout(type, focusId) {
  if(dialogueBlocks(state)||state.finished||spriteTransition||abilityPlayback||(slimePresentation&&slimePresentation.dialogue===state.dialogue))return;
  if(retireFeedback())render();
  const title = type === 'item' ? 'Inventory' : 'Abilities';
  const entries = loadoutEntries(state,type);
  const cards = state.tutorial ? tutorialHighlight(interactionView(state),mode,selection).cards : null;
  const grid = el('div','loadout-grid');
  const details = el('p','loadout-details');
  details.id = 'loadout-details';
  const describe = entry => {
    details.replaceChildren(el('strong',null,entry.name),document.createTextNode(entry.description));
  };
  const selected = entries.find(entry => entry.id === selection?.id);
  if (selected) describe(selected);
  else details.textContent = type === 'item' ? 'Examine an item here, or select it to use in the scene.' : 'Select an ability to use it in the scene.';

  for (const entry of entries) {
    const card = button(entry.name,() => select(entry.id,type),'loadout-slot');
    card.prepend(image(entry.src));
    card.dataset.choice = entry.id;
    if (cards?.includes(entry.id)) card.classList.add('tutorial-focus');
    card.disabled = Boolean(dialogueBlocks(state) || state.finished || (gearboxInspection && entry.id === 'captured-slime'));
    card.setAttribute('aria-pressed',String(selection?.id === entry.id || Boolean(selection?.parts?.includes(entry.id))));
    card.setAttribute('aria-describedby',details.id);
    card.addEventListener('pointerenter',() => describe(entry));
    card.addEventListener('focus',() => describe(entry));
    grid.append(card);
  }
  if (!entries.length) {
    grid.append(el('p','loadout-empty',type === 'item' ? 'Your inventory is empty.' : 'No abilities discovered.'));
    details.hidden = true;
  }
  const message = el('p','loadout-message',feedback);
  message.setAttribute('role','status');
  const foot = el('div','loadout-actions');
  if (selection) foot.append(button('Clear selection',() => { clear(); openLoadout(type); }));
  foot.append(button(gearboxInspection ? 'Return to Gearbox' : 'Return to Scene',() => gearboxInspection ? showGearbox() : panel.close()));
  openPanel(title,grid,details,message,foot);
  panel.classList.add('loadout');
 const content=el('div','loadout-content');content.append(...panel.childNodes);panel.append(content);
  if (focusId) grid.querySelector(`[data-choice="${focusId}"]`)?.focus({preventScroll:true});
}
const towerCue=createTowerCue({
  voiceStatus:dialogueVoiceStatus,voiceProgress:dialogueVoiceProgress,
  isVisible:d=>!$('game').hidden&&!document.hidden&&!panel.open&&!abilityPlayback&&!spriteTransition&&
    state.dialogue===d&&towerClueVisible(state,d)&&Boolean(stage.querySelector('.tower-clue-dialogue')),
  show:()=>{
    const reduced=state.reduceMotion||reducedMotion.matches;
    const node=sprite(null,towerWindowBounds,'farm-tower-window-cue'+(reduced?' static-cue':''));
    setTimeout(()=>node.remove(),reduced?1600:1100);
  }
});
function syncTowerCue(){
  towerCue.observe(towerClueVisible(state,state.dialogue)&&!$('game').hidden&&!document.hidden&&!panel.open&&stage.querySelector('.tower-clue-dialogue')?state.dialogue:null);
}
function syncVisibleVoice() {
  const visible=!$('game').hidden && stage.querySelector('.bubble') ? state.dialogue : undefined;
  if(panel.open&&panel.classList.contains('sanctuary-panel')&&(!visible||!ordinaryDialogue(state,visible))){syncTowerCue();return;}
  syncDialogueVoice(visible);
  syncTowerCue();
}

const roomAmbience=createRoomAmbience();
const finalAmbience=createRoomAmbience(undefined,()=>finalAmbientChoice(state));
const ambientBirds=createBirdScheduler();
const streetGust=createStreetGust();
function syncRoundFourAudio(){
 const visible=!$('game').hidden&&!document.hidden&&!hideActive&&!campaignHandoff&&!epilogueState(state)&&!containerInspection&&!state.tutorial;
 roomAmbience.sync({room:state.dialogue?.sceneEffect==='six-den-peek'?'six-den':state.room,enabled:soundEnabled(),volume:effectVolume(),visible});
 finalAmbience.sync({room:state.room,enabled:soundEnabled(),volume:effectVolume(),visible});
 streetGust.sync({plane:stage.querySelector('.round-four-ambient'),visible:visible&&state.room==='street',reduced:state.reduceMotion||reducedMotion.matches,enabled:soundEnabled(),volume:effectVolume()});
 const birds=visible&&!state.reduceMotion&&!reducedMotion.matches?[...stage.querySelectorAll('[data-scene-art="farm-crow"]:not(.farm-crow-landing)')]:[];
 ambientBirds.sync(visible?state.room:null,birds,()=>!document.hidden&&!$('game').hidden&&!panel.open&&!state.dialogue&&!abilityPlayback&&soundEnabled(),()=>playEffect(crowCaw));
}
function stopRoundFourAudio(){roomAmbience.stop();finalAmbience.stop();ambientBirds.stop();streetGust.stop();resetAmbientClock();}
document.addEventListener('visibilitychange',syncRoundFourAudio);
document.addEventListener('visibilitychange',syncTowerCue);
document.addEventListener('pointerdown',()=>{if(!$('game').hidden)syncRoundFourAudio();},{passive:true});
window.addEventListener('pagehide',stopRoundFourAudio);
function render() {
  if(campaignHandoff||hideActive)return;
  registerDiscoveries();trackAchievements();
  if (!state.tutorial && state.chapter === 1 && state.room === 'street' &&
      !state.intro && !state.finished && !state.dialogue) {
    speak(state,opening,'intro');
  }
  const storybook=epilogueState(state);
  $('game').classList.toggle('storybook',Boolean(storybook));
  if(storybook){
    selection=null;feedback='';
    if($('options').parentElement===optionsHome)$('game').querySelector('.game-header').append($('options'));
  }else{
    if($('options').parentElement!==optionsHome)optionsHome.append($('options'));
    clearEpiloguePresentation();
  }
  const openingLocked = state.dialogue?.after === 'intro';
  selectSoundtrack(adventureSoundtrack());
  if (abilityPlayback && (state.reduceMotion || state.dialogue !== abilityPlayback.dialogue)) stopAbilityAnimation();
  autosave();
  const chapterHeading=$('chapter-title');
  const chapterNameText=state.tutorial ? tutorialTitle : chapterLabel(state);
  if(storybook)chapterHeading.textContent=chapterNameText;
  else {
    const currentTitle=button(chapterNameText,()=>openPanel(chapterNameText,illustratedChapter(state.tutorial?0:state.chapter,chapterNameText),button('Return to Scene',()=>panel.close())),'chapter-title-trigger');
    currentTitle.disabled=Boolean(dialogueBlocks(state)||spriteTransition||abilityPlayback);
    currentTitle.setAttribute('aria-label',chapterNameText+' — view chapter illustration');
    chapterHeading.replaceChildren(currentTitle);
  }
  document.documentElement.classList.toggle('reduce',state.reduceMotion);
  $('room').textContent = state.tutorial ? study.name : storybook?(storybook.page===4?'My Beautiful Nightmares':storybook.complete?'':'Lottie’s Bedroom'):rooms[state.room][0];
  $('room').tabIndex = -1;
  $('guide').disabled = Boolean(dialogueBlocks(state) || state.finished || spriteTransition);
  const slimeAnimating = slimePresentation && state.dialogue === slimePresentation.dialogue;
  const loadoutLocked=Boolean(dialogueBlocks(state)||state.finished||openingLocked||abilityPlayback||spriteTransition||slimeAnimating);
  $('inventory-button').disabled = loadoutLocked;
  $('abilities-button').disabled = loadoutLocked;
  $('sanctuary').disabled = Boolean(openingLocked || spriteTransition || slimeAnimating || abilityPlayback);
  $('options').disabled = Boolean(openingLocked || spriteTransition || slimeAnimating || abilityPlayback || storybook&&(storybook.phase==='transition'||(!state.dialogue&&!storybook.complete)));
  $('guide').title = 'Ask Lottie for a hint';
  renderStage();
  syncRoundFourAudio();
  finalizeNavigation();
  syncVisibleVoice();
  scheduleCathedralEvents();
  const chapter = $('chapter-action');
  chapter.replaceChildren();
  const chapterName = `Chapter ${chapters[state.chapter].number}`;
  if (state.tutorial === lessons.complete && !state.dialogue) {
    chapter.append(button('Tutorial Complete',tutorialComplete));
    if (replay!==null&&!panel.open) tutorialComplete();
  } else if (replay!==null && !state.tutorial && !state.dialogue && state.chapter !== 6 && (state.finished || (state.chapter === 3 && cathedral(state).complete) || (state.chapter === 2 && cemetery(state).hedge && !state.dialogue) || (state.chapter === 1 && state.story.chapterOneComplete))) chapter.append(button(`${chapterName} Complete`,complete));
  else if (state.chapter === 1 && state.story.endingReady && !dialogueBlocks(state)) chapter.append(button('Leave for the Cemetery',complete));
  for (const control of $('cursors').querySelectorAll('button')) {
    control.disabled = Boolean(dialogueBlocks(state) || state.finished || spriteTransition);
    control.setAttribute('aria-pressed',String(control.dataset.mode === mode));
  }
  const selectedName = selection?.type === 'item' ? items[selection.id] : bios[selection?.id]?.[2];
  $('status').textContent = storageBlocked ? 'Browser storage is unavailable.' : [selectedName && `Selected · ${selectedName}`,feedback].filter(Boolean).join(' — ');
  $('cancel').hidden = !selection;
  for (const node of $('game').querySelectorAll('.tutorial-focus')) node.classList.remove('tutorial-focus');
  if (state.tutorial) {
    const focus = state.tutorial===lessons.gather&&!containerInspection&&!dialogueBlocks(state)&&mode==='hand'?{target:'study-chest'}:tutorialHighlight(interactionView(state),mode,selection);
    if (focus.control) document.querySelector(focus.control)?.classList.add('tutorial-focus');
    for (const id of focus.targets ?? [focus.target]) {
      if (id) stage.querySelector(`.exit-arrow[data-target="${id}"]`)?.classList.add('tutorial-focus');
    }
  }
  scheduleCampaignCompletion();
  syncWorkshopAnimation();
}
function openPanel(title,...children) {
  clearHighlight();
  if((title==='Sanctuary'||children[0]?.classList.contains('bio'))&&!ordinaryDialogue(state))suspendVoiceForSanctuary();
  else stopSignatureVoice();
  panel.classList.remove('loadout','options-panel','sanctuary-panel','achievement-panel');
  const header = el('header');
  const heading = el('h2',null,title);
  heading.id = 'panel-title';
  const headerActions = el('div','panel-header-actions');
  if (title === 'Living Machine Gearbox') {
    headerActions.append(button('Inventory',() => openLoadout('item')));
  }
  header.append(heading,headerActions);
  headerActions.append(button('Close',() => {
    if (gearboxInspection && panel.classList.contains('loadout')) {
      showGearbox();
      return;
    }
    if (gearboxInspection) leaveGearbox();
    stopSignatureVoice();
    panel.close();
  }));
  panel.setAttribute('aria-labelledby',heading.id);
  const [actions] = children;
  if (actions?.classList.contains('options-actions')) {
    const content = el('div','options-content');
    content.append(header,actions);
    panel.classList.add('options-panel');
    panel.replaceChildren(content);
  } else if(title==='Sanctuary'||children[0]?.classList.contains('bio')) {
    const content=el('div','loadout-content');content.append(header,...children);panel.classList.add('sanctuary-panel');panel.replaceChildren(content);
  } else if(title==='Achievements') {
    const content=el('div','loadout-content achievement-content');content.append(header,...children);panel.classList.add('achievement-panel');panel.replaceChildren(content);
  } else panel.replaceChildren(header,...children);
  if (!panel.open) panel.showModal();
  header.querySelector('button').focus();
}
function leaveGearbox() {
  gearboxInspection = false;
  selection = null;
  render();
}
function showGearbox(message = '') {
  gearboxInspection = true;
  const parts = workshop(state).machineParts ?? [];
  const body = el('div','five-gearbox');
  const diagram = el('div','five-gearbox-image');
  diagram.append(image(art('five-gearbox-complete'),null,'Living Machine gearbox'));
  const locations = [[11,20,37,64],[63,15,19,71]];
  for (const [index,part] of gearboxParts.entries()) {
    if (parts.includes(part)) continue;
    diagram.append(image(art('five-gearbox-empty'),`five-gearbox-missing five-gearbox-slot-${index}`,''));
    const install = pos(button('',() => {
      if (!inventoryAction(()=>installGearboxPart(state,part,selection?.type === 'item' ? selection.id : null))) {
        showGearbox(`Select the ${items[part]} from Inventory, then use it here.`);
        return;
      }
      playEnvironmentalEffect('ratchet');
      selection = null;
      render();
      showGearbox(`${items[part]} installed.`);
    },'five-gearbox-target'),locations[index]);
    install.dataset.gearboxPart = part;
    install.setAttribute('aria-label',`Install ${items[part]}`);
    diagram.append(install);
  }
  const status = el('p',null,message || (selection?.type === 'item' ? `Selected: ${items[selection.id]}`
    : gearboxParts.every(part => parts.includes(part)) ? 'Gearbox repaired. Return to the basement to attach the crank.'
    : 'Select a part from Inventory, then click its mounting position.'));
  status.setAttribute('role','status');
  body.append(diagram,status);
  openPanel('Living Machine Gearbox',body);
}
function showPuppetMemory() {
  openPanel('Last Memory',image(art('five-marionette-memory'),'memory-art five-memory-still',
    'In the generator area, a boy steps on and breaks the marionette.'));
}
function showCrowSight() {
  const vision = el('div','farm-crow-vision');
  vision.append(image(art('farm-study'),'farm-vision-scene','A candle burns beside the desk in the tower study.'),
    image(art('farm-crow-vision'),'farm-vision-frame'),
    image(art('farm-feather-transition'),'farm-vision-feathers'));
  openPanel('Crow Sight',vision);
}
// CC0 field recordings: kwahmah_02, Freesound 277058; newagesoup, Freesound 335976.
function playFarmSound(name) {
  let audio = farmEffectInstances.get(name);
  if (!audio) {
    audio = new Audio(`./art/${name}.mp3`);
    audio.volume = 0.4;
    farmEffectInstances.set(name,audio);
  }
  if (name === 'farm-dog-bark') playAnimalEffect(audio);
  else playEffect(audio);
}
let hideUnlockAcknowledged=false;try{hideUnlockAcknowledged=localStorage.getItem('llw-mbn-hide-notified')==='1';}catch{}
function eligibleHide(){
  // The persistent collection and achievements contain actual discoveries, including
  // legacy saves and real replay discoveries, not replay-generated prerequisites.
  return unlockHideSeek([...new Set([...profile.found,...achievementProfile.found])],rosterIds);
}
function adventureSoundtrack(){
  const storybook=epilogueState(state);
  return storybook?(Number.isInteger(storybook.curtainIndex)?(curtainCards(storybook.curtainFound??[])[storybook.curtainIndex]?.type==='secret'?'credits-end':'credits'):epiloguePages[storybook.page]?.title?'epilogue-title':'epilogue'):state.tutorial?'tutorial':state.chapter;
}
function enterHideSeek(){
  const access=eligibleHide();
  if(!access.unlocked||hideActive)return;
  const fromTitle=!$('title-screen').hidden;
  stopRoundFourAudio();
  hideActive={}; // guard panel close, animation and campaign timers during the minigame
  towerCue.stop();retireOrdinaryDialogue(state);stopSignatureVoice();clearDialogueVoice();stopEnvironmentalEffect();stopActiveEffects();cathedralMoan.pause();playerHum.pause();
  clearTimeout(bubbleTimer);clearTimeout(chestMoanTimer);
  clearTimeout(completionTimer);completionTimer=null;
  $('game').hidden=$('title-screen').hidden=true;syncWorkshopAnimation();
  if(panel.open)panel.close();
  selectSoundtrack('hide-seek');unlockSound();
  hideActive=openHideSeek({root:$('hide-seek'),roster:rosterIds,bios,art,profile:access,voice:{play:syncDialogueVoice,clear:clearDialogueVoice,status:dialogueVoiceStatus,abort:abortDialogueVoice},
    reduced:()=>motionPreference(state.reduceMotion)||reducedMotion.matches,
    onResult:result=>{if(result.completed)awardAchievements({earned:['hide-round',...(result.improved?['hide-best']:[])]});},
    onExit:()=>{hideActive=null;$('title-screen').hidden=!fromTitle;$('game').hidden=fromTitle;selectSoundtrack(fromTitle?'title':adventureSoundtrack());if(!fromTitle)render();sanctuary(collectionPage);syncWorkshopAnimation();}
  });
}
function sanctuary(page = collectionPage) {
  collectionPage = page;
  const collection={...state,found:sanctuaryDiscoveries(profile,state.found,replaySeed)};
  showCollection({state:collection,page,el,button,image,art,openPanel,sanctuary,openHide:eligibleHide().unlocked?enterHideSeek:null,signatureRecording,toggleSignatureVoice:(id,found,onState)=>{
      if(ordinaryDialogue(state)&&dialogueVoiceActive(state.dialogue)){const note=panel.querySelector('.signature-wait');if(note)note.textContent='Wait for the current dialogue to finish.';return false;}
      const note=panel.querySelector('.signature-wait');if(note)note.textContent='';return toggleSignatureVoice(id,found,onState);
    },voiceEnabled,onDiscover:id => {
    if (state.tutorial && id === 'mumbles' && state.tutorial === lessons.sanctuary) {
      visitedMumbles(state);
      render();
    }
  }});
}
function complete() {
  if(state.chapter===6||dialogueBlocks(state)||campaignHandoff)return;
  retireFeedback();
  if(state.chapter===1&&!requestChapterOneDeparture(state)){
    selection=null;
    if(panel.open)panel.close();
    render();
    return;
  }
  if(state.chapter===1){state.story.chapterOneComplete=true;state.finished=true;}
  trackAchievements();
  if(replay!==null){
    openPanel(chapterLabel(state)+' Complete',illustratedChapter(state.chapter,chapterLabel(state)),button('Return to Chapter Selection',()=>{titleScreen();chapterSelection();}));return;
  }
  if(state.chapter===1){autosave();render();}
  scheduleCampaignCompletion();
}
function launch(progress, source) {
  towerCue.stop();clearDialogueVoice();
  epiloguePreloads.clear();sofaPreload=undefined;
  containerInspection=null;
  clearCampaignPresentation();
  if(source!=='replay'){replay=replayOrigin=null;replaySeed=new Set();}
  stopLibrary();clearCurtain();clearEpiloguePresentation();
  stopEnvironmentalEffect();stopActiveEffects();
  stopAbilityAnimation();
  mausoleumRattle = null;
  state = progress;
  persistedSnapshot = source === undefined ? null : JSON.stringify(progress);
  savedSnapshot = source === 'auto' ? persistedSnapshot : null;
  state.reduceMotion=initializeMotionPreference(progress.reduceMotion);
  if(replay===null)applyTutorialReward(state);
  storageBlocked = false;
  collectionPage = 0;
  selection = null;
  feedback = '';
  mode = 'hand';
  $('title-screen').hidden = true;
  $('game').hidden = false;
  if (panel.open) panel.close();
  render();
  if ((source===undefined||source==='replay')&&state.tutorial===lessons.meet&&!state.dialogue) {
    const fresh=state; setTimeout(()=>{if(state===fresh&&!$('game').hidden&&!state.dialogue&&state.tutorial===lessons.meet){examineTutorial(state,'study-lottie','talk',null);render();}},350);
  }
  if(state.chapter===2&&state.dialogue?.sceneEffect==='last-memory')openPanel('Last Memory',image(art('last-memory'),'memory-art','The Undertaker digs. His ointment tin slips into the grave.'));
  if (state.dialogue?.sceneEffect === 'chest-memory') {
    openPanel('Last Memory',image(art('chest-memory'),'memory-art','A priest sits beside the water in the moonlight.'));
  }
  if (state.dialogue?.sceneEffect === 'five-puppet-memory') showPuppetMemory();
  if (state.dialogue?.sceneEffect === 'farm-crow-sight') showCrowSight();
  if (!state.dialogue && !panel.open) $('room').focus({preventScroll:true});
}
function tutorialComplete() {
  if(replay!==null){openPanel(tutorialTitle,illustratedChapter(0,tutorialTitle),el('p',null,'Mumbles and Shrink discovered.'),button('Return to Chapter Selection',()=>{titleScreen();chapterSelection();}));return;}
  scheduleCampaignCompletion();
}

function continueGame() {
  const autosave = getSave('auto');
  if (autosave) { launch(autosave.progress,'auto'); recordGameEvent('continue'); }
}

function updateTitleActions() {
  updateProfileFromSaves();backfillAchievements();
  const hideUnlocked=eligibleHide().unlocked;
  $('chapter-select').hidden=!profile.unlocked;
  $('music-library').hidden=!profile.unlocked&&!hideUnlocked;
  $('title-sanctuary').hidden=!hideUnlocked;
  const autosave = getSave('auto');
  const hasSaves = autosave || Array.from({length:manualSlots},(_,index) => getSave(index + 1)).some(Boolean);
  $('start').hidden = Boolean(hasSaves);
  $('continue').hidden = $('title-load').hidden = $('new-game').hidden = !hasSaves;
  $('continue').disabled = !autosave;
}

function titleScreen() {
  cancelSiblingDeparture(state);stopRoundFourAudio();towerCue.stop();
  epiloguePreloads.clear();sofaPreload=undefined;
  registerDiscoveries();trackAchievements();replay=null;clearCampaignPresentation();clearCurtain();stopLibrary();
  clearEpiloguePresentation();
  stopEnvironmentalEffect();stopActiveEffects();
  clearDialogueVoice();
  selectSoundtrack('title');
  clearTimeout(bubbleTimer);
  clearTimeout(chestMoanTimer);
  cathedralMoan.pause();
  stopAbilityAnimation();
  if (panel.open) panel.close();
  $('game').hidden = true;
  $('title-screen').hidden = false;
  stage.replaceChildren();navigationRoutes=[];syncWorkshopAnimation();
  updateTitleActions();
  state.reduceMotion=motionPreference(getSave('auto')?.progress.reduceMotion??state.reduceMotion);
  document.documentElement.classList.toggle('reduce',state.reduceMotion);
  $('title-screen').querySelector('button:not([hidden]):not(:disabled)').focus({preventScroll:true});
}

function confirmAction(title, message, label, action, cancel) {
  openPanel(title,el('p',null,message),button(label,action),button('Cancel',cancel));
}

function startNewGame() {
  if (!getSave('auto')) {
    newGameChoice();
    return;
  }
  confirmAction('Start a new game?','Starting over replaces your autosaved progress. Your manual saves are kept.',
    'Start over',newGameChoice,() => panel.close());
}

function saveName(slot, record) {
  const form = el('form','save-name');
  const label = el('label',null,'Save name');
  const input = el('input');
  input.id = 'save-name';
  input.maxLength = 64;
  input.required = true;
  input.value = record?.name ?? `Save ${slot}`;
  label.htmlFor = input.id;
  const submit = el('button',null,record ? 'Overwrite Save' : 'Save Game');
  submit.type = 'submit';
  const status = el('p');
  status.setAttribute('role','status');
  form.append(label,input,submit,status);
  form.addEventListener('submit',event => {
    event.preventDefault();
    const name = input.value.trim();
    if (!name) {
      status.textContent = 'Enter a save name.';
      input.focus();
      return;
    }
    const save = () => {
      if (!putSave(slot,name,state)) {
        saveSlots('save','Could not write this save to browser storage.');
        return;
      }
      persistedSnapshot = JSON.stringify(state);
      saveSlots('save',`Saved as “${name}”.`);
    };
    if (getSave(slot)) {
      confirmAction('Overwrite manual save?',`Replace the saved progress in slot ${slot}?`,
        'Overwrite Save',save,() => saveSlots('save'));
    } else save();
  });
  openPanel(`Save to Slot ${slot}`,form,button('Back to slots',() => saveSlots('save')));
  input.select();
}

function saveSlots(kind, message = '') {
  if(replay!==null)return;
  const saving = kind === 'save';
  const list = el('ol','save-slots');
  const slots = Array.from({length:manualSlots},(_,index) => index + 1);
  if (!saving) slots.unshift('auto');
  for (const slot of slots) {
    const record = getSave(slot);
    const row = el('li');
    const details = el('div');
    const title = slot === 'auto' ? 'Autosave' : `Slot ${slot}`;
    details.append(el('strong',null,slot === 'auto' && record ? title : `${title} · ${record?.name ?? 'Empty'}`));
    if (record) {
      details.append(el('small',null,`${record.progress.tutorial?tutorialTitle:chapterLabel(record.progress)} · ${record.progress.tutorial?study.name:rooms[record.progress.room][0]}`));
      const timestamp = record.timestamp ? new Date(record.timestamp).toLocaleString() : 'Original timestamp unavailable';
      details.append(el('small',null,timestamp));
    }
    row.append(details);
    const actions = el('div','slot-actions');
    if (saving) actions.append(button(record ? `Overwrite Slot ${slot}` : `Save to Slot ${slot}`,() => saveName(slot,record)));
    else if (record) {
      actions.append(button(`Load ${title}`,() => {
        const load = () => {
          const current = getSave(slot);
          if (current) { const fromTitle=!$('title-screen').hidden; launch(current.progress,slot); if(fromTitle)recordGameEvent('continue'); }
          else saveSlots(kind,'That save is no longer available.');
        };
        if (!$('game').hidden && hasUnsavedProgress()) {
          confirmAction('Load another game?','Your unsaved progress will be lost.',
            'Load Save',load,() => saveSlots(kind));
        } else load();
      }));
    }
    if (record && slot !== 'auto') {
      actions.append(button(`Delete Slot ${slot}`,() => confirmAction(
        'Delete manual save?',`Permanently delete “${record.name}” from slot ${slot}?`,
        'Delete Save',() => {
          const removed = deleteSave(slot);
          if ($('game').hidden) updateTitleActions();
          saveSlots(kind,removed ? 'Save deleted.' : 'Could not delete this save.');
        },() => saveSlots(kind))));
    }
    row.append(actions);
    list.append(row);
  }
  const status = el('p',null,message);
  status.setAttribute('role','status');
  openPanel(saving ? 'Save Game' : 'Load Game',status,list,
    button($('game').hidden ? 'Back to Title' : 'Back to Options',() => {
      if ($('game').hidden) titleScreen();
      else options();
    }));
}

function options() {
  const actions = el('nav','options-actions');
  actions.setAttribute('aria-label','Game options');
  function section(title){
    const group=el('section','settings-section');group.append(el('h3',null,title));actions.append(group);return group;
  }
  function check(label,checked,change){
    const row=el('label','settings-check');
    const input=el('input');input.type='checkbox';input.checked=checked;
    row.append(input,el('span',null,label));input.addEventListener('change',()=>change(input.checked));return row;
  }
  function audioRow(group,label,enabled,setEnabled,volume,setVolume){
    const row=el('div','audio-setting');
    const toggle=check(label,enabled(),setEnabled);
    const slider=el('input');slider.type='range';slider.min='0';slider.max='100';slider.step='1';
    slider.value=Math.round(volume()*100);slider.setAttribute('aria-label',label+' volume');
    const output=el('output',null,slider.value+'%');
    slider.addEventListener('input',()=>{setVolume(Number(slider.value)/100);output.textContent=slider.value+'%';});
    row.append(toggle,slider,output);group.append(row);
  }
  const audio=section('Audio');
  audioRow(audio,'Music',musicEnabled,setMusicEnabled,musicVolume,setMusicVolume);
  audioRow(audio,'Character Dialogue',voiceEnabled,value=>{setVoiceEnabled(value);syncVisibleVoice();},voiceVolume,setVoiceVolume);
  audioRow(audio,'Sound Effects',soundEnabled,value=>{setEffectsEnabled(value);syncRoundFourAudio();},effectVolume,value=>{setEffectVolume(value);syncRoundFourAudio();});
  const gameplay=section('Gameplay');
  gameplay.append(check('Motion Effects',!state.reduceMotion,value=>{state.reduceMotion=setMotionPreference(!value);render();}),
    check('Interaction Highlights',interactionHighlightsEnabled(),value=>{setInteractionHighlightsEnabled(value);updateHighlightPresentation();}));
  const navRow=el('label','settings-navigation');navRow.append(el('span',null,'Navigation Visibility'));
  const navSelect=el('select');navSelect.setAttribute('aria-label','Navigation Visibility');
  for(const [value,name] of [['hover','On Hover'],['always','Always Visible'],['off','Off']]){const option=el('option',null,name);option.value=value;navSelect.append(option);}
  navSelect.value=navigationVisibility;navSelect.addEventListener('change',()=>{navigationVisibility=setNavigationPreference(navSelect.value);clearNavigationPointer();});navRow.append(navSelect);gameplay.append(navRow);
  const adventure=section('Adventure');
  const buttons=el('div','adventure-buttons');adventure.append(buttons);
  if(replay===null)buttons.append(button('Save Game',()=>saveSlots('save')),button('Load Game',()=>saveSlots('load')));
  buttons.append(button('Achievements',showAchievements));
  if (replay!==null){buttons.append(button('Return to Title',titleScreen));}
  else if (state.tutorial) {
    buttons.append(button('Skip Tutorial',()=>startCampaignHandoff(chapterOneStart(state.reduceMotion))),button('Return to Title',()=>{if(hasUnsavedProgress())confirmAction('Return to title?','Your unsaved progress will be lost.','Return to Title',titleScreen,options);else titleScreen();}));
  } else {
    buttons.append(button('Return to Title',() => {
      if (hasUnsavedProgress()) {
        confirmAction('Return to title?','Your unsaved progress will be lost.',
          'Return to Title',titleScreen,options);
      } else titleScreen();
    }));
  }
  openPanel('Options',actions);
}
function unlockOnGesture(event) {
  if (event.isTrusted) unlockSound();
}
document.addEventListener('click',unlockOnGesture,{capture:true});
document.addEventListener('touchend',unlockOnGesture,{capture:true,passive:true});
$('achievements').addEventListener('click',showAchievements);
$('chapter-select').addEventListener('click',chapterSelection);
$('music-library').addEventListener('click',showMusicLibrary);
$('start').addEventListener('click',startNewGame);
$('continue').addEventListener('click',continueGame);
$('title-load').addEventListener('click',() => saveSlots('load'));
$('new-game').addEventListener('click',startNewGame);
$('cursors').addEventListener('click',event => {
  if (spriteTransition) return;
  const control = event.target.closest('button[data-mode]');
  if (!control || control.disabled) return;
  mode = control.dataset.mode;
  selection = null;
  feedback = '';
  render();
});
$('guide').addEventListener('click',() => { if(dialogueBlocks(state))return;retireFeedback();if (state.tutorial) tutorialHint(state); else hint(state); render(); });
$('options').addEventListener('click',() => options());
$('sanctuary').addEventListener('click',() => sanctuary(0));
$('title-sanctuary').addEventListener('click',() => sanctuary(0));
$('inventory-button').addEventListener('click',() => openLoadout('item'));
$('abilities-button').addEventListener('click',() => openLoadout('ability'));
stage.addEventListener('click',event => {
  if (dialogueBlocks(state) || state.finished || event.target.closest('button')||panel.open||abilityPlayback||spriteTransition) return;
  if(retireFeedback()){render();return;}
  if(selection){failedInteraction();render();}
});
function clear() { selection = null; feedback = ''; render(); }
$('cancel').addEventListener('click',clear);
document.addEventListener('keydown',event => {
  if (event.key === 'Escape' && !hideActive && !panel.open){if(!abilityPlayback&&!spriteTransition&&retireFeedback())render();else if(selection)clear();}
});
panel.addEventListener('cancel',() => stopSignatureVoice());
panel.addEventListener('close',() => {
  if(hideActive)return;
  if(panel.querySelector('.memory-art')&&!state.reduceMotion&&!reducedMotion.matches){stage.classList.remove('memory-return');void stage.offsetWidth;stage.classList.add('memory-return');setTimeout(()=>stage.classList.remove('memory-return'),700);}
  if(!panel.open)stopSignatureVoice();
  if(libraryAudio)stopLibrary();
  if (gearboxInspection && !panel.open) {
    if (panel.classList.contains('loadout')) { showGearbox(); return; }
    leaveGearbox();
  }
  if (state.dialogue?.sceneEffect === 'farm-crow-sight' && !panel.open && panel.querySelector('.farm-crow-vision')) {
    closeCrowSight(state);
    render();
  }
  if (state.dialogue?.after === 'five-memory' && !panel.open && panel.querySelector('.five-memory-still')) {
    advance(state);
    render();
  }
  stage.querySelector('button.bubble')?.focus({preventScroll:true});
  syncTowerCue();
});
// Keep motion tied to the live scene clock, never to time outside the game.
let previousWorkshopFrame = performance.now();
let workshopAutosave = previousWorkshopFrame;
let workshopFrame=null;
function workshopAnimating(){return !campaignHandoff&&!hideActive&&!document.hidden&&!$('game').hidden&&state.chapter===5&&state.room==='factory-parking'&&workshop(state).slime?.status==='moving';}
function syncWorkshopAnimation(){
  if(workshopAnimating()){
    if(workshopFrame===null){previousWorkshopFrame=workshopAutosave=performance.now();workshopFrame=requestAnimationFrame(animateWorkshop);}
  }else if(workshopFrame!==null){cancelAnimationFrame(workshopFrame);workshopFrame=null;}
}
function animateWorkshop(now) {
  workshopFrame=null;
  if(!workshopAnimating())return;
  const delta = Math.min(now - previousWorkshopFrame,100);
  previousWorkshopFrame = now;
  if (!campaignHandoff && state.chapter === 5 && state.room === 'factory-parking' && !$('game').hidden) {
    const moving = workshop(state).slime?.status === 'moving';
    advanceSlime(state,delta,panel.open || document.hidden);
    if (moving && workshop(state).slime.status !== 'moving') render();
    if (workshop(state).slime?.status === 'moving') {
      const bounds = workshopBounds(state,'slime');
      for (const node of stage.querySelectorAll('[data-target="slime"],.five-ooze')) pos(node,bounds);
      stage.querySelector('.five-ooze')?.classList.toggle('five-ooze-paused',
        panel.open || Boolean(state.dialogue) || workshop(state).slime.hold > 0);
      if (now - workshopAutosave > 1000) {
        workshopAutosave = now;
        autosave();
      }
    }
  }
  if(workshopAnimating()&&workshopFrame===null)workshopFrame=requestAnimationFrame(animateWorkshop);
}
document.addEventListener('visibilitychange',syncWorkshopAnimation);
titleScreen();
setInterval(tickAchievements,100);
window.addEventListener('pagehide',() => { if (!$('game').hidden) autosave(); });






