/* Rooftop Run – Audio: alles live synthetisiert (Web Audio), keine Dateien.
   Adaptiver Soundtrack: Flächen, Bass, Arpeggio, Beat – die Ebenen kommen mit dem Tempo dazu.
   Ab und an, bei hohem Tempo, kippt die Musik für eine Phrase in Drum and Bass (174 BPM).
   Die Drohne bringt eine Bedrohungsebene. Dazu Schritte, Wind, Sprünge, Landungen, Seil, Tricks. */
(function(){
const RR = window.RR = window.RR || {};
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const STEP=60/104/4, DSTEP=60/174/4;
const MOOD_CHORDS={
  day:   [[45,[0,3,7,10,14]],[41,[0,4,7,11,14]],[48,[0,4,7,11,14]],[43,[0,4,7,9,14]]],
  sunset:[[50,[0,4,7,11,14]],[47,[0,3,7,10,14]],[43,[0,4,7,11,16]],[45,[0,4,7,9,14]]],
  night: [[49,[0,3,7,10,14]],[45,[0,4,7,11,14]],[42,[0,3,7,10,14]],[44,[0,4,7,10,13]]],
  amber: [[42,[0,3,7,10,14]],[50,[0,4,7,11,14]],[45,[0,4,7,11,14]],[52,[0,4,7,9,14]]],
  dusk:  [[40,[0,3,7,10,14]],[48,[0,4,7,11,18]],[43,[0,4,7,11,14]],[50,[0,4,7,9,14]]]
};
const ARP=[0,2,1,3,2,4,3,1,0,2,4,3,1,3,2,4];
const hz=m=>440*Math.pow(2,(m-69)/12);

function makeEngine(ac){
  const E={ac,step:0};
  const now=()=>ac.currentTime;
  const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=3;comp.attack.value=0.005;comp.release.value=0.2;
  const master=ac.createGain();master.gain.value=0.85;master.connect(comp);comp.connect(ac.destination);
  const music=ac.createGain();music.gain.value=0.5;
  const musicLP=ac.createBiquadFilter();musicLP.type='lowpass';musicLP.frequency.value=20000;
  music.connect(musicLP);musicLP.connect(master);
  const sfx=ac.createGain();sfx.gain.value=0.9;sfx.connect(master);
  const len=ac.sampleRate*3.2,ir=ac.createBuffer(2,len,ac.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6)}
  const verb=ac.createConvolver();verb.buffer=ir;const verbOut=ac.createGain();verbOut.gain.value=0.5;verb.connect(verbOut);verbOut.connect(master);
  const musicVerb=ac.createGain();musicVerb.gain.value=0.55;musicVerb.connect(verb);
  const sfxVerb=ac.createGain();sfxVerb.gain.value=0.25;sfxVerb.connect(verb);
  const dl=ac.createDelay(1);dl.delayTime.value=STEP*3;const fb=ac.createGain();fb.gain.value=0.38;const dlf=ac.createBiquadFilter();dlf.type='lowpass';dlf.frequency.value=2600;
  dl.connect(dlf);dlf.connect(fb);fb.connect(dl);const dlOut=ac.createGain();dlOut.gain.value=0.45;dlf.connect(dlOut);dlOut.connect(music);dlOut.connect(musicVerb);
  const nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);{const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const noiseSrc=(t,dur)=>{const s=ac.createBufferSource();s.buffer=nb;s.loop=true;s.start(t,Math.random()*1.5);if(dur)s.stop(t+dur+0.05);return s};
  E.buses={master,music,musicLP,sfx};

  function env(g,t,a,peak,d,sus=0.0001){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(Math.max(sus,0.0001),t+a+d)}
  function tone(type,f0,f1,dur,gain,dest,t,verbAmt=0){
    t=t||now();const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+dur);
    env(g,t,0.005,gain,dur);o.connect(g);g.connect(dest);if(verbAmt){const v=ac.createGain();v.gain.value=verbAmt;g.connect(v);v.connect(dest===sfx?sfxVerb:musicVerb)}
    o.start(t);o.stop(t+dur+0.05);
  }
  function burst(dur,ftype,f0,f1,q,gain,dest,t,att=0.004,verbAmt=0){
    t=t||now();const s=noiseSrc(t,dur),f=ac.createBiquadFilter(),g=ac.createGain();f.type=ftype;f.Q.value=q;
    f.frequency.setValueAtTime(f0,t);if(f1!==f0)f.frequency.exponentialRampToValueAtTime(f1,t+dur);
    env(g,t,att,gain,dur);s.connect(f);f.connect(g);g.connect(dest);if(verbAmt){const v=ac.createGain();v.gain.value=verbAmt;g.connect(v);v.connect(dest===sfx?sfxVerb:musicVerb)}
  }

  /* ---------- Musik ---------- */
  let chords=MOOD_CHORDS.day, mood='day';
  E.setMood=m=>{mood=m;chords=MOOD_CHORDS[m]||MOOD_CHORDS.day;musicVerb.gain.value=m==='night'?0.8:0.55};
  let hstep=0,lastChord=-1,mode='normal',phraseLeft=64,nextMode='normal',nextT=0,sinceDnb=0;
  E.forceDnb=null;
  E.chordAt=()=>chords[Math.floor(hstep/32)%chords.length];
  E.mode=()=>mode;

  function pad(root,ints,t,dur,I){
    const f=ac.createBiquadFilter();f.type='lowpass';f.Q.value=0.8;
    const cut=(mood==='night'?600:900)+I*2200;f.frequency.setValueAtTime(cut*0.6,t);f.frequency.linearRampToValueAtTime(cut,t+dur*0.5);f.frequency.linearRampToValueAtTime(cut*0.7,t+dur);
    const g=ac.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.06,t+1.4);g.gain.setValueAtTime(0.06,t+dur-0.6);g.gain.linearRampToValueAtTime(0.0001,t+dur+1.2);
    f.connect(g);g.connect(music);g.connect(musicVerb);
    for(const iv of ints){for(const det of [-8,7]){const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=hz(root+12+iv);o.detune.value=det;o.connect(f);o.start(t);o.stop(t+dur+1.3)}}
    if(mode!=='dnb'){const sub=ac.createOscillator(),sg=ac.createGain();sub.type='sine';sub.frequency.value=hz(root-12);
      sg.gain.setValueAtTime(0.0001,t);sg.gain.linearRampToValueAtTime(0.16,t+0.8);sg.gain.setValueAtTime(0.16,t+dur-0.4);sg.gain.linearRampToValueAtTime(0.0001,t+dur+0.4);
      sub.connect(sg);sg.connect(music);sub.start(t);sub.stop(t+dur+0.5);}
  }
  function pluck(m,t,gain,bright){
    const o=ac.createOscillator(),o2=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain();
    o.type='triangle';o2.type='square';o.frequency.value=hz(m);o2.frequency.value=hz(m)*1.002;
    const g2=ac.createGain();g2.gain.value=0.15;o2.connect(g2);g2.connect(f);o.connect(f);
    f.type='lowpass';f.frequency.setValueAtTime(1200+bright*3500,t);f.frequency.exponentialRampToValueAtTime(500,t+0.25);
    env(g,t,0.004,gain,0.28);f.connect(g);g.connect(music);g.connect(dl);g.connect(musicVerb);
    o.start(t);o2.start(t);o.stop(t+0.4);o2.stop(t+0.4);
  }
  function kick(t,g,f0=150){const o=ac.createOscillator(),a=ac.createGain();o.type='sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(42,t+0.28);env(a,t,0.003,g,0.38);o.connect(a);a.connect(music);o.start(t);o.stop(t+0.45)}
  function snare(t,g){tone('triangle',230,160,0.09,g*0.6,music,t);burst(0.16,'bandpass',2200,1500,0.9,g,music,t,0.002,0.25);burst(0.05,'highpass',6000,6000,0.7,g*0.4,music,t)}
  function hat(t,g){burst(0.035,'highpass',8500,8500,0.7,g,music,t)}
  function reese(root,t,dur,I,up){
    const f=ac.createBiquadFilter();f.type='lowpass';f.Q.value=4;
    const lo=160+I*220,hi=700+I*900;
    f.frequency.setValueAtTime(lo,t);f.frequency.linearRampToValueAtTime(hi,t+dur*0.35);f.frequency.linearRampToValueAtTime(lo*1.4,t+dur*0.7);f.frequency.linearRampToValueAtTime(hi*0.8,t+dur);
    const g=ac.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.11,t+0.02);g.gain.setValueAtTime(0.11,t+dur-0.04);g.gain.linearRampToValueAtTime(0.0001,t+dur);
    f.connect(g);g.connect(music);
    const n=root-12+(up||0);
    for(const det of [-14,0,13]){const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=hz(n);o.detune.value=det;o.connect(f);o.start(t);o.stop(t+dur+0.02)}
    const s=ac.createOscillator(),sg=ac.createGain();s.type='sine';s.frequency.value=hz(n-12);
    sg.gain.setValueAtTime(0.0001,t);sg.gain.linearRampToValueAtTime(0.22,t+0.015);sg.gain.setValueAtTime(0.22,t+dur-0.04);sg.gain.linearRampToValueAtTime(0.0001,t+dur);
    s.connect(sg);sg.connect(music);s.start(t);s.stop(t+dur+0.02);
  }
  function riser(t,dur){burst(dur,'bandpass',300,7000,2,0.09,music,t,dur*0.9,0.5);const o=ac.createOscillator(),g=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(880,t+dur);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.03,t+dur);g.gain.linearRampToValueAtTime(0.0001,t+dur+0.02);o.connect(g);g.connect(music);o.start(t);o.stop(t+dur+0.05)}
  function impact(t){burst(1.6,'highpass',5000,3000,0.6,0.11,music,t,0.002,0.6);tone('sine',90,30,1.0,0.35,music,t)}
  function downsweep(t){burst(1.2,'lowpass',6000,250,1,0.08,music,t,0.01,0.5)}

  function normalStep(s,t,I,D,root,ints){
    const s16=s%16;
    if(I>0.12||s16%2===0){const n=ints[ARP[s16]%ints.length];pluck(root+24+n+(s16===0&&I>0.7?12:0),t,0.035+0.07*I,I)}
    if(I>0.5&&s16%2===0){const o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain();o.type='sawtooth';o.frequency.value=hz(root-12);f.type='lowpass';f.frequency.setValueAtTime(220+I*500,t);f.frequency.exponentialRampToValueAtTime(120,t+STEP*1.6);env(g,t,0.005,0.07*I,STEP*1.7);o.connect(f);f.connect(g);g.connect(music);o.start(t);o.stop(t+STEP*2)}
    if(I>0.35&&(s16===0||s16===8||(I>0.65&&(s16===4||s16===12))))kick(t,0.5*Math.min(1,I+0.2));
    if(I>0.45&&(s16%4===2||(I>0.8&&s16%2===1)))hat(t,(s16%4===2?0.05:0.025)*I);
    if(I>0.6&&(s16===4||s16===12))burst(0.18,'bandpass',1800,1200,1.2,0.12*I,music,t,0.002,0.4);
    // Übergang in Drum and Bass: Snare-Wirbel in den letzten Schritten
    if(nextMode==='dnb'&&phraseLeft<=6&&phraseLeft>0)snare(t,0.05+0.03*(6-phraseLeft));
  }
  function dnbStep(s,t,I,D,root,ints){
    const s16=s%16,bar=Math.floor(s/16)%4;
    const kicks=bar===3?[0,6,10]:[0,10];
    if(kicks.includes(s16))kick(t,0.6,190);
    if(s16===4||s16===12)snare(t,0.2);
    if([7,9,15].includes(s16)&&bar!==1)snare(t,0.045);
    if(bar===3&&phraseLeft<=4)snare(t,0.12); // Wirbel am Phrasenende
    hat(t,s16%2===0?0.04:0.022);
    if(s16===0)reese(root,t,DSTEP*7,I,0);
    if(s16===8)reese(root,t,DSTEP*6,I,bar%2?ints[1]:ints[2]-12+12);
    if(s16%4===0){const n=ints[ARP[s16]%ints.length];pluck(root+36+n,t,0.03,0.6)}
  }
  function decide(I,flow){
    if(E.forceDnb!==null)return E.forceDnb?'dnb':'normal';
    if(mode==='dnb')return 'normal';
    if(I<0.55)return 'normal';
    return (flow||sinceDnb>=2)&&Math.random()<0.75||Math.random()<0.3?'dnb':'normal';
  }
  E.tick=(until,I,D,flow)=>{
    if(nextT<now())nextT=now()+0.05;
    while(nextT<until){
      const t=nextT,st=mode==='dnb'?DSTEP:STEP;
      if(phraseLeft===8){nextMode=decide(I,flow);if(nextMode==='dnb'&&mode!=='dnb')riser(t,8*STEP)}
      const ci=Math.floor(hstep/32);
      const [root,ints]=chords[ci%chords.length];
      if(ci!==lastChord){lastChord=ci;pad(root,ints,t,32*STEP,I)}
      if(mode==='dnb')dnbStep(E.step,t,I,D,root,ints);else normalStep(E.step,t,I,D,root,ints);
      if(D>0.05&&E.step%4===0){const o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain();o.type='sawtooth';o.frequency.value=hz(root-24);f.type='lowpass';f.Q.value=6;f.frequency.setValueAtTime(140+D*700,t);f.frequency.exponentialRampToValueAtTime(90,t+st*3);env(g,t,0.01,0.14*D,st*3.5);o.connect(f);f.connect(g);g.connect(music);o.start(t);o.stop(t+st*4)}
      if(D>0.55&&E.step%16===0)tone('sine',hz(root+25),hz(root+25),st*14,0.025*D,music,t,0.6);
      nextT+=st;E.step++;hstep+=st/STEP;phraseLeft--;
      if(phraseLeft<=0){
        const prev=mode;mode=nextMode;nextMode='normal';
        phraseLeft=mode==='dnb'?128:64;E.step=0;
        if(mode==='dnb'&&prev!=='dnb'){impact(nextT);sinceDnb=0}
        else if(prev==='dnb'&&mode!=='dnb')downsweep(nextT);
        else sinceDnb++;
      }
    }
  };

  /* ---------- Effekte ---------- */
  E.sfx=(name,v=1)=>{
    const t=now();
    switch(name){
      case 'jump':burst(0.22,'bandpass',500,1900,1.4,0.1,sfx,t,0.02);tone('sine',170,240,0.1,0.05,sfx,t);break;
      case 'land':tone('sine',120,48,0.16,0.28*v,sfx,t);burst(0.1,'lowpass',500,200,0.7,0.18*v,sfx,t);break;
      case 'roll':burst(0.45,'lowpass',700,250,0.8,0.18,sfx,t,0.03);tone('sine',110,50,0.18,0.2,sfx,t);break;
      case 'crash':tone('sine',95,32,0.45,0.5,sfx,t);burst(0.4,'lowpass',380,120,0.7,0.35,sfx,t);break;
      case 'grab':burst(0.09,'highpass',2600,1800,0.8,0.1,sfx,t);tone('triangle',420,300,0.07,0.04,sfx,t);break;
      case 'bump':tone('sine',105,55,0.16,0.3,sfx,t);burst(0.08,'lowpass',400,200,0.6,0.15,sfx,t);break;
      case 'zip':tone('square',1500,1100,0.08,0.04,sfx,t);burst(0.12,'highpass',4000,3000,1,0.06,sfx,t);break;
      case 'pad':tone('sine',220,900,0.35,0.18,sfx,t,0.5);tone('triangle',330,1350,0.35,0.06,sfx,t);break;
      case 'slide':burst(0.3,'bandpass',1400,600,0.9,0.12,sfx,t,0.01);break;
      case 'trick':{const [r,iv]=E.chordAt();[0,2,4].forEach((k,i)=>tone('sine',hz(r+36+iv[k%iv.length]),hz(r+36+iv[k%iv.length]),0.5,0.09,sfx,t+i*0.07,0.6));break}
      case 'cp':tone('sine',hz(81),hz(81),0.35,0.08,sfx,t,0.5);tone('sine',hz(88),hz(88),0.5,0.08,sfx,t+0.12,0.5);break;
      case 'goal':{const [r,iv]=E.chordAt();iv.concat([iv[0]+12]).forEach((n,i)=>tone('triangle',hz(r+24+n),hz(r+24+n),1.2,0.08,sfx,t+i*0.09,0.7));break}
      case 'caught':tone('sawtooth',700,70,0.6,0.14,sfx,t,0.3);burst(0.5,'lowpass',2000,200,1,0.2,sfx,t);break;
      case 'step':{const p=0.8+Math.random()*0.4;burst(0.06,'lowpass',900*p,500*p,0.8,0.05+0.07*v,sfx,t,0.002);tone('sine',75*p,55*p,0.05,0.05*v,sfx,t);break}
    }
  };

  /* ---------- Dauergeräusche ---------- */
  const loop=(ftype,f,q)=>{const s=noiseSrc(now()),fl=ac.createBiquadFilter(),g=ac.createGain();fl.type=ftype;fl.frequency.value=f;fl.Q.value=q;g.gain.value=0;s.connect(fl);fl.connect(g);g.connect(sfx);return {fl,g}};
  const wind=loop('bandpass',400,0.6), slide=loop('bandpass',900,1.1);
  const whine=(()=>{const o=ac.createOscillator(),fl=ac.createBiquadFilter(),g=ac.createGain();o.type='sawtooth';o.frequency.value=800;fl.type='bandpass';fl.frequency.value=2200;fl.Q.value=7;g.gain.value=0;o.connect(fl);fl.connect(g);g.connect(sfx);o.start();return {o,g}})();
  const hum=(()=>{const g=ac.createGain(),fl=ac.createBiquadFilter();fl.type='lowpass';fl.frequency.value=320;g.gain.value=0;fl.connect(g);g.connect(sfx);
    for(const f of [55,55.9,110.4]){const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=f;o.connect(fl);o.start()}return {g,fl}})();
  E.continuous=(s)=>{
    const t=now(),run=s.state==='run';
    const w=run?Math.min(1,Math.max(0,(s.speed-5)/12))*0.3+(s.air?0.05:0)+(s.zip?0.12:0):0;
    wind.g.gain.setTargetAtTime(w,t,0.15);wind.fl.frequency.setTargetAtTime(250+s.speed*70,t,0.2);
    slide.g.gain.setTargetAtTime(run&&s.slide?0.13:0,t,0.05);slide.fl.frequency.setTargetAtTime(600+s.speed*40,t,0.1);
    whine.g.gain.setTargetAtTime(run&&s.zip?0.03:0,t,0.08);whine.o.frequency.setTargetAtTime(600+s.speed*30,t,0.1);
    const d=run?Math.max(0,1-s.droneDist/40):0;
    hum.g.gain.setTargetAtTime(d*0.16,t,0.2);hum.fl.frequency.setTargetAtTime(200+d*500,t,0.2);
    musicLP.frequency.setTargetAtTime(run?20000:(s.state==='menu'?1400:900),t,0.3);
  };
  return E;
}

/* ---------- Live-Betrieb ---------- */
let E=null, timer=null, I=0, D=0, flow=false, lastPhase=0, curMood='day', curChaser=false;
let musicOn=store.get('rr3-music')!=='0', sfxOn=store.get('rr3-sfx')!=='0';
function applyVol(){if(!E)return;const t=E.ac.currentTime;E.buses.music.gain.setTargetAtTime(musicOn?0.5:0,t,0.1);E.buses.sfx.gain.setTargetAtTime(sfxOn?0.9:0,t,0.05)}
RR.audioStart=()=>{
  try{
    if(!E){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;E=makeEngine(new AC());E.setMood(curMood);applyVol();
      timer=setInterval(()=>{if(E)E.tick(E.ac.currentTime+0.15,I,D,flow)},25);}
    if(E.ac.state==='suspended')E.ac.resume();
  }catch(e){E=null}
};
addEventListener('pointerdown',RR.audioStart);addEventListener('keydown',RR.audioStart);
RR.audioMood=(m,ch)=>{curMood=m;curChaser=ch;if(E)E.setMood(m)};
RR.sfx=(n,v)=>{if(E&&sfxOn)try{E.sfx(n,v)}catch(e){}};
RR.audioToggle=k=>{if(k==='music')musicOn=!musicOn;else sfxOn=!sfxOn;store.set('rr3-'+k,(k==='music'?musicOn:sfxOn)?'1':'0');applyVol();return k==='music'?musicOn:sfxOn};
RR.audioIs=k=>k==='music'?musicOn:sfxOn;
RR.audioUpdate=s=>{
  if(!E)return;
  let target=s.state==='run'?Math.min(1,Math.max(0,(s.speed-3)/11)):(s.state==='menu'?0.08:0.15);
  if(s.zip||s.flow)target=1;
  I+=(target-I)*Math.min(1,s.dt*(target>I?1.5:0.3));
  flow=!!s.flow;
  const dt=s.state==='run'&&curChaser?Math.max(0,1-s.droneDist/35):0;D+=(dt-D)*Math.min(1,s.dt*2);
  try{E.continuous(s)}catch(e){}
  if(s.state==='run'&&s.ground&&!s.slide&&s.speed>1.5&&sfxOn){if(Math.floor(s.phase/Math.PI)!==Math.floor(lastPhase/Math.PI))E.sfx('step',Math.min(1,s.speed/12))}
  lastPhase=s.phase;
};

/* Offline-Rendern für Tests und Hörproben.
   intensity: Zahl oder 'ramp' (steigt von 0 auf 1), danger: Zahl oder 'ramp', dnb: true/false/null (zufällig) */
RR._audioTest=async(seconds,intensity,danger,mood,raw,dnb=null)=>{
  const sr=22050,ac=new OfflineAudioContext(2,sr*seconds,sr),e=makeEngine(ac);e.setMood(mood||'day');e.forceDnb=dnb;
  const modes=[];
  for(let t=0;t<seconds;t+=0.1){
    const f=t/seconds,Iv=intensity==='ramp'?Math.min(1,f*1.6):intensity,Dv=danger==='ramp'?Math.max(0,(f-0.6)*2.5):(danger||0);
    if(dnb===true&&f<0.25)e.forceDnb=false;else e.forceDnb=dnb;
    e.tick(t+0.1,Iv,Dv,false);modes.push(e.mode());
  }
  const buf=await ac.startRendering();const d=buf.getChannelData(0);let pk=0,sum=0;for(let i=0;i<d.length;i++){const a=Math.abs(d[i]);if(a>pk)pk=a;sum+=d[i]*d[i]}
  const dnbShare=modes.filter(m=>m==='dnb').length/modes.length;
  if(raw){const L=buf.getChannelData(0),R=buf.getChannelData(1),o=new Int16Array(L.length*2);for(let i=0;i<L.length;i++){o[i*2]=Math.max(-1,Math.min(1,L[i]))*32767;o[i*2+1]=Math.max(-1,Math.min(1,R[i]))*32767}let bin='';const u=new Uint8Array(o.buffer);for(let i=0;i<u.length;i+=32768)bin+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return {sr,b64:btoa(bin),dnbShare}}
  return {peak:+pk.toFixed(3),rms:+Math.sqrt(sum/d.length).toFixed(4),dnbShare:+dnbShare.toFixed(2)};
};
})();
