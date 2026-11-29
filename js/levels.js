/* Rooftop Run – Leveldaten und Dach-Dekoration.
   Koordinaten: Strecken laufen in Richtung -z. box(x1,x2,y1,y2,z1,z2,typ,solide)
   Typen: w Gebäude/Beton, r rot (Runner Vision), p Sprungpad, g Metall, k dunkel,
          o Kran-Orange, b Glas, pp Brüstung, gl Oberlicht, i unsichtbar (nur Kollision) */
window.RR = window.RR || {};

const PI=Math.PI, EAST=-PI/2, WEST=PI/2, SOUTH=PI, NORTH=0;   // Blickrichtungen (Norden = -z)
const tower=(a,x1,x2,z1,z2,top,t='w')=>a.box(x1,x2,-400,top,z1,z2,t);
const slab=(a,x1,x2,z1,z2,top,t='w')=>a.box(x1,x2,top-1,top,z1,z2,t);

RR.LEVELS = [
 {name:'Erste Schritte',sub:'Alle Moves der Reihe nach',mood:'day',goal:[54,-4.7,-362],
  cps:[
   {z:7,p:[0,0,3],hint:'Renn geradeaus, um Tempo aufzubauen – über das rote Hindernis kommst du automatisch'},
   {z:-39,p:[0,0,-42],hint:'Spring zur roten Wand links und halte W gedrückt: Wallrun'},
   {z:-78,p:[0,0,-81],hint:'Renn frontal auf die Wand mit der roten Kante zu und spring: Wall-Climb'},
   {z:-104,p:[0,3.4,-107],hint:'Im Sprint Shift: unter dem Rohr durchrutschen. Dann tief springen – Shift kurz vor der Landung zum Abrollen'},
   {z:-142,p:[0,-2,-145],hint:'Über die roten Säulen nach oben'},
   {z:-197,p:[0,0,-200],hint:'Spring ans rote Seil: Seilrutsche'},
   {z:-250,p:[0,-4.6,-253],hint:'Rechts abbiegen und über die Lücke'},
   {p:[20,-4.6,-287],r:4,yaw:EAST,hint:'Die Wand hoch, dann links'},
   {p:[54,-1.2,-312],r:4,yaw:NORTH,hint:'Über den Speed-Booster und mit Vollgas in die Tiefe springen – Paket holen!'}],
  path:[{p:[0,0,3]},{p:[0,0,-33.4],a:'jump'},{p:[-3.6,0,-50]},{p:[-3.8,0,-59.5],a:'wrL'},{p:[0,0,-90]},{p:[0,0,-103.2],a:'jump'},{p:[0,3.4,-112]},{p:[0,3.4,-116.5],a:'slide'},{p:[0,3.4,-123.5],a:'stand'},{p:[0,3.4,-135.4],a:'jump'},{p:[0,-2,-160]},{p:[0,-2,-175.5],a:'jump'},{p:[0,-1,-182.5]},{p:[0,-1,-183.7],a:'jump'},{p:[0,0,-190.5]},{p:[0,0,-191.7],a:'jump'},{p:[0,0,-200]},{p:[0,0,-207],a:'jump'},{p:[0,-4.6,-262]},{p:[2,-4.6,-287]},{p:[7.6,-4.6,-287],a:'jump'},{p:[30,-4.6,-287]},{p:[39.3,-4.6,-287],a:'jump'},{p:[48,-1.2,-287]},{p:[54,-1.2,-281]},{p:[54,-1.2,-295.6],a:'jump'},{p:[54,-1.2,-320]},{p:[54,-1.2,-329.6],a:'jump'},{p:[54,-6,-362]}],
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
   // Verlängerung: rechts, Wand hoch, links, großer Drop
   a.box(14,40,-30,-4.6,-292,-282);a.box(24,25,-4.6,-3.6,-292,-282,'r');
   a.box(40,60,-30,-1.2,-296,-278);a.box(39.94,40,-1.6,-1.2,-296,-278,'r',false);
   a.box(50,58,-30,-1.2,-330,-302);a.boost(52,56,-327,-321,-1.2,0,-1);
   a.box(46,62,-40,-6,-370,-338);
  }},
 {name:'Kräne',sub:'Lange Lücken, Balkon-Trick, Doppel-Wallrun',mood:'sunset',goal:[-136,-10.7,-287],
  cps:[
   {z:7,p:[0,0,3],hint:'Lange Lücke voraus – bau volles Tempo auf'},
   {z:-38,p:[0,0,-41],hint:'Zu hoch zum Klettern: Wand hoch, Q (umdrehen), Leertaste auf den roten Balkon – dann zurück an die Wand springen'},
   {z:-60,p:[0,5,-64],hint:'Spring ans Seil – halt W gedrückt, dann nimmst du das Tempo mit'},
   {z:-132,p:[0,-3,-136],hint:'Tempo halten: wieder eine lange Lücke'},
   {z:-180,p:[0,-3,-184],hint:'Wallrun links, abspringen, Wallrun rechts'},
   {z:-258,p:[0,-3,-262],hint:'Links abbiegen und die Kante hoch'},
   {p:[-25,-3,-287],r:4,yaw:WEST,hint:'Die Kante hoch, dann aufs Seil'},
   {p:[-126,-12,-287],r:6,yaw:WEST,hint:'Paket holen!'}],
  path:[{p:[0,0,3]},{p:[0,0,-29.6],a:'jump'},{p:[0,0,-50]},{p:[0,0,-59]},{p:[0,3,-55]},{p:[0,5,-64]},{p:[0,5,-75],a:'jump'},{p:[0,-3,-150]},{p:[0,-3,-171.2],a:'jump'},{p:[-1,-3,-200]},{p:[-1.6,-3,-209.5],a:'wrL'},{p:[-2.1,-3,-224],a:'wj'},{p:[2.1,-3,-248]},{p:[0,-3,-270]},{p:[-2,-3,-287]},{p:[-6.5,-3,-287],a:'jump'},{p:[-25,-3,-287]},{p:[-39.5,-3,-287],a:'jump'},{p:[-48,-0.6,-287]},{p:[-51.4,-0.6,-287],a:'jump'},{p:[-122,-12,-287]},{p:[-136,-12,-287]}],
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
   // Verlängerung: links, Kante hoch, langes Seil
   a.box(-40,-13,-30,-3,-292,-282);
   a.box(-56,-44,-30,-0.6,-300,-274);
   a.zip(-52,2.9,-287,-122,-10,-287);
   a.box(-146,-116,-30,-12,-300,-274);
  }},
 {name:'Verfolgt',sub:'Nachts – eine Drohne jagt dich',mood:'night',goal:[70,-6.7,-305],chaser:true,
  cps:[
   {z:7,p:[0,0,3],hint:'Eine Sicherheitsdrohne ist hinter dir – lauf!'},
   {z:-48,p:[0,0,-51],hint:'Unter dem Rohr durchrutschen'},
   {z:-89,p:[0,-2,-92],hint:'Wall-Climb an der roten Kante'},
   {z:-116,p:[0,1.4,-119],hint:'Wallrun an der rechten Wand'},
   {z:-162,p:[0,1.4,-165],hint:'Ab aufs Seil – da hängst du sie ab'},
   {z:-238,p:[0,-8,-241],hint:'Rechts abbiegen – die Drohne ist noch da!'},
   {p:[20,-8,-271],r:4,yaw:EAST,hint:'Rutschen, dann Wallrun links'},
   {p:[70,-8,-290],r:4,yaw:NORTH,hint:'Paket holen!'}],
  path:[{p:[0,0,3]},{p:[0,0,-41.6],a:'jump'},{p:[0,0,-58]},{p:[0,0,-62],a:'slide'},{p:[0,0,-67.5],a:'stand'},{p:[0,0,-81.6],a:'jump'},{p:[0,-2,-100]},{p:[0,-2,-115.3],a:'jump'},{p:[0,1.4,-125]},{p:[3.5,1.4,-140]},{p:[3.6,1.4,-145.4],a:'wrR'},{p:[2,1.4,-172]},{p:[0,1.4,-183.5],a:'jump'},{p:[0,-8,-245]},{p:[2,-8,-271]},{p:[7.5,-8,-271],a:'jump'},{p:[20,-8,-271]},{p:[23,-8,-271],a:'slide'},{p:[30,-8,-271],a:'stand'},{p:[43.6,-8,-274.2],a:'wrL'},{p:[64,-8,-273]},{p:[72,-8,-268]},{p:[70,-8,-276.6],a:'jump'},{p:[70,-8,-305]}],
  build(a){
   a.box(-8,8,-30,0,-42,6);a.box(-3,3,0,1,-16,-15,'r');a.box(-3,3,0,1,-31,-30,'r');
   a.box(-6,6,-30,0,-82,-48);a.pipe(-66,-64,1,2,0);
   a.box(-6,6,-30,-2,-116,-89);
   a.box(-6,6,-30,1.4,-146,-116);a.box(-6,6,1.0,1.4,-116.08,-115.92,'r',false);
   a.box(5,6,-30,7,-170,-142,'r');
   a.box(-6,6,-30,1.4,-190,-162);
   a.zip(0,5,-186,0,-6,-246);
   a.box(-8,8,-30,-8,-280,-238);
   // Verlängerung: rechts, Rohr, Wallrun, links
   a.box(14,44,-30,-8,-276,-266);a.box(26,28,-7,-6,-276,-266,'r');
   a.box(40,64,-30,0,-284,-276);a.box(44,60,-7.5,-3.5,-276.06,-276,'r',false);
   a.box(60,80,-30,-8,-276,-266);
   a.box(66,74,-30,-8,-310,-282);
  }},
 {name:'Trick-Park',sub:'Sprungpads, große Drops, Salto-Kombos',mood:'day',goal:[62,-17.7,-323],
  cps:[
   {z:7,p:[0,0,3],hint:'Mit Tempo aufs orange Sprungpad – in der Luft E, F, X oder V für Tricks'},
   {z:-36,p:[0,0,-40],hint:'Spring von der Kante: großer Drop – Zeit für eine Kombo'},
   {z:-80,p:[0,-8,-84],hint:'Sprungpad hoch aufs nächste Dach'},
   {z:-116,p:[0,-4,-120],hint:'Seilrutsche, mit Leertaste abspringen – und noch ein Trick'},
   {z:-190,p:[0,-12,-194],hint:'Übers Pad, dann geradeaus – Mega-Drop!'},
   {p:[0,-22,-276],r:6,yaw:NORTH,hint:'Pad hoch aufs nächste Dach, dann rechts'},
   {p:[22,-17.5,-325],r:4,yaw:EAST,hint:'Letztes Pad: Tricks, Tricks, Tricks – dann Paket holen'}],
  path:[{p:[0,0,3]},{p:[0,0,-50]},{p:[0,0,-71.4],a:'jump'},{p:[0,-8,-90]},{p:[0,-4,-125]},{p:[0,-4,-143],a:'jump'},{p:[0,-12,-205]},{p:[0,-12,-259.4],a:'jump'},{p:[0,-22,-278]},{p:[0,-17.5,-310]},{p:[2,-17.5,-325]},{p:[7.6,-17.5,-325],a:'jump'},{p:[25,-17.5,-325]},{p:[62,-19,-323]}],
  build(a){
   a.box(-8,8,-30,0,-30,6);a.box(-2,2,0,0.3,-26,-22,'p');
   a.box(-8,8,-30,0,-72,-36);
   a.box(-8,8,-30,-8,-112,-80);a.box(-2,2,-8,-7.7,-104,-100,'p');
   a.box(-8,8,-30,-4,-150,-116);
   a.zip(0,-0.4,-146,0,-10,-200);
   a.box(-8,8,-30,-12,-260,-190);a.box(-2,2,-12,-11.7,-217,-213,'p');
   // Verlängerung: Mega-Drop, Pad hoch, rechts, letztes Pad
   a.box(-8,8,-40,-22,-300,-268);a.box(-2,2,-22,-21.7,-290,-286,'p');
   a.box(-8,8,-40,-17.5,-330,-302);
   a.box(14,40,-40,-17.5,-330,-320);a.box(33,37,-17.5,-17.2,-327,-323,'p');
   a.box(48,70,-40,-19,-336,-310);
  }}
];


/* ---------- Megacity-Level: abbiegen, Gassen, Zickzack, Schluchten, Spirale ---------- */
RR.LEVELS.push(
 {name:'Gassen',sub:'Megacity: abbiegen, Wallrun in der Gasse, Zickzack über die Dächer',mood:'amber',goal:[280,-11.7,-270],traffic:true,
  cps:[
   {p:[0,0,4],yaw:NORTH,hint:'Über die Lücke, dann rechts in die Gasse abbiegen'},
   {p:[2,0,-36],r:5,yaw:EAST,hint:'Unter dem roten Rohr durchrutschen, dann Wallrun an der Wand links'},
   {p:[68,0,-36.5],r:4,yaw:EAST,hint:'Am Ende links abbiegen und auf die Brücke springen'},
   {p:[85,0,-58],r:3,yaw:NORTH,hint:'Zickzack: von Dach zu Dach nach links und rechts'},
   {p:[90,-1,-160],r:6,yaw:EAST,hint:'Rechts zur Seilrutsche – über die Schlucht'},
   {p:[178,-14.4,-168],r:6,yaw:EAST,hint:'Links auf die Brücke'},
   {p:[200,-14.4,-215],r:3,yaw:NORTH,hint:'Am Ende die Wand hoch'},
   {p:[200,-11,-256],r:5,yaw:EAST,hint:'Rechts: seitlich von Dach zu Dach – Paket holen!'}],
  path:[
   {p:[0,0,4]},{p:[0,0,-22.5],a:'jump'},{p:[0,0,-35]},{p:[10.5,0,-36.5],a:'jump'},
   {p:[27,0,-36.5],a:'slide'},{p:[35,0,-36.5],a:'stand'},{p:[44.6,0,-38.2],a:'wrL'},{p:[66,0,-38]},
   {p:[85,0,-29.5]},{p:[85,0,-39.6],a:'jump'},{p:[85,0,-60]},{p:[85,0,-99.4],a:'jump'},
   {p:[79,0.5,-108]},{p:[82.4,0.5,-111.4],a:'jump'},{p:[91,1,-119]},{p:[87.6,1,-122.4],a:'jump'},
   {p:[79,1.5,-130]},{p:[82.4,1.5,-133.4],a:'jump'},{p:[91,1,-141]},{p:[91,1,-144.6],a:'jump'},
   {p:[90,-1,-160]},{p:[95,-1,-168]},{p:[104,-1,-168],a:'jump'},{p:[185,-14.4,-168]},{p:[200,-14.4,-172]},{p:[200,-14.4,-184.6],a:'jump'},{p:[200,-14.4,-210]},{p:[200,-14.4,-239.3],a:'jump'},{p:[200,-11,-250]},{p:[204,-11,-262]},{p:[209.4,-11,-262],a:'jump'},{p:[219,-11,-262]},{p:[221.4,-11,-265.6],a:'jump'},{p:[229,-11,-272]},{p:[231.4,-11,-268.4],a:'jump'},{p:[239,-11,-262]},{p:[241.4,-11,-265.6],a:'jump'},{p:[249,-11,-272]},{p:[251.6,-11,-270],a:'jump'},{p:[265,-13,-270]},{p:[280,-13,-270]}],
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
   tower(a,75,85,-113,-103.5,0.5);tower(a,87,95,-123,-115,1);tower(a,75,83,-134,-126,1.5);tower(a,87,95,-145,-137,1);
   tower(a,70,110,-185,-151,-1);
   a.zip(106,2.6,-168,178,-12.4,-168);
   tower(a,170,210,-185,-151,-14.4);
   // Verlängerung: Brücke zwischen Riesentürmen, Wand hoch, seitliche Dachsprünge
   slab(a,196,204,-240,-191,-14.4);tower(a,150,190,-260,-195,200);tower(a,210,260,-235,-195,180);
   tower(a,190,210,-280,-240,-11);a.box(190,210,-11.4,-11,-240,-239.94,'r',false);
   tower(a,216,222,-266,-258,-11);tower(a,226,232,-276,-268,-11);tower(a,236,242,-266,-258,-11);tower(a,246,252,-276,-268,-11);
   tower(a,258,290,-290,-250,-13);
  }},
 {name:'Schlucht',sub:'Zwischen zwei Riesenwänden: Wallrun, Wall-Jump, Balkone links und rechts',mood:'dusk',goal:[-305,-18.7,-275],traffic:true,
  cps:[
   {p:[0,0,3],yaw:NORTH,hint:'Wallrun an der rechten Wand – dann mit Leertaste nach links auf den Balkon springen'},
   {p:[-2,0.5,-41],r:3,yaw:NORTH,hint:'Balkone im Zickzack: rechts, links'},
   {p:[-2,1.5,-71],r:3,yaw:NORTH,hint:'Unter dem roten Träger durchrutschen, dann die Wand hoch'},
   {p:[0,4.5,-100],r:5,yaw:NORTH,hint:'Am Ende links durch die Öffnung in der Wand'},
   {p:[-30,4.5,-130],r:4,yaw:WEST,hint:'Ab aufs Seil – hinaus aus der Schlucht'},
   {p:[-150,-11.9,-130],r:6,yaw:WEST,hint:'Rechts in die zweite Schlucht'},
   {p:[-158,-11.9,-172],r:3,yaw:NORTH,hint:'Wallrun rechts, dann die Wand hoch'},
   {p:[-158,-8.5,-262],r:5,yaw:WEST,hint:'Links und ab aufs Seil – Paket holen!'}],
  path:[
   {p:[0,0,3]},{p:[4.8,0,-19],a:'wrR'},{p:[6.3,0,-31],a:'wj'},{p:[-1,0.5,-41]},{p:[1.5,0.5,-45.5],a:'jump'},
   {p:[3,1,-56]},{p:[0.5,1,-60.5],a:'jump'},{p:[-2,1.5,-71]},{p:[-1,1.5,-75.5],a:'jump'},
   {p:[0,1,-82.6],a:'slide'},{p:[0,1,-86.6],a:'stand'},{p:[0,1,-91.3],a:'jump'},
   {p:[0,4.5,-100]},{p:[0,4.5,-128]},{p:[-40,4.5,-130]},{p:[-66.3,4.5,-130],a:'jump'},
   {p:[-150,-11.9,-130]},{p:[-158,-11.9,-140]},{p:[-158,-11.9,-150.6],a:'jump'},{p:[-158,-11.9,-172]},{p:[-154.8,-11.9,-190]},{p:[-154.8,-11.9,-199.5],a:'wrR'},{p:[-153.5,-11.9,-226]},{p:[-158,-11.9,-240]},{p:[-158,-11.9,-249.3],a:'jump'},{p:[-158,-8.5,-262]},{p:[-160,-8.5,-275]},{p:[-165.4,-8.5,-275],a:'jump'},{p:[-190,-8.5,-275]},{p:[-214.5,-8.5,-275],a:'jump'},{p:[-290,-20,-275]},{p:[-305,-20,-275]}],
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
   // Verlängerung: zweite Schlucht, Wallrun rechts, Wand hoch, links aufs Seil
   slab(a,-162,-154,-200,-156,-11.9);tower(a,-200,-166,-260,-156,250);tower(a,-150,-120,-260,-156,250);
   tower(a,-153,-152,-230,-198,-5,'r');
   slab(a,-162,-153,-250,-216,-11.9);
   tower(a,-166,-150,-300,-250,-8.5);a.box(-166,-150,-8.9,-8.5,-250,-249.94,'r',false);
   slab(a,-220,-172,-280,-270,-8.5);
   a.zip(-216,-5,-275,-290,-18,-275);
   tower(a,-320,-280,-295,-255,-20);
  }},
 {name:'Hochbahn',sub:'Nachts, mit Drohne: links, links, rechts – nicht langsamer werden',mood:'night',goal:[-182,-12.7,15],chaser:true,traffic:true,
  cps:[
   {p:[0,0,3],yaw:NORTH,hint:'Die Drohne kommt – lauf!'},
   {p:[0,0,-45],r:5,yaw:NORTH,hint:'Am Ende links abbiegen'},
   {p:[-16,0,-55],r:3,yaw:WEST,hint:'Unter dem Rohr durch, dann wieder links'},
   {p:[-48,0,-50],r:3,yaw:SOUTH,hint:'Die Wand hoch und aufs Seil'},
   {p:[-48,3.4,-5],r:4,yaw:SOUTH,hint:'Spring ans Seil'},
   {p:[-48,-8,72],r:6,yaw:SOUTH,hint:'Rechts abbiegen – Wallrun links über die Lücke'},
   {p:[-95,-8,81],r:6,yaw:WEST,hint:'Rechts abbiegen'},
   {p:[-100,-8,60],r:3,yaw:NORTH,hint:'Rutschen, dann die Wand hoch'},
   {p:[-100,-4.6,22],r:4,yaw:WEST,hint:'Links aufs Seil – entkomm der Drohne!'}],
  path:[
   {p:[0,0,3]},{p:[0,0,-29.5],a:'jump'},{p:[0,0,-54]},{p:[-5.5,0,-55],a:'jump'},
   {p:[-20,0,-55],a:'slide'},{p:[-28,0,-55],a:'stand'},{p:[-39.5,0,-54],a:'jump'},
   {p:[-48,0,-50]},{p:[-48,0,-21],a:'jump'},{p:[-48,3.4,-10]},{p:[-48,3.4,5.5],a:'jump'},
   {p:[-48,-8,68]},{p:[-48,-8,86.4]},{p:[-55.4,-8,86.6],a:'wrL'},{p:[-80,-8,84]},{p:[-100,-8,84]},{p:[-100,-8,74.6],a:'jump'},{p:[-100,-8,62]},{p:[-100,-8,53],a:'slide'},{p:[-100,-8,46],a:'stand'},{p:[-100,-8,30.7],a:'jump'},{p:[-100,-4.6,24]},{p:[-100,-4.6,15]},{p:[-103.4,-4.6,15],a:'jump'},{p:[-170,-14,15]},{p:[-182,-14,15]}],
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
   // Verlängerung: rechts, Rohr, Wand hoch, links aufs Seil
   tower(a,-104,-96,30,68,-8);a.box(-104,-96,-7,-6,48,50,'r');
   tower(a,-106,-94,0,30,-4.6);a.box(-106,-94,-5,-4.6,29.94,30,'r',false);
   a.zip(-104,-1.2,15,-170,-12,15);
   tower(a,-190,-160,0,30,-14);
  }},
 {name:'Abstieg',sub:'Spirale um einen Riesenturm – rechts, rechts, rechts und abwärts',mood:'day',goal:[-200,-38.7,-133],traffic:true,
  cps:[
   {p:[-16,0,-17.5],yaw:EAST,hint:'Um den Turm herum: am Ende rechts und runterspringen'},
   {p:[17.5,-2,0],r:4,yaw:SOUTH,hint:'Wieder rechts und runter'},
   {p:[4,-4,17.5],r:4,yaw:WEST,hint:'Wallrun rechts am Turm entlang'},
   {p:[-26,-4,17.5],r:3,yaw:NORTH,hint:'Rechts und runter auf den Steg'},
   {p:[-23.5,-6,-5],r:4,yaw:NORTH,hint:'Seilrutsche in die Tiefe'},
   {p:[-23.5,-22,-112],r:6,yaw:NORTH,hint:'Links abbiegen'},
   {p:[-50,-22,-134],r:4,yaw:WEST,hint:'Über die Hindernisse, dann Wallrun links'},
   {p:[-104,-22,-133],r:4,yaw:WEST,hint:'Seilrutsche in den Abgrund – Paket holen!'}],
  path:[
   {p:[-16,0,-17.5]},{p:[19.5,0,-20.3]},{p:[19.5,0,-14.6],a:'jump'},{p:[18.5,-2,-4]},
   {p:[18.5,-2,12]},{p:[22.5,-2,18.5]},{p:[14.6,-2,18],a:'jump'},{p:[6,-4,17.6]},{p:[-5.6,-4,15.6],a:'wrR'},
   {p:[-25,-4,20.3]},{p:[-25,-4,14.6],a:'jump'},{p:[-23.5,-6,4]},{p:[-23.5,-6,-34],a:'jump'},
   {p:[-23.5,-22,-112]},{p:[-23.5,-22,-125]},{p:[-28,-22,-134]},{p:[-35.4,-22,-134],a:'jump'},{p:[-50,-22,-134]},{p:[-70,-22,-131.2]},{p:[-79.4,-22,-130.8],a:'wrL'},{p:[-98,-22,-128.6]},{p:[-104,-22,-133]},{p:[-111,-22,-133],a:'jump'},{p:[-190,-40,-133]},{p:[-200,-40,-133]}],
  build(a){
   tower(a,-14,14,-14,14,300);
   slab(a,-20,24,-21,-14,0);
   slab(a,14,24,-10,22,-2);
   slab(a,-6,10,14,21,-4);slab(a,-30,-22,14,21,-4);
   tower(a,-22,-14,8,14,6,'r');a.box(-14,-6,-3.5,0,14,14.06,'r',false);
   slab(a,-27,-20,-40,10,-6);
   a.zip(-23.5,-2,-36,-23.5,-20,-110);
   tower(a,-36,-11,-145,-104,-22);
   // Verlängerung: links, Hindernisse, Wallrun, Seil in den Abgrund
   tower(a,-80,-42,-138,-130,-22);a.box(-58,-57,-22,-21,-138,-130,'r');a.box(-68,-67,-22,-21,-138,-130,'r');
   tower(a,-100,-76,-128,-124,-12,'r');
   tower(a,-116,-96,-140,-126,-22);
   a.zip(-112,-18.6,-133,-190,-38,-133);
   tower(a,-210,-180,-150,-115,-40);
  }},
 {name:'Aufwind',sub:'Speed-Booster, Aufwind über die Schlucht, Wall-Run-Kette',mood:'sunset',goal:[170,9.3,-202],traffic:true,
  cps:[
   {p:[0,0,3],yaw:NORTH,hint:'Über den Speed-Booster – mit Vollgas springen'},
   {p:[0,-3,-64],r:5,yaw:NORTH,hint:'Spring über die Schlucht – der Aufwind trägt dich hinüber'},
   {p:[0,0,-140],r:5,yaw:EAST,hint:'Rechts: Wall-Run-Kette – Wallrun, Leertaste, nächste Wand, Leertaste …'},
   {p:[60,0,-145],r:5,yaw:EAST,hint:'Links: Booster und Aufwind hoch aufs nächste Dach'},
   {p:[70,2,-192],r:5,yaw:EAST,hint:'Rechts: Booster-Weitsprung, dann trägt dich der Aufwind aufs Hochhaus – Paket holen!'}],
  path:[{p:[0,0,3]},{p:[0,0,-39.4],a:'jump'},{p:[0,-3,-70]},{p:[0,-3,-89.4],a:'jump'},{p:[0,0,-140]},{p:[0,0,-145]},
   {p:[5.6,0,-145],a:'wrL'},{p:[15,0,-147.1],a:'wj'},{p:[26,0,-142.9],a:'wj'},{p:[36,0,-147.1],a:'wj'},{p:[46,0,-142.9]},
   {p:[60,0,-145]},{p:[70,0,-141]},{p:[70,0,-151.4],a:'jump'},{p:[70,2,-190]},{p:[72,2,-202]},{p:[79.4,2,-202],a:'jump'},{p:[110,0,-202]},{p:[129.4,0,-202],a:'jump'},{p:[160,8,-202]},{p:[170,8,-202]}],
  build(a){
   tower(a,-6,6,-40,6,0);a.boost(-2,2,-36,-30,0,0,-1);
   tower(a,-6,6,-90,-56,-3);
   a.updraft(-7,7,-120,-98,-90,6);
   tower(a,-6,6,-160,-130,0);
   tower(a,-60,-14,-140,-60,120);tower(a,14,60,-125,-60,150);          // Riesentürme neben der Schlucht
   // Wall-Run-Kette: abwechselnd linke und rechte Wand
   tower(a,8,20,-149,-147.5,8,'r');tower(a,18,30,-142.5,-141,8,'r');tower(a,28,40,-149,-147.5,8,'r');tower(a,38,50,-142.5,-141,8,'r');
   tower(a,49,80,-152,-138,0);a.boost(66,74,-151,-146,0,0,-1);
   a.updraft(60,80,-174,-155,-90,5);
   tower(a,60,80,-210,-176,2);a.boost(73,79,-205,-199,2,1,0);
   tower(a,96,130,-210,-194,0);
   a.updraft(131,146,-213,-191,-90,9);
   tower(a,146,182,-216,-188,8);
  }},
 {name:'Atrium',sub:'Glasdächer, die unter dir brechen – und Schwingstangen nach oben',mood:'dusk',goal:[86,10.3,-232],traffic:true,
  cps:[
   {p:[0,0,3],yaw:NORTH,hint:'Übers Glasdach rennen – es bricht unter dir weg, also nicht stehen bleiben!'},
   {p:[0,0,-85],r:5,yaw:NORTH,hint:'Spring zur roten Stange: festhalten, schwingen – Leertaste, wenn du nach oben schwingst'},
   {p:[0,3,-125],r:5,yaw:EAST,hint:'Rechts über die Glasbrücke – nicht stehen bleiben!'},
   {p:[50,3,-125],r:4,yaw:EAST,hint:'Nächste Stange – hoch aufs Dach'},
   {p:[86,6,-125],r:5,yaw:NORTH,hint:'Links übers lange Glasdach'},
   {p:[86,6,-185],r:5,yaw:NORTH,hint:'Letzte Stange – Paket holen!'}],
  path:[{p:[0,0,3]},{p:[0,0,-50]},{p:[0,0,-85]},{p:[0,0,-99.5],a:'jump'},{p:[0,0,-103.5],a:'swing'},
   {p:[0,3,-120]},{p:[0,3,-125]},{p:[20,3,-125]},{p:[50,3,-125]},{p:[59.5,3,-125],a:'jump'},{p:[63.5,3,-125],a:'swing'},
   {p:[80,6,-125]},{p:[86,6,-130]},{p:[86,6,-150]},{p:[86,6,-185]},{p:[86,6,-199.5],a:'jump'},{p:[86,6,-203.5],a:'swing'},
   {p:[86,9,-220]},{p:[86,9,-232]}],
  build(a){
   tower(a,-6,6,-30,6,0);
   a.glass(-4,4,-70,-30,0);                                   // Glasdach über dem Atrium
   tower(a,-30,-10,-80,-20,90);tower(a,10,30,-80,-20,110);       // Atriumwände
   tower(a,-6,6,-100,-70,0);
   a.bar('x',-103.5,-4,4,3.2);
   tower(a,-6,6,-140,-112,3);
   a.glass(6,42,-128,-122,3);                                  // Glasbrücke
   tower(a,42,60,-134,-116,3);
   a.bar('z',63.5,-130,-120,6.2);
   tower(a,72,100,-134,-116,6);
   a.glass(80,92,-172,-134,6);                                 // langes Glasdach
   tower(a,60,76,-200,-140,70);tower(a,96,112,-200,-140,80);
   tower(a,78,94,-200,-172,6);
   a.bar('x',-203.5,82,90,9.2);
   tower(a,78,94,-240,-212,9);
  }},
 {name:'Funkenflug',sub:'Grind-Rails: Abfahrten, Schienen-Wechsel, Schienen-Kette',mood:'amber',goal:[222,-29.7,-206],traffic:true,
  cps:[
   {p:[0,0,3],yaw:NORTH,hint:'Spring auf die Schiene – grinden gibt Tempo, mit Leertaste springst du ab'},
   {p:[0,-7,-95],r:5,yaw:EAST,hint:'Rechts auf die Schiene – kurz vor dem Ende rüber auf die nächste springen'},
   {p:[88,-10,-94],r:5,yaw:NORTH,hint:'Links: lange Abfahrt – am Ende fliegst du weit'},
   {p:[90,-24,-203],r:5,yaw:EAST,hint:'Rechts: Schienen-Kette – von Schiene zu Schiene springen. Paket holen!'}],
  path:[{p:[0,0,3]},{p:[0,0,-15.5],a:'jump'},{p:[0,-4,-80]},{p:[0,-7,-92]},{p:[1,-7,-96]},{p:[10.5,-7,-96],a:'jump'},
   {p:[36.5,-7.8,-96],a:'jump'},{p:[60,-8,-95]},{p:[86,-10,-95]},{p:[90,-10,-100]},{p:[90,-10,-109.5],a:'jump'},
   {p:[90,-20,-176]},{p:[90,-24,-198]},{p:[91,-24,-206]},{p:[96.5,-24,-206],a:'jump'},
   {p:[128,-25.6,-206],a:'jump'},{p:[168,-27.6,-207],a:'jump'},{p:[202,-29.5,-206]},{p:[222,-31,-206]}],
  build(a){
   tower(a,-6,6,-30,6,0);
   a.rail(0,1.1,-18,0,-4,-80);
   tower(a,-6,14,-110,-82,-7);
   tower(a,-40,-12,-120,-40,140);tower(a,20,46,-75,-30,160);
   a.rail(12,-6,-96,40,-8,-96);a.rail(44,-6.5,-95,80,-9.5,-95);
   tower(a,76,104,-110,-84,-10);
   a.rail(90,-9,-112,90,-20,-176);
   tower(a,60,80,-176,-116,120);tower(a,100,120,-176,-116,100);
   tower(a,80,98,-222,-186,-24);
   a.rail(98,-23,-206,132,-26,-206);a.rail(136,-24.5,-207,172,-28,-207);a.rail(176,-26.5,-206,212,-30,-206);
   tower(a,208,232,-218,-194,-31);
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
  const hot = solids.filter(b=>b.t==='r'||b.t==='p'||b.t==='sb'||b.t==='gs').slice();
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
