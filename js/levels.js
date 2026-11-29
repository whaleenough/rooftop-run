/* Rooftop Run – Leveldaten und Dach-Dekoration.
   Koordinaten: Strecken laufen in Richtung -z. box(x1,x2,y1,y2,z1,z2,typ,solide)
   Typen: w Gebäude/Beton, r rot (Runner Vision), p Sprungpad, g Metall, k dunkel,
          o Kran-Orange, b Glas, pp Brüstung, gl Oberlicht, i unsichtbar (nur Kollision) */
window.RR = window.RR || {};

RR.LEVELS = [
 {name:'Erste Schritte',sub:'Alle Moves der Reihe nach',mood:'day',goal:[0,-3.3,-282],
  cps:[
   {z:7,p:[0,0,3],hint:'Renn geradeaus, um Tempo aufzubauen – über das rote Hindernis kommst du automatisch'},
   {z:-39,p:[0,0,-42],hint:'Spring zur roten Wand links und halte W gedrückt: Wallrun'},
   {z:-78,p:[0,0,-81],hint:'Renn frontal auf die Wand mit der roten Kante zu und spring: Wall-Climb'},
   {z:-104,p:[0,3.4,-107],hint:'Im Sprint Shift: unter dem Rohr durchrutschen. Dann tief springen – Shift kurz vor der Landung zum Abrollen'},
   {z:-142,p:[0,-2,-145],hint:'Über die roten Säulen nach oben'},
   {z:-197,p:[0,0,-200],hint:'Spring ans rote Seil: Seilrutsche'},
   {z:-250,p:[0,-4.6,-253],hint:'Schnapp dir das Paket!'}],
  build(a){
   a.box(-7,7,-30,0,-34,6);a.box(-2.5,2.5,0,1,-16,-15,'r');
   a.box(-5,5,-30,0,-62,-39);
   a.box(-6,-5,-30,6,-82,-58,'r');
   a.box(-6,6,-30,0,-104,-78);
   a.box(-6,6,-30,3.4,-136,-104);a.box(-6,6,3.0,3.4,-104.08,-103.92,'r',false);
   a.pipe(-122,-120,4.4,5.4,3.4);
   a.box(-7,7,-30,-2,-176,-142);
   a.box(-1.5,1.5,-30,-1,-184,-181,'r');a.box(-1.5,1.5,-30,0,-192,-189,'r');
   a.box(-8,8,-30,0,-216,-197);
   a.zip(0,3.6,-210,0,-2.6,-258);
   a.box(-8,8,-30,-4.6,-292,-250);
  }},
 {name:'Kräne',sub:'Lange Lücken, Balkon-Trick, Doppel-Wallrun',mood:'sunset',goal:[0,-1.7,-288],
  cps:[
   {z:7,p:[0,0,3],hint:'Lange Lücke voraus – bau volles Tempo auf'},
   {z:-38,p:[0,0,-41],hint:'Zu hoch zum Klettern: Wand hoch, Q (umdrehen), Leertaste auf den roten Balkon – dann zurück an die Wand springen'},
   {z:-60,p:[0,5,-64],hint:'Spring ans Seil – halt W gedrückt, dann nimmst du das Tempo mit'},
   {z:-132,p:[0,-3,-136],hint:'Tempo halten: wieder eine lange Lücke'},
   {z:-180,p:[0,-3,-184],hint:'Wallrun links, abspringen, Wallrun rechts'},
   {z:-258,p:[0,-3,-262],hint:'Paket holen!'}],
  build(a){
   a.box(-7,7,-30,0,-30,6);
   a.box(-7,7,-30,0,-60,-38);
   a.box(-6,6,-30,5,-82,-60);a.box(-6,6,4.6,5,-60.08,-59.92,'r',false);
   a.box(-2,2,2.6,3,-57.5,-53.5,'r');a.box(-1.9,-1.6,0,2.6,-54,-53.7,'k',false);a.box(1.6,1.9,0,2.6,-54,-53.7,'k',false);
   a.zip(0,8.2,-78,0,-1,-140);
   a.box(-7,7,-30,-3,-172,-132);
   a.box(-7,7,-30,-3,-212,-180);
   a.box(-3.5,-2.5,-30,6,-238,-208,'r');
   a.box(2.5,3.5,-30,6,-268,-234,'r');
   a.box(-7,7,-30,-3,-296,-262);
  }},
 {name:'Verfolgt',sub:'Nachts – eine Drohne jagt dich',mood:'night',goal:[0,-6.7,-272],chaser:true,
  cps:[
   {z:7,p:[0,0,3],hint:'Eine Sicherheitsdrohne ist hinter dir – lauf!'},
   {z:-48,p:[0,0,-51],hint:'Unter dem Rohr durchrutschen'},
   {z:-89,p:[0,-2,-92],hint:'Wall-Climb an der roten Kante'},
   {z:-116,p:[0,1.4,-119],hint:'Wallrun an der rechten Wand'},
   {z:-162,p:[0,1.4,-165],hint:'Ab aufs Seil – da hängst du sie ab'},
   {z:-238,p:[0,-8,-241],hint:'Paket holen!'}],
  build(a){
   a.box(-8,8,-30,0,-42,6);a.box(-3,3,0,1,-16,-15,'r');a.box(-3,3,0,1,-31,-30,'r');
   a.box(-6,6,-30,0,-82,-48);a.pipe(-66,-64,1,2,0);
   a.box(-6,6,-30,-2,-116,-89);
   a.box(-6,6,-30,1.4,-146,-116);a.box(-6,6,1.0,1.4,-116.08,-115.92,'r',false);
   a.box(5,6,-30,7,-170,-142,'r');
   a.box(-6,6,-30,1.4,-190,-162);
   a.zip(0,5,-186,0,-6,-246);
   a.box(-8,8,-30,-8,-280,-238);
  }},
 {name:'Trick-Park',sub:'Sprungpads, große Drops, Salto-Kombos',mood:'day',goal:[0,-10.7,-252],
  cps:[
   {z:7,p:[0,0,3],hint:'Mit Tempo aufs orange Sprungpad – in der Luft E, F, X oder V für Tricks'},
   {z:-36,p:[0,0,-40],hint:'Spring von der Kante: großer Drop – Zeit für eine Kombo'},
   {z:-80,p:[0,-8,-84],hint:'Sprungpad hoch aufs nächste Dach'},
   {z:-116,p:[0,-4,-120],hint:'Seilrutsche, mit Leertaste abspringen – und noch ein Trick'},
   {z:-190,p:[0,-12,-194],hint:'Letztes Pad, dann das Paket holen'}],
  build(a){
   a.box(-8,8,-30,0,-30,6);a.box(-2,2,0,0.3,-26,-22,'p');
   a.box(-8,8,-30,0,-72,-36);
   a.box(-8,8,-30,-8,-112,-80);a.box(-2,2,-8,-7.7,-104,-100,'p');
   a.box(-8,8,-30,-4,-150,-116);
   a.zip(0,-0.4,-146,0,-10,-200);
   a.box(-8,8,-30,-12,-260,-190);a.box(-2,2,-12,-11.7,-217,-213,'p');
  }}
];


/* ---------- Megacity-Level: abbiegen, Gassen, Zickzack, Schluchten, Spirale ---------- */
const PI=Math.PI, EAST=-PI/2, WEST=PI/2, SOUTH=PI, NORTH=0;   // Blickrichtungen (Norden = -z)
const tower=(a,x1,x2,z1,z2,top,t='w')=>a.box(x1,x2,-400,top,z1,z2,t);
const slab=(a,x1,x2,z1,z2,top,t='w')=>a.box(x1,x2,top-1,top,z1,z2,t);
RR.LEVELS.push(
 {name:'Gassen',sub:'Megacity: abbiegen, Wallrun in der Gasse, Zickzack über die Dächer',mood:'amber',goal:[200,-13.1,-168],traffic:true,
  cps:[
   {p:[0,0,4],yaw:NORTH,hint:'Über die Lücke, dann rechts in die Gasse abbiegen'},
   {p:[2,0,-36],r:5,yaw:EAST,hint:'Unter dem roten Rohr durchrutschen, dann Wallrun an der Wand links'},
   {p:[68,0,-36.5],r:4,yaw:EAST,hint:'Am Ende links abbiegen und auf die Brücke springen'},
   {p:[85,0,-58],r:3,yaw:NORTH,hint:'Zickzack: von Dach zu Dach nach links und rechts'},
   {p:[90,-1,-160],r:6,yaw:EAST,hint:'Rechts zur Seilrutsche – über die Schlucht'},
   {p:[178,-14.4,-168],r:6,yaw:EAST,hint:'Paket holen!'}],
  path:[
   {p:[0,0,4]},{p:[0,0,-22.5],a:'jump'},{p:[0,0,-35]},{p:[10.5,0,-36.5],a:'jump'},
   {p:[27,0,-36.5],a:'slide'},{p:[35,0,-36.5],a:'stand'},{p:[44.6,0,-38.2],a:'wrL'},{p:[66,0,-38]},
   {p:[85,0,-29.5]},{p:[85,0,-39.6],a:'jump'},{p:[85,0,-60]},{p:[85,0,-99.4],a:'jump'},
   {p:[79,0.5,-108]},{p:[82.4,0.5,-111.4],a:'jump'},{p:[91,1,-119]},{p:[87.6,1,-122.4],a:'jump'},
   {p:[79,1.5,-130]},{p:[82.4,1.5,-133.4],a:'jump'},{p:[91,1,-141]},{p:[91,1,-144.6],a:'jump'},
   {p:[90,-1,-160]},{p:[95,-1,-168]},{p:[104,-1,-168],a:'jump'},{p:[185,-14.4,-168]},{p:[200,-14.4,-168]}],
  build(a){
   tower(a,-5,5,-24,8,0);
   tower(a,-5,12,-44,-29,0);
   tower(a,14,80,-70,-40,240);                 // Riesenwand links der Gasse
   tower(a,22,78,-20,40,150);                  // Turm rechts der Gasse
   tower(a,16,46,-40,-33,0);                   // Sims C
   a.box(30,32,1,2,-40,-33,'r');               // Rohr
   a.box(46,62,0.5,4.5,-40,-39.94,'r',false);  // Wallrun-Markierung
   tower(a,62,90,-40,-28,0);                   // Sims D, am Ende breiter zum Abbiegen
   slab(a,82,88,-100,-46,0);                   // Brücke E
   tower(a,20,75,-148,-50,260);tower(a,95,150,-146,-50,200);
   tower(a,75,83,-112,-104,0.5);tower(a,87,95,-123,-115,1);tower(a,75,83,-134,-126,1.5);tower(a,87,95,-145,-137,1);
   tower(a,70,110,-185,-151,-1);
   a.zip(106,2.6,-168,178,-12.4,-168);
   tower(a,170,210,-185,-151,-14.4);
  }},
 {name:'Schlucht',sub:'Zwischen zwei Riesenwänden: Wallrun, Wall-Jump, Balkone links und rechts',mood:'dusk',goal:[-165,-10.6,-130],traffic:true,
  cps:[
   {p:[0,0,3],yaw:NORTH,hint:'Wallrun an der rechten Wand – dann mit Leertaste nach links auf den Balkon springen'},
   {p:[-2,0.5,-41],r:3,yaw:NORTH,hint:'Balkone im Zickzack: rechts, links'},
   {p:[-2,1.5,-71],r:3,yaw:NORTH,hint:'Unter dem roten Träger durchrutschen, dann die Wand hoch'},
   {p:[0,4.5,-100],r:5,yaw:NORTH,hint:'Am Ende links durch die Öffnung in der Wand'},
   {p:[-30,4.5,-130],r:4,yaw:WEST,hint:'Ab aufs Seil – hinaus aus der Schlucht'},
   {p:[-150,-11.9,-130],r:6,yaw:WEST,hint:'Paket holen!'}],
  path:[
   {p:[0,0,3]},{p:[4.8,0,-19],a:'wrR'},{p:[6.3,0,-31],a:'wj'},{p:[-1,0.5,-41]},{p:[1.5,0.5,-45.5],a:'jump'},
   {p:[3,1,-56]},{p:[0.5,1,-60.5],a:'jump'},{p:[-2,1.5,-71]},{p:[-1,1.5,-75.5],a:'jump'},
   {p:[0,1,-82.6],a:'slide'},{p:[0,1,-86.6],a:'stand'},{p:[0,1,-91.3],a:'jump'},
   {p:[0,4.5,-100]},{p:[0,4.5,-128]},{p:[-40,4.5,-130]},{p:[-66.3,4.5,-130],a:'jump'},
   {p:[-150,-11.9,-130]},{p:[-165,-11.9,-130]}],
  build(a){
   tower(a,-40,-7,-122,10,300);tower(a,-40,-7,-320,-138,300);tower(a,7,40,-320,10,300);
   tower(a,-7,7,-20,6,0);
   a.box(6.94,7,0.5,5,-34,-20,'r',false);       // Wallrun-Markierung rechts
   slab(a,-7,4,-46,-36,0.5);slab(a,-4,7,-61,-51,1);slab(a,-7,4,-76,-66,1.5);
   slab(a,-7,7,-92,-81,1);a.box(-7,7,2,3,-85,-84,'r');
   tower(a,-7,7,-132,-92,4.5);a.box(-7,7,4.1,4.5,-92,-91.94,'r',false);
   slab(a,-70,-7,-136,-124,4.5);
   a.zip(-68,7.6,-130,-150,-9.9,-130);
   tower(a,-175,-140,-150,-110,-11.9);
  }},
 {name:'Hochbahn',sub:'Nachts, mit Drohne: links, links, rechts – nicht langsamer werden',mood:'night',goal:[-100,-6.7,81],chaser:true,traffic:true,
  cps:[
   {p:[0,0,3],yaw:NORTH,hint:'Die Drohne kommt – lauf!'},
   {p:[0,0,-45],r:5,yaw:NORTH,hint:'Am Ende links abbiegen'},
   {p:[-16,0,-55],r:3,yaw:WEST,hint:'Unter dem Rohr durch, dann wieder links'},
   {p:[-48,0,-50],r:3,yaw:SOUTH,hint:'Die Wand hoch und aufs Seil'},
   {p:[-48,3.4,-5],r:4,yaw:SOUTH,hint:'Spring ans Seil'},
   {p:[-48,-8,72],r:6,yaw:SOUTH,hint:'Rechts abbiegen – Wallrun links über die Lücke'},
   {p:[-95,-8,81],r:6,yaw:WEST,hint:'Paket holen!'}],
  path:[
   {p:[0,0,3]},{p:[0,0,-29.5],a:'jump'},{p:[0,0,-54]},{p:[-5.5,0,-55],a:'jump'},
   {p:[-20,0,-55],a:'slide'},{p:[-28,0,-55],a:'stand'},{p:[-39.5,0,-54],a:'jump'},
   {p:[-48,0,-50]},{p:[-48,0,-21],a:'jump'},{p:[-48,3.4,-10]},{p:[-48,3.4,5.5],a:'jump'},
   {p:[-48,-8,68]},{p:[-48,-8,86.4]},{p:[-55.4,-8,86.6],a:'wrL'},{p:[-80,-8,84]},{p:[-100,-8,81]}],
  build(a){
   tower(a,-6,6,-30,6,0);a.box(-3,3,0,1,-15,-14,'r');
   tower(a,-6,6,-60,-36,0);
   tower(a,-40,-12,-60,-50,0);a.box(-26,-24,1,2,-60,-50,'r');
   tower(a,-52,-44,-56,-20,0);
   tower(a,-54,-42,-20,10,3.4);a.box(-54,-42,3.0,3.4,-20.06,-20,'r',false);
   a.zip(-48,6.6,7,-48,-6,70);
   tower(a,-56,-40,62,100,-8);
   tower(a,-76,-50,88,96,20);a.box(-72,-56,-7.5,-3.5,87.94,88,'r',false);
   tower(a,-110,-72,74,88,-8);
  }},
 {name:'Abstieg',sub:'Spirale um einen Riesenturm – rechts, rechts, rechts und abwärts',mood:'day',goal:[-23.5,-20.7,-135],traffic:true,
  cps:[
   {p:[-16,0,-17.5],yaw:EAST,hint:'Um den Turm herum: am Ende rechts und runterspringen'},
   {p:[17.5,-2,0],r:4,yaw:SOUTH,hint:'Wieder rechts und runter'},
   {p:[4,-4,17.5],r:4,yaw:WEST,hint:'Wallrun rechts am Turm entlang'},
   {p:[-26,-4,17.5],r:3,yaw:NORTH,hint:'Rechts und runter auf den Steg'},
   {p:[-23.5,-6,-5],r:4,yaw:NORTH,hint:'Seilrutsche in die Tiefe'},
   {p:[-23.5,-22,-112],r:6,yaw:NORTH,hint:'Paket holen!'}],
  path:[
   {p:[-16,0,-17.5]},{p:[19.5,0,-20.3]},{p:[19.5,0,-14.6],a:'jump'},{p:[18.5,-2,-4]},
   {p:[18.5,-2,12]},{p:[22.5,-2,18.5]},{p:[14.6,-2,18],a:'jump'},{p:[6,-4,17.6]},{p:[-5.6,-4,15.6],a:'wrR'},
   {p:[-25,-4,20.3]},{p:[-25,-4,14.6],a:'jump'},{p:[-23.5,-6,4]},{p:[-23.5,-6,-34],a:'jump'},
   {p:[-23.5,-22,-112]},{p:[-23.5,-22,-135]}],
  build(a){
   tower(a,-14,14,-14,14,300);
   slab(a,-20,24,-21,-14,0);
   slab(a,14,24,-10,22,-2);
   slab(a,-6,10,14,21,-4);slab(a,-30,-22,14,21,-4);
   tower(a,-22,-14,8,14,6,'r');a.box(-14,-6,-3.5,0,14,14.06,'r',false);
   slab(a,-27,-20,-40,10,-6);
   a.zip(-23.5,-2,-36,-23.5,-20,-110);
   tower(a,-36,-11,-145,-104,-22);
  }}
);

/* Dächer automatisch möblieren: Brüstungen, Klimaanlagen, Wassertanks, Treppenhäuser,
   Lüfter, Oberlichter. Alles, was im Weg stehen könnte, hält Abstand zu roten Elementen,
   Seilrutschen, Dachkanten an den Sprungseiten und Checkpoints. */
RR.decorate = function(a, solids, zips, cps, seedBase, route){
  let seed = 1234 + seedBase*977;
  const rnd = () => (seed = (seed*16807) % 2147483647) / 2147483647;
  const box = (x1,x2,y1,y2,z1,z2) => ({min:[x1,y1,z1],max:[x2,y2,z2]});
  const inter = (A,B,pad) => A.min[0]-pad<B.max[0]&&A.max[0]+pad>B.min[0]&&A.min[1]-pad<B.max[1]&&A.max[1]+pad>B.min[1]&&A.min[2]-pad<B.max[2]&&A.max[2]+pad>B.min[2];
  const hot = solids.filter(b=>b.t==='r'||b.t==='p').slice();
  for (const z of zips) for (const P of [z.A, z.E]) hot.push(box(P[0]-1,P[0]+2,P[1]-8,P[1]+1,P[2]-1,P[2]+1));
  for (const z of zips) { // die ganze Seilstrecke freihalten
    for (let s=0;s<=z.len;s+=2){const x=z.A[0]+z.u[0]*s,y=z.A[1]+z.u[1]*s,zz=z.A[2]+z.u[2]*s;hot.push(box(x-1,x+1,y-4,y,zz-1,zz+1))}
  }
  for (const c of cps) hot.push(box(c.p[0]-1.5,c.p[0]+1.5,c.p[1],c.p[1]+2,c.p[2]-2,c.p[2]+2));
  const roofs = solids.filter(b=>b.t==='w'&&b.max[1]-b.min[1]>6&&b.max[1]<40);
  // Abstand zur Laufroute (2D), damit Sprungkanten und Laufwege frei bleiben
  const rpts=[];
  if(route)for(let i=0;i+1<route.length;i++){const A=route[i],B=route[i+1],n=Math.max(1,Math.ceil(Math.hypot(B[0]-A[0],B[2]-A[2])));for(let k=0;k<=n;k++)rpts.push([A[0]+(B[0]-A[0])*k/n,A[2]+(B[2]-A[2])*k/n])}
  const nearRoute=(A,pad)=>rpts.some(([x,z])=>x>A.min[0]-pad&&x<A.max[0]+pad&&z>A.min[2]-pad&&z<A.max[2]+pad);
  const others = r => solids.filter(b=>b!==r&&b.t!=='pp');
  const free = (A,r,hotPad,pad,routePad=3.5) => !hot.some(h=>inter(A,h,hotPad)) && !others(r).some(o=>inter(A,o,pad)) && !nearRoute(A,routePad);
  const put = (x1,x2,y1,y2,z1,z2,t) => { a.box(x1,x2,y1,y2,z1,z2,t); };

  for (const r of roofs){
    const [x1,,z1]=r.min,[x2,top,z2]=r.max,W=x2-x1,L=z2-z1;
    for (const side of [-1,1]){
      const ex = side<0?x1:x2;
      const P = side<0?box(x1,x1+0.3,top,top+0.35,z1,z2):box(x2-0.3,x2,top,top+0.35,z1,z2);
      const sideFree = free(P,r,2.5,0.05,3);
      if (sideFree) put(P.min[0],P.max[0],top,top+0.35,z1,z2,'pp');
      if (W<10||L<14) continue;
      const n = 1 + (rnd()<0.55?1:0);
      for (let i=0;i<n;i++){
        const kind = ['ac','tank','stair','ac'][Math.floor(rnd()*4)];
        const hw = kind==='stair'?1.3:kind==='tank'?1.1:0.8, hd = kind==='stair'?1.6:kind==='tank'?1.1:1.2;
        const h = kind==='stair'?3.0:kind==='tank'?3.6:1.4;
        const cz = z1+4+hd + rnd()*(L-8-2*hd);
        const cx = ex - side*(0.4+hw);
        const A = box(cx-hw,cx+hw,top,top+h,cz-hd,cz+hd);
        if (!free(A,r,3,0.8)) continue;
        if (kind==='ac'){ put(A.min[0],A.max[0],top,top+h,A.min[2],A.max[2],'g'); a.deco('fan',cx,top+h,cz,hw); }
        else if (kind==='tank'){ put(A.min[0],A.max[0],top,top+h,A.min[2],A.max[2],'i'); a.deco('tank',cx,top,cz,hw); }
        else { put(A.min[0],A.max[0],top,top+h,A.min[2],A.max[2],'w'); a.deco('door',cx+side*hw,top,cz,side); }
      }
      if (sideFree && rnd()<0.6){ // Antenne in einer Ecke (dünn, ohne Kollision)
        const cz = rnd()<0.5?z1+1:z2-1; a.deco('antenna',ex-side*0.8,top,cz,3+rnd()*4);
      }
    }
    // flache Lüfter und Oberlichter mitten auf dem Dach (überlaufbar, Stufe ≤ 0.35 m)
    const m = Math.floor(L/12);
    for (let i=0;i<m;i++){
      const sky = rnd()<0.4, hw = sky?1.0:0.35, hd = sky?1.4:0.35;
      const cx = x1+1.6+hw + rnd()*Math.max(0.1,W-3.2-2*hw), cz = z1+3.5+hd + rnd()*Math.max(0.1,L-7-2*hd);
      const A = box(cx-hw,cx+hw,top,top+0.3,cz-hd,cz+hd);
      if (!free(A,r,2,0.5,0.8)) continue;
      put(A.min[0],A.max[0],top,top+0.3,A.min[2],A.max[2],sky?'gl':'g');
    }
  }
};
