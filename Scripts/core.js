(() => {
  const KEY='midnight-carnival-remake-state-v1';
  const defaults={tutorialComplete:false,tutorialGames:{cups:false,cards:false,wheel:false,ducks:false},dial:1,wins:0,winsAtTen:0,coins:100,settings:{master:80,music:45,sfx:70,reduceMotion:false}};
  let state;
  try{state={...defaults,...JSON.parse(localStorage.getItem(KEY)||'{}')};state.tutorialGames={...defaults.tutorialGames,...(state.tutorialGames||{})};state.settings={...defaults.settings,...(state.settings||{})};}catch(e){state=structuredClone(defaults)}
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}};
  const $=(s,root=document)=>root.querySelector(s);
  const $$=(s,root=document)=>[...root.querySelectorAll(s)];
  const go=(file)=>{location.href=file};
  const countTutorial=()=>Object.values(state.tutorialGames).filter(Boolean).length;
  const isTutorial=()=>!state.tutorialComplete;
  const updateBadges=()=>{
    $$('[data-dial]').forEach(el=>el.textContent=state.dial);
    $$('[data-coins]').forEach(el=>el.textContent=state.coins);
  };
  function recordGame(game,won,payout=0,stake=0){
    let levelChanged=false,levelTenComplete=false,practice=isTutorial();
    // Tutorial rounds are free: they mark an attraction as tried but never change the wallet or dial.
    if(practice){state.tutorialGames[game]=true;save();return {practice:true,won,levelChanged:false,levelTenComplete:false,tutorialCount:countTutorial()};}
    // Each game deducts its stake when the round starts. Here we only add the payout/refund,
    // preventing losing rounds from charging the player twice.
    state.coins+=Math.max(0,payout);
    if(won){state.wins++;if(state.dial<10){state.dial++;levelChanged=true;}else if(state.dial===10){state.winsAtTen=Math.min(5,state.winsAtTen+1);if(state.winsAtTen>=5){state.dial=11;levelChanged=true;levelTenComplete=true;}}}
    save();return {practice:false,won,levelChanged,levelTenComplete,tutorialCount:countTutorial(),winsAtTen:state.winsAtTen};
  }
  function updateHud(){updateBadges();}
  function applyMotion(){document.documentElement.classList.toggle('reduce-motion',!!state.settings.reduceMotion);}
  function playBlip(freq=260,duration=.07){const volume=(state.settings.master/100)*(state.settings.sfx/100);if(!volume)return;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const ctx=window.__midnightAudio||(window.__midnightAudio=new AC());if(ctx.state==='suspended')ctx.resume();const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=freq;g.gain.setValueAtTime(.0001,ctx.currentTime);g.gain.exponentialRampToValueAtTime(Math.max(.0001,volume*.025),ctx.currentTime+.01);g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+duration);o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+duration+.02)}catch(e){}}
  function finish(game,won,payout,stake,message){const result=recordGame(game,won,payout,stake);const params=new URLSearchParams({game,won:won?'1':'0',payout:String(payout||0),stake:String(stake||0),practice:result.practice?'1':'0',levelChanged:result.levelChanged?'1':'0',levelTenComplete:result.levelTenComplete?'1':'0',message:message||''});go('round-result.html?'+params.toString());}
  window.Carnival={state,save,$,$$,go,countTutorial,isTutorial,updateHud,recordGame,finish,playBlip,applyMotion};
  updateHud();applyMotion();
})();