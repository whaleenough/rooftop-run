/* Rooftop Run – Audio: alles live synthetisiert (Web Audio), keine Dateien.
   Soundtrack: sechs Drum-and-Bass-Tracks (174 BPM), jeder mit Intro, Main, Break, Drop.
   Sauberer Mix: getrennte Busse für Drums, Bass, Keys, Lead; Sidechain-Ducking auf die Kick.
   Das Lauftempo öffnet einen Filter (im Stand dumpf, bei Vollgas offen) – es kommen keine Ebenen dazu.
   Effekte: Schritte, Wind, Sprung, Landung, Seil, Tricks – bewusst leise gemischt. */
(function(){
const RR = window.RR = window.RR || {};
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const S=60/174/4;                 // ein Sechzehntel bei 174 BPM
const hz=m=>440*Math.pow(2,(m-69)/12);
const M7=[0,3,7,10],MAJ7=[0,4,7,11],M9=[0,3,7,10,14],MAJ9=[0,4,7,11,14],SIX9=[0,4,7,9,14],MIN=[0,3,7],MAJ=[0,4,7],DOM7=[0,4,7,10];

/* ---------- Die Tracks ---------- */
const TRACKS=[
 {name:'Liquid Skyline', root:50, chords:[[0,M9],[-4,MAJ9],[3,MAJ9],[-2,SIX9]],
  drums:{k:[0,10],s:[4,12],g:[7,15],h:'off16',ride:false}, bass:'sub', keys:'rhodes', lead:'soft', swing:0.0},
 {name:'Concrete Roller', root:52, chords:[[0,M7],[0,M7],[-4,MAJ7],[-2,SIX9]],
  drums:{k:[0,10,13],s:[4,12],g:[9],h:'16',ride:true}, bass:'roller', keys:'blip', lead:null, swing:0.04},
 {name:'Night Protocol', root:42, chords:[[0,MIN],[1,MAJ],[0,MIN],[-2,MAJ]],
  drums:{k:[0,10],s:[4,12],g:[14],h:'8',ride:false}, bass:'neuro', keys:'stab', lead:'siren', swing:0.0},
 {name:'Amber Jungle', root:57, chords:[[0,M7],[5,M7],[0,M7],[-2,DOM7]],
  drums:{k:[0,2,10,11],s:[4,12],g:[7,9,13,15],h:'off8',ride:true}, bass:'sub', keys:'skank', lead:null, swing:0.06},
 {name:'Dusk Atmos', root:49, chords:[[0,M9],[-4,MAJ9],[-7,MAJ9],[-2,SIX9]],
  drums:{k:[0,10],s:[4,12],g:[6,15],h:'off16',ride:true}, bass:'reese', keys:'pad', lead:'soft', swing:0.0},
 {name:'Jump Up Run', root:55, chords:[[0,MIN],[0,MIN],[3,MAJ],[5,MIN]],
  drums:{k:[0,10],s:[4,12],g:[],h:'8',ride:false}, bass:'wobble', keys:'stab', lead:'bounce', swing:0.0}
];
const LEVEL_TRACK=[0,1,2,5,3,4,2,0];
const SECTIONS=[['intro',8],['A',16],['break',8],['B',16]];

function makeEngine(ac){
  const E={ac};
  const now=()=>ac.currentTime;
  const comp=ac.createDynamicsCompressor();comp.threshold.value=-12;comp.ratio.value=3;comp.attack.value=0.004;comp.release.value=0.15;
  const master=ac.createGain();master.gain.value=0.85;master.connect(comp);comp.connect(ac.destination);
  const music=ac.createGain();music.gain.value=0.55;
  const musicLP=ac.createBiquadFilter();musicLP.type='lowpass';musicLP.frequency.value=20000;
  const trackG=ac.createGain();music.connect(trackG);trackG.connect(musicLP);musicLP.connect(master);
  const sfx=ac.createGain();sfx.gain.value=0.8;sfx.connect(master);
  // Musik-Busse
  const bus=(g,dest)=>{const n=ac.createGain();n.gain.value=g;n.connect(dest);return n};
  const drumLP=ac.createBiquadFilter();drumLP.type='lowpass';drumLP.frequency.value=20000;drumLP.Q.value=0.5;drumLP.connect(music);
  const drums=bus(0.85,drumLP), bass=bus(0.7,music), keysDuck=bus(1,music), keys=bus(0.38,keysDuck), lead=bus(0.22,keysDuck);
  // kurzer Hall nur für Keys und Lead
  const len=Math.floor(ac.sampleRate*1.8),ir=ac.createBuffer(2,len,ac.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)}
  const verb=ac.createConvolver();verb.buffer=ir;const verbOut=bus(0.35,music);verb.connect(verbOut);
  const keysVerb=bus(0.5,verb), sfxVerb=bus(0.25,verb);
  const nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);{const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const noiseSrc=(t,dur)=>{const s=ac.createBufferSource();s.buffer=nb;s.loop=true;s.start(t,Math.random()*1.5);if(dur)s.stop(t+dur+0.05);return s};
  const shaper=ac.createWaveShaper();{const c=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/512-1;c[i]=Math.tanh(x*2.6)}shaper.curve=c}
  const bassDrive=bus(1,bass);shaper.connect(bassDrive);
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
    env(g,t,att,gain,dur);s.connect(f);f.connect(g);g.connect(dest);
  }

  /* ---------- Drums ---------- */
  function kick(t,v=1){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(180,t);o.frequency.exponentialRampToValueAtTime(46,t+0.12);env(g,t,0.002,0.9*v,0.32);o.connect(g);g.connect(drums);o.start(t);o.stop(t+0.4);
    burst(0.012,'highpass',3000,3000,0.7,0.25*v,drums,t,0.001);
    keysDuck.gain.cancelScheduledValues(t);keysDuck.gain.setValueAtTime(0.45,t);keysDuck.gain.linearRampToValueAtTime(1,t+0.22);}
  function snare(t,v=1){tone('triangle',240,170,0.08,0.35*v,drums,t);burst(0.17,'bandpass',2100,1500,0.8,0.45*v,drums,t);burst(0.06,'highpass',6500,6500,0.7,0.18*v,drums,t)}
  function hat(t,v=1,open=false){burst(open?0.14:0.03,'highpass',9000,9000,0.7,0.12*v,drums,t,0.001)}
  function ride(t,v=1){burst(0.25,'bandpass',7000,6000,3,0.05*v,drums,t,0.001)}
  function crash(t){burst(1.4,'highpass',4500,3000,0.6,0.16,drums,t,0.001)}
  function riser(t,dur){burst(dur,'bandpass',400,8000,2.5,0.09,music,t,dur*0.95)}

  /* ---------- Bass ---------- */
  function bassNote(style,t,m,dur,I){
    const end=t+dur+0.03;
    const sub=ac.createGain();sub.gain.setValueAtTime(0.0001,t);sub.gain.exponentialRampToValueAtTime(0.5,t+0.01);sub.gain.setValueAtTime(0.5,t+dur-0.03);sub.gain.exponentialRampToValueAtTime(0.0001,end);sub.connect(bass);
    osc('sine',hz(m),t,end,sub);
    if(style==='sub')return;
    const f=ac.createBiquadFilter();f.type='lowpass';const g=ac.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.22,t+0.01);g.gain.setValueAtTime(0.22,t+dur-0.03);g.gain.exponentialRampToValueAtTime(0.0001,end);
    f.connect(g);
    if(style==='roller'){f.Q.value=5;f.frequency.setValueAtTime(300+I*900,t);f.frequency.exponentialRampToValueAtTime(140,t+dur);g.connect(bass);osc('sawtooth',hz(m+12),t,end,f)}
    else if(style==='reese'){f.Q.value=2;f.frequency.setValueAtTime(250,t);f.frequency.linearRampToValueAtTime(500+I*700,t+dur*0.5);f.frequency.linearRampToValueAtTime(260,t+dur);g.connect(bass);for(const d of [-16,0,15])osc('sawtooth',hz(m+12),t,end,f,d)}
    else if(style==='neuro'){f.Q.value=7;for(let k=0;k*S*2<dur;k++){const tt=t+k*S*2;f.frequency.setValueAtTime(k%2?220:700+I*1100,tt);f.frequency.exponentialRampToValueAtTime(k%2?600:180,tt+S*2)}g.connect(shaper);for(const d of [-10,10])osc('sawtooth',hz(m+12),t,end,f,d)}
    else if(style==='wobble'){f.Q.value=8;for(let k=0;k*S*3<dur;k++){const tt=t+k*S*3;f.frequency.setValueAtTime(160,tt);f.frequency.linearRampToValueAtTime(900+I*900,tt+S*1.5);f.frequency.linearRampToValueAtTime(160,tt+S*3)}g.connect(shaper);osc('square',hz(m+12),t,end,f)}
  }
  const BASS_PATTERN={sub:[[0,6],[10,4]],reese:[[0,8],[8,8]],roller:[[0,2],[3,2],[6,2],[8,2],[11,2],[14,2]],neuro:[[0,4],[6,2],[10,6]],wobble:[[0,6],[8,3],[12,4]]};
  const BASS_OFF={roller:[0,12,0,7,0,12],neuro:[0,0,1],wobble:[0,0,12]};

  /* ---------- Keys / Lead ---------- */
  function epiano(m,t,dur,v){const g=ac.createGain();env(g,t,0.006,0.16*v,dur);g.connect(keys);g.connect(keysVerb);osc('sine',hz(m),t,t+dur+0.1,g);const g2=ac.createGain();env(g2,t,0.003,0.05*v,dur*0.3);g2.connect(keys);osc('sine',hz(m)*3,t,t+dur*0.4,g2)}
  function padChord(notes,t,dur,cut){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=cut;const g=ac.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.06,t+0.5);g.gain.setValueAtTime(0.06,t+dur-0.3);g.gain.linearRampToValueAtTime(0.0001,t+dur);f.connect(g);g.connect(keys);g.connect(keysVerb);for(const n of notes)for(const d of [-7,7])osc('sawtooth',hz(n),t,t+dur+0.05,f,d)}
  function stab(notes,t,v,cut){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(cut,t);f.frequency.exponentialRampToValueAtTime(400,t+0.15);const g=ac.createGain();env(g,t,0.003,0.12*v,0.16);f.connect(g);g.connect(keys);g.connect(keysVerb);for(const n of notes)osc('sawtooth',hz(n),t,t+0.22,f)}
  function blip(m,t,v){const g=ac.createGain();env(g,t,0.002,0.09*v,0.09);g.connect(keys);g.connect(keysVerb);osc('triangle',hz(m),t,t+0.12,g)}
  function leadNote(kind,m,t,dur){
    const g=ac.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(0.18,t+0.02);g.gain.setValueAtTime(0.18,t+dur*0.7);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);g.connect(lead);g.connect(keysVerb);
    if(kind==='soft'){const o=osc('sine',hz(m),t,t+dur+0.05,g);const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=5.5;lg.gain.value=6;l.connect(lg);lg.connect(o.detune);l.start(t);l.stop(t+dur)}
    else if(kind==='siren'){const o=osc('sawtooth',hz(m),t,t+dur+0.05,g);o.frequency.setValueAtTime(hz(m),t);o.frequency.linearRampToValueAtTime(hz(m+1),t+dur);g.gain.value*=0.5}
    else{osc('square',hz(m),t,t+dur+0.05,g)}
  }

  /* ---------- Sequenzer ---------- */
  let tr=TRACKS[0],sec=0,barInSec=0,step=0,bar=0,nextT=0,motif=null;
  function makeMotif(seed){let s=seed;const r=()=>(s=(s*16807)%2147483647)/2147483647;const n=[];
    for(let b=0;b<4;b++)for(const st of [0,3,6,10,12,14]){if(r()<0.55)n.push({b,st,deg:Math.floor(r()*5),oct:r()<0.3?12:0,len:st===14?2:(r()<0.5?3:2)})}return n}
  const TG=[1.25,1.15,0.82,1.12,0.92,0.8];
  E.setTrack=i=>{const k=((i%TRACKS.length)+TRACKS.length)%TRACKS.length;tr=TRACKS[k];trackG.gain.setTargetAtTime(TG[k],now(),0.05);sec=0;barInSec=0;step=0;bar=0;motif=makeMotif(7+TRACKS.indexOf(tr)*31);E.trackName=tr.name;nextT=Math.max(nextT,now()+0.1)};
  E.setTrack(0);
  E.section=()=>SECTIONS[sec][0];
  E.chord=()=>{const [off,iv]=tr.chords[Math.floor(bar/2)%tr.chords.length];return [tr.root+off,iv]};
  function doStep(t,I,D){
    const name=SECTIONS[sec][0],s16=step%16,[cr,iv]=E.chord(),lastBar=barInSec===SECTIONS[sec][1]-1;
    const sw=(s16%2===1)?tr.swing*S:0;t+=sw;
    const full=name==='A'||name==='B';
    // Drums
    if(full||name==='intro'){
      const d=tr.drums,varBar=bar%4===3;
      if(full){
        if(d.k.includes(s16)||(varBar&&s16===13))kick(t);
        if(d.s.includes(s16))snare(t);
        if(d.g.includes(s16))snare(t,0.18);
        if(lastBar&&s16>=12)snare(t,0.25+0.12*(s16-12));
      }else if(s16===0&&barInSec>=4)kick(t,0.7);
      const h=d.h;
      if(h==='16'||(h==='off16')||(h==='8'&&s16%2===0)||(h==='off8'&&s16%4===2))hat(t,(s16%4===2?1:0.5)*(h==='off16'&&s16%2===0?0.6:1),h==='off8');
      if(d.ride&&full&&s16%4===0)ride(t);
      if(full&&barInSec===0&&s16===0)crash(t);
    }
    // Bass
    if(full){
      const pat=BASS_PATTERN[tr.bass],offs=BASS_OFF[tr.bass]||[];
      pat.forEach(([st,l],k)=>{if(st===s16)bassNote(tr.bass,t,cr-24+(offs[k]||0),l*S,I)});
    }else if(name==='break'&&s16===0&&bar%2===0)bassNote('sub',t,cr-24,S*30,I);
    // Keys
    const notes=iv.map(n=>cr+n);
    if(tr.keys==='rhodes'){if(s16===0&&bar%2===0)notes.forEach((n,k)=>epiano(n,t+k*0.012,S*14,0.9));if(s16===10&&bar%2===1)notes.slice(1,4).forEach(n=>epiano(n+12,t,S*5,0.5))}
    else if(tr.keys==='pad'){if(s16===0&&bar%2===0)padChord(notes.slice(0,4),t,S*32,name==='break'?2200:1400)}
    else if(tr.keys==='blip'){if(s16%2===0&&(full||name==='break')){const n=notes[[0,2,1,3,2,1,3,0][(s16/2)%8]%notes.length];blip(n+12,t,s16%4===0?1:0.6)}else if(name==='intro'&&s16%4===0)blip(notes[0]+12,t,0.5)}
    else if(tr.keys==='stab'){if((s16===6||s16===14||(bar%2===1&&s16===11))&&name!=='intro')stab(notes.slice(0,3).map(n=>n+12),t,1,1600+I*2500);if(name==='intro'&&s16===0)stab(notes.slice(0,3).map(n=>n+12),t,0.6,900)}
    else if(tr.keys==='skank'){if(s16%4===2)stab(notes.slice(0,3).map(n=>n+12),t,0.8,1800+I*1500)}
    if(tr.keys!=='pad'&&name==='break'&&s16===0&&bar%2===0)padChord(notes.slice(0,3),t,S*32,1600);
    // Lead nur im Drop
    if(name==='B'&&tr.lead&&motif){for(const n of motif)if(n.b===bar%4&&n.st===s16){const m=cr+12+iv[n.deg%iv.length]+n.oct;leadNote(tr.lead,m,t,n.len*S*1.6)}}
    // Riser vor dem Drop
    if(name==='break'&&barInSec===SECTIONS[sec][1]-2&&s16===0)riser(t,S*32);
    // Bedrohung durch die Drohne: Alarmton
    if(D>0.3&&s16===0&&bar%2===0)tone('sawtooth',hz(cr+24),hz(cr+25),S*12,0.02*D,music,t);
  }
  E.tick=(until,I,D)=>{
    if(nextT<now())nextT=now()+0.05;
    drumLP.frequency.setTargetAtTime(500+Math.pow(I,1.6)*19000,now(),0.25);
    while(nextT<until){
      doStep(nextT,I,D);
      nextT+=S;step++;
      if(step%16===0){bar++;barInSec++;if(barInSec>=SECTIONS[sec][1]){barInSec=0;sec=sec===SECTIONS.length-1?1:sec+1}}
    }
  };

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
      case 'caught':tone('sawtooth',600,80,0.5,0.1,sfx,t);break;
      case 'step':{const p=0.85+Math.random()*0.3;burst(0.045,'lowpass',800*p,450*p,0.8,0.025+0.035*v,sfx,t,0.002);break}
    }
  };

  /* ---------- Dauergeräusche ---------- */
  const loop=(ftype,f,q)=>{const s=noiseSrc(now()),fl=ac.createBiquadFilter(),g=ac.createGain();fl.type=ftype;fl.frequency.value=f;fl.Q.value=q;g.gain.value=0;s.connect(fl);fl.connect(g);g.connect(sfx);return {fl,g}};
  const wind=loop('bandpass',400,0.6), slide=loop('bandpass',900,1.1);
  const whine=(()=>{const o=ac.createOscillator(),fl=ac.createBiquadFilter(),g=ac.createGain();o.type='sawtooth';o.frequency.value=800;fl.type='bandpass';fl.frequency.value=2200;fl.Q.value=7;g.gain.value=0;o.connect(fl);fl.connect(g);g.connect(sfx);o.start();return {o,g}})();
  const hum=(()=>{const g=ac.createGain(),fl=ac.createBiquadFilter();fl.type='lowpass';fl.frequency.value=320;g.gain.value=0;fl.connect(g);g.connect(sfx);
    for(const f of [55,55.9]){const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=f;o.connect(fl);o.start()}return {g,fl}})();
  E.continuous=(s)=>{
    const t=now(),run=s.state==='run';
    const w=run?Math.min(1,Math.max(0,(s.speed-7)/12))*0.16+(s.zip?0.06:0):0;
    wind.g.gain.setTargetAtTime(w,t,0.2);wind.fl.frequency.setTargetAtTime(250+s.speed*60,t,0.2);
    slide.g.gain.setTargetAtTime(run&&s.slide?0.07:0,t,0.05);slide.fl.frequency.setTargetAtTime(600+s.speed*40,t,0.1);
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
