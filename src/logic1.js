/* ================================================================
   《少年征途》 v3 · 游戏逻辑（一）状态 / 史实 / 地图 / 室内开场
================================================================ */
let G=null;
const canvas=$('c3d');
let scene,camera3,renderer;
let player,playerShadow,taskMeshes=[],guards=[],collectMesh=null,clouds=[],patchFlags=[],flagsDecor=[],waterMesh=null;
let mmCtx=null;
let lastT=0,mmTick=0;
let pendingRole=null,mapSel=0;

function $(id){ return document.getElementById(id); }

const SAVE_KEY='snzt_v3';
const CN_NUM=['一','二','三','四','五','六','七','八','九','十'];
const PHASE_TEXT={gather:'收拾行装',march:'奔袭行军',role:'岗位任务',sneak:'潜行突围',puzzle:'破解口令',done:'战役完成'};

function freshSave(){ return {role:null,progress:{},codex:[],extras:[],read:{},story:{}}; }
let save=freshSave();
try{ let raw=localStorage.getItem(SAVE_KEY); if(!raw) raw=localStorage.getItem('snzt_save_v2'); if(raw){ const s=JSON.parse(raw); if(s&&typeof s==='object') save=Object.assign(save,s); } }catch(e){}
function commitSave(){ try{ localStorage.setItem(SAVE_KEY,JSON.stringify(save)); }catch(e){} }
function roleProg(id){ if(!save.progress[id]) save.progress[id]={unlocked:1,stars:{}}; return save.progress[id]; }

/* ---------------- 史实讲解（每关必读） ---------------- */
const STORY={
 1:{time:'1934 年 10 月 · 江西瑞金 于都河',title:'出发：于都河畔的夜',
    text:'1934 年 10 月，中央红军八万六千余人从瑞金、于都等地出发，开始战略转移。于都河宽六百多米，乡亲们卸下自家门板、床板，帮红军架起五座浮桥。那一夜，河上没有灯，只有脚步声。',
    points:['中央红军约 8.6 万人踏上征途，其中很多人只有十六七岁。','于都河浮桥由乡亲们的门板搭成，10 月 17 日夜开始渡河。','出发时每人只带几斤干粮、一双草鞋，谁也不知道要走两万五千里。']},
 2:{time:'1935 年 1 月 · 贵州 乌江',title:'乌江天险：竹排强渡',
    text:'乌江素称天险，江面宽约两百米，水流湍急。1935 年 1 月初，红军在江界河、回龙场等渡口，用竹排、门板扎成筏子，在火力掩护下强渡，一举突破黔军防线，为遵义会议的召开赢得了时间。',
    points:['乌江江面宽约 200 米，对岸是黔军坚固工事。','红军用竹排和门板作筏，夜渡与强攻结合。','突破乌江后，红军进占遵义，部队得以短暂休整。']},
 3:{time:'1935 年 1 月 28 日 · 贵州 土城',title:'土城之战：打得赢就打，打不赢就走',
    text:'土城青杠坡一战，红军原判敌军四个团，实际敌人援兵不断，兵力数倍于预估。朱德总司令亲上前线指挥，激战竟日，红军果断撤出战斗，西渡赤水——这一仗成了「实事求是」最生动的一课。',
    points:['情报有误，敌军兵力远多于预估。','朱德亲临前线，红军有序撤出，避免被围。','此战之后红军一渡赤水，机动全局。']},
 4:{time:'1935 年 1 月 15—17 日 · 贵州 遵义',title:'遵义会议：生死攸关的转折点',
    text:'遵义老城，柏辉章公馆的二层小楼里，中共中央政治局扩大会议连开三天。会议纠正了错误的军事路线，确立了以毛泽东同志为主要代表的正确路线在党中央的领导地位，在最危急的关头挽救了党、挽救了红军、挽救了中国革命。',
    points:['会议连开三天，白天处理军务、晚上开会。','确立毛泽东同志在党中央和红军的领导地位。','这是党的历史上一个生死攸关的转折点。']},
 5:{time:'1935 年 1—3 月 · 川黔滇边 赤水河',title:'四渡赤水：得意之笔',
    text:'一渡赤水避强敌，二渡回师再占遵义，三渡诱敌西进，四渡南渡乌江。三个多月里，红军在赤水河两岸来回机动，把几十万追兵远远甩在身后。毛泽东后来把四渡赤水称作自己军事指挥的「得意之笔」。',
    points:['红军四次渡过赤水河，大范围机动、声东击西。','敌军几十万人被牵着走，始终摸不清红军去向。','四渡赤水之后，红军跳出了包围圈。']},
 6:{time:'1935 年 5 月 · 云南 皎平渡',title:'巧渡金沙江：七只小船九天九夜',
    text:'金沙江水急浪高。红军在皎平渡找到七只木船、三十七名船工，昼夜不停摆渡，用九天九夜把两万余人全部送过金沙江，彻底摆脱了几十万敌军的围追堵截。',
    points:['七只小船、三十七名船工，是渡江的全部家当。','九天九夜不停摆渡，两万余人全部过江。','渡江之后，红军跳出了敌人的包围圈。']},
 7:{time:'1935 年 5 月 29 日 · 四川 泸定桥',title:'飞夺泸定桥：二十二勇士',
    text:'红四团一昼夜奔袭二百四十里，赶到泸定桥。桥板已被敌人拆去大半，只剩十三根光溜溜的铁索横在江上。二十二名突击队员攀着铁索，冒着枪林弹雨冲向对岸，夺下了这座生死之桥。',
    points:['一昼夜奔袭 240 里，抢在敌人增援之前赶到桥头。','桥面只剩 13 根铁索，下面就是湍急的大渡河。','22 名突击队员攀索冲锋，多数人的名字没有留下。']},
 8:{time:'1935 年 6 月 · 四川 夹金山',title:'翻越夹金山：不能坐下',
    text:'夹金山海拔四千多米，空气稀薄、天气一日数变。战士们手挽手结伴而行，互相搀扶。部队定下规矩：不许坐下、不许停留——「坐下就再也起不来」。',
    points:['夹金山海拔 4000 多米，终年积雪。','行军规定不许坐下、不许停留，防止冻僵。','战友之间互相搀扶，一根木棍也可能救一条命。']},
 9:{time:'1935 年 8 月 · 四川 松潘草地',title:'穿越草地：泥潭与皮带',
    text:'松潘草地一望无际，表面是草，下面是深不见底的泥潭。红军走了七天，粮食吃光就挖野菜、嚼皮带，顶风冒雨，无数战士长眠在这片草海里。',
    points:['草地里白亮的草皮下常是吃人的泥潭。','七天行军，靠野菜、皮带充饥。','许多战士牺牲在草地上，连姓名都未留下。']},
 10:{time:'1935 年 10 月 19 日 · 陕西 吴起镇',title:'吴起会师：二万五千里',
    text:'1935 年 10 月 19 日，中央红军到达陕北吴起镇，宣告中央红军长征胜利结束。历时三百六十八天，纵横十余省，行程约二万五千里，翻越十八座大山，跨过二十四条大河。',
    points:['1935 年 10 月 19 日到达吴起镇，长征胜利结束。','历时 368 天，行程约二万五千里。','翻越 18 座大山、跨过 24 条大河，进行 600 余次战斗。']}
};

/* ---------------- 战友 NPC 台词（每关 3 位） ---------------- */
const COMRADES={
 1:[{who:'老班长',text:'把挎包背好，干粮分三份——一份今天吃，一份留着路上，一份给掉队的同志。'},
    {who:'指导员',text:'记住，我们不是逃跑，是去开辟新的战场。路要走稳，人也要活着。'},
    {who:'小号手',text:'听，出发号响了。别怕，跟着队伍走，脚下就是路。'}],
 2:[{who:'船工老乡',text:'乌江水急，竹排要顺着水势斜着放，别横着顶。'},
    {who:'侦察班长',text:'对岸的火光就是敌人哨位，数一数，回来告诉我。'},
    {who:'连长',text:'强渡要快，上岸就展开，不要挤在滩头。'}],
 3:[{who:'机枪手',text:'敌人比想的要多，别恋战，听命令撤。'},
    {who:'卫生员',text:'伤员先走，担架跟上，我断后包扎。'},
    {who:'老班长',text:'打得赢就打，打不赢就走——这不是怯，是清醒。'}],
 4:[{who:'警卫员',text:'会场在里面，我们守好门，一只苍蝇也别放进去。'},
    {who:'文书',text:'会议开了三天，火盆一直没灭。'},
    {who:'连长',text:'决议传下来，队伍的心就定了。'}],
 5:[{who:'侦察员',text:'赤水河弯多，小路藏在竹林后头，跟我来。'},
    {who:'老班长',text:'来回渡河，脚上的草鞋都磨穿了，可敌人更晕。'},
    {who:'连长',text:'声东击西——让敌人往西追，我们往东走。'}],
 6:[{who:'船工',text:'七只船，一次只能渡几十人，急不得。'},
    {who:'哨兵',text:'敌人巡逻队每半个时辰过一趟，抓住空档上船。'},
    {who:'指导员',text:'口令是命，记牢了，别喊错。'}],
 7:[{who:'突击队长',text:'桥板没了，就攀铁索。我先上，跟着我。'},
    {who:'火力手',text:'我压制对岸火力，你们快冲！'},
    {who:'红四团战士',text:'一昼夜二百四十里，脚不停，人就不能倒。'}],
 8:[{who:'向导',text:'山上风硬，别停，一停就起不来了。'},
    {who:'卫生员',text:'姜汤分着喝，辣一辣，身上就暖了。'},
    {who:'老班长',text:'手挽手，谁也不能掉队。'}],
 9:[{who:'向导',text:'看着发白的草皮就绕开，那是泥潭。'},
    {who:'炊事员',text:'野菜要先尝，苦得发麻的有毒。'},
    {who:'老班长',text:'一根木棍探路，能救一条命。'}],
 10:[{who:'陕北老乡',text:'到家了！窑洞里有热水，快进屋暖和暖和。'},
     {who:'老班长',text:'走了两万五千里，旗帜还在，人还在。'},
     {who:'小号手',text:'胜利号，我吹给牺牲的战友听。'}]
};

/* ---------------- 解密配置 ---------------- */
const PUZZLE={
 2:{title:'渡口口令',code:'793',hint:'口令 = 船数 · 竹排数 · 时辰',
    clues:['侦察记录：渡口能用的木船只剩 七 只。','老乡拆下门板，扎成竹排 三 副。','连长下令：今夜 九 时开始强渡。']},
 5:{title:'迂回暗号',code:'143',hint:'暗号 = 一渡 · 四渡 · 三渡',
    clues:['第一次西渡赤水，把追兵引向川南——记 1 。','前后共 四 次渡过赤水河。','三 渡之后，红军突然南渡乌江。']},
 6:{title:'渡江口令',code:'797',hint:'口令 = 船数 · 昼夜 · 船工数末位',
    clues:['皎平渡只有 七 只木船。','船工昼夜不停，渡了 九 天九夜。','三十 七 名船工轮流摇橹。']},
 7:{title:'冲锋信号',code:'232',hint:'信号 = 勇士数十位 · 勇士数个位 · 铁索数',
    clues:['突击队共 二 十余名勇士。','二十二 名勇士攀索冲锋，取个位 2 。','桥面只剩 三 根主索受力（13 根铁索取末位 3 ）。']},
 9:{title:'草地暗号',code:'731',hint:'暗号 = 天数 · 陷泥次数 · 木棍数',
    clues:['走出草地用了 七 天。','行军途中三次 陷入泥潭，取 3 。','每人一根 木棍探路，取 1 。']}
};
const ROOM_ITEMS=[
  {key:'bag',name:'斜挎包',pos:[2.7,1.32,-2.3],hint:'把信件和地图装进挎包'},
  {key:'food',name:'干粮袋',pos:[-4.5,.98,-4.0],hint:'干粮分三份，路上省着吃'},
  {key:'bottle',name:'水壶',pos:[-2.4,.34,-1.1],hint:'灌满一壶凉水'},
  {key:'shoes',name:'草鞋',pos:[3.6,.3,-6.2],hint:'多带一双草鞋，路还长'}
];
/* 出发前的玩耍与日常：可选互动，让营村时光更真实（都在室内做得成的事） */
const ROOM_PLAYS=[
  {key:'caoxie',name:'编草鞋',pos:[1.0,.8,-1.0],who:'日常 · 编草鞋',
   text:'稻草三股拧一股，草鞋一双编一双——「明天要走远路，鞋底要编得结实。」战友们围坐一圈，比赛谁编得又快又好。'},
  {key:'bucket',name:'水桶扁担',pos:[-7.6,.34,3.6],who:'日常 · 挑水',
   text:'你把老乡家水缸挑得满满的——红军的规矩：走之前，缸要满，院要净。老奶奶直往你兜里塞炒花生。'},
  {key:'letters',name:'一封家信',pos:[-6.8,1.2,0.6],who:'日常 · 家信',
   text:'给家里回了信：「娘，我在队伍上一切都好，鞋子是新的，饭是热的。等革命成功，我就回家。」'}
];

/* ---------------- 通用 UI ---------------- */
function showScreen(id){ document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active')); $(id).classList.add('active'); }
let toastTimer=null,flashTimer=null;
const IS_TOUCH=(typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches)||('ontouchstart' in window);
function uiText(s){ return IS_TOUCH?String(s).replace(/按 E\s*/g,'点「互动」').replace(/按空格\s*/g,'点「动手」'):s; }
function toast(msg,ms=2500){ const t=$('toast'); t.textContent=uiText(msg); t.style.display='block'; clearTimeout(toastTimer); toastTimer=setTimeout(()=>{t.style.display='none';},ms); }
function goalFlash(msg){ const g=$('hud-goal-flash'); g.textContent=uiText(msg); g.style.display='block'; clearTimeout(flashTimer); flashTimer=setTimeout(()=>{g.style.display='none';},3200); }
let actx=null;
function beep(freq=660,dur=.12,type='sine',vol=.12){
  try{ if(!actx) actx=new (window.AudioContext||window.webkitAudioContext)();
    const o=actx.createOscillator(),g=actx.createGain();
    o.type=type; o.frequency.value=freq; o.connect(g); g.connect(actx.destination);
    g.gain.setValueAtTime(vol,actx.currentTime); g.gain.exponentialRampToValueAtTime(.001,actx.currentTime+dur);
    o.start(); o.stop(actx.currentTime+dur);
  }catch(e){}
}

/* ---------------- 场景音乐（Web Audio 轻量旋律，随玩法变化） ----------------
   全部用五声音阶（宫商角徵羽），音符长、留白多，柔和正弦音色，不刺耳。
   camp 营村悠远 · march 行军绵长 · sneak 潜行心跳 */
const MUSIC={
 camp:{tempo:.42,wave:'sine',vol:.032,
   mel:['C4',null,null,'D4',null,'E4',null,null,'G4',null,'E4',null,'D4',null,null,null],
   bass:['C3',null,null,null,null,null,'G2',null,'A2',null,null,null,null,null,'G2',null]},
 march:{tempo:.38,wave:'sine',vol:.034,
   mel:['E4',null,'G4',null,'A4',null,null,'G4',null,'E4',null,'D4',null,'C4',null,null],
   bass:['C3',null,null,null,'G2',null,null,null,'A2',null,null,null,'C3',null,null,null]},
 sneak:{tempo:.5,wave:'sine',vol:.03,
   mel:[null,null,null,'E5',null,null,null,null,null,null,null,'D5',null,null,null,null],
   bass:['C2',null,'C2',null,null,null,null,null,'G1',null,'G1',null,null,null,null,null]},
};
let musicOn=true,musicTimer=null,musicScene=null,musicStep=0,musicNext=0;
function nfreq(n){
  const M={C:0,'C#':1,D:2,'D#':3,E:4,F:5,'F#':6,G:7,'G#':8,A:9,'A#':10,B:11};
  const m=/^([A-G]#?)(\d)$/.exec(n); if(!m) return 0;
  return 440*Math.pow(2,(M[m[1]]+(+m[2]+1)*12-69)/12);
}
function musicNote(freq,dur,wave,vol,when){
  try{
    const o=actx.createOscillator(),g=actx.createGain();
    o.type=wave; o.frequency.value=freq; o.connect(g); g.connect(actx.destination);
    g.gain.setValueAtTime(0,when); g.gain.linearRampToValueAtTime(vol,when+.02);
    g.gain.exponentialRampToValueAtTime(.001,when+dur);
    o.start(when); o.stop(when+dur+.05);
  }catch(e){}
}
function musicTick(){
  try{
    if(!musicOn||!musicScene) return;
    if(!actx) actx=new (window.AudioContext||window.webkitAudioContext)();
    if(actx.state==='suspended'&&actx.resume) actx.resume();
    const cfg=MUSIC[musicScene]; if(!cfg) return;
    if(!musicNext||musicNext<actx.currentTime) musicNext=actx.currentTime+.06;
    while(musicNext<actx.currentTime+.18){
      const i=musicStep%16, t=musicNext;
      if(cfg.mel[i]) musicNote(nfreq(cfg.mel[i]),cfg.tempo*.92,cfg.wave,cfg.vol,t);
      if(cfg.bass[i]) musicNote(nfreq(cfg.bass[i]),cfg.tempo*1.7,'sine',cfg.vol*1.5,t);
      musicStep++; musicNext+=cfg.tempo;
    }
  }catch(e){}
}
function stopMusic(){ musicScene=null; if(musicTimer){ clearInterval(musicTimer); musicTimer=null; } }
function setMusic(scene){
  if(scene===musicScene) return;
  musicScene=scene; musicStep=0;
  if(musicTimer){ clearInterval(musicTimer); musicTimer=null; }
  if(scene&&musicOn) musicTimer=setInterval(musicTick,60);
}

/* ---------------- 语音讲解（浏览器自带中文语音合成） ---------------- */
function speak(text){
  try{
    if(!window.speechSynthesis) return;
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(text);
    u.lang='zh-CN'; u.rate=.92; u.pitch=1; u.volume=1;
    const vs=speechSynthesis.getVoices();
    const v=vs.find(v=>/^zh/i.test(v.lang))||vs.find(v=>/中文|Chinese/i.test(v.name));
    if(v) u.voice=v;
    speechSynthesis.speak(u);
  }catch(e){}
}
function stopSpeak(){ try{ if(window.speechSynthesis) speechSynthesis.cancel(); }catch(e){} }
if(window.speechSynthesis){ try{ speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged=()=>speechSynthesis.getVoices(); }catch(e){} }

/* ---------------- 主菜单 / 角色选择 ---------------- */
$('btn-start').onclick=()=>{ beep(620); showScreen('screen-role'); buildRoleGrid(); };
$('btn-menu-help').onclick=()=>{ $('ov-help').classList.add('active'); };
$('btn-help-ok').onclick=()=>$('ov-help').classList.remove('active');
$('btn-continue-game').onclick=()=>{ beep(620); openMap(); };
if(save.role){ $('btn-continue-game').style.display='inline-block'; }

function buildRoleGrid(){
  const g=$('role-grid'); g.innerHTML='';
  ROLES.forEach(r=>{
    const d=document.createElement('div'); d.className='role-card'; d.dataset.id=r.id;
    d.innerHTML='<img src="'+r.portrait+'" alt="'+r.name+'"><div class="rname">'+r.name+'</div><div class="ritem">'+r.item+'</div><div class="rdesc">'+r.desc+'</div>';
    d.onclick=()=>{ beep(560); pendingRole=r.id; document.querySelectorAll('.role-card').forEach(c=>c.classList.remove('sel')); d.classList.add('sel'); $('btn-role-ok').disabled=false; };
    g.appendChild(d);
  });
  $('btn-role-ok').disabled=true; pendingRole=null;
}
$('btn-role-back').onclick=()=>showScreen('screen-menu');
$('btn-role-ok').onclick=()=>{
  if(!pendingRole) return;
  save.role=pendingRole; commitSave(); beep(880);
  $('btn-continue-game').style.display='inline-block';
  openMap();
};

/* ---------------- 关卡地图 ---------------- */
const MAP_POS=[[95,330],[185,300],[330,285],[300,210],[250,140],[360,120],[470,190],[560,120],[600,240],[680,330]];
function openMap(){
  showScreen('screen-map');
  const role=ROLES.find(r=>r.id===save.role)||ROLES[0];
  const prog=roleProg(save.role);
  mapSel=Math.min(prog.unlocked,10)-1;
  const svg=$('map-svg');
  let s='<defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C9A227"/><stop offset="1" stop-color="#B03A2E"/></linearGradient></defs>';
  s+='<path d="M95,330 L185,300 L330,285 L300,210 L250,140 L360,120 L470,190 L560,120 L600,240 L680,330" fill="none" stroke="url(#rg)" stroke-width="5" stroke-dasharray="1 9" stroke-linecap="round" opacity="0.85"/>';
  LEVELS.forEach((lv,i)=>{
    const [x,y]=MAP_POS[i]; const unlocked=(i+1)<=prog.unlocked; const stars=prog.stars[lv.id]||0;
    const fill=unlocked?(stars>0?'#C9A227':'#B03A2E'):'#B9AC8D';
    s+='<g class="map-node" data-i="'+i+'" style="pointer-events:'+(unlocked?'auto':'none')+'">';
    s+='<circle cx="'+x+'" cy="'+y+'" r="14" fill="'+fill+'" stroke="#7A4A1E" stroke-width="2.5" opacity="'+(unlocked?1:.6)+'"/>';
    if(unlocked&&stars>0) s+='<text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" font-size="14" fill="#4A2F12">★</text>';
    else if(!unlocked) s+='<text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" font-size="13" fill="#6B5D48">🔒</text>';
    const below=(y>250)?-16:26;
    s+='<text x="'+x+'" y="'+(y+below)+'" text-anchor="middle" font-size="15" fill="'+(unlocked?'#3D3226':'#A79B80')+'">'+lv.name+'</text>';
    s+='<circle cx="'+x+'" cy="'+y+'" r="27" fill="transparent"/></g>';
  });
  svg.innerHTML=s;
  svg.querySelectorAll('.map-node').forEach(n=>{
    n.addEventListener('mouseenter',()=>{ mapSel=+n.dataset.i; renderMapPanel(); });
    n.addEventListener('click',()=>{ const i=+n.dataset.i; if((i+1)<=prog.unlocked){ beep(660); startLevel(i); } });
  });
  $('btn-continue').onclick=()=>{ beep(660); startLevel(Math.min(prog.unlocked,10)-1); };
  $('btn-map-story').onclick=()=>openStory(mapSel,true);
  $('btn-map-codex').onclick=()=>openCodex(false);
  renderMapPanel();
}
function renderMapPanel(){
  const role=ROLES.find(r=>r.id===save.role)||ROLES[0];
  const prog=roleProg(save.role);
  const lv=LEVELS[mapSel]; if(!lv) return;
  $('map-lv-name').textContent=lv.name+'（'+role.name+'）';
  $('map-lv-goal').textContent=lv.goal;
  let st=''; for(let i=1;i<=10;i++){ const s2=prog.stars[LEVELS[i-1].id]||0; st+=(i<=prog.unlocked?(s2>0?'★':'☆'):'·'); if(i===5) st+='　'; }
  const pz=PUZZLE[lv.id]?'　· 含解密':'';
  $('map-stars').innerHTML='进度星章：'+st+'<br>本关：史实讲解 + 行军任务 + 战斗'+(pz?' + 口令解密':'');
}
$('btn-map-back').onclick=()=>{ buildRoleGrid(); showScreen('screen-role'); };

/* ---------------- 史实讲解卡 ---------------- */
/* 科普漫画：优先用 AI 连环画图（构建注入），没有则用代码绘制的 SVG 分镜 */
function setComic(wrapId,imgId,lvId){
  const w=$(wrapId); if(!w) return;
  const im=$(imgId);
  const old=w.querySelector('.comic-svg');
  if(old&&old.parentNode) old.parentNode.removeChild(old);
  const src=(typeof COMIC!=='undefined'&&COMIC[lvId])||'';
  if(src){
    if(im){ im.style.display='block'; im.src=src; }
    w.style.display='block'; return;
  }
  const svg=(typeof comicSVG==='function')?comicSVG(lvId):'';
  if(svg&&im){
    im.style.display='none';
    im.insertAdjacentHTML('afterend','<div class="comic-svg" style="display:block;">'+svg+'</div>');
    w.style.display='block';
  } else w.style.display='none';
}
let storyReplay=false,storyLevel=1;
function openStory(idx,replay){
  const st=STORY[idx+1]||STORY[1];
  storyLevel=idx; storyReplay=!!replay;
  $('story-time').textContent=st.time;
  $('story-title').textContent='【第'+CN_NUM[idx]+'关 · '+LEVELS[idx].name+'】'+st.title;
  setComic('story-comic','story-comic-img',LEVELS[idx].id);
  $('story-text').textContent=st.text;
  $('story-points').innerHTML=st.points.map(p=>'<li>'+p+'</li>').join('');
  $('btn-story-ok').textContent=replay?'知道了':'开始行动';
  $('ov-story').classList.add('active');
  if(!replay){ save.story[idx]=1; commitSave(); }
}
$('btn-story-ok').onclick=()=>{
  $('ov-story').classList.remove('active');
  if(!storyReplay){ beginLevel(); }
};

/* ---------------- 图鉴 ---------------- */
function openCodex(fromGame){
  const list=$('codex-list'); let html=''; let got=0,total=0;
  LEVELS.forEach(lv=>{
    const n=CODEX[lv.id]; total++;
    const has=save.codex.includes('n'+lv.id); if(has)got++;
    html+='<div class="codex-item'+(has?'':' locked')+'"><span class="lv">【'+lv.name+'】</span><h4>'+(has?n.title:'？？？ 未收集的历史笔记')+'</h4><p>'+(has?n.text:'在场景中找到发光的笔记本即可解锁。')+'</p></div>';
    const e=EXTRA[lv.id]; total++;
    const hasE=save.extras.includes('e'+lv.id); if(hasE)got++;
    html+='<div class="codex-item'+(hasE?'':' locked')+'"><span class="lv">【'+lv.name+' · 隐藏笔记】</span><h4>'+(hasE?'✦ '+e.title:'？？？ 隐藏历史小笔记')+'</h4><p>'+(hasE?e.text:'以「小小文书员」通关本关即可解锁。')+'</p></div>';
  });
  list.innerHTML=html;
  $('codex-count').textContent='已收集 '+got+' / '+total+' 条 · 记录让历史长久流传';
  $('ov-codex').classList.add('active');
}
$('btn-codex-ok').onclick=()=>$('ov-codex').classList.remove('active');
$('btn-diary').onclick=()=>{ if(G&&G.scene==='world') openCodex(true); else openCodex(false); };

/* ================================================================
   关卡启动
================================================================ */
function startLevel(idx){
  const lv=LEVELS[idx]; if(!lv) return;
  ['ov-result','ov-popup','ov-line','ov-choice','ov-pause','ov-codex','ov-puzzle','ov-help'].forEach(id=>$(id).classList.remove('active'));
  G={idx,lv,role:ROLES.find(r=>r.id===save.role)||ROLES[0],
     keys:{},touchMove:{x:0,y:0},taskIdx:0,failCount:0,sink:0,timer:lv.timer||0,
     gotCodex:false,over:false,paused:false,failing:false,
     popupOpen:false,lineOpen:false,choiceOpen:false,puzzleOpen:false,storyOpen:false,
     choiceDone:false,popupShown:false,flagsDone:false,wasInPatch:false,
     yaw:0,pitch:.34,walkT:0,dragOn:false,lastX:0,lastY:0,mx:innerWidth/2,my:innerHeight/2,
     scene:'world',phase:'march',hp:5,maxHp:5,inv:0,
     enemies:[],bolts:[],clues:[],comrades:[],kills:0,shootCd:0,
     roomItems:[],roomGot:[],gate:null,raf:false,
     puzzleAttempts:0,dials:[0,0,0],
     cinema:null,roleMeshes:[],patrols:[],roleMarks:[],roleState:null,roleEntry:null,sneak:null};
  showScreen('screen-game');
  $('hud-level').textContent='第'+CN_NUM[idx]+'关 · '+lv.name;
  $('hud-timer').style.display=lv.timer?'block':'none';
  if(lv.timer) $('hud-timer').textContent='⏱ '+lv.timer+' 秒';
  updateHpHud(); updateClueHud();
  setMusic('camp');
  openStory(idx,false);
}
function beginLevel(){
  if(G.idx===0){ buildRoom(); }
  else { enterWorld(); }
}

/* ================================================================
   室内开场：收拾行装
================================================================ */
function buildRoom(){
  G.scene='room'; G.phase='gather';
  if(!renderer){
    renderer=new THREE.WebGLRenderer({canvas,antialias:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<900?1.5:2));
  }
  renderer.setSize(innerWidth,innerHeight,false);
  scene=new THREE.Scene();
  scene.background=new THREE.Color(0x2A2118);
  camera3=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,200);
  scene.add(new THREE.HemisphereLight(0xFFE7C0,0x3A2A1A,.62));
  const lamp=new THREE.PointLight(0xFFC978,1.25,26); lamp.position.set(0,3.0,0); scene.add(lamp);
  const win=new THREE.DirectionalLight(0xAFC6DC,.42); win.position.set(-10,7,-7); scene.add(win);

  const wood=new THREE.MeshLambertMaterial({color:0x8A6440});
  const darkWood=new THREE.MeshLambertMaterial({color:0x5E432C});
  const wallMat=new THREE.MeshLambertMaterial({color:0xC9B896});

  // 地板（木板条）
  const floor=new THREE.Mesh(new THREE.BoxGeometry(18,.3,18),new THREE.MeshLambertMaterial({color:0x7A5738}));
  floor.position.y=-.15; scene.add(floor);
  for(let i=-8;i<=8;i+=2){
    const plank=new THREE.Mesh(new THREE.BoxGeometry(18,.04,.08),new THREE.MeshLambertMaterial({color:0x6A4A2E}));
    plank.position.set(0,.02,i); scene.add(plank);
  }
  // 墙
  const back=new THREE.Mesh(new THREE.BoxGeometry(18,4.2,.3),wallMat); back.position.set(0,2.1,-9); scene.add(back);
  const front=new THREE.Mesh(new THREE.BoxGeometry(18,4.2,.3),wallMat); front.position.set(0,2.1,9); scene.add(front);
  const left=new THREE.Mesh(new THREE.BoxGeometry(.3,4.2,18),wallMat); left.position.set(-9,2.1,0); scene.add(left);
  const right=new THREE.Mesh(new THREE.BoxGeometry(.3,4.2,18),wallMat); right.position.set(9,2.1,0); scene.add(right);
  const ceil=new THREE.Mesh(new THREE.BoxGeometry(18,.2,18),new THREE.MeshLambertMaterial({color:0x3E2E1E})); ceil.position.y=4.2; scene.add(ceil);
  // 房梁
  for(const z of [-4,2,7]){
    const beam=new THREE.Mesh(new THREE.BoxGeometry(18,.24,.24),darkWood); beam.position.set(0,3.9,z); scene.add(beam);
  }
  // 窗（左墙）
  const winGlass=new THREE.Mesh(new THREE.PlaneGeometry(2.4,1.7),new THREE.MeshBasicMaterial({color:0x9FBEDA}));
  winGlass.position.set(-8.82,2.4,-2); winGlass.rotation.y=Math.PI/2; scene.add(winGlass);
  for(const dy of [-.95,.95]){ const f=new THREE.Mesh(new THREE.BoxGeometry(.12,.12,2.6),darkWood); f.position.set(-8.8,2.4+dy,-2); scene.add(f); }
  for(const dz of [-1.25,1.25]){ const f=new THREE.Mesh(new THREE.BoxGeometry(.12,2.1,.12),darkWood); f.position.set(-8.8,2.4,-2+dz); scene.add(f); }
  const winLight=new THREE.PointLight(0xBFD8EE,.55,14); winLight.position.set(-7.6,2.6,-2); scene.add(winLight);

  // 床
  const bedFrame=new THREE.Mesh(new THREE.BoxGeometry(3.6,.42,2.2),darkWood); bedFrame.position.set(-4.7,.4,-4.6); scene.add(bedFrame);
  const mattress=new THREE.Mesh(new THREE.BoxGeometry(3.3,.28,1.95),new THREE.MeshLambertMaterial({color:0xD8CBB0})); mattress.position.set(-4.7,.75,-4.6); scene.add(mattress);
  const quilt=new THREE.Mesh(new THREE.BoxGeometry(2.0,.14,1.95),new THREE.MeshLambertMaterial({color:0xA6432F})); quilt.position.set(-4.4,.95,-4.6); scene.add(quilt);
  const pillow=new THREE.Mesh(new THREE.BoxGeometry(.7,.22,1.2),new THREE.MeshLambertMaterial({color:0xF2E8CE})); pillow.position.set(-6.0,1.0,-4.6); scene.add(pillow);
  // 桌 + 凳
  const tableTop=new THREE.Mesh(new THREE.BoxGeometry(2.6,.18,1.5),wood); tableTop.position.set(2.5,1.25,-2.2); scene.add(tableTop);
  for(const [lx,lz] of [[-1.1,-.6],[1.1,-.6],[-1.1,.6],[1.1,.6]]){
    const leg=new THREE.Mesh(new THREE.BoxGeometry(.14,1.25,.14),darkWood); leg.position.set(2.5+lx,.62,-2.2+lz); scene.add(leg);
  }
  const stool=new THREE.Mesh(new THREE.BoxGeometry(.9,.14,.9),wood); stool.position.set(1.0,.7,-.6); scene.add(stool);
  for(const [lx,lz] of [[-.34,-.34],[.34,-.34],[-.34,.34],[.34,.34]]){
    const leg=new THREE.Mesh(new THREE.BoxGeometry(.1,.7,.1),darkWood); leg.position.set(1.0+lx,.35,-.6+lz); scene.add(leg);
  }
  // 木箱
  const chest=new THREE.Mesh(new THREE.BoxGeometry(1.5,1.0,1.1),new THREE.MeshLambertMaterial({color:0x9A7448})); chest.position.set(-6.8,.5,.6); scene.add(chest);
  const chestTop=new THREE.Mesh(new THREE.BoxGeometry(1.6,.16,1.2),darkWood); chestTop.position.set(-6.8,1.05,.6); scene.add(chestTop);

  // 墙上海报（标语）
  const posterTex=makeTextTexture('打土豪  分田地','#B03A2E','#F3E6C8');
  if(posterTex){
    const poster=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.2),new THREE.MeshBasicMaterial({map:posterTex}));
    poster.position.set(0,2.5,-8.82); scene.add(poster);
  }
  // 红旗
  const flagPole=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,2.2,5),new THREE.MeshLambertMaterial({color:0x6B4B2A}));
  flagPole.position.set(7.2,2.2,-4); flagPole.rotation.z=Math.PI/2.4; scene.add(flagPole);
  const flag=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.95),new THREE.MeshLambertMaterial({color:0xB03A2E,side:THREE.DoubleSide}));
  flag.position.set(6.6,2.9,-4); scene.add(flag);

  // 门（后墙）
  const doorGrp=new THREE.Group();
  const doorPanel=new THREE.Mesh(new THREE.BoxGeometry(1.7,2.7,.14),new THREE.MeshLambertMaterial({color:0x6B4526}));
  doorPanel.position.set(0,1.35,0); doorGrp.add(doorPanel);
  const knob=new THREE.Mesh(new THREE.SphereGeometry(.08,8,6),new THREE.MeshLambertMaterial({color:0xC9A227}));
  knob.position.set(.6,1.3,.12); doorGrp.add(knob);
  const frameL=new THREE.Mesh(new THREE.BoxGeometry(.16,3.0,.24),darkWood); frameL.position.set(-.95,1.5,0); doorGrp.add(frameL);
  const frameR=frameL.clone(); frameR.position.x=.95; doorGrp.add(frameR);
  const frameT=new THREE.Mesh(new THREE.BoxGeometry(2.1,.18,.24),darkWood); frameT.position.set(0,3.0,0); doorGrp.add(frameT);
  doorGrp.position.set(0,0,-8.82); scene.add(doorGrp);
  G.door=doorGrp;

  // 桌上油灯
  const lampBase=new THREE.Mesh(new THREE.CylinderGeometry(.14,.18,.3,8),new THREE.MeshLambertMaterial({color:0x8A7B5C}));
  lampBase.position.set(3.2,1.42,-2.0); scene.add(lampBase);
  const flame=new THREE.Mesh(new THREE.ConeGeometry(.07,.22,6),new THREE.MeshBasicMaterial({color:0xFFCF6B}));
  flame.position.set(3.2,1.68,-2.0); scene.add(flame);
  const flameLight=new THREE.PointLight(0xFFB454,.85,7); flameLight.position.set(3.2,1.8,-2.0); scene.add(flameLight);

  // 待收拾的行装
  G.roomItems=[]; G.roomGot=[];
  ROOM_ITEMS.forEach((it,i)=>{
    const grp=new THREE.Group();
    const y=it.pos[1];
    let m;
    if(it.key==='bag'){ m=new THREE.Mesh(new THREE.BoxGeometry(.56,.6,.24),new THREE.MeshLambertMaterial({color:0x9A7B52})); }
    else if(it.key==='food'){ m=new THREE.Mesh(new THREE.CylinderGeometry(.24,.28,.5,7),new THREE.MeshLambertMaterial({color:0xD8CBB0})); }
    else if(it.key==='bottle'){ m=new THREE.Mesh(new THREE.CylinderGeometry(.16,.19,.44,8),new THREE.MeshLambertMaterial({color:0x7C8C6A})); }
    else { m=new THREE.Mesh(new THREE.BoxGeometry(.46,.14,.26),new THREE.MeshLambertMaterial({color:0xCDB27A})); }
    m.position.y=.28; grp.add(m);
    const halo=new THREE.Mesh(new THREE.TorusGeometry(.5,.045,6,16),new THREE.MeshBasicMaterial({color:0xFFD968}));
    halo.rotation.x=-Math.PI/2; halo.position.y=.06; grp.add(halo);
    grp.position.set(it.pos[0],y-.28,it.pos[2]); scene.add(grp);
    G.roomItems.push({key:it.key,name:it.name,hint:it.hint,grp,x:it.pos[0],z:it.pos[2],halo,got:false,ph:i*1.3});
  });

  /* 玩耍与日常互动物件 */
  G.playItems=[];
  ROOM_PLAYS.forEach((it,i)=>{
    const grp=new THREE.Group();
    let m;
    if(it.key==='jianzi'){ m=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),new THREE.MeshLambertMaterial({color:0xC9463A})); m.position.y=.14;
      const f=new THREE.Mesh(new THREE.ConeGeometry(.1,.22,6),new THREE.MeshLambertMaterial({color:0xE8DCC0})); f.position.y=.32; grp.add(f); }
    else if(it.key==='bucket'){ m=new THREE.Mesh(new THREE.CylinderGeometry(.24,.2,.34,8),new THREE.MeshLambertMaterial({color:0x6E5238})); m.position.y=.17;
      const pole=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1.1,5),new THREE.MeshLambertMaterial({color:0x8A6440})); pole.rotation.z=Math.PI/2.3; pole.position.set(.1,.6,0); grp.add(pole); }
    else { m=new THREE.Mesh(new THREE.BoxGeometry(.3,.02,.22),new THREE.MeshLambertMaterial({color:0xEFE3C4})); m.position.y=.1; }
    grp.add(m);
    const halo=new THREE.Mesh(new THREE.TorusGeometry(.5,.045,6,16),new THREE.MeshBasicMaterial({color:0x9FC46B}));
    halo.rotation.x=-Math.PI/2; halo.position.y=.06; grp.add(halo);
    grp.position.set(it.pos[0],it.pos[1]-.3,it.pos[2]); scene.add(grp);
    G.playItems.push({key:it.key,name:it.name,who:it.who,text:it.text,grp,halo,x:it.pos[0],z:it.pos[2],done:false,ph:i*1.5});
  });

  // 玩家
  player=buildRoleMesh(G.role);
  player.position.set(0,0,1.2); player.rotation.y=Math.PI; scene.add(player);
  playerShadow=new THREE.Mesh(new THREE.CircleGeometry(.55,12),new THREE.MeshBasicMaterial({color:0x2E2A1E,transparent:true,opacity:.3}));
  playerShadow.rotation.x=-Math.PI/2; playerShadow.position.y=.04; scene.add(playerShadow);

  G.yaw=0; G.pitch=.34;
  $('minimap-wrap').style.display='none';
  updatePhaseHud(); updateHpHud(); updateClueHud();
  $('act-1-text').textContent='收拾行装';
  $('act-2-text').textContent='还要收 4 件行装';
  $('act-clue').style.display='none';
  $('banner-text').textContent='收拾行装：把 4 件物品装进背包';
  $('banner-sub').textContent='　（0/4）';
  $('hud-timer').style.display='none';
  lastT=performance.now();
  if(!G.raf){ G.raf=true; requestAnimationFrame(loop); }
  toast('走到发光的物品旁，按 E 收进行装');
}

function makeTextTexture(text,color,bg){
  try{
    const c=document.createElement('canvas'); c.width=512; c.height=256;
    const ctx=c.getContext('2d'); if(!ctx) return null;
    ctx.fillStyle=bg; ctx.fillRect(0,0,512,256);
    ctx.strokeStyle=color; ctx.lineWidth=8; ctx.strokeRect(14,14,484,228);
    ctx.fillStyle=color; ctx.font='bold 92px "KaiTi","STKaiti",serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(text,256,132);
    return new THREE.CanvasTexture(c);
  }catch(e){ return null; }
}
