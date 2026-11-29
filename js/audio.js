/* Rooftop Run – Audio: alles live synthetisiert (Web Audio), keine Dateien.
   Soundtrack: sechs Liquid-/Ambient-Drum-and-Bass-Tracks (174 BPM).
   Warmes E-Piano, weiche Flächen, Chor, sanfte Plucks, Flötenmelodie, runder Sub-Bass mit Gleiten.
   Jazzige Akkorde (Nonen, Septimen) mit automatischer Stimmführung: jede Stimme wandert zum nächstgelegenen Ton.
   Aufbau: Intro, A, B (Melodie), Break (ohne Drums), C (alles), dann wieder A – 16-taktige Progressionen.
   Das Lauftempo öffnet nur einen Filter auf den Drums. Effekte sind bewusst leise gemischt. */
(function(){
const RR = window.RR = window.RR || {};
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const S=60/174/4;
const hz=m=>440*Math.pow(2,(m-69)/12);
const Q={m9:[0,3,7,10,14],maj9:[0,4,7,11,14],six9:[0,4,7,9,14],sus7:[0,5,7,10,14],m7:[0,3,7,10],m11:[0,3,7,10,14,17],maj7:[0,4,7,11]};

/* ---------- Die Tracks ---------- */
const TRACKS=[
 {name:'Skyline Drift', prog:[[38,'m9'],[34,'maj9'],[43,'m9'],[45,'sus7'],[38,'m9'],[41,'maj9'],[36,'six9'],[45,'sus7']], keys:'rhodes', arp:'up',   lead:true,  choir:true},
 {name:'Glass Rain',    prog:[[40,'maj9'],[37,'m9'],[45,'maj9'],[47,'sus7'],[44,'m7'],[37,'m9'],[45,'maj9'],[47,'six9']], keys:'pad',    arp:'rain', lead:true,  choir:true},
 {name:'Amber Haze',    prog:[[41,'maj9'],[45,'m9'],[38,'m9'],[46,'maj9'],[43,'m9'],[36,'sus7'],[41,'maj9'],[46,'maj9']], keys:'rhodes', arp:'wave', lead:true,  choir:false},
 {name:'Night Lights',  prog:[[37,'m9'],[45,'maj9'],[42,'m9'],[44,'sus7'],[37,'m11'],[40,'maj9'],[47,'six9'],[45,'maj7']], keys:'rhodes', arp:'rain', lead:true,  choir:true},
 {name:'Dusk Bloom',    prog:[[44,'maj9'],[41,'m9'],[37,'maj9'],[39,'sus7'],[36,'m9'],[41,'m9'],[37,'maj9'],[39,'six9']], keys:'pad',    arp:'up',   lead:true,  choir:true},
 {name:'Weightless',    prog:[[43,'maj9'],[40,'m9'],[36,'maj9'],[38,'six9'],[47,'m9'],[40,'m9'],[36,'maj9'],[45,'m9']], keys:'rhodes', arp:'wave', lead:true,  choir:true}
];
const LEVEL_TRACK=[0,4,3,5,2,1,3,5,4,1,2];
const SECTIONS=[['intro',8],['A',16],['B',16],['break',8],['C',16]];

/* Stimmführung: Leittöne zuerst (Terz, Septime, None, Quinte), jede Stimme zum nächsten Ton */
function voiceLead(prev,root,ints,n=4,lo=53,hi=74){
  const order=[...ints].sort((a,b)=>{const pr=x=>[3,4,5].includes(x%12)?0:[10,11,9].includes(x%12)?1:x%12===2?2:x===7?3:x===0?5:4;return pr(a)-pr(b)});
  const used=new Set(),out=[];
  const refs=prev&&prev.length?prev:[57,62,66,69];
  for(let k=0;k<n&&k<order.length;k++){
    const pc=(root+order[k])%12,ref=refs[k%refs.length];let best=null;
    for(let m=lo;m<=hi;m++)if(m%12===pc&&!used.has(m)&&(best===null||Math.abs(m-ref)<Math.abs(best-ref)))best=m;
    if(best!==null){used.add(best);out.push(best)}
  }
  return out.sort((a,b)=>a-b);
}

function makeEngine(ac){
  const E={ac};
  const now=()=>ac.currentTime;
  const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=2.5;comp.attack.value=0.01;comp.release.value=0.25;
  const master=ac.createGain();master.gain.value=0.85;master.connect(comp);comp.connect(ac.destination);
  const music=ac.createGain();music.gain.value=0.55;
  const musicLP=ac.createBiquadFilter();musicLP.type='lowpass';musicLP.frequency.value=20000;
  const trackG=ac.createGain();music.connect(trackG);trackG.connect(musicLP);musicLP.connect(master);
  const sfx=ac.createGain();sfx.gain.value=0.8;sfx.connect(master);
  const bus=(g,dest)=>{const n=ac.createGain();n.gain.value=g;n.connect(dest);return n};
  const drumLP=ac.createBiquadFilter();drumLP.type='lowpass';drumLP.frequency.value=18000;drumLP.Q.value=0.4;drumLP.connect(music);
  const drums=bus(0.7,drumLP), bass=bus(0.42,music), duck=bus(1,music), keys=bus(1.1,duck), pads=bus(0.95,duck), lead=bus(0.8,duck), air=bus(0.6,duck);
  // großer, weicher Hall
  const len=Math.floor(ac.sampleRate*3.4),ir=ac.createBuffer(2,len,ac.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0;for(let i=0;i<len;i++){lp=lp*0.7+(Math.random()*2-1)*0.3;d[i]=lp*Math.pow(1-i/len,2.2)}}
  const verb=ac.createConvolver();verb.buffer=ir;const verbOut=bus(0.55,music);verb.connect(verbOut);
  const keysVerb=bus(0.6,verb), sfxVerb=bus(0.25,verb), drumVerb=bus(0.12,verb);
  // Echo (punktierte Achtel) mit gefiltertem Feedback
  const dl=ac.createDelay(1);dl.delayTime.value=S*3;const fb=ac.createGain();fb.gain.value=0.33;const dlf=ac.createBiquadFilter();dlf.type='lowpass';dlf.frequency.value=2400;
  dl.connect(dlf);dlf.connect(fb);fb.connect(dl);const dlOut=bus(0.4,duck);dlf.connect(dlOut);dlf.connect(keysVerb);
  const nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);{const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const noiseSrc=(t,dur)=>{const s=ac.createBufferSource();s.buffer=nb;s.loop=true;s.start(t,Math.random()*1.5);if(dur)s.stop(t+dur+0.05);return s};
  E.buses={master,music,musicLP,sfx};

  function env(g,t,a,peak,d){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+d)}
  function osc(type,f,t,end,dest,det=0){const o=ac.createOscillator();o.type=type;o.frequency.value=f;o.detune.value=det;o.connect(dest);o.start(t);o.stop(end);return o}
  function tone(type,f0,f1,dur,gain,dest,t,verbAmt=0){
    t=t||now();const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+dur);
    env(g,t,0.005,gain,dur);o.connect(g);g.connect(dest);if(verbAmt){const v=ac.createGain();v.gain.value=verbAmt;g.connect(v);v.connect(dest===sfx?sfxVerb:keysVerb)}
    o.start(t);o.stop(t+dur+0.05);
  }
  function burst(dur,ftype,f0,f1,q,gain,dest,t,att=0.003){
    t=t||now();const s=noiseSrc(t,dur),f=ac.createBiquadFilter(),g=ac.createGain();f.type=ftype;f.Q.value=q;
    f.frequency.setValueAtTime(f0,t);if(f1!==f0)f.frequency.exponentialRampToValueAtTime(f1,t+dur);
    env(g,t,att,gain,dur);s.connect(f);f.connect(g);g.connect(dest);return g;
  }

  /* ---------- weiche Drums ---------- */
  function kick(t,v=1){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(52,t+0.09);env(g,t,0.003,0.7*v,0.24);o.connect(g);g.connect(drums);o.start(t);o.stop(t+0.38);
    burst(0.01,'lowpass',2200,2200,0.7,0.12*v,drums,t,0.001);
    duck.gain.cancelScheduledValues(t);duck.gain.setValueAtTime(0.6,t);duck.gain.linearRampToValueAtTime(1,t+0.25);}
  function snare(t,v=1){tone('sine',195,170,0.1,0.22*v,drums,t);
    const s=noiseSrc(t,0.2),bp=ac.createBiquadFilter(),lp=ac.createBiquadFilter(),g=ac.createGain();bp.type='bandpass';bp.frequency.value=1700;bp.Q.value=0.6;lp.type='lowpass';lp.frequency.value=6000;
    env(g,t,0.002,0.3*v,0.17);s.connect(bp);bp.connect(lp);lp.connect(g);g.connect(drums);if(v>0.5)g.connect(drumVerb)}
  function shaker(t,v){const s=noiseSrc(t,0.05),bp=ac.createBiquadFilter(),lp=ac.createBiquadFilter(),g=ac.createGain();bp.type='bandpass';bp.frequency.value=7500;bp.Q.value=1.1;lp.type='lowpass';lp.frequency.value=10500;
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.09*v,t+0.008);g.gain.exponentialRampToValueAtTime(0.0001,t+0.045);s.connect(bp);bp.connect(lp);lp.connect(g);g.connect(drums)}
  function swell(t,dur){const s=noiseSrc(t,dur),f=ac.createBiquadFilter(),g=ac.createGain();f.type='bandpass';f.Q.value=1.5;f.frequency.setValueAtTime(300,t);f.frequency.exponentialRampToValueAtTime(5000,t+dur);
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.05,t+dur*0.95);g.gain.linearRampToValueAtTime(0.0001,t+dur+0.05);s.connect(f);f.connect(g);g.connect(air);g.connect(keysVerb)}

  /* ---------- runder Sub-Bass mit Gleiten (ein durchgehender Oszillator) ---------- */
  const subO=ac.createOscillator(),subG=ac.createGain(),harmO=ac.createOscillator(),harmF=ac.createBiquadFilter(),harmG=ac.createGain();
  subO.type='sine';subG.gain.value=0;subO.connect(subG);subG.connect(bass);
  harmO.type='triangle';harmF.type='lowpass';harmF.frequency.value=380;harmG.gain.value=0;harmO.connect(harmF);harmF.connect(harmG);harmG.connect(bass);
  subO.start();harmO.start();
  function subNote(t,m,dur,v=1){
    const f=hz(m);subO.frequency.setTargetAtTime(f,t,0.025);harmO.frequency.setTargetAtTime(f*2,t,0.025);
    subG.gain.setTargetAtTime(0.55*v,t,0.012);subG.gain.setTargetAtTime(0.0001,t+dur-0.03,0.03);
    harmG.gain.setTargetAtTime(0.2*v,t,0.012);harmG.gain.setTargetAtTime(0.0001,t+dur-0.03,0.03);
  }

  /* ---------- Tasten, Flächen, Chor, Plucks, Melodie ---------- */
  function rhodes(m,t,dur,v){
    const g=ac.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.14*v,t+0.006);g.gain.exponentialRampToValueAtTime(0.05*v,t+0.35);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    const trem=ac.createGain();trem.gain.value=1;const lfo=ac.createOscillator(),lg=ac.createGain();lfo.frequency.value=4.2;lg.gain.value=0.12;lfo.connect(lg);lg.connect(trem.gain);lfo.start(t);lfo.stop(t+dur+0.1);
    g.connect(trem);trem.connect(keys);trem.connect(keysVerb);
    osc('sine',hz(m),t,t+dur+0.1,g);
    const b=ac.createGain();b.gain.setValueAtTime(0.0001,t);b.gain.exponentialRampToValueAtTime(0.035*v,t+0.004);b.gain.exponentialRampToValueAtTime(0.0001,t+0.5);b.connect(trem);osc('sine',hz(m)*4.01,t,t+0.6,b);
  }
  function padChord(notes,t,dur,bright){
    const f=ac.createBiquadFilter();f.type='lowpass';f.Q.value=0.3;f.frequency.setValueAtTime(700+bright*900,t);f.frequency.linearRampToValueAtTime(1100+bright*1100,t+dur*0.5);f.frequency.linearRampToValueAtTime(800+bright*800,t+dur);
    const g=ac.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.05,t+1.2);g.gain.setValueAtTime(0.05,t+dur-0.2);g.gain.linearRampToValueAtTime(0.0001,t+dur+1.4);
    f.connect(g);g.connect(pads);g.connect(keysVerb);
    for(const n of notes){osc('triangle',hz(n),t,t+dur+1.5,f,-6);osc('sawtooth',hz(n),t,t+dur+1.5,f,6)}
  }
  function choir(notes,t,dur){
    const g=ac.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.035,t+1.5);g.gain.setValueAtTime(0.035,t+dur-0.3);g.gain.linearRampToValueAtTime(0.0001,t+dur+1.6);g.connect(pads);g.connect(keysVerb);
    const f1=ac.createBiquadFilter(),f2=ac.createBiquadFilter();f1.type=f2.type='bandpass';f1.frequency.value=780;f2.frequency.value=1150;f1.Q.value=f2.Q.value=5;f1.connect(g);f2.connect(g);
    for(const n of notes){for(const d of [-9,0,9]){const o=osc('sawtooth',hz(n),t,t+dur+1.7,f1,d);o.connect(f2)}}
  }
  function pluck(m,t,v){const g=ac.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.07*v,t+0.008);g.gain.exponentialRampToValueAtTime(0.0001,t+0.35);
    const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(3200,t);f.frequency.exponentialRampToValueAtTime(900,t+0.3);f.connect(g);g.connect(keys);g.connect(dl);
    osc('triangle',hz(m),t,t+0.4,f);osc('sine',hz(m)*2,t,t+0.2,f)}
  function bell(m,t){const g=ac.createGain();env(g,t,0.003,0.05,1.6);g.connect(keys);g.connect(keysVerb);g.connect(dl);osc('sine',hz(m),t,t+1.7,g);const g2=ac.createGain();env(g2,t,0.002,0.02,0.4);g2.connect(keys);osc('sine',hz(m)*2.76,t,t+0.5,g2)}
  let leadO=null,leadG=null,leadEnd=0;
  function leadNote(m,t,dur){
    if(!leadO||t>leadEnd){
      leadO=ac.createOscillator();leadO.type='sine';leadG=ac.createGain();leadG.gain.value=0;
      const tri=ac.createOscillator();tri.type='triangle';const tg=ac.createGain();tg.gain.value=0.25;
      const vib=ac.createOscillator(),vg=ac.createGain();vib.frequency.value=5;vg.gain.value=7;vib.connect(vg);vg.connect(leadO.detune);vg.connect(tri.detune);
      leadO.connect(leadG);tri.connect(tg);tg.connect(leadG);leadG.connect(lead);leadG.connect(keysVerb);leadG.connect(dl);
      leadO.frequency.setValueAtTime(hz(m),t);tri.frequency.setValueAtTime(hz(m),t);
      leadO.start(t);tri.start(t);vib.start(t);const stopAt=t+S*16*4;leadO.stop(stopAt);tri.stop(stopAt);vib.stop(stopAt);leadEnd=stopAt-1;leadO._tri=tri;
    }
    leadO.frequency.setTargetAtTime(hz(m),t,0.03);leadO._tri.frequency.setTargetAtTime(hz(m),t,0.03);
    leadG.gain.setTargetAtTime(0.16,t,0.03);leadG.gain.setTargetAtTime(0.0001,t+dur,0.08);
    burst(0.06,'bandpass',3000,3000,1,0.012,lead,t);
  }

  /* ---------- Sequenzer ---------- */
  let tr=TRACKS[0],trIdx=0,sec=0,barInSec=0,step=0,bar=0,nextT=0,voicing=null,lastVo=-1,motifs=null;
  const TG=[1,1,1,1,1,1];
  function rng(seed){let s=seed;return()=>(s=(s*16807)%2147483647)/2147483647}
  function makeMotif(seed){const r=rng(seed),n=[];const rhythm=[[0,3],[3,3],[6,2],[8,4],[12,2],[14,2]];
    for(let b=0;b<4;b++)for(const [st,l] of rhythm){if(r()<(st===0?0.85:0.45))n.push({b,st,l:l+(r()<0.3?2:0),deg:Math.floor(r()*4),up:r()<0.25?12:0})}return n}
  E.setTrack=i=>{trIdx=((i%TRACKS.length)+TRACKS.length)%TRACKS.length;tr=TRACKS[trIdx];trackG.gain.setTargetAtTime(TG[trIdx],now(),0.05);sec=0;barInSec=0;step=0;bar=0;voicing=null;lastVo=-1;
    motifs=[makeMotif(11+trIdx*37),makeMotif(23+trIdx*53)];E.trackName=tr.name;nextT=Math.max(nextT,now()+0.1)};
  E.setTrack(0);
  E.section=()=>SECTIONS[sec][0];
  const chordIdx=()=>Math.floor(bar/2)%tr.prog.length;
  E.chord=()=>{const [r,q]=tr.prog[chordIdx()];return [r+24,Q[q]]};
  function doStep(t,I,D){
    const name=SECTIONS[sec][0],s16=step%16,ci=chordIdx(),[root,qn]=tr.prog[ci],ints=Q[qn],lastBar=barInSec===SECTIONS[sec][1]-1;
    const hum=(Math.random()-0.5)*0.006;
    if(ci!==lastVo){voicing=voiceLead(voicing,root,ints,4);lastVo=ci}
    const vo=voicing,chordStart=s16===0&&bar%2===0,drumsOn=name==='A'||name==='B'||name==='C';
    // Drums
    if(drumsOn){
      const varB=(name==='B'||name==='C')&&bar%2===1;
      if(s16===0||s16===10||(varB&&s16===13))kick(t+hum);
      if(s16===4||s16===12)snare(t+hum);
      if(s16===7)snare(t+hum,0.14);if(s16===15&&bar%2===0)snare(t+hum,0.1);if(varB&&s16===9)snare(t+hum,0.09);
      if(lastBar&&s16>=13)snare(t+hum,0.12+0.08*(s16-13));
      shaker(t+hum,(s16%4===2?1:s16%2===0?0.55:0.35)*(0.85+Math.random()*0.3));
    }else if(name==='intro'&&barInSec>=6)shaker(t+hum,(s16%4===2?0.8:0.3));
    // Bass
    if(drumsOn){
      const r=root-12*Math.floor((root-31)/12); // Grundton in G1..F#2
      if(s16===0)subNote(t,r,S*9.5);
      if(s16===10)subNote(t,bar%4===3?r+7:r,S*4.5);
      if(s16===14&&bar%2===1)subNote(t,r+12,S*1.6,0.7);
    }else if((name==='break'||(name==='intro'&&barInSec>=4))&&chordStart){const r=root-12*Math.floor((root-31)/12);subNote(t,r,S*31,0.7)}
    // Tasten / Flächen
    if(chordStart){
      if(tr.keys==='pad'||name==='break'||name==='intro')padChord(vo,t,S*32,I);
      if(tr.choir&&(name==='break'||name==='C'))choir(vo.slice(-3).map(n=>n+12),t,S*32);
    }
    if(tr.keys==='rhodes'||name==='break'){
      const pat=bar%2===0?[0,10]:[3,6,11];
      if(pat.includes(s16)){const d=s16===0?S*12:S*5;vo.forEach((n,k)=>rhodes(n,t+k*0.009+hum,d,s16===0?0.9:0.55))}
    }
    // Plucks / Regen
    if(name==='B'||name==='C'||(name==='A'&&barInSec>=8)){
      const up=vo.map(n=>n+12);
      if(tr.arp==='up'&&s16%2===0)pluck(up[(s16/2)%up.length],t,s16%4===0?0.9:0.55);
      else if(tr.arp==='wave'&&s16%2===0){const w=[0,1,2,3,2,1,0,1];pluck(up[w[(s16/2)%8]%up.length],t,0.7)}
      else if(tr.arp==='rain'&&[0,3,6,9,11,14].includes(s16))pluck(up[(s16*7+bar)%up.length]+(s16===14?12:0),t,0.6);
    }
    if(name==='break'&&[0,6,11].includes(s16)&&bar%2===0)bell(vo[(s16+bar)%vo.length]+24,t);
    // Melodie
    if(tr.lead&&(name==='B'||name==='C')){
      const mot=motifs[name==='B'?0:1];
      for(const n of mot)if(n.b===bar%4&&n.st===s16){const scale=ints.filter(x=>x!==0);const m=root+24+12+scale[n.deg%scale.length]%12+n.up;leadNote(Math.min(m,86),t,n.l*S)}
    }
    // Übergänge
    if((name==='intro'||name==='break')&&barInSec===SECTIONS[sec][1]-2&&s16===0)swell(t,S*32);
    // Drohne: leiser, gleitender Warnton im Akkord
    if(D>0.3&&chordStart)tone('sine',hz(vo[vo.length-1]+12),hz(vo[vo.length-1]+13),S*28,0.018*D,air,t);
  }
  E.tick=(until,I,D)=>{
    if(nextT<now())nextT=now()+0.05;
    drumLP.frequency.setTargetAtTime(1500+Math.pow(I,1.5)*16500,now(),0.3);
    while(nextT<until){
      doStep(nextT,I,D);
      nextT+=S;step++;
      if(step%16===0){bar++;barInSec++;if(barInSec>=SECTIONS[sec][1]){barInSec=0;sec=sec===SECTIONS.length-1?1:sec+1}}
    }
  };
  E.setGains=g=>{for(let i=0;i<g.length;i++)TG[i]=g[i];trackG.gain.setValueAtTime(TG[trIdx],now())};

  /* ---------- Effekte (leise gemischt) ---------- */
  E.sfx=(name,v=1)=>{
    const t=now();
    switch(name){
      case 'jump':burst(0.18,'bandpass',600,1800,1.4,0.06,sfx,t,0.02);break;
      case 'land':if(v>0.45){tone('sine',110,50,0.13,0.18*v,sfx,t);burst(0.08,'lowpass',500,200,0.7,0.1*v,sfx,t)}break;
      case 'roll':burst(0.4,'lowpass',700,250,0.8,0.12,sfx,t,0.03);break;
      case 'crash':tone('sine',95,40,0.3,0.25,sfx,t);break;
      case 'grab':burst(0.08,'highpass',2600,1800,0.8,0.07,sfx,t);break;
      case 'bump':tone('sine',105,55,0.14,0.2,sfx,t);break;
      case 'zip':tone('square',1500,1100,0.07,0.025,sfx,t);break;
      case 'pad':tone('sine',220,880,0.3,0.12,sfx,t,0.4);break;
      case 'slide':burst(0.25,'bandpass',1400,600,0.9,0.07,sfx,t,0.01);break;
      case 'trick':{const [r,iv]=E.chord();[0,2,4].forEach((k,i)=>tone('sine',hz(r+24+iv[k%iv.length]),hz(r+24+iv[k%iv.length]),0.35,0.06,sfx,t+i*0.06,0.4));break}
      case 'cp':{const [r,iv]=E.chord();tone('sine',hz(r+24),hz(r+24),0.3,0.06,sfx,t,0.4);tone('sine',hz(r+24+iv[2]),hz(r+24+iv[2]),0.4,0.06,sfx,t+0.1,0.4);break}
      case 'goal':{const [r,iv]=E.chord();iv.concat([12]).forEach((n,i)=>tone('triangle',hz(r+24+n),hz(r+24+n),0.9,0.06,sfx,t+i*0.08,0.5));break}
      case 'boost':burst(0.5,'bandpass',300,3500,1.2,0.12,sfx,t,0.01);tone('sine',180,520,0.4,0.08,sfx,t,0.3);break;
      case 'crack':[0,1].forEach(i=>tone('triangle',3200+Math.random()*1500,2600,0.05,0.035,sfx,t+i*0.04));break;
      case 'shatter':burst(0.5,'highpass',5000,3000,0.7,0.12,sfx,t,0.002);for(let i=0;i<7;i++)tone('sine',2500+Math.random()*3500,2000+Math.random()*2000,0.15+Math.random()*0.25,0.025,sfx,t+Math.random()*0.25,0.3);break;
      case 'grabbar':tone('triangle',620,520,0.12,0.07,sfx,t,0.2);burst(0.05,'bandpass',1800,1500,2,0.05,sfx,t);break;
      case 'grindstart':tone('triangle',900,700,0.1,0.06,sfx,t);burst(0.08,'highpass',4000,3000,1,0.08,sfx,t);break;
      case 'caught':tone('sawtooth',600,80,0.5,0.1,sfx,t);break;
      case 'step':{const p=0.85+Math.random()*0.3;burst(0.045,'lowpass',800*p,450*p,0.8,0.025+0.035*v,sfx,t,0.002);break}
    }
  };

  /* ---------- Dauergeräusche ---------- */
  const loop=(ftype,f,q)=>{const s=noiseSrc(now()),fl=ac.createBiquadFilter(),g=ac.createGain();fl.type=ftype;fl.frequency.value=f;fl.Q.value=q;g.gain.value=0;s.connect(fl);fl.connect(g);g.connect(sfx);return {fl,g}};
  const wind=loop('bandpass',400,0.6), slide=loop('bandpass',900,1.1), draft=loop('lowpass',380,0.8), grindN=loop('bandpass',3200,4);
  const whine=(()=>{const o=ac.createOscillator(),fl=ac.createBiquadFilter(),g=ac.createGain();o.type='sawtooth';o.frequency.value=800;fl.type='bandpass';fl.frequency.value=2200;fl.Q.value=7;g.gain.value=0;o.connect(fl);fl.connect(g);g.connect(sfx);o.start();return {o,g}})();
  const hum=(()=>{const g=ac.createGain(),fl=ac.createBiquadFilter();fl.type='lowpass';fl.frequency.value=320;g.gain.value=0;fl.connect(g);g.connect(sfx);
    for(const f of [55,55.9]){const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=f;o.connect(fl);o.start()}return {g,fl}})();
  E.continuous=(s)=>{
    const t=now(),run=s.state==='run';
    const w=run?Math.min(1,Math.max(0,(s.speed-7)/12))*0.16+(s.zip?0.06:0):0;
    wind.g.gain.setTargetAtTime(w,t,0.2);wind.fl.frequency.setTargetAtTime(250+s.speed*60,t,0.2);
    slide.g.gain.setTargetAtTime(run&&s.slide?0.07:0,t,0.05);
    draft.g.gain.setTargetAtTime(run&&s.draft?0.16:0,t,0.15);
    grindN.g.gain.setTargetAtTime(run&&s.grind?0.06+Math.random()*0.02:0,t,0.03);grindN.fl.frequency.setTargetAtTime(2400+s.speed*60,t,0.1);slide.fl.frequency.setTargetAtTime(600+s.speed*40,t,0.1);
    whine.g.gain.setTargetAtTime(run&&s.zip?0.018:0,t,0.08);whine.o.frequency.setTargetAtTime(600+s.speed*30,t,0.1);
    const d=run?Math.max(0,1-s.droneDist/40):0;
    hum.g.gain.setTargetAtTime(d*0.1,t,0.2);hum.fl.frequency.setTargetAtTime(200+d*400,t,0.2);
    musicLP.frequency.setTargetAtTime(run?20000:(s.state==='menu'?2500:1200),t,0.3);
  };
  return E;
}

/* ---------- Live-Betrieb ---------- */
let E=null, timer=null, I=0, D=0, lastPhase=0, curTrack=0, curChaser=false;
let musicOn=store.get('rr3-music')!=='0', sfxOn=store.get('rr3-sfx')!=='0';
function applyVol(){if(!E)return;const t=E.ac.currentTime;E.buses.music.gain.setTargetAtTime(musicOn?0.55:0,t,0.1);E.buses.sfx.gain.setTargetAtTime(sfxOn?0.8:0,t,0.05)}
RR.audioStart=()=>{
  try{
    if(!E){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;E=makeEngine(new AC());E.setTrack(curTrack);applyVol();
      timer=setInterval(()=>{if(E)E.tick(E.ac.currentTime+0.15,I,D)},25);}
    if(E.ac.state==='suspended')E.ac.resume();
  }catch(e){E=null}
};
addEventListener('pointerdown',RR.audioStart);addEventListener('keydown',RR.audioStart);
RR.audioLevel=(i,ch)=>{curChaser=ch;const t=LEVEL_TRACK[i%LEVEL_TRACK.length];if(t!==curTrack||!E){curTrack=t;if(E)E.setTrack(t)}};
RR.audioMood=()=>{};
RR.audioNext=()=>{curTrack=(curTrack+1)%TRACKS.length;if(E)E.setTrack(curTrack);return TRACKS[curTrack].name};
RR.audioTrackName=()=>TRACKS[curTrack].name;
RR.sfx=(n,v)=>{if(E&&sfxOn)try{E.sfx(n,v)}catch(e){}};
RR.audioToggle=k=>{if(k==='music')musicOn=!musicOn;else sfxOn=!sfxOn;store.set('rr3-'+k,(k==='music'?musicOn:sfxOn)?'1':'0');applyVol();return k==='music'?musicOn:sfxOn};
RR.audioIs=k=>k==='music'?musicOn:sfxOn;
RR.audioUpdate=s=>{
  if(!E)return;
  let target=s.state==='run'?Math.min(1,Math.max(0,(s.speed-2)/10)):(s.state==='menu'?0.35:0.25);
  if(s.zip||s.flow)target=1;
  I+=(target-I)*Math.min(1,s.dt*(target>I?2:0.5));
  const dt=s.state==='run'&&curChaser?Math.max(0,1-s.droneDist/35):0;D+=(dt-D)*Math.min(1,s.dt*2);
  try{E.continuous(s)}catch(e){}
  if(s.state==='run'&&s.ground&&!s.slide&&s.speed>1.5&&sfxOn){if(Math.floor(s.phase/Math.PI)!==Math.floor(lastPhase/Math.PI))E.sfx('step',Math.min(1,s.speed/12))}
  lastPhase=s.phase;
};

/* Offline-Rendern für Tests und Hörproben: track = Index, intensity Zahl oder 'ramp' */
RR._audioTest=async(seconds,intensity,danger,track,raw)=>{
  const sr=22050,ac=new OfflineAudioContext(2,sr*seconds,sr),e=makeEngine(ac);e.setTrack(track||0);
  const secs=[];
  for(let t=0;t<seconds;t+=0.1){const f=t/seconds;e.tick(t+0.1,intensity==='ramp'?Math.min(1,0.15+f*1.4):intensity,danger||0);secs.push(e.section())}
  const buf=await ac.startRendering();const d=buf.getChannelData(0);let pk=0,sum=0;for(let i=0;i<d.length;i++){const a=Math.abs(d[i]);if(a>pk)pk=a;sum+=d[i]*d[i]}
  const sections=[...new Set(secs)].join('>');
  if(raw){const L=buf.getChannelData(0),R=buf.getChannelData(1),o=new Int16Array(L.length*2);for(let i=0;i<L.length;i++){o[i*2]=Math.max(-1,Math.min(1,L[i]))*32767;o[i*2+1]=Math.max(-1,Math.min(1,R[i]))*32767}let bin='';const u=new Uint8Array(o.buffer);for(let i=0;i<u.length;i+=32768)bin+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return {sr,b64:btoa(bin),name:TRACKS[track||0].name}}
  return {name:TRACKS[track||0].name,peak:+pk.toFixed(3),rms:+Math.sqrt(sum/d.length).toFixed(4),sections};
};
RR._tracks=TRACKS.map(t=>t.name);
})();
