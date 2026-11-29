/* Rooftop Run – Grafik: futuristisch-monumentale Stadt.
   Fensterlose Monolithe, Türme bis in den Dunst, Himmelsbrücken, schwebende Platten,
   Höhen-Nebel (unten bodenlos, oben weiß), Leuchtlinien, Schwebepartikel, Postprocessing. */
(function(){
const RR = window.RR = window.RR || {};
const gfx = RR.gfx = {};
const T3 = THREE;

let renderer, scene, cam, composer=null, bloomPass=null, gradePass=null;
let sky, envSky, envScene, pmrem, envRT=null, sun, hemi, ground, stars, moon, clouds, haze, dust;
let levelRoot=null, mats=null, goalMesh, goalLight, drone, ghost, lineMat;
let quality='hoch', M=null;
const sunDir = new T3.Vector3();

const MOODS={
  day:   {elev:48,azim:35, fog:0xdbe4ec,fogNear:60,fogFar:1150,expo:0.42,hemiSky:0xe6f0fa,hemiGround:0x8a9098,hemiI:0.6,sunCol:0xfff4e6,sunI:2.3,bloomS:0.32,bloomR:0.6,bloomT:0.9,turb:1.6,ray:0.7,tint:[1,1,1.02],line:0x9aa8b6,lines:0.7,lineCol:0x8fe6ff,ground:0xdbe4ec,dust:0xffffff},
  sunset:{elev:4,azim:180,fog:0xeab597,fogNear:50,fogFar:1050,expo:0.46,hemiSky:0xffcfae,hemiGround:0x5a4a58,hemiI:0.55,sunCol:0xffa86a,sunI:2.6,bloomS:0.6,bloomR:0.7,bloomT:0.78,turb:6,ray:2.6,tint:[1.04,0.98,0.94],line:0x8c6c68,lines:1.2,lineCol:0xffd2a0,ground:0xeab597,dust:0xffe2c8},
  amber: {elev:14,azim:120,fog:0xd3a67c,fogNear:50,fogFar:1000,expo:0.45,hemiSky:0xffd6a8,hemiGround:0x5a4636,hemiI:0.5,sunCol:0xffb070,sunI:2.4,bloomS:0.55,bloomR:0.7,bloomT:0.8,turb:8,ray:3,tint:[1.05,0.98,0.92],line:0x8a6a50,lines:1.5,lineCol:0xffc890,ground:0xd3a67c,dust:0xffe0b0},
  dusk:  {elev:6,azim:250,fog:0x8f86b0,fogNear:45,fogFar:950,expo:0.5,hemiSky:0xb9a8e0,hemiGround:0x2a2238,hemiI:0.5,sunCol:0xff8fa0,sunI:1.8,bloomS:0.8,bloomR:0.7,bloomT:0.7,turb:5,ray:3.5,tint:[1,0.97,1.06],line:0x5a4a78,lines:2.4,lineCol:0xff7ad0,ground:0x8f86b0,dust:0xffc0e8},
  night: {elev:30,azim:200,fog:0x0a1324,fogNear:40,fogFar:900,expo:0.55,hemiSky:0x3a5288,hemiGround:0x0c0e16,hemiI:0.35,sunCol:0x9fb4ff,sunI:0.4,bloomS:1.1,bloomR:0.7,bloomT:0.5,tint:[0.95,1,1.08],line:0x2c3a58,lines:3.2,lineCol:0x7fd8ff,ground:0x0a1324,dust:0x9fd8ff,night:true}
};
const QUAL={hoch:{pr:2,shadow:2048,post:true,clouds:true,dust:700},mittel:{pr:1.25,shadow:1024,post:true,clouds:true,dust:400},niedrig:{pr:1,shadow:0,post:false,clouds:false,dust:0}};

/* Höhen-Nebel: nach unten wird alles bodenlos, nach oben lösen sich die Türme im Dunst auf */
function patchFog(){
  const C=T3.ShaderChunk;
  C.fog_pars_vertex='#ifdef USE_FOG\n varying float fogDepth;\n varying float fogWorldY;\n#endif\n';
  C.fog_vertex='#ifdef USE_FOG\n fogDepth = - mvPosition.z;\n fogWorldY = (modelMatrix * vec4(position,1.0)).y;\n#endif\n';
  C.fog_pars_fragment='#ifdef USE_FOG\n uniform vec3 fogColor;\n varying float fogDepth;\n varying float fogWorldY;\n #ifdef FOG_EXP2\n  uniform float fogDensity;\n #else\n  uniform float fogNear;\n  uniform float fogFar;\n #endif\n#endif\n';
  C.fog_fragment=`#ifdef USE_FOG
  #ifdef FOG_EXP2
   float fogFactor = 1.0 - exp( - fogDensity * fogDensity * fogDepth * fogDepth );
  #else
   float fogFactor = smoothstep( fogNear, fogFar, fogDepth );
  #endif
  float hLow = smoothstep( -30.0, -320.0, fogWorldY );
  float hHigh = smoothstep( 140.0, 950.0, fogWorldY ) * 0.8;
  fogFactor = max( fogFactor, max( hLow, hHigh ) * smoothstep( 15.0, 90.0, fogDepth ) );
  gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif
`;
}

/* ---------- prozedurale Texturen ---------- */
const TEX={};
function rng(seed){let s=seed;return()=>(s=(s*16807)%2147483647)/2147483647}
function canvas(size,draw){const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);return c}
function tex(c,srgb=true){const t=new T3.CanvasTexture(c);t.wrapS=t.wrapT=T3.RepeatWrapping;if(srgb)t.encoding=T3.sRGBEncoding;t.anisotropy=8;return t}
function noise(x,s,r,base,amp,alpha=0.08){
  x.fillStyle=base;x.fillRect(0,0,s,s);
  for(let i=0;i<s*s/14;i++){const v=Math.floor(amp*(r()-0.5));x.fillStyle=`rgba(${v>0?255:0},${v>0?255:0},${v>0?255:0},${Math.abs(v)/255*alpha*8})`;x.fillRect(r()*s,r()*s,1+r()*2,1+r()*2)}
}
/* Paneele: 1024px = 32 m. Reihen à 4 m, Paneelbreiten 4–12 m, feine Fugen, Schlitze, Leuchtfugen */
function panelLayout(seed){
  const r=rng(seed),px=32,rows=[];
  for(let y=0;y<8;y++){let x=0;const row=[];while(x<32){const w=Math.min(32-x,[4,4,6,8,8,12][Math.floor(r()*6)]);row.push({x:x*px,y:y*4*px,w:w*px,h:4*px,tone:r(),slit:r()<0.22,groove:r()<0.3,lit:r()<0.18});x+=w}rows.push({y:y*4*px,lit:r()<0.25,row})}
  return rows;
}
function makeTextures(){
  const r=rng(42),L=panelLayout(7);
  TEX.panel=tex(canvas(1024,(x,s)=>{
    noise(x,s,r,'#eef0f1',30,0.03);
    for(const R of L)for(const p of R.row){
      const t=238+Math.round((p.tone-0.5)*12);x.fillStyle=`rgb(${t},${t+1},${t+3})`;x.fillRect(p.x+1,p.y+1,p.w-2,p.h-2);
      const g=x.createLinearGradient(0,p.y,0,p.y+p.h);g.addColorStop(0,'rgba(255,255,255,0.18)');g.addColorStop(1,'rgba(0,10,30,0.05)');x.fillStyle=g;x.fillRect(p.x+1,p.y+1,p.w-2,p.h-2);
      if(p.slit){x.fillStyle='#8e98a3';x.fillRect(p.x+6,p.y+p.h*0.55,p.w-12,3)}
      if(p.groove){x.fillStyle='rgba(120,130,140,0.35)';for(let i=p.x+16;i<p.x+p.w-8;i+=16)x.fillRect(i,p.y+8,1,p.h-16)}
    }
    x.fillStyle='#b9c0c8';for(const R of L){x.fillRect(0,R.y,s,2);for(const p of R.row)x.fillRect(p.x,R.y,2,128)}
  }));
  TEX.panelRM=tex(canvas(1024,(x,s)=>{
    x.fillStyle='rgb(0,110,40)';x.fillRect(0,0,s,s);
    for(const R of L)for(const p of R.row){const v=95+Math.round(p.tone*40);x.fillStyle=`rgb(0,${v},${40+Math.round(p.tone*30)})`;x.fillRect(p.x+1,p.y+1,p.w-2,p.h-2)}
    x.fillStyle='rgb(0,220,0)';for(const R of L){x.fillRect(0,R.y,s,2);for(const p of R.row)x.fillRect(p.x,R.y,2,128)}
  }),false);
  TEX.panelE=tex(canvas(1024,(x,s)=>{
    x.fillStyle='#000';x.fillRect(0,0,s,s);
    for(const R of L){
      if(R.lit){x.fillStyle='rgba(255,255,255,0.95)';x.fillRect(0,R.y,s,2)}
      for(const p of R.row){
        if(p.slit&&p.lit){x.fillStyle='rgba(255,255,255,0.9)';x.fillRect(p.x+6,p.y+p.h*0.55,p.w-12,3)}
        if(p.lit&&!p.slit){x.fillStyle='rgba(255,255,255,0.75)';x.fillRect(p.x,R.y,2,128)}
      }
    }
  }));
  TEX.roof=tex(canvas(512,(x,s)=>{
    noise(x,s,r,'#e4e5e6',50,0.04);
    x.fillStyle='rgba(120,128,138,0.22)';for(let i=0;i<=4;i++){x.fillRect(i*128,0,2,s);x.fillRect(0,i*128,s,2)}
    x.fillStyle='rgba(120,128,138,0.08)';for(let i=0;i<=16;i++){x.fillRect(i*32,0,1,s);x.fillRect(0,i*32,s,1)}
  }));
  TEX.metal=tex(canvas(256,(x,s)=>{noise(x,s,r,'#c4c9cf',40,0.05);x.fillStyle='rgba(0,0,0,0.08)';for(let i=0;i<s;i+=16)x.fillRect(i,0,2,s)}));
  TEX.puff=tex(canvas(256,(x,s)=>{
    for(let i=0;i<18;i++){const cx=60+r()*136,cy=90+r()*80,rr=30+r()*50;
      const g=x.createRadialGradient(cx,cy,0,cx,cy,rr);g.addColorStop(0,'rgba(255,255,255,0.55)');g.addColorStop(1,'rgba(255,255,255,0)');
      x.fillStyle=g;x.fillRect(0,0,s,s)}
  }));
  TEX.glow=tex(canvas(128,(x,s)=>{
    const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(0.15,'rgba(255,255,255,0.9)');g.addColorStop(0.4,'rgba(200,215,255,0.25)');g.addColorStop(1,'rgba(200,215,255,0)');
    x.fillStyle=g;x.fillRect(0,0,s,s);
  }));
  TEX.streak=tex(canvas(128,(x,s)=>{
    x.clearRect(0,0,s,s);
    for(let i=0;i<46;i++){const px=r()*s,len=20+r()*70,py=r()*s,w=1+r()*2.5;const g=x.createLinearGradient(0,py,0,py+len);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(0.5,'rgba(255,255,255,'+(0.35+r()*0.5)+')');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(px,py,w,len);x.fillRect(px,py-s,w,len)}
  }),false);
  TEX.dot=tex(canvas(32,(x,s)=>{const g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,s,s)}));
}

/* ---------- Materialien je Stimmung ---------- */
function makeMats(m){
  const std=o=>new T3.MeshStandardMaterial(o);
  const lc=new T3.Color(m.lineCol),li=m.lines;
  const panel=(color,ei,extra={})=>std(Object.assign({map:TEX.panel,color,roughnessMap:TEX.panelRM,metalnessMap:TEX.panelRM,roughness:1,metalness:1,vertexColors:true,emissiveMap:TEX.panelE,emissive:lc,emissiveIntensity:ei,envMapIntensity:0.9},extra));
  return {
    facade: panel(0xffffff,li*0.6),
    facadeG:panel(0xaab2bb,li*0.7),
    glass:  panel(0x343b45,li,{envMapIntensity:1.4,roughness:0.5}),
    roof:   std({map:TEX.roof,roughness:0.7,metalness:0.05,vertexColors:true}),
    concrete:std({map:TEX.roof,color:0xf7f8f9,roughness:0.6,metalness:0.05,vertexColors:true}),
    metal:  std({map:TEX.metal,roughness:0.4,metalness:0.7,vertexColors:true}),
    dark:   std({color:0x2b3037,roughness:0.5,metalness:0.4,vertexColors:true}),
    red:    std({color:0xd61f17,roughness:0.45,metalness:0,emissive:0xd61f17,emissiveIntensity:m.night?1.1:0.2,vertexColors:true}),
    pad:    std({color:0xff9a1f,roughness:0.4,emissive:0xff7a00,emissiveIntensity:m.night?2.6:0.6,vertexColors:true}),
    orange: std({color:0xf29a2e,roughness:0.6,metalness:0.2,vertexColors:true}),
    skyl:   std({color:0x9cc4e4,roughness:0.08,metalness:0.6,envMapIntensity:1.4,emissive:m.night?0x30486a:0,vertexColors:true}),
    tank:   std({map:TEX.roof,color:0xf2f3f4,roughness:0.5,metalness:0.1,vertexColors:true}),
    beacon: std({color:0xffffff,emissive:lc,emissiveIntensity:m.night?5:2.2,vertexColors:true}),
    glowline:new T3.MeshBasicMaterial({color:lc.clone().multiplyScalar(m.night?2.2:1.3),vertexColors:true})
  };
}
const US={facade:32,facadeG:32,glass:32,roof:16,concrete:16,metal:2,tank:8};

/* ---------- Geometrie-Sammler ---------- */
let BK={};
function bk(k){return BK[k]||(BK[k]={p:[],n:[],u:[],c:[]})}
function face(k,a,b,c,d,n,ca,cb){
  if(!k)return;const q=bk(k),S=US[k]||4;
  const uv=P=>Math.abs(n[1])>0.5?[P[0]/S,-P[2]/S]:Math.abs(n[0])>0.5?[(n[0]>0?-P[2]:P[2])/S,P[1]/S]:[(n[2]>0?P[0]:-P[0])/S,P[1]/S];
  const col=P=>ca===undefined?1:(P[1]<=Math.min(a[1],b[1],c[1],d[1])+1e-6?ca:cb);
  for(const P of [a,b,c,a,c,d]){q.p.push(...P);q.n.push(...n);q.u.push(...uv(P));const v=col(P);q.c.push(v,v,v)}
}
function boxFaces(x1,x2,y1,y2,z1,z2,side,top,bottom,ao){
  const lo=ao?ao[0]:0.72,hi=ao?ao[1]:1;
  face(side,[x2,y1,z2],[x2,y1,z1],[x2,y2,z1],[x2,y2,z2],[1,0,0],lo,hi);
  face(side,[x1,y1,z1],[x1,y1,z2],[x1,y2,z2],[x1,y2,z1],[-1,0,0],lo,hi);
  face(side,[x1,y1,z2],[x2,y1,z2],[x2,y2,z2],[x1,y2,z2],[0,0,1],lo,hi);
  face(side,[x2,y1,z1],[x1,y1,z1],[x1,y2,z1],[x2,y2,z1],[0,0,-1],lo,hi);
  face(top,[x1,y2,z2],[x2,y2,z2],[x2,y2,z1],[x1,y2,z1],[0,1,0]);
  if(bottom)face(bottom,[x1,y1,z1],[x2,y1,z1],[x2,y1,z2],[x1,y1,z2],[0,-1,0]);
}
function addGeo(k,geo,mtx){
  let g=geo.index?geo.toNonIndexed():geo;g.applyMatrix4(mtx);
  const q=bk(k),P=g.attributes.position.array,N=g.attributes.normal.array,U=g.attributes.uv?g.attributes.uv.array:null;
  for(let i=0;i<P.length/3;i++){q.p.push(P[i*3],P[i*3+1],P[i*3+2]);q.n.push(N[i*3],N[i*3+1],N[i*3+2]);q.u.push(U?U[i*2]:0,U?U[i*2+1]:0);q.c.push(1,1,1)}
  geo.dispose();if(g!==geo)g.dispose();
}
const mtx=(x,y,z,rx=0,ry=0,rz=0)=>new T3.Matrix4().compose(new T3.Vector3(x,y,z),new T3.Quaternion().setFromEuler(new T3.Euler(rx,ry,rz)),new T3.Vector3(1,1,1));

function addDef(b){
  const [x1,y1,z1]=b.min,[x2,y2,z2]=b.max,h=y2-y1;
  switch(b.t){
    case 'w': if(h>6){boxFaces(x1,x2,y1,y2,z1,z2,'facade','roof',null,[0.45,1]);boxFaces(x1-0.02,x2+0.02,y2-0.5,y2-0.42,z1-0.02,z2+0.02,'glowline',null,null,[1,1])}
              else boxFaces(x1,x2,y1,y2,z1,z2,'concrete','concrete','concrete',[0.65,1]);break;
    case 'pp':boxFaces(x1,x2,y1,y2,z1,z2,'concrete','concrete',null,[0.8,1]);break;
    case 'g': boxFaces(x1,x2,y1,y2,z1,z2,'metal','metal','metal',[0.6,1]);break;
    case 'k': boxFaces(x1,x2,y1,y2,z1,z2,'dark','dark','dark');break;
    case 'r': boxFaces(x1,x2,y1,y2,z1,z2,'red','red','red',[h>6?0.45:0.8,1]);break;
    case 'p': boxFaces(x1,x2,y1,y2,z1,z2,'pad','pad',null,[1,1]);break;
    case 'o': boxFaces(x1,x2,y1,y2,z1,z2,'orange','orange','orange');break;
    case 'b': boxFaces(x1,x2,y1,y2,z1,z2,'glass','roof',null,[0.4,1]);break;
    case 'gl':boxFaces(x1,x2,y1,y2,z1,z2,'metal','skyl',null);break;
    case 'sb':{ // Speed-Booster: dunkle Platte mit leuchtenden Pfeilen in Schubrichtung
      boxFaces(x1,x2,y1,y2,z1,z2,'dark','dark',null,[1,1]);
      const d=b.dir||[0,-1],cx=(x1+x2)/2,cz=(z1+z2)/2,L2=Math.abs(d[0])>0.5?(x2-x1):(z2-z1),Wd=Math.abs(d[0])>0.5?(z2-z1):(x2-x1);
      const ang=Math.atan2(d[0],d[1]);
      for(let k=-1;k<=1;k++){const ox=cx+d[0]*k*L2*0.28,oz=cz+d[1]*k*L2*0.28,arm=Math.min(Wd*0.42,1.4);
        for(const sgn of [-1,1])addGeo('pad',new T3.BoxGeometry(0.22,0.03,arm),mtx(ox-d[0]*arm*0.3+sgn*d[1]*arm*0.33,y2+0.012,oz-d[1]*arm*0.3-sgn*d[0]*arm*0.33,0,ang+sgn*0.8,0))}
      break;}
  }
}
function addDeco(d){
  const {kind,x,y,z,s}=d;
  if(kind==='fan'){
    addGeo('dark',new T3.CylinderGeometry(s*0.62,s*0.62,0.12,24),mtx(x,y+0.06,z));
    addGeo('glowline',new T3.TorusGeometry(s*0.64,0.025,4,32),mtx(x,y+0.12,z,Math.PI/2));
    addGeo('metal',new T3.CylinderGeometry(0.12,0.12,0.16,8),mtx(x,y+0.1,z));
  }else if(kind==='tank'){ // glatte Säule mit Lichtring
    addGeo('tank',new T3.CylinderGeometry(s,s,3.4,32),mtx(x,y+1.7,z));
    addGeo('tank',new T3.CylinderGeometry(s*0.96,s,0.2,32),mtx(x,y+3.5,z));
    addGeo('glowline',new T3.TorusGeometry(s*1.005,0.035,4,40),mtx(x,y+2.6,z,Math.PI/2));
  }else if(kind==='door'){
    const side=s;addGeo('dark',new T3.BoxGeometry(0.05,2.2,1.1),mtx(x+side*0.025,y+1.1,z));
    addGeo('glowline',new T3.BoxGeometry(0.06,0.04,1.1),mtx(x+side*0.03,y+2.24,z));
  }else if(kind==='antenna'){
    addGeo('metal',new T3.CylinderGeometry(0.03,0.05,s,6),mtx(x,y+s/2,z));
    addGeo('beacon',new T3.SphereGeometry(0.07,8,6),mtx(x,y+s+0.05,z));
  }
}
function addZip(zp){
  const A=new T3.Vector3(...zp.A),E=new T3.Vector3(...zp.E),d=E.clone().sub(A),len=d.length();
  const q=new T3.Quaternion().setFromUnitVectors(new T3.Vector3(0,1,0),d.clone().normalize());
  addGeo('red',new T3.CylinderGeometry(0.045,0.045,len,6),new T3.Matrix4().compose(A.clone().add(E).multiplyScalar(0.5),q,new T3.Vector3(1,1,1)));
  for(const P of [A,E]){
    boxFaces(P.x+1.1,P.x+1.32,P.y-7,P.y+0.45,P.z-0.11,P.z+0.11,'dark','dark',null);
    boxFaces(P.x-0.1,P.x+1.32,P.y+0.25,P.y+0.42,P.z-0.08,P.z+0.08,'dark','dark','dark');
  }
}
/* Die monumentale Stadt – baut sich um jede Route herum */
function city(L){
  const r=rng(31+L.index*101);
  const kinds=[['facade','roof'],['facade','roof'],['facade','roof'],['facadeG','roof'],['glass','roof']];
  const pick=()=>kinds[Math.floor(r()*kinds.length)];
  const ring=(x1,x2,y,z1,z2)=>boxFaces(x1-0.05,x2+0.05,y,y+0.25,z1-0.05,z2+0.05,'glowline',null,null,[1,1]);
  // Ausdehnung und Höhenlage der Strecke
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,yLo=1e9,yHi=-1e9;
  const course=L.defs.filter(b=>b.solid||b.t==='r');
  for(const b of course){if(b.max[1]-b.min[1]>150)continue;x0=Math.min(x0,b.min[0]);x1=Math.max(x1,b.max[0]);z0=Math.min(z0,b.min[2]);z1=Math.max(z1,b.max[2]);yLo=Math.min(yLo,b.max[1]);yHi=Math.max(yHi,b.max[1])}
  for(const z of L.zips)for(const P of [z.A,z.E]){x0=Math.min(x0,P[0]);x1=Math.max(x1,P[0]);z0=Math.min(z0,P[2]);z1=Math.max(z1,P[2])}
  const cx=(x0+x1)/2,cz=(z0+z1)/2,ex=(x1-x0)/2,ez=(z1-z0)/2;
  const zipPts=[];for(const z of L.zips.concat(L.rails||[]))for(let k=0;k<=z.len;k+=3)zipPts.push([z.A[0]+z.u[0]*k,z.A[1]+z.u[1]*k,z.A[2]+z.u[2]*k]);
  const routePts=[];if(L.route)for(let i=0;i+1<L.route.length;i++){const A=L.route[i],B=L.route[i+1],n=Math.max(1,Math.ceil(Math.hypot(B[0]-A[0],B[2]-A[2])/2));for(let k=0;k<=n;k++)routePts.push([A[0]+(B[0]-A[0])*k/n,A[1]+(B[1]-A[1])*k/n,A[2]+(B[2]-A[2])*k/n])}
  // frei = kollidiert nicht mit Strecke, Route, Seilen (außer der Turm endet tief unter der Strecke)
  const clear=(xa,xb,za,zb,top,m=9)=>{
    if(top<yLo-28)return true;
    for(const b of L.defs)if(xa<b.max[0]+m&&xb>b.min[0]-m&&za<b.max[2]+m&&zb>b.min[2]-m)return false;
    for(const P of zipPts.concat(routePts))if(P[0]>xa-m&&P[0]<xb+m&&P[2]>za-m&&P[2]<zb+m&&top>P[1]-30)return false;
    return true;
  };
  const near=L.route?120:95;
  for(let i=0,made=0;i<600&&made<near;i++){
    const w=18+r()*42,d=18+r()*42;
    let x,z;
    if(L.route){x=cx+(r()-0.5)*(2*ex+500);z=cz+(r()-0.5)*(2*ez+500)}
    else{const side=r()<0.5?-1:1;x=side*(30+w/2+r()*260);z=120-r()*(2*ez+400)}
    let top=-25+Math.pow(r(),1.6)*(r()<0.5?240:560);
    if(L.route&&r()<0.35)top=yLo-60-r()*200; // tiefe Bauten unter der Strecke
    if(!clear(x-w/2,x+w/2,z-d/2,z+d/2,top))continue;
    made++;
    const [sk,tk]=pick();
    boxFaces(x-w/2,x+w/2,-700,top,z-d/2,z+d/2,sk,tk,null,[0.2,1]);
    if(r()<0.5){const n=1+Math.floor(r()*4);for(let k=0;k<n;k++){const y=-20+r()*(top+20);ring(x-w/2,x+w/2,y,z-d/2,z+d/2)}}
    if(r()<0.45){const ins=3+r()*6,h2=10+r()*60;boxFaces(x-w/2+ins,x+w/2-ins,top,top+h2,z-d/2+ins,z+d/2-ins,sk,tk,null,[0.7,1]);ring(x-w/2+ins,x+w/2-ins,top+h2-2,z-d/2+ins,z+d/2-ins)}
  }
  for(let i=0;i<36;i++){ // Kolosse
    const a=r()*Math.PI*2,R=Math.max(ex,ez)+380+r()*700,x=cx+Math.cos(a)*R,z=cz+Math.sin(a)*R,w=70+r()*200,d=70+r()*200,h=250+r()*1300;
    const [sk,tk]=pick();boxFaces(x-w/2,x+w/2,-700,h,z-d/2,z+d/2,sk,tk,null,[0.3,1]);
  }
  const nb=5+Math.floor((ex+ez)/120);
  for(let i=0;i<nb;i++){ // Himmelsbrücken, mal längs, mal quer
    const y=yHi+50+r()*190,th=6+r()*10,d=12+r()*26,along=r()<0.5;
    const k=r(),L0=-600,L1=600;
    if(along){const z=cz+(k-0.5)*(2*ez+200);boxFaces(cx+L0,cx+L1,y,y+th,z-d/2,z+d/2,r()<0.5?'facade':'facadeG','roof','facadeG',[0.8,1]);ring(cx+L0,cx+L1,y-0.3,z-d/2,z+d/2)}
    else{const x=cx+(k-0.5)*(2*ex+200);boxFaces(x-d/2,x+d/2,y,y+th,cz+L0,cz+L1,r()<0.5?'facade':'facadeG','roof','facadeG',[0.8,1]);ring(x-d/2,x+d/2,y-0.3,cz+L0,cz+L1)}
  }
  for(let i=0;i<18;i++){ // schwebende Monolithe
    const x=cx+(r()-0.5)*(2*ex+700),z=cz+(r()-0.5)*(2*ez+700),w=6+r()*14,h=50+r()*220,y=yHi+40+r()*260,d=4+r()*6;
    if(Math.abs(x-cx)<ex+30&&Math.abs(z-cz)<ez+30)continue;
    boxFaces(x-w/2,x+w/2,y,y+h,z-d/2,z+d/2,r()<0.6?'facade':'glass','roof','facadeG',[0.85,1]);ring(x-w/2,x+w/2,y+h*0.5,z-d/2,z+d/2);
  }
  return {cx,cz,ex,ez,yLo,yHi};
}
/* Fliegender Verkehr: Bahnen über und unter der Strecke */
let traffic=null,draftMeshes=[],glassMeshes=[],shards=[],glassMat=null,crackMat=null,shardMat=null,sparks=null;
function buildTraffic(B,on,seed){
  if(traffic){scene.remove(traffic.group);traffic.body.geometry.dispose();traffic.glow.geometry.dispose();traffic=null}
  if(!on)return;
  const r=rng(77+seed),lanes=[];
  for(let i=0;i<18;i++){
    const below=r()<0.55,y=below?B.yLo-35-r()*140:B.yHi+35+r()*130;
    const alongZ=r()<0.5,off=alongZ?B.cx+(r()-0.5)*(2*B.ex+260):B.cz+(r()-0.5)*(2*B.ez+260);
    const len=1400,dir=r()<0.5?-1:1,spd=25+r()*45,n=10+Math.floor(r()*6);
    lanes.push({y,alongZ,off,len,dir,spd,n,base:alongZ?B.cz:B.cx,ph:r()*len});
  }
  const total=lanes.reduce((a,l)=>a+l.n,0);
  const body=new T3.InstancedMesh(new T3.BoxGeometry(1.3,0.6,3.4),new T3.MeshStandardMaterial({color:0x2a3038,metalness:0.7,roughness:0.35}),total);
  const glow=new T3.InstancedMesh(new T3.BoxGeometry(1.0,0.12,3.0),new T3.MeshBasicMaterial({color:new T3.Color(M.lineCol).multiplyScalar(M.night?2.5:1.6)}),total);
  body.frustumCulled=glow.frustumCulled=false;
  const group=new T3.Group();group.add(body,glow);scene.add(group);
  traffic={group,body,glow,lanes,total,m:new T3.Matrix4(),q:new T3.Quaternion(),e:new T3.Euler(),v:new T3.Vector3(),s:new T3.Vector3(1,1,1)};
}
function updateTraffic(t){
  if(!traffic)return;const T=traffic;let i=0;
  for(const l of T.lanes){
    T.e.set(0,l.alongZ?0:Math.PI/2,0);T.q.setFromEuler(T.e);
    for(let k=0;k<l.n;k++){
      const s=((l.ph+k*(l.len/l.n)+t*l.spd*l.dir)%l.len+l.len)%l.len-l.len/2;
      if(l.alongZ)T.v.set(l.off+(k%2)*3,l.y,l.base+s);else T.v.set(l.base+s,l.y,l.off+(k%2)*3);
      T.m.compose(T.v,T.q,T.s);T.body.setMatrixAt(i,T.m);
      T.v.y-=0.38;T.m.compose(T.v,T.q,T.s);T.glow.setMatrixAt(i,T.m);i++;
    }
  }
  T.body.instanceMatrix.needsUpdate=true;T.glow.instanceMatrix.needsUpdate=true;
}
function flushBuckets(root){
  for(const k in BK){
    const q=BK[k];if(!q.p.length)continue;
    const g=new T3.BufferGeometry();
    g.setAttribute('position',new T3.Float32BufferAttribute(q.p,3));
    g.setAttribute('normal',new T3.Float32BufferAttribute(q.n,3));
    g.setAttribute('uv',new T3.Float32BufferAttribute(q.u,2));
    g.setAttribute('color',new T3.Float32BufferAttribute(q.c,3));
    g.computeBoundingSphere();
    const mesh=new T3.Mesh(g,mats[k]);mesh.castShadow=k!=='glowline';mesh.receiveShadow=true;root.add(mesh);
  }
  BK={};
}

/* ---------- Postprocessing ---------- */
const GradeShader={
  uniforms:{tDiffuse:{value:null},uSpeed:{value:0},uVig:{value:0.3},uTint:{value:new T3.Vector3(1,1,1)}},
  vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:`uniform sampler2D tDiffuse;uniform float uSpeed;uniform float uVig;uniform vec3 uTint;varying vec2 vUv;
  void main(){vec2 c=vUv-0.5;float d=length(c);float ca=uSpeed*0.005*d;
   vec3 col=vec3(texture2D(tDiffuse,vUv+c*ca).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-c*ca).b);
   col*=uTint;col=clamp(col,0.0,1.0);col=mix(col,col*col*(3.0-2.0*col),0.12);
   col*=1.0-uVig*smoothstep(0.38,0.9,d)-uSpeed*0.25*smoothstep(0.3,0.8,d);
   col=pow(max(col,0.0),vec3(1.0/2.2));gl_FragColor=vec4(col,1.0);}`
};
function buildComposer(){
  composer=null;bloomPass=null;gradePass=null;
  const Q=QUAL[quality];if(!Q.post||!T3.EffectComposer)return;
  const pr=renderer.getPixelRatio(),w=innerWidth,h=innerHeight;
  let rt;
  if(renderer.capabilities.isWebGL2&&T3.WebGLMultisampleRenderTarget){rt=new T3.WebGLMultisampleRenderTarget(w*pr,h*pr,{format:T3.RGBAFormat});rt.samples=quality==='hoch'?4:2}
  composer=new T3.EffectComposer(renderer,rt);
  composer.setPixelRatio(pr);composer.setSize(w,h);
  composer.addPass(new T3.RenderPass(scene,cam));
  bloomPass=new T3.UnrealBloomPass(new T3.Vector2(w,h),0.4,0.5,0.85);composer.addPass(bloomPass);
  gradePass=new T3.ShaderPass(GradeShader);composer.addPass(gradePass);
  applyMoodPost();
}
function applyMoodPost(){
  if(!M)return;
  if(bloomPass){bloomPass.strength=M.bloomS;bloomPass.radius=M.bloomR;bloomPass.threshold=M.bloomT}
  if(gradePass)gradePass.uniforms.uTint.value.set(...M.tint);
}

/* ---------- Stimmung ---------- */
function setMood(name){
  M=MOODS[name]||MOODS.day;
  sunDir.setFromSphericalCoords(1,T3.MathUtils.degToRad(90-M.elev),T3.MathUtils.degToRad(M.azim));
  scene.fog=new T3.Fog(M.fog,M.fogNear,M.fogFar);
  renderer.toneMappingExposure=M.expo;
  hemi.color.set(M.hemiSky);hemi.groundColor.set(M.hemiGround);hemi.intensity=M.hemiI;
  sun.color.set(M.sunCol);sun.intensity=M.sunI;
  ground.material.color.set(M.ground);
  if(M.night){
    sky.visible=false;scene.background=new T3.Color(M.fog);stars.visible=true;moon.visible=true;
  }else{
    sky.visible=true;scene.background=null;stars.visible=false;moon.visible=false;
    for(const s of [sky,envSky]){const u=s.material.uniforms;u.turbidity.value=M.turb;u.rayleigh.value=M.ray;u.mieCoefficient.value=0.005;u.mieDirectionalG.value=0.85;u.sunPosition.value.copy(sunDir)}
  }
  if(envRT){envRT.dispose();envRT=null}
  if(M.night)scene.environment=null;
  else{envRT=pmrem.fromScene(envScene,0.02,0.1,200);scene.environment=envRT.texture}
  const Q=QUAL[quality];
  clouds.visible=!M.night&&Q.clouds;for(const c of clouds.children)c.material.color.set({sunset:0xffd2bd,amber:0xffd8b0,dusk:0xe8c8f0}[name]||0xffffff);
  for(const h of haze.children){h.material.color.set(M.fog);h.material.opacity=M.night?0.35:0.55}
  haze.visible=Q.clouds;
  dust.material.color.set(M.dust);dust.material.opacity=M.night?0.7:0.45;dust.material.blending=M.night?T3.AdditiveBlending:T3.NormalBlending;dust.material.needsUpdate=true;
  lineMat.color.set(M.line);
  applyMoodPost();
}

/* ---------- öffentliche API ---------- */
gfx.init=function(){
  patchFog();
  renderer=new T3.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  renderer.outputEncoding=T3.sRGBEncoding;
  renderer.toneMapping=T3.ACESFilmicToneMapping;
  renderer.shadowMap.type=T3.PCFSoftShadowMap;
  renderer.setSize(innerWidth,innerHeight);
  document.body.prepend(renderer.domElement);
  gfx.canvas=renderer.domElement;
  scene=new T3.Scene();
  cam=new T3.PerspectiveCamera(75,innerWidth/innerHeight,0.05,4000);cam.rotation.order='YXZ';scene.add(cam);
  makeTextures();
  hemi=new T3.HemisphereLight(0xffffff,0x888888,0.6);scene.add(hemi);
  sun=new T3.DirectionalLight(0xffffff,2);
  Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60,near:1,far:420});
  sun.shadow.bias=-0.0004;sun.shadow.normalBias=0.03;scene.add(sun,sun.target);
  sky=new T3.Sky();sky.scale.setScalar(3000);scene.add(sky);
  envScene=new T3.Scene();envSky=new T3.Sky();envSky.scale.setScalar(100);envScene.add(envSky);
  pmrem=new T3.PMREMGenerator(renderer);
  ground=new T3.Mesh(new T3.PlaneGeometry(8000,8000),new T3.MeshBasicMaterial({color:0xdbe4ec}));ground.rotation.x=-Math.PI/2;ground.position.y=-700;scene.add(ground);
  const r=rng(7);
  const sp=[];for(let i=0;i<2200;i++){const a=r()*Math.PI*2,e=0.05+r()*1.45;sp.push(Math.cos(a)*Math.cos(e)*2000,Math.sin(e)*2000,Math.sin(a)*Math.cos(e)*2000)}
  const sg=new T3.BufferGeometry();sg.setAttribute('position',new T3.Float32BufferAttribute(sp,3));
  stars=new T3.Points(sg,new T3.PointsMaterial({color:0xdfe8ff,size:1.6,sizeAttenuation:false,fog:false,transparent:true,opacity:0.85}));scene.add(stars);
  {const n=260,pos=new Float32Array(n*3).fill(-9999),g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(pos,3));
   sparks={pts:new T3.Points(g,new T3.PointsMaterial({map:TEX.dot,color:0xffc070,size:0.14,transparent:true,blending:T3.AdditiveBlending,depthWrite:false})),vel:new Float32Array(n*3),life:new Float32Array(n),i:0,n};
   sparks.pts.frustumCulled=false;scene.add(sparks.pts);}
  moon=new T3.Sprite(new T3.SpriteMaterial({map:TEX.glow,color:0xe8eeff,fog:false,depthWrite:false}));moon.scale.setScalar(200);scene.add(moon);
  clouds=new T3.Group();
  for(let i=0;i<30;i++){const s=new T3.Sprite(new T3.SpriteMaterial({map:TEX.puff,fog:false,transparent:true,opacity:0.6,depthWrite:false}));
    s.position.set((r()-0.5)*3000,700+r()*500,300-r()*2600);s.scale.set(500+r()*700,160+r()*160,1);clouds.add(s)}
  scene.add(clouds);
  haze=new T3.Group(); // Dunstbänke zwischen den Türmen, unterhalb der Dächer
  for(let i=0;i<40;i++){const s=new T3.Sprite(new T3.SpriteMaterial({map:TEX.puff,fog:false,transparent:true,opacity:0.5,depthWrite:false}));
    const side=r()<0.5?-1:1;s.position.set(side*(20+r()*260),-70+r()*55,120-r()*500);s.scale.set(220+r()*260,50+r()*60,1);haze.add(s)}
  scene.add(haze);
  const dn=900,dp=new Float32Array(dn*3);for(let i=0;i<dn*3;i++)dp[i]=(r()-0.5)*80;
  const dg=new T3.BufferGeometry();dg.setAttribute('position',new T3.BufferAttribute(dp,3));
  dust=new T3.Points(dg,new T3.PointsMaterial({map:TEX.dot,size:0.09,transparent:true,opacity:0.45,depthWrite:false,fog:true}));dust.frustumCulled=false;scene.add(dust);
  goalMesh=new T3.Group();
  {const m=new T3.MeshStandardMaterial({color:0xe8322b,emissive:0xe8322b,emissiveIntensity:0.6,roughness:0.4});
   const b=new T3.Mesh(new T3.BoxGeometry(0.8,0.6,0.6),m);const s=new T3.Mesh(new T3.BoxGeometry(0.82,0.08,0.62),new T3.MeshStandardMaterial({color:0xf5f5f5}));
   const halo=new T3.Sprite(new T3.SpriteMaterial({map:TEX.glow,color:0xff5040,transparent:true,opacity:0.7,depthWrite:false,fog:false}));halo.scale.setScalar(4);
   goalMesh.add(b,s,halo);}
  goalLight=new T3.PointLight(0xff4030,2,14);scene.add(goalMesh,goalLight);
  drone=new T3.Group();
  {for(let i=0;i<4;i++){const rot=new T3.Mesh(new T3.CylinderGeometry(0.22,0.22,0.02,14),new T3.MeshBasicMaterial({color:0x8899aa,transparent:true,opacity:0.35}));rot.position.set(Math.cos(i*Math.PI/2)*0.75,0.08,Math.sin(i*Math.PI/2)*0.75);drone.add(rot)}
   const body=new T3.Mesh(new T3.SphereGeometry(0.42,20,14),new T3.MeshStandardMaterial({color:0x1d2127,metalness:0.7,roughness:0.3}));
   const ring=new T3.Mesh(new T3.TorusGeometry(0.75,0.06,8,32),new T3.MeshStandardMaterial({color:0x2b3037,metalness:0.6,roughness:0.4}));ring.rotation.x=Math.PI/2;
   const eye=new T3.Mesh(new T3.SphereGeometry(0.15,12,8),new T3.MeshBasicMaterial({color:0xff2a1a}));eye.position.z=-0.36;
   const glow=new T3.Sprite(new T3.SpriteMaterial({map:TEX.glow,color:0xff3020,transparent:true,depthWrite:false,fog:false}));glow.scale.setScalar(1.6);glow.position.z=-0.45;
   const spot=new T3.SpotLight(0xff3a2a,6,40,0.35,0.6);spot.target.position.set(0,-3,-8);
   drone.add(body,ring,eye,glow,spot,spot.target);}
  scene.add(drone);drone.visible=false;
  const gm=new T3.MeshBasicMaterial({color:0x3aa0ff,transparent:true,opacity:0.38,depthWrite:false});
  ghost=new T3.Group();
  {const body=new T3.Mesh(new T3.BoxGeometry(0.5,1.3,0.3),gm);body.position.y=0.85;const head=new T3.Mesh(new T3.SphereGeometry(0.17,10,8),gm);head.position.y=1.68;ghost.add(body,head)}
  scene.add(ghost);ghost.visible=false;
  lineMat=new T3.LineBasicMaterial({color:0x8f9daa,transparent:true,opacity:0.5});
};

gfx.setQuality=function(q){
  quality=QUAL[q]?q:'hoch';const Q=QUAL[quality];
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,Q.pr));
  renderer.setSize(innerWidth,innerHeight);
  const sh=Q.shadow>0;
  if(renderer.shadowMap.enabled!==sh){renderer.shadowMap.enabled=sh;scene.traverse(o=>{if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true)}})}
  sun.castShadow=sh;
  if(sh){sun.shadow.mapSize.set(Q.shadow,Q.shadow);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
  clouds.visible=Q.clouds&&!(M&&M.night);haze.visible=Q.clouds;
  dust.visible=Q.dust>0;dust.geometry.setDrawRange(0,Q.dust);
  buildComposer();
};

gfx.buildLevel=function(L){
  if(levelRoot){scene.remove(levelRoot);levelRoot.traverse(o=>{if(o.geometry)o.geometry.dispose()})}
  if(mats)for(const k in mats)mats[k].dispose();
  levelRoot=new T3.Group();scene.add(levelRoot);
  setMood(L.mood);
  mats=makeMats(M);
  BK={};
  const lp=[];let zEnd=0;
  for(const b of L.defs){
    addDef(b);zEnd=Math.min(zEnd,b.min[2]);
    if(b.solid&&b.t!=='i'&&b.t!=='pp'&&b.t!=='gl'&&b.t!=='gs'&&b.max[1]-b.min[1]<=6){
      const [x1,y1,z1]=b.min,[x2,y2,z2]=b.max;
      for(const y of [y1,y2])lp.push(x1,y,z1,x2,y,z1, x2,y,z1,x2,y,z2, x2,y,z2,x1,y,z2, x1,y,z2,x1,y,z1);
      for(const [x,z] of [[x1,z1],[x2,z1],[x2,z2],[x1,z2]])lp.push(x,y1,z,x,y2,z);
    }
  }
  for(const z of L.zips)addZip(z);
  for(const d of L.decos)addDeco(d);
  const bounds=city(L);
  flushBuckets(levelRoot);
  // Glasdächer: einzelne Scheiben, damit sie brechen können
  if(!glassMat){
    glassMat=new T3.MeshStandardMaterial({color:0xcfeeff,transparent:true,opacity:0.32,roughness:0.04,metalness:0.3,envMapIntensity:1.6,depthWrite:false});
    crackMat=new T3.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:0.6,roughness:0.3,metalness:0.1,emissive:0x88aacc,emissiveIntensity:0.25,depthWrite:false});
    shardMat=new T3.MeshStandardMaterial({color:0xdff4ff,transparent:true,opacity:0.7,roughness:0.05,metalness:0.4,side:T3.DoubleSide});
  }
  glassMeshes=[];shards=[];
  const frameMat=new T3.LineBasicMaterial({color:M.night?0x7fd8ff:0x5d6b78});
  for(const b of L.defs)if(b.t==='gs'){
    const w=b.max[0]-b.min[0],h=b.max[1]-b.min[1],d=b.max[2]-b.min[2];
    const g=new T3.BoxGeometry(w,h,d),m=new T3.Mesh(g,glassMat);
    m.position.set((b.min[0]+b.max[0])/2,(b.min[1]+b.max[1])/2,(b.min[2]+b.max[2])/2);
    m.add(new T3.LineSegments(new T3.EdgesGeometry(g),frameMat));
    levelRoot.add(m);b._mesh=m;glassMeshes.push(m);
  }
  // Grind-Rails: Metallrohr mit rotem Leuchtstreifen und Stützen
  for(const rl of (L.rails||[])){
    const A=new T3.Vector3(...rl.A),E=new T3.Vector3(...rl.E),d=E.clone().sub(A);
    const q=new T3.Quaternion().setFromUnitVectors(new T3.Vector3(0,1,0),d.clone().normalize()),mid=A.clone().add(E).multiplyScalar(0.5);
    addGeo('metal',new T3.CylinderGeometry(0.09,0.09,rl.len,12),new T3.Matrix4().compose(mid,q,new T3.Vector3(1,1,1)));
    addGeo('red',new T3.CylinderGeometry(0.05,0.05,rl.len,8),new T3.Matrix4().compose(mid.clone().add(new T3.Vector3(0,-0.09,0)),q,new T3.Vector3(1,1,1)));
    addGeo('red',new T3.SphereGeometry(0.16,12,8),new T3.Matrix4().makeTranslation(...rl.A));addGeo('red',new T3.SphereGeometry(0.16,12,8),new T3.Matrix4().makeTranslation(...rl.E));
    for(let k=0;k<=rl.len;k+=7){const x=rl.A[0]+rl.u[0]*k,y=rl.A[1]+rl.u[1]*k,z=rl.A[2]+rl.u[2]*k;boxFaces(x-0.05,x+0.05,y-6,y-0.07,z-0.05,z+0.05,'dark','dark',null)}
  }
  // Schwingstangen mit Halterungen
  for(const bar of (L.bars||[])){
    const len=bar.a1-bar.a0,mid=(bar.a0+bar.a1)/2;
    const rot=bar.axis==='x'?[0,0,Math.PI/2]:[Math.PI/2,0,0];
    const pos=bar.axis==='x'?[mid,bar.y,bar.c]:[bar.c,bar.y,mid];
    addGeo('red',new T3.CylinderGeometry(0.06,0.06,len+0.6,10),mtx(pos[0],pos[1],pos[2],...rot));
    for(const e of [bar.a0-0.3,bar.a1+0.3]){
      const px=bar.axis==='x'?e:bar.c,pz=bar.axis==='x'?bar.c:e;
      boxFaces(px-0.12,px+0.12,bar.y-40,bar.y+0.35,pz-0.12,pz+0.12,'dark','dark',null);
    }
  }
  // Aufwind: durchscheinende Lichtsäulen mit aufsteigenden Schlieren
  draftMeshes=[];
  for(const u of (L.drafts||[])){
    const w=u.max[0]-u.min[0],h=u.max[1]-u.min[1],d=u.max[2]-u.min[2];
    const t=TEX.streak.clone();t.needsUpdate=true;t.wrapS=t.wrapT=T3.RepeatWrapping;t.repeat.set(Math.max(1,w/5),h/12);
    const m=new T3.Mesh(new T3.BoxGeometry(w,h,d),new T3.MeshBasicMaterial({map:t,color:new T3.Color(M.lineCol).multiplyScalar(M.night?1.4:1.1),transparent:true,opacity:M.night?0.5:0.42,blending:T3.AdditiveBlending,depthWrite:false,side:T3.DoubleSide}));
    m.position.set((u.min[0]+u.max[0])/2,(u.min[1]+u.max[1])/2,(u.min[2]+u.max[2])/2);levelRoot.add(m);draftMeshes.push(m);
    boxFaces(u.min[0],u.max[0],u.max[1]-0.15,u.max[1],u.min[2],u.min[2]+0.15,'glowline',null,null,[1,1]);
  }
  flushBuckets(levelRoot);
  buildTraffic(bounds,true,L.index);
  const lg=new T3.BufferGeometry();lg.setAttribute('position',new T3.Float32BufferAttribute(lp,3));
  levelRoot.add(new T3.LineSegments(lg,lineMat));
  for(const h of haze.children){h.position.x=bounds.cx+(Math.random()-0.5)*(2*bounds.ex+400);h.position.z=bounds.cz+(Math.random()-0.5)*(2*bounds.ez+400);h.position.y=bounds.yLo-70+Math.random()*50}
  goalMesh.position.set(...L.goal);goalLight.position.set(...L.goal);
  drone.visible=L.chaser;
  try{renderer.compile(scene,cam)}catch(e){}
};

gfx.resize=function(){
  cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
  if(composer)composer.setSize(innerWidth,innerHeight);
};
gfx.crackGlass=b=>{if(b._mesh)b._mesh.material=crackMat};
gfx.breakGlass=b=>{
  if(!b._mesh)return;b._mesh.visible=false;
  const c=b._mesh.position,w=b.max[0]-b.min[0],d=b.max[2]-b.min[2];
  for(let i=0;i<26;i++){
    const m=new T3.Mesh(new T3.PlaneGeometry(0.2+Math.random()*0.5,0.2+Math.random()*0.5),shardMat);
    m.position.set(c.x+(Math.random()-0.5)*w,c.y,c.z+(Math.random()-0.5)*d);m.rotation.set(Math.random()*3,Math.random()*3,0);
    levelRoot.add(m);shards.push({m,v:[(Math.random()-0.5)*3,-1-Math.random()*3,(Math.random()-0.5)*3],r:[Math.random()*8,Math.random()*8],life:2});
  }
};
gfx.resetGlass=()=>{for(const m of glassMeshes){m.visible=true;m.material=glassMat}for(const s of shards){levelRoot.remove(s.m);s.m.geometry.dispose()}shards=[]};
gfx._dbg=()=>({renderer,scene,sun,hemi,M,mats});

gfx.render=function(V){
  const {dt,now}=V;
  let yaw=V.yaw;
  if(V.state==='menu')yaw+=Math.sin(now/5000)*0.35;
  cam.position.set(...V.pos);
  cam.rotation.set(V.pitch,yaw,V.roll);
  if(Math.abs(cam.fov-V.fov)>0.05){cam.fov+=(V.fov-cam.fov)*Math.min(1,dt*5);cam.updateProjectionMatrix()}
  sky.position.copy(cam.position);stars.position.copy(cam.position);
  moon.position.copy(cam.position).addScaledVector(sunDir,1800);
  const f=V.feet;
  sun.position.set(f[0]+sunDir.x*200,f[1]+sunDir.y*200,f[2]+sunDir.z*200-15);
  sun.target.position.set(f[0],f[1],f[2]-15);
  // Schwebepartikel um die Kamera herum mitführen
  if(dust.visible){
    const a=dust.geometry.attributes.position,P=a.array,c=cam.position,t=now/1000;
    for(let i=0;i<P.length;i+=3){
      P[i+1]+=Math.sin(t*0.5+i)*0.002+0.004;
      for(let k=0;k<3;k++){const d=P[i+k]-c.getComponent(k);if(d>40)P[i+k]-=80;else if(d<-40)P[i+k]+=80}
    }
    a.needsUpdate=true;
  }
  updateTraffic(now/1000);
  for(const m of draftMeshes)m.material.map.offset.y-=dt*0.9;
  if(sparks){
    const P=sparks.pts.geometry.attributes.position.array;
    if(V.grind){for(let k=0;k<5;k++){const i=sparks.i;sparks.i=(i+1)%sparks.n;P[i*3]=V.grind[0]+(Math.random()-0.5)*0.2;P[i*3+1]=V.grind[1]+0.02;P[i*3+2]=V.grind[2]+(Math.random()-0.5)*0.2;
      sparks.vel[i*3]=(Math.random()-0.5)*4;sparks.vel[i*3+1]=1+Math.random()*3;sparks.vel[i*3+2]=(Math.random()-0.5)*4;sparks.life[i]=0.25+Math.random()*0.3}}
    for(let i=0;i<sparks.n;i++){if(sparks.life[i]>0){sparks.life[i]-=dt;sparks.vel[i*3+1]-=18*dt;P[i*3]+=sparks.vel[i*3]*dt;P[i*3+1]+=sparks.vel[i*3+1]*dt;P[i*3+2]+=sparks.vel[i*3+2]*dt;if(sparks.life[i]<=0)P[i*3+1]=-9999}}
    sparks.pts.geometry.attributes.position.needsUpdate=true;
  }
  for(let i=shards.length-1;i>=0;i--){const s=shards[i];s.life-=dt;s.v[1]-=20*dt;s.m.position.x+=s.v[0]*dt;s.m.position.y+=s.v[1]*dt;s.m.position.z+=s.v[2]*dt;s.m.rotation.x+=s.r[0]*dt;s.m.rotation.y+=s.r[1]*dt;
    if(s.life<=0){levelRoot.remove(s.m);s.m.geometry.dispose();shards.splice(i,1)}}
  goalMesh.rotation.y+=dt*1.4;goalMesh.position.y=goalLight.position.y+Math.sin(now/400)*0.15;
  if(V.drone){drone.position.set(V.drone[0],V.drone[1]+Math.sin(now/250)*0.15,V.drone[2]);drone.lookAt(f[0],f[1]+1.4,f[2]);for(let i=0;i<4;i++)drone.children[i].rotation.y+=dt*40}
  ghost.visible=!!V.ghost;
  if(V.ghost){ghost.position.set(...V.ghost.pos);ghost.rotation.y=V.ghost.yaw}
  if(gradePass)gradePass.uniforms.uSpeed.value=V.reduce?0:V.speed01;
  if(composer)composer.render(dt);else renderer.render(scene,cam);
};
})();
