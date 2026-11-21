/* ================================================================
   《少年征途》 科普漫画（SVG 连环画降级方案）
   当某关没有 AI 漫画图（COMIC[id] 为空）时，用代码绘制的
   木刻剪影风格连环画分镜，保证每关科普都有画面。
================================================================ */
function comicSVG(id){
  var F='#333F4E';           /* 人物剪影色 */
  var RED='#C0392B';         /* 红旗 */
  function fig(x,y,s,o){
    o=o||{}; var c=o.c||F, cap=o.cap||c;
    return '<g transform="translate('+x+','+y+') scale('+s+')">'
      +'<circle cx="0" cy="-26" r="6.5" fill="'+c+'"/>'
      +'<path d="M-8,-29 Q0,-38 8,-29 L8,-32 Q0,-41 -8,-32 Z" fill="'+cap+'"/>'
      +'<path d="M-10,-30 L10,-30" stroke="'+cap+'" stroke-width="2.5" stroke-linecap="round"/>'
      +'<rect x="-5" y="-20" width="10" height="18" rx="3" fill="'+c+'"/>'
      +'<path d="M-4,-2 L-7,11 M4,-2 L7,11" stroke="'+c+'" stroke-width="4.5" stroke-linecap="round" fill="none"/>'
      +'<path d="M-5,-16 L'+(o.axl!=null?o.axl:-13)+','+(o.ayl!=null?o.ayl:-6)
      +' M5,-16 L'+(o.axr!=null?o.axr:13)+','+(o.ayr!=null?o.ayr:-6)
      +'" stroke="'+c+'" stroke-width="3.5" stroke-linecap="round" fill="none"/>'
      +(o.rifle?'<path d="M'+(o.axl!=null?o.axl:-13)+','+(o.ayl!=null?o.ayl:-6)+' L'+((o.axl||-13)+26)+','+((o.ayl||-6)-9)+'" stroke="'+c+'" stroke-width="2.4" stroke-linecap="round"/>':'')
      +'</g>';
  }
  function flag(x,y,s){
    return '<g transform="translate('+x+','+y+') scale('+(s||1)+')">'
      +'<path d="M0,0 L0,-52" stroke="#5E432C" stroke-width="3.5" stroke-linecap="round"/>'
      +'<path d="M0,-52 Q15,-47 30,-52 L30,-27 Q15,-22 0,-27 Z" fill="'+RED+'"/>'
      +'<path d="M30,-52 Q38,-49 45,-52 L45,-33 Q38,-30 30,-33 Z" fill="#E74C3C" opacity=".85"/></g>';
  }
  function hills(pts,fill,op){
    return '<path d="'+pts+'" fill="'+fill+'"'+(op?' opacity="'+op+'"':'')+'/>';
  }
  function smoke(x,y,s){
    return '<g transform="translate('+x+','+y+') scale('+(s||1)+')" opacity=".55">'
      +'<circle cx="0" cy="0" r="13" fill="#9AA3AB"/><circle cx="14" cy="-8" r="10" fill="#A9B1B8"/>'
      +'<circle cx="-13" cy="-7" r="9" fill="#8E979F"/><circle cx="5" cy="-18" r="8" fill="#B7BEC4"/></g>';
  }
  function caption(txt){
    var w=txt.length*21+34;
    return '<rect x="22" y="546" width="'+w+'" height="40" rx="8" fill="#FFF7E6" stroke="#B49B6C" stroke-width="1.5"/>'
      +'<text x="40" y="573" font-family="STKaiti, KaiTi, serif" font-size="21" fill="#6B4A22">'+txt+'</text>';
  }
  function paper(){ return '<rect width="900" height="600" fill="#F7EFDD"/>'; }

  var S='';
  /* ---- 第 3 关 土城 · 青杠坡：总司令在前沿 ---- */
  if(id===3){
    S='<svg viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">'
      +'<defs><linearGradient id="sky3" x1="0" y1="0" x2="0" y2="1">'
      +'<stop offset="0" stop-color="#E9D6A8"/><stop offset="1" stop-color="#F5E9CB"/></linearGradient></defs>'
      +paper()+'<rect x="0" y="0" width="900" height="340" fill="url(#sky3)"/>'
      +'<circle cx="760" cy="90" r="34" fill="#E8B04B" opacity=".8"/>'
      +hills('M0,300 Q160,220 340,270 T680,240 T900,280 L900,600 L0,600 Z','#C9A96F')
      +hills('M0,380 Q220,300 430,350 T900,330 L900,600 L0,600 Z','#AE8C58')
      +hills('M0,470 Q260,380 520,440 T900,410 L900,600 L0,600 Z','#8A6B42')
      +smoke(240,240,1.1)+smoke(420,210,0.9)+smoke(620,250,1.0)
      /* 指挥员举望远镜 */
      +fig(320,470,2.0,{axl:-16,ayl:-22,axr:16,ayr:-22})
      +'<circle cx="296" cy="426" r="5.5" fill="none" stroke="'+F+'" stroke-width="2.5"/>'
      +'<circle cx="284" cy="426" r="5.5" fill="none" stroke="'+F+'" stroke-width="2.5"/>'
      +'<path d="M284,426 L296,426" stroke="'+F+'" stroke-width="2"/>'
      /* 冲锋的战士 */
      +fig(480,520,1.5,{rifle:true,axl:-8,ayl:-24})
      +fig(560,486,1.35,{rifle:true,axl:-6,ayl:-22})
      +fig(640,540,1.6,{rifle:true,axr:6,ayr:-22})
      +fig(720,500,1.3,{rifle:true})
      +flag(800,470,1.1)
      +caption('青杠坡 · 总司令在前沿')+'</svg>';
  }
  /* ---- 第 4 关 遵义会议：那三夜的灯火 ---- */
  else if(id===4){
    var seats=[[300,386],[380,398],[460,398],[540,388],[618,378]];
    var figs=seats.map(function(p,i){ return fig(p[0],p[1],1.15,{c:i%2?'#3D4956':F}); }).join('');
    S='<svg viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">'
      +'<defs><radialGradient id="lamp4" cx=".5" cy=".5" r=".5">'
      +'<stop offset="0" stop-color="#FFD98A" stop-opacity=".85"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></radialGradient></defs>'
      +paper()+'<rect width="900" height="600" fill="#E7DCC2"/>'
      +'<rect y="440" width="900" height="160" fill="#B9A47C"/>'
      /* 夜窗 */
      +'<rect x="640" y="90" width="170" height="210" rx="6" fill="#2C3850" stroke="#8A6440" stroke-width="8"/>'
      +'<circle cx="740" cy="150" r="26" fill="#F2E4B8"/>'
      +'<circle cx="676" cy="250" r="2.5" fill="#F2E4B8"/><circle cx="716" cy="220" r="2" fill="#F2E4B8"/><circle cx="770" cy="260" r="2" fill="#F2E4B8"/>'
      /* 墙上地图 */
      +'<rect x="90" y="80" width="240" height="170" rx="4" fill="#EFE3C0" stroke="#8A6440" stroke-width="5"/>'
      +'<path d="M110,200 Q180,150 230,170 T310,120" fill="none" stroke="#B03A2E" stroke-width="3" stroke-dasharray="7 6"/>'
      +'<path d="M120,120 Q200,190 300,200" fill="none" stroke="#5E432C" stroke-width="2"/>'
      /* 油灯光晕 */
      +'<circle cx="460" cy="270" r="170" fill="url(#lamp4)"/>'
      /* 长桌 */
      +'<path d="M180,420 L740,420 L800,470 L120,470 Z" fill="#8A6440"/>'
      +'<path d="M120,470 L800,470 L800,486 L120,486 Z" fill="#5E432C"/>'
      +figs
      /* 油灯 */
      +'<path d="M440,404 L480,404 L472,418 L448,418 Z" fill="#C9A24B"/>'
      +'<ellipse cx="460" cy="412" rx="26" ry="7" fill="#A87E33"/>'
      +'<path d="M460,392 L466,404 L454,404 Z" fill="#FFB13B"/>'
      /* 火盆 */
      +'<ellipse cx="810" cy="530" rx="34" ry="12" fill="#6E5638"/>'
      +'<path d="M796,524 Q810,508 824,524" fill="#E8792B"/>'
      +'<path d="M804,526 Q810,516 816,526" fill="#FFB13B"/>'
      +caption('遵义 · 会议小楼的灯火')+'</svg>';
  }
  /* ---- 第 5 关 四渡赤水：被牵着走的追兵 ---- */
  else if(id===5){
    var col=''; var zz=[[210,470],[280,452],[350,438],[420,424],[490,410],[560,396]];
    zz.forEach(function(p,i){ col+=fig(p[0],p[1],1.15,{rifle:i%2===0,c:i%2?'#2F3A47':F}); });
    S='<svg viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">'
      +'<defs><linearGradient id="riv5" x1="0" y1="0" x2="0" y2="1">'
      +'<stop offset="0" stop-color="#7FA88E"/><stop offset="1" stop-color="#5E8A78"/></linearGradient></defs>'
      +paper()+'<rect width="900" height="600" fill="#EADFC0"/>'
      +'<circle cx="150" cy="100" r="30" fill="#E8B04B" opacity=".8"/>'
      +hills('M0,240 Q200,160 420,220 T900,180 L900,600 L0,600 Z','#B98F5C')
      +hills('M0,320 Q260,250 520,300 T900,280 L900,600 L0,600 Z','#9C7A48')
      /* 赤水河 */
      +'<path d="M0,600 Q300,470 460,380 Q640,290 900,250 L900,600 Z" fill="url(#riv5)"/>'
      +'<path d="M120,560 Q330,450 520,360 Q700,280 880,240" fill="none" stroke="#DCE9DF" stroke-width="4" opacity=".5"/>'
      /* 浮桥 */
      +'<path d="M200,530 Q430,420 660,330" fill="none" stroke="#7A5738" stroke-width="10"/>'
      +[0,1,2,3,4,5,6,7].map(function(i){ var t=i/7, x=200+t*460, y=530-t*200; return '<rect x="'+(x-6)+'" y="'+(y-8)+'" width="13" height="26" rx="2" fill="#9A7248" transform="rotate('+(-23)+' '+x+' '+y+')"/>'; }).join('')
      +col
      +flag(140,430,1.2)
      /* 追兵茫然的小旗（被牵着走） */
      +'<g transform="translate(770,180)" opacity=".8"><circle cx="0" cy="-22" r="9" fill="#5A5346"/>'
      +'<rect x="-7" y="-13" width="14" height="26" rx="4" fill="#5A5346"/>'
      +'<path d="M0,-13 L0,18 M-7,0 L-20,10 M7,0 L20,10" stroke="#5A5346" stroke-width="4" fill="none" stroke-linecap="round"/>'
      +'<path d="M0,-40 L24,-36 L0,-30 Z" fill="#8C8677"/></g>'
      +caption('赤水河 · 四渡出奇兵')+'</svg>';
  }
  /* ---- 第 6 关 金沙江：三十七名船工 ---- */
  else if(id===6){
    function boat(x,y,s,c){
      return '<g transform="translate('+x+','+y+') scale('+s+')">'
        +'<path d="M-60,0 Q0,26 60,0 L48,-12 L-48,-12 Z" fill="'+c+'"/>'
        +'<path d="M-48,-12 L48,-12 L40,-22 L-40,-22 Z" fill="#A87E33"/>'
        +fig(-18,-26,0.85,{axr:-30,ayr:-14,c:'#3A3226'})
        +fig(20,-26,0.85,{axl:32,ayl:-14,c:'#3A3226'})
        +'<path d="M-18,-40 L-44,-30 M20,-40 L46,-30" stroke="#3A3226" stroke-width="3.5" stroke-linecap="round"/></g>';
    }
    S='<svg viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">'
      +'<defs><linearGradient id="riv6" x1="0" y1="0" x2="0" y2="1">'
      +'<stop offset="0" stop-color="#B7C9B0"/><stop offset="1" stop-color="#6E9484"/></linearGradient></defs>'
      +paper()+'<rect width="900" height="600" fill="#F0E6C8"/>'
      +'<circle cx="430" cy="110" r="40" fill="#F2C14E" opacity=".85"/>'
      /* 两岸峭壁 */
      +'<path d="M0,0 L0,600 L210,600 Q160,380 120,240 Q80,110 0,40 Z" fill="#8F7A54"/>'
      +'<path d="M900,0 L900,600 L700,600 Q740,400 790,250 Q830,120 900,50 Z" fill="#7C6844"/>'
      /* 江面 */
      +'<rect y="330" width="900" height="270" fill="url(#riv6)"/>'
      +'<path d="M0,370 Q450,330 900,380" fill="none" stroke="#E5EFE3" stroke-width="5" opacity=".55"/>'
      +'<path d="M0,450 Q450,410 900,460" fill="none" stroke="#E5EFE3" stroke-width="4" opacity=".4"/>'
      +boat(330,420,1.15,'#7A5738')+boat(600,480,0.95,'#6E4E30')+boat(180,510,0.85,'#8A6440')
      +caption('皎平渡 · 三十七名船工')+'</svg>';
  }
  /* ---- 第 7 关 飞夺泸定桥 ---- */
  else if(id===7){
    var planks=''; var pts=[[260,300],[310,318],[360,332],[410,342],[460,348],[510,349],[560,344],[610,333],[660,316],[710,296]];
    pts.forEach(function(p){ planks+='<rect x="'+(p[0]-8)+'" y="'+(p[1]-5)+'" width="17" height="10" rx="2" fill="#8A6440"/>'; });
    S='<svg viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">'
      +'<defs><linearGradient id="sky7" x1="0" y1="0" x2="0" y2="1">'
      +'<stop offset="0" stop-color="#DFE7EC"/><stop offset="1" stop-color="#F1E8D2"/></linearGradient></defs>'
      +paper()+'<rect width="900" height="600" fill="url(#sky7)"/>'
      +'<rect y="430" width="900" height="170" fill="#A9BFC6"/>'
      +'<path d="M0,430 Q450,400 900,436 L900,470 Q450,440 0,466 Z" fill="#8FB0BC" opacity=".7"/>'
      /* 两岸悬崖 */
      +'<path d="M0,0 L0,600 L170,600 Q150,380 130,240 Q110,90 0,20 Z" fill="#5E5346"/>'
      +'<path d="M900,0 L900,600 L730,600 Q750,380 775,235 Q795,90 900,20 Z" fill="#4E453B"/>'
      /* 铁索（四根） */
      +'<path d="M170,270 C380,380 560,380 730,270" fill="none" stroke="#4A4A52" stroke-width="7"/>'
      +'<path d="M170,320 C380,432 560,432 730,320" fill="none" stroke="#4A4A52" stroke-width="7"/>'
      +'<path d="M170,235 C380,340 560,340 730,235" fill="none" stroke="#3C3C44" stroke-width="5" stroke-dasharray="14 7"/>'
      +'<path d="M170,255 C380,360 560,360 730,255" fill="none" stroke="#3C3C44" stroke-width="5" stroke-dasharray="14 7"/>'
      +planks
      /* 攀索突击的勇士 */
      +fig(340,392,1.25,{axl:-10,ayl:-34,axr:12,ayr:-30})
      +fig(450,404,1.3,{axl:-12,ayl:-32,axr:10,ayr:-34})
      +fig(560,396,1.2,{axl:-8,ayl:-34,axr:14,ayr:-28})
      +flag(430,330,0.8)
      /* 对岸火力 */
      +'<g opacity=".9"><circle cx="800" cy="330" r="7" fill="#E8792B"/><circle cx="812" cy="300" r="5" fill="#FFB13B"/><circle cx="796" cy="282" r="4.5" fill="#E8792B"/></g>'
      +'<path d="M700,330 L780,322 M700,300 L790,296" stroke="#E8792B" stroke-width="2.5" stroke-dasharray="6 8" opacity=".7"/>'
      +caption('泸定桥 · 二十二勇士攀铁索')+'</svg>';
  }
  /* ---- 第 8 关 翻越夹金山 ---- */
  else if(id===8){
    var team=''; var tp=[[330,470],[400,452],[470,436],[540,420],[610,404]];
    tp.forEach(function(p,i){ team+=fig(p[0],p[1],1.05,{c:i%2?'#2F3A47':F,axl:-16,ayl:-4}); });
    team+='<path d="M316,466 L386,448 L456,432 L526,416 L596,400" stroke="#5E432C" stroke-width="3" fill="none" opacity=".8"/>';
    S='<svg viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">'
      +'<defs><linearGradient id="sky8" x1="0" y1="0" x2="0" y2="1">'
      +'<stop offset="0" stop-color="#CBDDEA"/><stop offset="1" stop-color="#EFF2EA"/></linearGradient></defs>'
      +paper()+'<rect width="900" height="600" fill="url(#sky8)"/>'
      /* 雪峰 */
      +'<path d="M60,600 L380,120 L700,600 Z" fill="#F4F6F8"/>'
      +'<path d="M380,120 L470,260 L420,250 L380,300 L340,246 L300,262 Z" fill="#DDE6EC"/>'
      +'<path d="M380,120 L700,600 L560,600 Q480,380 380,120 Z" fill="#E2EAEF"/>'
      +'<path d="M60,600 L380,120 L470,600 Z" fill="#EAF0F4"/>'
      /* 风雪线 */
      +'<g stroke="#FFFFFF" stroke-width="3" opacity=".8">'
      +'<path d="M120,180 L210,150 M180,260 L280,224 M520,180 L620,150 M600,270 L700,238 M240,340 L340,306 M640,360 L740,326"/></g>'
      /* 雪坡队伍（手挽手） */
      +team
      +flag(690,452,0.9)
      /* 山脚警示：不许坐下 */
      +'<rect x="90" y="520" width="250" height="44" rx="8" fill="#FFF7E6" stroke="#B49B6C" stroke-width="1.5"/>'
      +'<text x="112" y="549" font-family="STKaiti, KaiTi, serif" font-size="20" fill="#B03A2E">风雪太大，不许坐下！</text>'
      +caption('夹金山 · 手挽手翻雪山')+'</svg>';
  }
  /* ---- 第 9 关 过草地 · 金色的鱼钩 ---- */
  else if(id===9){
    function tuft(x,y,s){ return '<g transform="translate('+x+','+y+') scale('+(s||1)+')" stroke="#6E7B3E" stroke-width="3" fill="none" stroke-linecap="round"><path d="M0,0 C-2,-10 -6,-14 -8,-16 M0,0 C0,-12 1,-16 2,-20 M0,0 C3,-9 6,-13 9,-15"/></g>'; }
    S='<svg viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">'
      +'<defs><linearGradient id="sky9" x1="0" y1="0" x2="0" y2="1">'
      +'<stop offset="0" stop-color="#E3D9A8"/><stop offset="1" stop-color="#F2ECC8"/></linearGradient></defs>'
      +paper()+'<rect width="900" height="600" fill="url(#sky9)"/>'
      +hills('M0,240 Q220,190 460,230 T900,210 L900,600 L0,600 Z','#A8B36B')
      +hills('M0,340 Q280,280 560,330 T900,300 L900,600 L0,600 Z','#8C9A55')
      +'<rect y="430" width="900" height="170" fill="#7E8C48"/>'
      /* 泥潭 */
      +'<ellipse cx="240" cy="470" rx="85" ry="22" fill="#4E5A38"/>'
      +'<ellipse cx="650" cy="520" rx="110" ry="26" fill="#46522F"/>'
      +'<ellipse cx="240" cy="466" rx="70" ry="14" fill="#66744A"/>'
      +'<ellipse cx="650" cy="516" rx="88" ry="16" fill="#5A6840"/>'
      /* 雾气 */
      +'<g opacity=".5" fill="#F2ECC8"><ellipse cx="180" cy="380" rx="90" ry="14"/><ellipse cx="720" cy="400" rx="110" ry="16"/></g>'
      +tuft(120,430,1.3)+tuft(320,455,1.1)+tuft(520,470,1.4)+tuft(760,455,1.2)+tuft(420,560,1.5)+tuft(620,560,1.3)+tuft(120,560,1.4)
      /* 老班长钓鱼 */
      +fig(560,432,1.2,{axr:26,ayr:-16})
      +'<path d="M586,416 L668,368" stroke="#5E432C" stroke-width="3" fill="none"/>'
      +'<path d="M668,368 L668,430" stroke="#5E432C" stroke-width="2" fill="none"/>'
      +'<circle cx="668" cy="436" r="4" fill="#B03A2E"/>'
      +'<path d="M660,444 Q668,452 676,444" stroke="#46522F" stroke-width="2.5" fill="none"/>'
      /* 篝火与小锅 */
      +'<path d="M300,540 L350,540 L344,552 L306,552 Z" fill="#5E432C"/>'
      +'<path d="M322,516 Q330,502 322,490 Q338,502 334,516 Q328,524 322,516 Z" fill="#E8792B"/>'
      +'<path d="M318,522 Q326,512 322,502" stroke="#FFB13B" stroke-width="3" fill="none"/>'
      +fig(280,532,1.0,{axr:22,ayr:-8})
      +caption('草地 · 金色的鱼钩')+'</svg>';
  }
  /* ---- 第 10 关 吴起会师 ---- */
  else if(id===10){
    var crowd=''; var cp=[[300,520],[360,506],[420,498],[480,506],[540,520],[600,500]];
    cp.forEach(function(p,i){ crowd+=fig(p[0],p[1],1.25,{c:i%2?'#3A3226':F,axl:-18,ayl:-30,axr:18,ayr:-30}); });
    S='<svg viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg">'
      +'<defs><linearGradient id="sky10" x1="0" y1="0" x2="0" y2="1">'
      +'<stop offset="0" stop-color="#F5C878"/><stop offset="1" stop-color="#FBEFCE"/></linearGradient></defs>'
      +paper()+'<rect width="900" height="600" fill="url(#sky10)"/>'
      /* 朝阳 */
      +'<circle cx="450" cy="150" r="58" fill="#F2A03D"/>'
      +'<g stroke="#E89530" stroke-width="4" opacity=".7">'
      +'<path d="M450,70 L450,40 M370,90 L350,66 M530,90 L550,66 M330,150 L296,150 M570,150 L604,150"/></g>'
      /* 黄土崖与窑洞 */
      +'<path d="M0,260 Q160,210 340,250 L340,600 L0,600 Z" fill="#C9A36A"/>'
      +'<path d="M560,250 Q740,210 900,260 L900,600 L560,600 Z" fill="#B98F5C"/>'
      +'<path d="M100,600 L100,420 Q160,340 220,420 L220,600 Z" fill="#6E5638"/>'
      +'<path d="M260,600 L260,450 Q305,390 350,450 L350,600 Z" fill="#5E4A2E"/>'
      +'<path d="M580,600 L580,450 Q625,390 670,450 L670,600 Z" fill="#5E4A2E"/>'
      +'<path d="M720,600 L720,420 Q780,340 840,420 L840,600 Z" fill="#6E5638"/>'
      +'<rect y="560" width="900" height="40" fill="#8C6E42"/>'
      +flag(120,330,1.3)+flag(760,330,1.3)
      +crowd
      /* 欢呼的彩带 */
      +'<g opacity=".85" stroke-width="4" fill="none" stroke-linecap="round">'
      +'<path d="M240,470 Q260,440 250,410" stroke="#C0392B"/>'
      +'<path d="M660,470 Q680,440 670,410" stroke="#E89530"/></g>'
      +caption('吴起镇 · 胜利会师')+'</svg>';
  }
  return S;
}
