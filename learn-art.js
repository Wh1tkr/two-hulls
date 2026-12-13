/* Decorative course index scenes. No labels, real routes or navigational data.
   All artwork shares the simulator's three cached textures and a 160 x 100 frame. */
(function(){
  "use strict";
  const mint="var(--foam)", gold="var(--safe)", white="var(--white)", ink="var(--navy)", wood="var(--wood)";
  const path=(d,color=white,w=3,fill="none",dash="")=>
    '<path d="'+d+'" stroke="'+color+'" stroke-width="'+w+'" fill="'+fill+'" stroke-dasharray="'+(dash||"none")+'"/>';
  const dot=(x,y,r,fill=ink,edge=mint,w=3)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+edge+'" stroke-width="'+w+'"/>';
  const at=(x,y,s,body,a=0)=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+s+')">'+body+'</g>';
  const boat=(x,y,a=0,s=1,power=false)=>at(x,y,s,'<image href="'+(power?"powercat":"catamaran")+'.webp" x="-20" y="-38" width="40" height="76"/>',a);
  const route=d=>path(d,gold,3,"none","6 7");
  const arrow=(x,y,a=0,s=1)=>at(x,y,s,path("M-18 0H18M9 -8L18 0 9 8",mint,4),a);
  const wind=(x,y,a=0)=>at(x,y,.86,arrow(0,-17)+arrow(10,0)+arrow(0,17),a);
  const ripples=path("M-24 0q6 -7 12 0t12 0 12 0 12 0M-24 12q6 -7 12 0t12 0 12 0 12 0",mint,3.5);
  const coast=path("M-4 -4H55Q47 10 54 17T36 33Q15 37 20 52L-4 63Z",wood,3,"var(--coastFill)")+
    path("M4 76Q33 67 31 51T56 36Q77 31 65 5",mint,1.6);
  const dock=path("M0 81H160V102H0Z",wood,2,wood)+Array.from({length:16},(_,i)=>path("M"+(5+i*10)+" 82v17",ink,1)).join("")+
    path("M0 81H160",white,3)+path("M35 86h12M113 86h12",ink,5);
  const ring=dot(0,0,28,ink,white,13)+path("M-20 -20l2 2M18 -18l2 -2M-20 20l2 -2M18 18l2 2","var(--rescue)",13);
  const compass=dot(0,0,34,ink,mint,2)+Array.from({length:16},(_,i)=>at(0,0,1,path("M0 -32v"+(i%4?4:8),white,2),i*22.5)).join("")+
    at(0,0,1,path("M0 -24L8 0H-8Z",gold,1,gold)+path("M0 24L8 0H-8Z",white,1,white),28)+dot(0,0,3,ink,ink,1);
  const sun=dot(0,0,13,gold,gold)+Array.from({length:8},(_,i)=>at(0,0,1,path("M0 -20v-6",gold,3),i*45)).join("");
  const cloud=path("M-24 12a11 11 0 1 1 2 -22a19 19 0 0 1 36 -1a12 12 0 1 1 6 23Z",white,2,white);
  const moon=path("M12 -19A22 22 0 1 0 19 13A20 20 0 0 1 12 -19Z",gold,2,gold);
  const rain=path("M-17 21l-6 12M-2 21l-6 12M13 21l-6 12",mint,4);
  const storm=cloud+path("M0 9L-11 29H1L-5 45 15 21H4L11 9Z",gold,2,gold);
  const radio=path("M-20 -21H20V30H-20ZM-13 -21V-38",white,4,ink)+path("M-12 -11H12V1H-12Z",mint,2,mint)+path("M-10 11H10M-10 20H10",white,3)+path("M28 -16q10 10 0 20M35 -24q18 18 0 36",mint,3);
  const documentIcon=path("M-23 -31H9L23 -17V31H-23Z",white,3,ink)+path("M9 -30V-17H22M-13 -10H8M-13 0H10",white,3)+path("M-12 14l7 7 16 -14",mint,4);
  const wrench=path("M-25 20L5 -9Q0 -28 18 -28L10 -18 18 -10 28 -18Q29 1 11 -2L-18 28Q-30 32 -25 20Z",white,2,white)+dot(-19,22,3,ink,ink,1);
  const sail=path("M-31 19H34L23 30H-19Z",white,2,white)+path("M0 -36V18",gold,3)+path("M-5 -30Q-23 -7 -26 12H-5Z",white,2,white)+path("M6 -24L26 12H6Z",mint,2,mint);
  const anchor=dot(0,-24,7,ink,white,4)+path("M0 -16V30M-15 -8H15M-26 8Q-22 26 0 30Q22 26 26 8M-30 18L-26 8 -16 14M30 18L26 8 16 14",white,4);
  const gauge=dot(0,0,30,ink,white)+path("M-20 1A20 20 0 0 1 20 1",mint,4)+path("M0 4L14 -10",gold,4)+dot(0,4,3,gold,gold);
  const night=path("M0 0H160V100H0Z",ink,0,ink)+path("M20 20h6m-3 -3v6M130 33h8m-4 -4v8M94 12h4m-2 -2v4",white,2);
  const wake=path("M-14 22L-32 85M14 22L32 85M-9 33L-14 80M9 33L14 80",white,2.5,"none","8 5");
  const power=(x,y,a=0,s=1)=>boat(x,y,a,s,true);
  const speeding=(x,y,a,s)=>at(x,y,s,wake,a)+power(x,y,a,s);
  const berth=dock+path("M63 70L42 85M97 70L118 85",white,2);
  const chart=coast+route("M21 90L81 61 134 17")+dot(21,90,4)+dot(81,61,4)+dot(134,17,4);
  const arcs=path("M-39 0A39 39 0 1 1 39 0M-29 0A29 29 0 1 1 29 0",mint,2);
  const covers={
    voyage:at(36,46,.84,compass)+route("M12 88Q94 94 142 12")+dot(12,88,4)+dot(142,12,4)+boat(100,57,51,1.08),
    logbook:path("M9 54Q3 41 17 31T28 14Q32 3 51 9T49 26Q35 28 34 42T9 54ZM111 83Q105 72 123 67T136 49Q147 39 153 54T143 77Q131 78 127 89T111 83Z",wood,2,"var(--coastFill)")+
      path("M9 64Q38 60 41 42T57 30T64 9M99 82Q95 68 116 61T130 47",mint,1.6)+route("M9 85Q57 89 85 50T147 12")+dot(9,85,4)+dot(147,12,4)+boat(83,50,38,1.12),
    coach:at(40,54,1.05,documentIcon,-14)+route("M61 81L116 17")+at(107,48,1.18,compass),
    m1:at(79,50,1.14,arcs,40)+boat(80,50,24,1.12)+path("M50 40H20M107 63H140",white,1.6)+dot(20,40,3)+dot(140,63,3),
    m2:wind(32,35,20)+at(93,52,1.18,sail)+at(94,90,1.4,ripples),
    m3:berth+boat(80,42,0,.92)+arrow(29,46,90,.7)+arrow(131,46,90,.7),
    m4:route("M48 65L88 25H119")+boat(43,62,43,.8)+power(122,25,-90,.72),
    m5:chart+at(109,51,1.13,compass),
    m6:at(48,34,.95,sun)+at(74,47,1.22,cloud+rain)+wind(126,55,12),
    m7:at(82,49,1.18,ring)+at(22,73,.62,ripples)+at(139,24,.6,ripples),
    m8:night+at(40,29,.8,moon)+route("M12 90Q68 88 138 21")+boat(93,54,54,.95),
    m9:at(52,49,1.14,documentIcon,-10)+at(110,55,1.06,wrench),
    m10:speeding(88,44,48,1.12)+at(33,26,.62,ripples)
  };
  const scenes={
    stage1:at(51,52,1.04,documentIcon,-10)+at(111,50,.9,compass),
    stage2:wind(33,32,18)+at(96,44,1.06,sail)+at(94,86,1.3,ripples),
    stage3:berth+boat(80,40,0,.92)+arrow(36,40,90,.72)+arrow(124,40,90,.72),
    stage4:coast+at(160,100,.84,coast,180)+route("M9 87Q72 82 150 11")+boat(83,53,62,.89)+at(103,20,.58,sun),
    stage5:night+at(39,32,.93,moon)+route("M8 91Q95 87 145 14")+boat(100,56,54,.95),
    stage6:dock+boat(43,43,0,.88)+power(115,43,0,.88)+at(79,22,.58,sun),
    review:at(48,49,1.12,documentIcon,-9)+at(112,54,.91,sail),
    flash:at(62,46,.94,documentIcon,-16)+at(96,54,.99,documentIcon,12),
    lookup:chart+dot(92,40,25,ink,white,5)+path("M111 59L135 83",gold,9)+boat(92,40,28,.49),
    sailLog:wind(36,36,19)+boat(99,49,26,1.1),
    motorLog:speeding(82,45,56,1.1),
    journal:at(52,52,1,documentIcon,-10)+at(116,45,.74,sun)+at(110,76,.86,ripples),
    rope:'<image href="rope.webp" x="0" y="0" width="160" height="100"/>',
    m1l1:boat(80,50)+dot(50,34,6,"var(--rescue)",white,2)+dot(110,34,6,"var(--starLamp)",white,2),
    m1l2:at(80,52,1.19,sail),m1l3:at(53,49,1,gauge)+at(113,48,1,wrench),
    m1l4:boat(80,45,0,.88)+path("M42 77V90M118 77V90M42 84H118",gold,3),
    m2l1:wind(38,50)+boat(110,50,10,.93),
    m2l2:at(80,54,1,arcs)+boat(80,55,40,.85),
    m2l3:route("M16 91L80 15 144 91")+boat(44,59,40,.68)+boat(116,59,140,.68),
    m2l4:at(62,52,1,sail)+wind(120,45,180),
    m2l5:at(80,55,1.15,sail)+path("M51 61H73M55 51H73M60 41H73",ink,3),
    m3l1:boat(80,50)+arrow(36,50,-90)+arrow(124,50,90),
    m3l2:wind(27,40)+boat(82,44,14,.86)+arrow(129,67,32,.75),
    m3l3:berth+boat(80,42,0,.92),
    m3l4:at(80,51,1.2,anchor),m3l5:dock+boat(84,37,54,.86)+arrow(132,22,-35,.68),
    m4l1:at(80,50,1.08,compass)+route("M0 89L46 66M112 34L160 8"),
    m4l2:boat(42,53,35,.9)+boat(118,53,-35,.9),
    m4l3:power(42,61,0,.75)+power(115,31,-90,.76)+route("M42 26V20H76"),
    m4l4:at(50,54,.95,sail)+power(117,50,15,.88),
    m4l5:night+dot(40,50,10,"var(--rescue)",white,2)+dot(80,50,10,white,white)+dot(120,50,10,"var(--starLamp)",white,2),
    m5l1:chart,m5l2:at(80,50,1.2,compass),m5l3:at(57,50,1.15,gauge)+arrow(120,50),
    m5l4:path("M33 30H56V60H33Z",white,2,"var(--rescue)")+path("M102 60L116 25 130 60Z",white,2,"var(--starLamp)")+at(45,73,.8,ripples)+at(116,73,.8,ripples),
    m5l5:chart+boat(81,61,56,.62),m5l6:at(57,40,1.3,ripples)+arrow(117,50,-90,1.3),
    m6l1:at(50,43,1,sun)+at(91,57,1.18,cloud),m6l2:at(43,38,.87,sun)+wind(105,52,24),
    m6l3:path("M-5 80L24 22 43 48 60 33 100 80Z",wood,2,"var(--coastFill)")+wind(104,39,35)+at(125,76,.92,ripples),
    m6l4:at(76,39,1.18,cloud+rain),m6l5:at(80,40,1.16,storm),m6l6:at(65,53,1.12,radio),
    m7l1:at(80,50,1.1,ring),m7l2:boat(46,48,0,.92)+at(111,60,.61,ring),
    m7l3:at(48,54,.93,radio)+at(120,48,.61,ring),
    m7l4:at(82,48,1.1,wrench)+at(35,74,.8,ripples),
    m7l5:at(46,38,.89,storm)+boat(112,52,-20,.92),
    m8l1:night+at(46,47,1,sun)+at(111,52,1,moon),m8l2:night+at(39,32,.74,moon)+at(95,54,1,sail),
    m8l3:coast+at(160,100,1,coast,180)+route("M29 82L132 19")+boat(80,51,60,.72),
    m8l4:at(69,44,1,documentIcon,-12)+at(94,54,1,documentIcon,10),
    m8l5:chart+at(147,90,.65,coast,180)+at(90,14,.42,coast,85),
    m9l1:at(49,50,1,documentIcon)+boat(113,50,12,.85),
    m9l2:at(80,50,1.23,documentIcon,-8),m9l3:at(80,49,1.34,wrench),m9l4:coast+boat(96,53,32,.98),
    m10l1:power(80,50,24,1.13),m10l2:at(46,50,.95,gauge)+power(112,47,18,.9),
    m10l3:speeding(88,44,54,1),m10l4:at(37,40,.88,ripples)+power(104,52,-20,.95),
    m10l5:berth+power(80,42,0,.92),m10l6:at(50,50,1,documentIcon)+power(114,50,0,.85)
  };
  window.learnArt=function(id){
    const cover=!!covers[id];
    return '<span class="courseArt '+(cover?"moduleArt":"lessonArt")+'" aria-hidden="true"><svg viewBox="0 0 160 100" focusable="false" stroke-linecap="round" stroke-linejoin="round">'+
      (covers[id]||scenes[id]||boat(80,50))+'</svg></span>';
  };
})();
