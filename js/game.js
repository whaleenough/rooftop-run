/* Rooftop Run – Spiellogik: Physik, Moves, Tricks, Checkpoints, HUD, Menüs.
   Kennt keine Grafik; alles Sichtbare geht über RR.gfx. */
(function(){
const RR = window.RR;
const gfx = RR.gfx;
const LEVELS = RR.LEVELS;
const $ = id => document.getElementById(id);
const store = {get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

/* ---------- Level laden ---------- */
const boxes = [], zips = [], drafts = [], bars = [], rails = [];
let glass = [];
let defs = [], decos = [];
const api = {
  box(x1,x2,y1,y2,z1,z2,t='w',solid=true){
    [x1,x2]=[Math.min(x1,x2),Math.max(x1,x2)];[y1,y2]=[Math.min(y1,y2),Math.max(y1,y2)];[z1,z2]=[Math.min(z1,z2),Math.max(z1,z2)];
    const b={min:[x1,y1,z1],max:[x2,y2,z2],t,solid};
    defs.push(b); if(solid) boxes.push(b);
  },
  zip(ax,ay,az,bx,by,bz){
    const d=[bx-ax,by-ay,bz-az],len=Math.hypot(...d);
    zips.push({A:[ax,ay,az],E:[bx,by,bz],u:d.map(x=>x/len),len});
  },
  pipe(z1,z2,y1,y2,top){ api.box(-6,6,y1,y2,z1,z2,'r'); api.box(-6.6,-6,top,y2,z1,z2,'g'); api.box(6,6.6,top,y2,z1,z2,'g'); },
  deco(kind,x,y,z,s){ decos.push({kind,x,y,z,s}); },
  // Speed-Booster: flacher Streifen auf dem Dach, schiebt in Richtung (dx,dz)
  boost(x1,x2,z1,z2,top,dx,dz){ api.box(x1,x2,top-0.06,top+0.02,z1,z2,'sb'); const b=defs[defs.length-1]; const l=Math.hypot(dx,dz); b.dir=[dx/l,dz/l]; },
  // Aufwind: Zone, die in der Luft nach oben trägt
  updraft(x1,x2,z1,z2,y1,y2){ drafts.push({min:[x1,y1,z1],max:[x2,y2,z2]}); },
  // Schwingstange: waagrecht entlang x oder z, auf Höhe y, quer bei c, von a0 bis a1
  bar(axis,c,a0,a1,y){ bars.push({axis,c,a0:Math.min(a0,a1),a1:Math.max(a0,a1),y}); },
  // Grind-Rail: Schiene von A nach E (beliebige Richtung und Neigung)
  rail(ax,ay,az,bx,by,bz){ const d=[bx-ax,by-ay,bz-az],len=Math.hypot(...d); rails.push({A:[ax,ay,az],E:[bx,by,bz],u:d.map(x=>x/len),len}); },
  // Glasdach: Scheiben à pane Meter entlang der längeren Seite, brechen kurz nach dem Betreten
  glass(x1,x2,z1,z2,top,pane=4){
    const alongX=(x2-x1)>(z2-z1),L0=alongX?x1:z1,L1=alongX?x2:z2;
    for(let s=L0;s<L1-0.01;s+=pane){const e=Math.min(L1,s+pane);if(alongX)api.box(s,e,top-0.15,top,z1,z2,'gs');else api.box(x1,x2,top-0.15,top,s,e,'gs')}
  }
};

/* ---------- Spieler ---------- */
const R=0.35,G=20,MAXM=14,ZIPMAX=17;
const p=[0,0,0],v=[0,0,0];
let yaw=0,pitch=0,H=1.8,eye=1.66,ground=false,coyote=0,jumpBuf=0,mom=6;
let slideT=0,wr=null,wrCool=0,mantle=null,wc=null,wcUsed=false,wcEnd=0,wcN=null;
let zip=null,zipCool=0,rollT=0,rollBuf=0,crouchPrev=false,stun=0,turnLeft=0;
let dip=0,bob=0,cp=0,lvl=0,L=LEVELS[0],killY=-26;
let trick=null,trickQ=null,airTricks=[],style=0,padHit=false,camRoll=0,boostHit=null,boostT=0,inDraft=false,swing=null,swingCool=0,physT=0,grind=null,grindCool=0;
let state='menu',elapsed=0,lockFailed=false;
let droneDelay=0;const dPos=[0,0,0];
let rec=[],recNext=0,ghostData=null,ghostOn=store.get('rr2-ghost-on')!=='0';
const keys={};

const TR={
  KeyE:{n:'Salto vorwärts',ax:'x',dir:-1,d:0.6,pts:100},
  KeyF:{n:'Rückwärtssalto',ax:'x',dir:1,d:0.65,pts:150},
  KeyX:{n:'Schraube',ax:'y',dir:1,d:0.5,pts:120},
  KeyV:{n:'Seitsalto',ax:'z',dir:1,d:0.6,pts:130}
};
function tryTrick(t){
  if(ground||zip||mantle||wc||state!=='run')return;
  if(trick){trickQ=t;return}
  wr=null;trick={...t,t:0};
}
function crashLanding(msg){ dip=0.35;toast(msg); }

function hitsAt(x,y,z,h){
  for(const b of boxes)
    if(!b.broken&&x+R>b.min[0]&&x-R<b.max[0]&&y+h>b.min[1]+1e-4&&y<b.max[1]-1e-4&&z+R>b.min[2]&&z-R<b.max[2])return b;
  return null;
}
function moveAxis(i,d,hits){
  p[i]+=d;
  const b=hitsAt(p[0],p[1],p[2],H);if(!b)return;
  if(i===1){
    if(d<0){p[1]=b.max[1];ground=true;if(b.t==='p')padHit=true;if(b.t==='sb')boostHit=b;if(b.t==='gs'&&!b.breakAt){b.breakAt=physT+0.45;gfx.crackGlass&&gfx.crackGlass(b);RR.sfx&&RR.sfx('crack')}}else p[1]=b.min[1]-H;
    v[1]=0;return;
  }
  if(ground&&b.max[1]-p[1]<=0.45&&!hitsAt(p[0],b.max[1]+0.01,p[2],H)){p[1]=b.max[1]+0.001;return}
  const n=[0,0,0];
  if(d>0){p[i]=b.min[i]-R-1e-4;n[i]=-1}else{p[i]=b.max[i]+R+1e-4;n[i]=1}
  hits.push({b,n,vin:v[i]});v[i]=0;
}
let toastT=0;
function toast(m){$('toast').textContent=m;$('toast').style.opacity=1;toastT=1.3}
function flash(o){$('flash').style.opacity=o;setTimeout(()=>$('flash').style.opacity=0,70)}
function respawn(){
  const c=L.cps[cp];p[0]=c.p[0];p[1]=c.p[1];p[2]=c.p[2];
  v[0]=v[1]=v[2]=0;yaw=c.yaw||0;pitch=0;mom=6;wr=null;trick=null;trickQ=null;airTricks=[];
  mantle=null;wc=null;wcEnd=0;zip=null;swing=null;grind=null;slideT=0;rollT=0;stun=0;turnLeft=0;H=1.8;
  for(const b of glass){b.broken=false;b.breakAt=null}gfx.resetGlass&&gfx.resetGlass();
  $('hint').textContent=c.hint;
  if(L.chaser){dPos[0]=p[0]+Math.sin(yaw)*30;dPos[1]=p[1]+6;dPos[2]=p[2]+Math.cos(yaw)*30;droneDelay=2.5}
  flash(0.5);
}
function cpReached(c){
  if(c.r)return Math.hypot(p[0]-c.p[0],p[2]-c.p[2])<c.r&&Math.abs(p[1]-c.p[1])<2.5;
  return p[2]<c.z-1;
}
function fmt(s){const m=Math.floor(s/60);return m+':'+(s%60).toFixed(2).padStart(5,'0')}
function exitZip(jump){
  const s=zip.spd,u=zip.z.u;v[0]=u[0]*s;v[1]=u[1]*s+(jump?5:0);v[2]=u[2]*s;
  mom=Math.min(MAXM,Math.hypot(v[0],v[2]));zip=null;zipCool=0.6;jumpBuf=0;
  const b=hitsAt(p[0],p[1],p[2],H);if(b&&b.max[1]-p[1]<1.2){p[1]=b.max[1]+0.01;if(v[1]<0)v[1]=0}
}

function update(dt){
  const fwd=[-Math.sin(yaw),0,-Math.cos(yaw)], right=[Math.cos(yaw),0,-Math.sin(yaw)];
  const f=(keys.KeyW?1:0)-(keys.KeyS?1:0), s=(keys.KeyD?1:0)-(keys.KeyA?1:0);
  const crouch=!!(keys.ShiftLeft||keys.ShiftRight||keys.KeyC);
  if(crouch&&!crouchPrev)rollBuf=0.45;crouchPrev=crouch;rollBuf-=dt;
  jumpBuf=Math.max(0,jumpBuf-dt);wrCool=Math.max(0,wrCool-dt);zipCool=Math.max(0,zipCool-dt);swingCool=Math.max(0,swingCool-dt);grindCool=Math.max(0,grindCool-dt);wcEnd-=dt;
  physT+=dt;
  for(const b of glass)if(b.breakAt&&!b.broken&&physT>=b.breakAt){b.broken=true;gfx.breakGlass&&gfx.breakGlass(b);RR.sfx&&RR.sfx('shatter')}
  if(turnLeft>0){const d=Math.min(turnLeft,Math.PI*dt/0.17);yaw+=d;turnLeft-=d}
  if(trick){
    trick.t+=dt;
    if(trick.t>=trick.d){airTricks.push(trick);trick=null;if(trickQ){trick={...trickQ,t:0};trickQ=null}}
  }

  if(mantle){
    mantle.t+=dt/0.3;const k=Math.min(1,mantle.t);
    p[1]=mantle.y0+(mantle.y1-mantle.y0)*(1-(1-k)*(1-k));
    if(k>=1){p[0]-=mantle.n[0]*0.45;p[2]-=mantle.n[2]*0.45;const sp=Math.max(6,mantle.sp);v[0]=-mantle.n[0]*sp;v[2]=-mantle.n[2]*sp;v[1]=0;mantle=null;ground=true}
    return;
  }
  if(grind){
    // Grinden: entlang der Schiene, beschleunigt leicht, bergab stärker
    const g2=grind,rl=g2.rail,u=rl.u;
    g2.spd=Math.max(5,Math.min(22,g2.spd+(2-G*u[1]*g2.dir)*dt));
    g2.s+=g2.dir*g2.spd*dt;
    p[0]=rl.A[0]+u[0]*g2.s;p[1]=rl.A[1]+u[1]*g2.s;p[2]=rl.A[2]+u[2]*g2.s;H=1.8;
    v[0]=u[0]*g2.dir*g2.spd;v[1]=u[1]*g2.dir*g2.spd;v[2]=u[2]*g2.dir*g2.spd;
    mom=Math.max(mom,Math.min(MAXM+3,g2.spd));
    const exit=(jump)=>{v[1]=Math.max(v[1],0)+(jump?7:2);grind=null;grindCool=0.35;jumpBuf=0;if(jump)RR.sfx&&RR.sfx('jump')};
    if(jumpBuf>0)exit(true);
    else if(g2.s<0||g2.s>rl.len)exit(false);
    else if(hitsAt(p[0],p[1]+0.05,p[2],H))exit(false);
    return;
  }
  if(swing){
    // Pendel um die Stange: Winkel th (0 = senkrecht darunter), Winkelgeschwindigkeit om
    const s=swing,b=s.b,r=s.r;s.t+=dt;
    s.om+=(-(G/r)*Math.sin(s.th)+(f>0?1.6*Math.sign(s.om||1):0))*dt;s.om*=(1-0.06*dt);s.th+=s.om*dt;
    const perp=b.c+s.dir*r*Math.sin(s.th),y=b.y-r*Math.cos(s.th)-0.9;
    if(b.axis==='x'){p[2]=perp}else{p[0]=perp}p[1]=y;H=1.8;
    const vp=s.dir*r*s.om*Math.cos(s.th),vy=r*s.om*Math.sin(s.th);
    if(b.axis==='x'){v[0]=0;v[2]=vp}else{v[2]=0;v[0]=vp}v[1]=vy;
    const release=(boost)=>{
      if(boost){ // verzeihend: Absprung immer nach vorn-oben, Winkel 35–57°
        const sp=Math.max(r*Math.abs(s.om),6),phi=Math.max(0.6,Math.min(1.0,s.om>0?s.th:0.6));
        const fwd=s.dir*sp*Math.cos(phi)*1.25;if(b.axis==='x'){v[2]=fwd;v[0]=0}else{v[0]=fwd;v[2]=0}
        v[1]=sp*Math.sin(phi)*1.25+4.5;toast('Absprung!');RR.sfx&&RR.sfx('jump')}
      mom=Math.max(mom,Math.min(MAXM+3,Math.hypot(v[0],v[2])));swing=null;swingCool=0.5;jumpBuf=0};
    if(jumpBuf>0){s.queued=true;jumpBuf=0}
    // zu früh gedrückt: auf den besten Moment warten; zu spät: sofort, Winkel wird korrigiert
    if(s.queued&&(s.om<=0||s.th>=0.55))release(true);
    else if(s.t>6||Math.abs(s.th)>2.4||hitsAt(p[0],p[1],p[2],H))release(false);
    return;
  }
  if(zip){
    zip.spd=Math.min(ZIPMAX,zip.spd+7*dt);zip.s+=zip.spd*dt;H=1.8;
    const z=zip.z;
    p[0]=z.A[0]+z.u[0]*zip.s;p[1]=z.A[1]+z.u[1]*zip.s-2.0;p[2]=z.A[2]+z.u[2]*zip.s;
    v[0]=z.u[0]*zip.spd;v[1]=z.u[1]*zip.spd;v[2]=z.u[2]*zip.spd;
    if(zip.s>=z.len||hitsAt(p[0],p[1],p[2],H))exitZip(false);
    else if(jumpBuf>0)exitZip(true);
    return;
  }
  if(rollT>0)rollT-=dt;
  if(stun>0)stun-=dt;

  let hs=Math.hypot(v[0],v[2]);
  const blocked=H<1.8&&!!hitsAt(p[0],p[1],p[2],1.8);
  if(crouch&&ground&&slideT<=0&&hs>6.5){slideT=1;if(hs<MAXM){v[0]*=1.06;v[2]*=1.06}RR.sfx&&RR.sfx('slide')}
  if(slideT>0&&(!ground||hs<3||(!crouch&&!blocked)))slideT=0;
  const wantLow=slideT>0||crouch||rollT>0;
  if(wantLow)H=0.9;else if(H<1.8&&!blocked)H=1.8;

  if(slideT>0){
    // Tempo bleibt erhalten, Richtung folgt langsam dem Blick
    const ang=Math.atan2(v[0],v[2]),want=Math.atan2(fwd[0],fwd[2]);let da=want-ang;da=Math.atan2(Math.sin(da),Math.cos(da));
    const na=ang+Math.max(-1.6*dt,Math.min(1.6*dt,da));v[0]=Math.sin(na)*hs;v[2]=Math.cos(na)*hs;
  }else if(!wr&&!wc){
    let wx=fwd[0]*f+right[0]*s, wz=fwd[2]*f+right[2]*s;const wl=Math.hypot(wx,wz);
    if(wl>0){wx/=wl;wz/=wl}
    if(stun>0){wx=wz=0}
    if(ground){
      if(mom>MAXM&&f>0)mom=Math.max(MAXM,mom-1.2*dt);
      else if(f>0&&hs>4.5)mom=Math.min(MAXM,mom+(mom<10?4:2.5)*dt);else mom=Math.max(6,mom-10*dt);
      const max=(H<1.8&&rollT<=0&&hs<6.5)?3:(f>0?mom:6);
      const a=Math.min(1,14*dt);
      v[0]+=(wx*max-v[0])*a;v[2]+=(wz*max-v[2])*a;
    }else{
      v[0]+=wx*7*dt;v[2]+=wz*7*dt;
      const n=Math.hypot(v[0],v[2]),cap=Math.max(hs,6);
      if(n>cap){v[0]*=cap/n;v[2]*=cap/n}
    }
  }

  if(jumpBuf>0&&stun<=0){
    const wn=wc?wc.n:(wcEnd>0?wcN:null);
    if(wn&&(fwd[0]*wn[0]+fwd[2]*wn[2])>0.3){
      v[0]=wn[0]*7+fwd[0]*1.5;v[2]=wn[2]*7+fwd[2]*1.5;v[1]=7.5;wc=null;wcEnd=0;jumpBuf=0;toast('Wall-Jump');RR.sfx&&RR.sfx('jump');
    }else if(wc){v[0]=wc.n[0]*4;v[2]=wc.n[2]*4;v[1]=4.5;wcN=wc.n;wc=null;wcEnd=0;jumpBuf=0}
    else if(ground||coyote>0){v[1]=7;ground=false;coyote=0;jumpBuf=0;slideT=0;RR.sfx&&RR.sfx('jump')}
    else if(wr){v[0]+=wr.n[0]*6+fwd[0]*2;v[2]+=wr.n[2]*6+fwd[2]*2;v[1]=7;wr=null;wrCool=0.3;jumpBuf=0;RR.sfx&&RR.sfx('jump')}
  }

  if(wc){v[1]=Math.max(0.6,7.5-10*wc.t);v[0]=-wc.n[0]*0.8;v[2]=-wc.n[2]*0.8}
  else v[1]-=(wr?(wr.t<1.1?4:G):G)*dt;
  inDraft=false;
  if(!ground&&!wr&&!wc)for(const u of drafts)if(p[0]>u.min[0]&&p[0]<u.max[0]&&p[2]>u.min[2]&&p[2]<u.max[2]&&p[1]>u.min[1]&&p[1]<u.max[1]){v[1]=Math.min(v[1]+36*dt,9);inDraft=true;break}
  if(wr){
    const dn=v[0]*wr.n[0]+v[2]*wr.n[2],tx=v[0]-wr.n[0]*dn,tz=v[2]-wr.n[2]*dn,tl=Math.hypot(tx,tz);
    if(tl>0.5){v[0]=tx/tl*wr.sp-wr.n[0]*0.6;v[2]=tz/tl*wr.sp-wr.n[2]*0.6}
  }

  const wasGround=ground,vy=v[1];
  const hits=[];
  moveAxis(0,v[0]*dt,hits);moveAxis(2,v[2]*dt,hits);
  ground=false;padHit=false;boostHit=null;moveAxis(1,v[1]*dt,hits);
  boostT=Math.max(0,boostT-dt);
  if(boostHit&&ground){const d=boostHit.dir,sp=Math.max(Math.hypot(v[0],v[2]),20);v[0]=d[0]*sp;v[2]=d[1]*sp;mom=Math.max(mom,MAXM+3);slideT=0;if(boostT<=0){toast('Boost!');RR.sfx&&RR.sfx('boost')}boostT=0.6}
  if(padHit){v[1]=15;ground=false;coyote=0;slideT=0;if(!wasGround||vy<-2){toast('Sprungpad');RR.sfx&&RR.sfx('pad')}}
  hs=Math.hypot(v[0],v[2]);
  if(ground){
    coyote=0.12;wcUsed=false;
    if(!wasGround&&(trick||airTricks.length)){
      if(trick&&trick.t/trick.d<0.8){crashLanding('Trick nicht gestanden');RR.sfx&&RR.sfx('land',1);if(f>0)mom=Math.max(mom,Math.min(MAXM,hs))}
      else{
        if(trick)airTricks.push(trick);
        const n=airTricks.length,pts=airTricks.reduce((a,t)=>a+t.pts,0)*n;
        style+=pts;
        toast(airTricks.map(t=>t.n).join(' + ')+(n>1?'  ×'+n:'')+'  +'+pts);RR.sfx&&RR.sfx('trick');
        const b=1+0.07*n;v[0]*=b;v[2]*=b;hs=Math.hypot(v[0],v[2]);
        mom=Math.max(mom,Math.min(MAXM+3,hs));
      }
      trick=null;trickQ=null;airTricks=[];
    }else if(!wasGround){
      if(vy<-12){
        if(rollBuf>0||crouch){rollT=0.5;RR.sfx&&RR.sfx('roll')}else{dip=Math.min(0.35,-vy*0.02);RR.sfx&&RR.sfx('land',1)}
        if(f>0)mom=Math.max(mom,Math.min(MAXM,hs));
      }else{if(vy<-8)dip=Math.min(0.3,-vy*0.02);if(f>0)mom=Math.max(mom,Math.min(MAXM,hs));RR.sfx&&RR.sfx('land',Math.min(1,-vy/12))}
    }
  }else coyote-=dt;

  for(const h of hits){
    const top=h.b.max[1]-p[1],face=-(fwd[0]*h.n[0]+fwd[2]*h.n[2]);
    if(trick)continue;
    if(f>0&&face>0.5&&top>0.3&&top<1.6&&!hitsAt(p[0]-h.n[0]*0.5,h.b.max[1]+0.01,p[2]-h.n[2]*0.5,1.8)&&(!ground||keys.Space||(top<1.15&&Math.abs(h.vin)>4))){
      mantle={t:0,y0:p[1],y1:h.b.max[1]+0.01,n:h.n,sp:Math.max(Math.abs(h.vin),mom)};wr=null;wc=null;v[1]=0;RR.sfx&&RR.sfx('grab');return;
    }
    if(!ground&&!wc&&!wcUsed&&f>0&&face>0.85&&top>=1.6&&v[1]>-3){
      wc={n:h.n,t:0};wcUsed=true;wr=null;RR.sfx&&RR.sfx('grab');
    }else if(!ground&&!wr&&!wc&&wrCool<=0&&f>0&&Math.abs(face)<0.85&&h.b.max[1]>p[1]+1.2&&hs>5){
      wr={n:h.n,t:0,sp:Math.max(hs,Math.min(mom,MAXM+3),7)};v[1]=Math.max(v[1],3.2);
    }else if(ground&&Math.abs(h.vin)>4&&face>0.7){mom=Math.max(6,mom*0.5);RR.sfx&&RR.sfx('bump')}
  }
  if(wc){
    wc.t+=dt;
    if(wc.t>0.7||f<0||crouch||!hitsAt(p[0]-wc.n[0]*0.1,p[1],p[2]-wc.n[2]*0.1,H)||ground){wcN=wc.n;wcEnd=0.5;wc=null}
  }
  if(wr){
    wr.t+=dt;
    const touching=hitsAt(p[0]-wr.n[0]*0.1,p[1],p[2]-wr.n[2]*0.1,H);
    if(!touching||ground||wr.t>1.5||f<=0||crouch||Math.hypot(v[0],v[2])<3){wr=null;wrCool=0.3}
  }
  if(!ground&&grindCool<=0&&v[1]<=2&&!wr&&!wc){
    for(const rl of rails){
      const hx=p[0]-rl.A[0],hy=p[1]-rl.A[1],hz=p[2]-rl.A[2];
      const t=hx*rl.u[0]+hy*rl.u[1]+hz*rl.u[2];if(t<0||t>rl.len-1)continue;
      const qx=rl.A[0]+rl.u[0]*t,qy=rl.A[1]+rl.u[1]*t,qz=rl.A[2]+rl.u[2]*t;
      const dh=Math.hypot(p[0]-qx,p[2]-qz),dy=p[1]-qy;
      if(dh<1.15&&dy>-0.35&&dy<0.8){
        const along=v[0]*rl.u[0]+v[2]*rl.u[2],dir=Math.abs(along)>0.5?Math.sign(along):Math.sign(fwd[0]*rl.u[0]+fwd[2]*rl.u[2]||1);
        grind={rail:rl,s:t,dir,spd:Math.max(8,Math.abs(along),hs*0.9)};trick=null;trickQ=null;airTricks=[];
        toast('Grind!');RR.sfx&&RR.sfx('grindstart');break;
      }
    }
  }
  if(!ground&&swingCool<=0&&!wr&&!wc){
    for(const b of bars){
      const along=b.axis==='x'?p[0]:p[2],perp=b.axis==='x'?p[2]:p[0],hand=p[1]+H+0.1;
      if(along<b.a0-0.2||along>b.a1+0.2)continue;
      if(Math.hypot(perp-b.c,hand-b.y)<1.25){
        const vperp=b.axis==='x'?v[2]:v[0],dir=Math.abs(vperp)>0.5?Math.sign(vperp):(perp<b.c?1:-1),r=1.7;
        const relP=(perp-b.c)*dir,relY=p[1]+0.9-b.y,th=Math.atan2(relP,-relY);
        swing={b,dir,r,th,om:(vperp*dir*Math.cos(th)+v[1]*Math.sin(th))/r,t:0};
        trick=null;trickQ=null;toast('Leertaste: Absprung');RR.sfx&&RR.sfx('grabbar');break;
      }
    }
  }
  if(!ground&&zipCool<=0){
    for(const z of zips){
      const hx=p[0]-z.A[0],hy=p[1]+1.7-z.A[1],hz=p[2]-z.A[2];
      const t=Math.max(0,Math.min(z.len,hx*z.u[0]+hy*z.u[1]+hz*z.u[2]));
      if(t>z.len-3)continue;
      const dx=hx-z.u[0]*t,dy=hy-z.u[1]*t,dz=hz-z.u[2]*t;
      if(Math.hypot(dx,dy,dz)<1.7){zip={z,s:t,spd:Math.max(8,hs)};wr=null;wc=null;trick=null;trickQ=null;toast('Seilrutsche');RR.sfx&&RR.sfx('zip');break}
    }
  }

  if(ground)for(let i=L.cps.length-1;i>cp;i--)if(cpReached(L.cps[i])){cp=i;$('hint').textContent=L.cps[i].hint;toast('Checkpoint');RR.sfx&&RR.sfx('cp');break}
  if(p[1]<killY)respawn();
  const g=L.goal,dx=p[0]-g[0],dy=p[1]+0.9-g[1],dz=p[2]-g[2];
  if(Math.hypot(dx,dy,dz)<1.7)finish();
}

/* ---------- Menüs ---------- */
function bestOf(i){const b=parseFloat(store.get('rr2-best-'+i));return b>0?b:null}
const Q=[['hoch','Hoch'],['mittel','Mittel'],['niedrig','Niedrig']];
let quality=store.get('rr3-quality')||'hoch';
function showMenu(){
  state='menu';
  const lv=LEVELS.map((l,i)=>{const b=bestOf(i),st=parseInt(store.get('rr2-style-'+i))||0;return `<button class="lv" data-i="${i}"><div>${i+1} · ${l.name}<small>${l.sub}</small></div><span>${b?'Best '+fmt(b):'—'}${st>0?'<br>Style '+st.toLocaleString('de-DE'):''}</span></button>`}).join('');
  $('panel').innerHTML=`<h1>Rooftop <b>Run</b></h1>
  <p>Bring das rote Paket über die Dächer ans Ziel. Rot heißt: hier geht's lang.</p>
  <div class="keys">
   <kbd>W A S D</kbd><span>Laufen – geradeaus rennen baut Tempo auf (bis ${Math.round(MAXM*3.6)} km/h)</span>
   <kbd>Maus</kbd><span>Umsehen</span>
   <kbd>Leertaste</kbd><span>Springen · Hochziehen · Wall-Climb · Wall-Jump</span>
   <kbd>Shift / C</kbd><span>Rutschen im Sprint (ohne Tempoverlust, solange du hältst) · Ducken · beim Landen: Abrollen</span>
   <kbd>Q</kbd><span>180°-Drehung (an der Wand: danach Wall-Jump)</span>
   <kbd>E F X V</kbd><span>In der Luft: Salto vorwärts · Rückwärtssalto · Schraube · Seitsalto. Mehrere pro Sprung = Kombo</span>
   <kbd>R · G · M · N</kbd><span>Checkpoint · Geist an/aus · Musik an/aus · nächster Track</span>
   <kbd>Esc</kbd><span>Pause</span>
  </div>
  <div class="lvls">${lv}</div>
  <div class="qrow"><span>Grafik</span>${Q.map(([k,n])=>`<button class="q${k===quality?' on':''}" data-q="${k}">${n}</button>`).join('')}</div>
  <div class="qrow"><span>Sound</span><button class="q snd${RR.audioIs&&RR.audioIs('music')?' on':''}" data-k="music">Musik</button><button class="q snd${RR.audioIs&&RR.audioIs('sfx')?' on':''}" data-k="sfx">Effekte</button></div>
  <div class="small">Der blaue Geist läuft deine Bestzeit nach. Bestzeiten bleiben nur in diesem Browser gespeichert. Läuft es ruckelig, stell die Grafik eine Stufe runter.</div>`;
  for(const b of document.querySelectorAll('.lv'))b.onclick=()=>start(+b.dataset.i);
  for(const b of document.querySelectorAll('.snd'))b.onclick=()=>{RR.audioToggle&&RR.audioToggle(b.dataset.k);showMenu()};
  for(const b of document.querySelectorAll('.q:not(.snd)'))b.onclick=()=>{quality=b.dataset.q;store.set('rr3-quality',quality);gfx.setQuality(quality);showMenu()};
  $('ov').style.display='grid';$('hint').textContent='Wähle ein Level';$('warn').style.display='none';
}
function loadLevel(i){
  boxes.length=0;zips.length=0;drafts.length=0;bars.length=0;rails.length=0;defs=[];decos=[];lvl=i;L=LEVELS[i];
  L.build(api);
  RR.decorate(api,boxes,zips,L.cps,i,L.path?L.path.map(n=>n.p):null);
  glass=boxes.filter(b=>b.t==='gs');
  killY=Math.min(...L.cps.map(c=>c.p[1]),L.goal[1])-22;
  gfx.buildLevel({mood:L.mood,defs,zips,decos,goal:L.goal,chaser:!!L.chaser,index:i,route:L.path?L.path.map(n=>n.p):null,traffic:!!L.traffic,drafts,bars,rails});
  RR.audioLevel&&RR.audioLevel(i,!!L.chaser);
  $('lvname').textContent=(i+1)+' · '+L.name;
  try{const g=JSON.parse(store.get('rr2-ghost-'+i)||'null');ghostData=g&&g.d&&g.d.length?g.d:null}catch(e){ghostData=null}
}
function start(i){
  RR.audioStart&&RR.audioStart();
  if(i!==undefined&&(i!==lvl||!boxes.length))loadLevel(i);
  cp=0;respawn();state='run';elapsed=0;style=0;rec=[];recNext=0;
  $('warn').style.display='none';
  $('ov').style.display='none';lockIt();
  if(RR.audioTrackName&&RR.audioIs&&RR.audioIs('music'))toast('♪ '+RR.audioTrackName());
}
function finish(){
  state='done';RR.sfx&&RR.sfx('goal');
  const best=bestOf(lvl),nb=!best||elapsed<best;
  if(nb){store.set('rr2-best-'+lvl,elapsed);store.set('rr2-ghost-'+lvl,JSON.stringify({d:rec}))}
  const bs=parseInt(store.get('rr2-style-'+lvl))||0,ns=style>bs;
  if(ns)store.set('rr2-style-'+lvl,style);
  const next=lvl+1<LEVELS.length;
  $('panel').innerHTML=`<h1>Geschafft <b>${fmt(elapsed)}</b></h1><p>${nb?(best?'Neue Bestzeit – '+(best-elapsed).toFixed(2)+' s schneller. Dein Geist läuft ab jetzt diese Runde.':'Erste Bestzeit gesetzt. Beim nächsten Versuch läuft dein Geist mit.'):'Bestzeit: '+fmt(best)+' (+'+(elapsed-best).toFixed(2)+' s)'}</p>
  <p>Style-Punkte: <strong>${style.toLocaleString('de-DE')}</strong> ${ns&&style>0?'– neuer Rekord!':'(Rekord '+bs.toLocaleString('de-DE')+')'}</p>
  <div class="row"><button id="again">Nochmal</button>${next?'<button id="next">Nächstes Level</button>':''}<button class="alt" id="menu">Levels</button></div>`;
  $('again').onclick=()=>start(lvl);if(next)$('next').onclick=()=>start(lvl+1);$('menu').onclick=showMenu;
  $('ov').style.display='grid';$('warn').style.display='none';
  try{document.exitPointerLock()}catch(e){}
}
function lockIt(){
  try{const r=gfx.canvas.requestPointerLock();if(r&&r.catch)r.catch(()=>{lockFailed=true})}catch(e){lockFailed=true}
}
document.addEventListener('pointerlockchange',()=>{
  if(!document.pointerLockElement&&state==='run'){
    state='pause';
    $('panel').innerHTML=`<h1>Pause</h1><p>${L.name} · ${fmt(elapsed)}</p><div class="row"><button id="res">Weiter</button><button class="alt" id="rst">Neustart</button><button class="alt" id="menu">Levels</button></div>`;
    $('res').onclick=()=>{state='run';$('ov').style.display='none';lockIt()};
    $('rst').onclick=()=>start(lvl);$('menu').onclick=showMenu;
    $('ov').style.display='grid';
  }
});
document.addEventListener('pointerlockerror',()=>{lockFailed=true});
document.addEventListener('mousemove',e=>{
  if(state!=='run'||(!document.pointerLockElement&&!lockFailed))return;
  yaw-=e.movementX*0.0022;pitch-=e.movementY*0.0022;
  pitch=Math.max(-1.5,Math.min(1.5,pitch));
});
addEventListener('keydown',e=>{
  keys[e.code]=true;
  if(e.code==='Space'){jumpBuf=0.15;e.preventDefault()}
  if(state!=='run')return;
  if(e.code==='KeyR')respawn();
  if(e.code==='KeyQ'&&turnLeft<=0)turnLeft=Math.PI;
  if(TR[e.code])tryTrick(TR[e.code]);
  if(e.code==='KeyN'&&RR.audioNext){toast('♪ '+RR.audioNext())}
  if(e.code==='KeyM'){const on=RR.audioToggle&&RR.audioToggle('music');toast(on?'Musik an':'Musik aus')}
  if(e.code==='KeyG'){ghostOn=!ghostOn;store.set('rr2-ghost-on',ghostOn?'1':'0');toast(ghostOn?'Geist an':'Geist aus')}
});
addEventListener('keyup',e=>{keys[e.code]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false});

/* ---------- Tempo-Linien ---------- */
const lc=$('lines'),lx=lc.getContext('2d');
const streaks=Array.from({length:70},()=>({a:Math.random()*Math.PI*2,r:0.3+Math.random()*0.7,w:0.5+Math.random()*1.5}));
let linesOn=false;
function sizeLines(){lc.width=innerWidth;lc.height=innerHeight}
addEventListener('resize',()=>{sizeLines();gfx.resize()});sizeLines();
function drawLines(dt,k){
  if(k<=0){if(linesOn){lx.clearRect(0,0,lc.width,lc.height);linesOn=false}return}
  linesOn=true;const W=lc.width,Hh=lc.height,cx=W/2,cy=Hh/2,Rm=Math.hypot(W,Hh)/2;
  lx.clearRect(0,0,W,Hh);lx.strokeStyle='#fff';
  for(const s of streaks){
    s.r+=dt*(1.2+k*2.5);if(s.r>1){s.r=0.35+Math.random()*0.2;s.a=Math.random()*Math.PI*2}
    const c=Math.cos(s.a),n=Math.sin(s.a);
    lx.globalAlpha=k*0.4*s.r;lx.lineWidth=s.w;
    lx.beginPath();lx.moveTo(cx+c*Rm*s.r,cy+n*Rm*s.r);lx.lineTo(cx+c*Rm*(s.r+0.12),cy+n*Rm*(s.r+0.12));lx.stroke();
  }
  lx.globalAlpha=1;
}

/* ---------- Loop ---------- */
let last=performance.now();
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(now){
  const dt=Math.min(0.033,(now-last)/1000);last=now;
  let droneDist=99;
  if(state==='run'){
    for(let i=0;i<3;i++){update(dt/3);if(state!=='run')break}
    if(state==='run'){
      elapsed+=dt;$('time').textContent=fmt(elapsed);
      if(elapsed>=recNext){rec.push(+p[0].toFixed(2),+p[1].toFixed(2),+p[2].toFixed(2),+yaw.toFixed(2));recNext+=0.05}
      if(L.chaser){
        const tx=p[0]-dPos[0],ty=p[1]+1.4-dPos[1],tz=p[2]-dPos[2],dist=Math.hypot(tx,ty,tz);
        if(droneDelay>0)droneDelay-=dt;
        else{
          const st=Math.min(dist,9.6*dt)/(dist||1);dPos[0]+=tx*st;dPos[1]+=ty*st;dPos[2]+=tz*st;
          if(dist<1.4){toast('Erwischt!');flash(0.8);RR.sfx&&RR.sfx('caught');respawn()}
        }
        droneDist=Math.hypot(p[0]-dPos[0],p[1]+1.4-dPos[1],p[2]-dPos[2]);
        $('warn').style.display='block';$('warn').textContent='Drohne '+Math.round(droneDist)+' m';
        $('warn').style.opacity=droneDist<15?1:0.55;
      }
    }
  }
  const hs=Math.hypot(v[0],v[2]);
  $('spd').firstChild.style.width=Math.min(100,hs/ZIPMAX*100)+'%';
  $('kmh').textContent=Math.round(hs*3.6)+' km/h'+(mom>MAXM+0.2&&!zip?'  · Flow':'');
  const nt=airTricks.length+(trick?1:0);
  $('style').textContent='Style '+style.toLocaleString('de-DE')+(nt?'  · '+nt+' Trick'+(nt>1?'s':''):'');
  if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').style.opacity=0}
  eye+=((H-0.14)-eye)*Math.min(1,dt*14);
  dip*=Math.pow(0.02,dt);
  if(ground&&hs>1&&slideT<=0)bob+=dt*hs*1.4;
  const by=reduce?0:Math.sin(bob)*0.04*Math.min(1,hs/6);
  let roll=0;
  const rt=[Math.cos(yaw),0,-Math.sin(yaw)];
  let wallSide=0;
  if(wr){wallSide=(wr.n[0]*rt[0]+wr.n[2]*rt[2])>0?-1:1;roll=-wallSide*-0.16}
  if(zip&&!reduce)roll=Math.sin(now/300)*0.03;
  if(grind&&!reduce)roll=Math.sin(now/140)*0.035;
  camRoll+=(roll-camRoll)*Math.min(1,dt*8);
  let tx=0,ty=0,tz=0;
  if(trick&&!reduce){
    const k=Math.min(1,trick.t/trick.d),e=k*k*(3-2*k),a=trick.dir*Math.PI*2*e;
    if(trick.ax==='x')tx=a;else if(trick.ax==='y')ty=a;else tz=a;
  }
  const fov=75+Math.max(0,hs-6)*2.2+(slideT>0?6:0);
  let ghost=null;
  if(ghostOn&&ghostData&&state==='run'){
    const g=ghostData,n=g.length/4,fi=Math.min(n-1,elapsed/0.05),k=Math.floor(fi),fr=fi-k,k2=Math.min(n-1,k+1);
    ghost={pos:[g[k*4]+(g[k2*4]-g[k*4])*fr,g[k*4+1]+(g[k2*4+1]-g[k*4+1])*fr,g[k*4+2]+(g[k2*4+2]-g[k*4+2])*fr],yaw:g[k*4+3]};
  }
  $('ghostlbl').textContent=ghostData?(ghostOn?'Geist an (G)':'Geist aus (G)'):'';
  drawLines(dt,reduce||state!=='run'?0:Math.max(0,Math.min(1,(hs-9)/7)));
  gfx.render({
    dt,now,state,
    pos:[p[0],p[1]+(zip?1.65:eye)-dip+by,p[2]],feet:p,
    yaw:yaw+ty,pitch:pitch+tx-(rollT>0&&!reduce?(1-rollT/0.5)*Math.PI*2:0),roll:camRoll+tz,
    fov,speed:hs,speed01:Math.max(0,Math.min(1,(hs-8)/9)),
    drone:L.chaser?dPos:null,ghost,reduce,grind:grind?[p[0],p[1],p[2]]:null,grindSpd:grind?grind.spd:0
  });
  RR.audioUpdate&&RR.audioUpdate({state,speed:hs,ground,zip:!!zip,wr:!!wr,slide:slideT>0,air:!ground&&!zip&&!wr&&!swing,draft:inDraft,swing:!!swing,grind:!!grind,droneDist:L.chaser?droneDist:99,phase:bob,dt,flow:mom>MAXM+0.2});
  requestAnimationFrame(frame);
}

/* Test-Zugang für die Physik-Tests */
RR._test={update,respawn,loadLevel,tryTrick,TR,keys,p,v,
  get:()=>({ground,wr,wc,mantle,zip,trick,style,mom,state,cp,yaw,killY,slideT,inDraft,swing,glass,grind}),
  set:o=>{if('yaw' in o)yaw=o.yaw;if('mom' in o)mom=o.mom;if('state' in o)state=o.state;if('turn' in o)turnLeft=o.turn;if('jump' in o)jumpBuf=o.jump;if('cp' in o)cp=o.cp},
  boxes};

gfx.init();
gfx.setQuality(quality);
loadLevel(0);respawn();$('flash').style.opacity=0;showMenu();
requestAnimationFrame(frame);
})();
