/* ================================================================
   《少年征途》 v3 · 游戏逻辑（二）世界 / NPC / 战斗 / 解密 / 循环
================================================================ */
LEVELS[1].timer=180;

/* ---------------- 进入室外世界 ---------------- */
function enterWorld(){
  G.scene='world'; G.phase='march';
  buildWorld();
  if(G.idx===0) G.taskIdx=1;
  // 泸定桥关：任务点必须落在桥面中线上
  if(G.lv.feature==='bridge'){
    taskMeshes.forEach(t=>{
      t.x=0;
      const y=terrainH(0,t.z);
      t.ring.position.set(0,y+.12,t.z);
      if(t.npc) t.npc.position.x=0;
      if(t.mark) t.mark.position.x=0;
    });
  }
  G.clues=[]; G.comrades=[]; G.enemies=[]; G.bolts=[];
  spawnComrades(); spawnClues(); spawnGate(); spawnRoadEvents();
  $('minimap-wrap').style.display='flex';
  $('act-clue').style.display=PUZZLE[G.lv.id]?'flex':'none';
  $('act-clue').classList.remove('pulse');
  $('hud-timer').style.display=G.lv.timer?'block':'none';
  updateTaskVisuals(); updatePhaseHud(); updateHpHud(); updateClueHud();
  G.yaw=0; G.pitch=.34;
  lastT=performance.now();
  setMusic('march');
  if(!G.raf){ G.raf=true; requestAnimationFrame(loop); }
  const intro=G.idx===0?'于都河畔，队伍整装待发，土路一直伸向湘江。':G.lv.goal;
  showLine(G.role.name,intro,()=>{
    playCinema(CINEMA[G.lv.id],()=>{
      goalFlash('任务：'+curTaskText());
      toast('按 E 与金圈处的人或物互动',2800);
    });
  });
}

function curTaskText(){
  if(!G) return '—';
  if(G.phase==='sneak') return '穿过封锁线';
  if(G.phase==='role') return ROLE_TASK[G.role.id].name;
  if(G.phase==='puzzle') return '前往路口报出口令';
  const t=G.lv.tasks[G.taskIdx];
  return t||'前往目的地';
}

/* ---------------- 战友 NPC ---------------- */
function spawnComrades(){
  const talks=COMRADES[G.lv.id]||COMRADES[1];
  const spots=[[26,7],[2,-7.5],[-18,6.5]];
  talks.forEach((t,i)=>{
    const z=spots[i][0], x=pathX(z)+spots[i][1];
    const g=addNPC(x,z,0x5B6B7E);
    g.rotation.y=Math.PI;
    const mark=new THREE.Mesh(new THREE.ConeGeometry(.17,.36,4),new THREE.MeshBasicMaterial({color:0xE8C45C}));
    mark.position.y=2.55; g.add(mark);
    G.comrades.push({who:t.who,text:t.text,mesh:g,mark,x,z,talked:false,ph:i*2.1});
  });
}

/* ---------------- 赶路日常小事 ---------------- */
function spawnRoadEvents(){
  G.roadEvents=[];
  const evs=ROAD_EVENTS[G.lv.id]||[];
  evs.forEach((e,i)=>{
    const z=e.z, x=pathX(z)+e.off;
    const g=addNPC(x,z,0x7E8C9C);
    g.rotation.y=Math.PI;
    const mark=new THREE.Mesh(new THREE.ConeGeometry(.15,.32,4),new THREE.MeshBasicMaterial({color:0x9FC46B}));
    mark.position.y=2.5; g.add(mark);
    G.roadEvents.push({who:e.who,text:e.text,heal:!!e.heal,game:!!e.game,gdesc:e.gdesc||'',mesh:g,mark,x,z,done:false,ph:i*1.6});
  });
}
function nearRoadEvent(){
  let best=null,bd=3.4;
  (G.roadEvents||[]).forEach(e=>{ if(e.done) return; const d=dist2(e.x,e.z); if(d<bd){bd=d;best=e;} });
  return best;
}
function talkRoadEvent(e){
  if(e.game){
    startMiniGame(e.who,e.gdesc||'看准时机按空格（或点「动手」），让指针停在红心——和战友比一比，3 轮定胜负！',(score)=>{
      e.done=true; e.mark.visible=false;
      const good=score>=180;
      showLine(e.who,e.text+(good?'你的成绩让战友们直为你鼓掌！（得分 '+score+'）':'玩了一会儿，脚步都轻快了。（得分 '+score+'）'),()=>{
        if(e.heal&&G.hp<G.maxHp){ G.hp++; updateHpHud(); toast('歇了歇脚，生命 +1'); }
        else toast('路上小事 · 完成',1800);
      });
    });
    return;
  }
  showLine(e.who,e.text,()=>{
    e.done=true; e.mark.visible=false;
    if(e.heal&&G.hp<G.maxHp){ G.hp++; updateHpHud(); toast('歇了歇脚，生命 +1'); }
  });
}

/* ---------------- 线索碑 ---------------- */
function spawnClues(){
  const p=PUZZLE[G.lv.id]; if(!p) return;
  const spots=[[28,-6],[2,6.5],[-20,-6.5]];
  p.clues.forEach((text,i)=>{
    const z=spots[i][0], x=pathX(z)+spots[i][1];
    const g=new THREE.Group();
    const base=new THREE.Mesh(new THREE.BoxGeometry(1.0,.22,.7),pmat(0x8A8274)); base.position.y=.11; g.add(base);
    const stone=new THREE.Mesh(new THREE.BoxGeometry(.8,1.5,.24),pmat(0xA9A296)); stone.position.y=.95; stone.rotation.y=.18; g.add(stone);
    const rune=new THREE.Mesh(new THREE.PlaneGeometry(.44,.44),new THREE.MeshBasicMaterial({color:0xFFD968}));
    rune.position.set(0,1.15,.14); rune.rotation.y=.18; g.add(rune);
    const plateTex=makeTextTexture('线索'+CN_NUM[i],'#8E2C22','#EFE3C4');
    if(plateTex){
      const plate=new THREE.Mesh(new THREE.PlaneGeometry(.72,.36),new THREE.MeshBasicMaterial({map:plateTex}));
      plate.position.set(0,1.62,.14); plate.rotation.y=.18; g.add(plate);
    }
    const halo=new THREE.Mesh(new THREE.TorusGeometry(.72,.04,6,18),new THREE.MeshBasicMaterial({color:0xFFD968}));
    halo.rotation.x=-Math.PI/2; halo.position.y=.06; g.add(halo);
    g.position.set(x,terrainH(x,z),z); scene.add(g);
    G.clues.push({idx:i,text,mesh:g,rune,halo,x,z,got:false,ph:i*1.7});
  });
}

/* ---------------- 路口 / 关口 ---------------- */
function spawnGate(){
  const p=PUZZLE[G.lv.id]; if(!p) return;
  const z=G.lv.feature==='bridge'?-34:-37;
  const x=G.lv.feature==='bridge'?0:pathX(z);
  const g=new THREE.Group();
  const postL=new THREE.Mesh(new THREE.BoxGeometry(.34,3.2,.34),pmat(0x6B4B2A)); postL.position.set(-1.5,1.6,0); g.add(postL);
  const postR=postL.clone(); postR.position.x=1.5; g.add(postR);
  const lintel=new THREE.Mesh(new THREE.BoxGeometry(3.6,.34,.34),pmat(0x6B4B2A)); lintel.position.y=3.25; g.add(lintel);
  const door=new THREE.Mesh(new THREE.BoxGeometry(2.6,2.6,.18),pmat(0x8A6A48)); door.position.y=1.35; g.add(door);
  const lock=new THREE.Mesh(new THREE.BoxGeometry(.44,.44,.2),pmat(0xC9A227)); lock.position.set(0,1.35,.16); g.add(lock);
  const glow=new THREE.Mesh(new THREE.TorusGeometry(.9,.06,6,20),new THREE.MeshBasicMaterial({color:0xFFD968}));
  glow.position.set(0,1.35,.3); g.add(glow);
  g.position.set(x,terrainH(x,z),z); scene.add(g);
  G.gate={x,z,mesh:g,glow};
}

/* ---------------- 任务视觉 ---------------- */
function updateTaskVisuals(){
  taskMeshes.forEach((t,i)=>{
    const cur=i===G.taskIdx,done=i<G.taskIdx;
    t.ring.material.color.setHex(done?0x8FA36B:(cur?0xC9A227:0x77694A));
    t.mark.visible=cur;
    t.ring.scale.setScalar(cur?1+Math.sin(performance.now()/300)*.12:1);
  });
  const txt=curTaskText();
  $('act-1-text').textContent=txt;
  const n=taskMeshes.length;
  $('act-2-text').textContent=G.taskIdx+1<n?('下一项：'+G.lv.tasks[G.taskIdx+1]):'接下来：穿越封锁线';
  $('banner-text').textContent=txt;
  $('banner-sub').textContent='　（'+(G.taskIdx+1)+'/'+n+'）';
}

/* ---------------- 交互 ---------------- */
function dist2(x,z){ return Math.hypot(player.position.x-x,player.position.z-z); }
function nearClue(){
  let best=null,bd=6.5;
  G.clues.forEach(c=>{ if(c.got) return; const d=dist2(c.x,c.z); if(d<bd){bd=d;best=c;} });
  return best;
}
function nearComrade(){
  let best=null,bd=4.2;
  G.comrades.forEach(c=>{ const d=dist2(c.x,c.z); if(d<bd){bd=d;best=c;} });
  return best;
}
function nearGate(){ return G.gate&&dist2(G.gate.x,G.gate.z)<3.6; }
function nearTask(){
  if(!G||G.over||G.phase!=='march') return false;
  const t=taskMeshes[G.taskIdx]; if(!t) return false;
  return dist2(t.x,t.z)<3.2;
}
function hintForPhase(){
  if(G.phase==='sneak') return '绕开敌人的视野锥，贴草垛隐蔽，摸到红旗处按 E';
  if(G.phase==='role') return hintRole();
  if(G.phase==='puzzle') return '到发光的路口按 E 报出口令';
  return '先走到金圈处（当前：'+curTaskText()+'）';
}

function tryInteract(){
  if(!G||G.paused||G.over||G.popupOpen||G.lineOpen||G.choiceOpen||G.puzzleOpen) return;
  if(G.scene==='room'){ roomInteract(); return; }
  if(G.phase==='puzzle'&&nearGate()){ openPuzzle(); return; }
  const c=nearClue(); if(c){ readClue(c); return; }
  if(G.phase==='role'){ roleInteract(); return; }
  if(G.phase==='sneak'){ if(nearSneakGoal()) sneakArrive(); else toast(hintForPhase()); return; }
  if(G.phase==='march'){
    const re=nearRoadEvent();
    if(re){ talkRoadEvent(re); return; }
    if(nearTask()){ doTask(); return; }
  }
  const cm=nearComrade(); if(cm){ talkComrade(cm); return; }
  // 笔记本
  if(collectMesh&&!G.gotCodex&&dist2(collectMesh.position.x,collectMesh.position.z)<2.4){
    pickCodex(); return;
  }
  toast(hintForPhase());
}

function doTask(){
  const lv=G.lv,i=G.taskIdx;
  const lines=(DIALOGUES[G.role.id]&&DIALOGUES[G.role.id][lv.id])||[];
  showLine(G.role.name,lines[i]||'（任务进行中……）',()=>{
    G.taskIdx++; beep(760,.15);
    if(lv.choice&&i===1&&!G.choiceDone){ G.choiceDone=true; showChoice(); return; }
    if(lv.feature==='marsh'&&G.taskIdx===2&&!G.flagsDone){
      G.flagsDone=true;
      G.patches.forEach(p=>{ const f=addFlag3D(p[0]+.6,p[1],1.6); patchFlags.push(f); });
      toast('危险区已标记！沿着小红旗绕行泥潭');
    }
    if(!G.popupShown&&POPUPS[lv.id]){
      G.popupShown=true;
      if(!save.read['p'+lv.id]){ save.read['p'+lv.id]=1; commitSave(); }
      showPopup(POPUPS[lv.id],()=>afterTaskAdvance());
      return;
    }
    afterTaskAdvance();
  });
}
function afterTaskAdvance(){
  if(G.taskIdx>=taskMeshes.length){ startRoleTask(); return; }
  updateTaskVisuals(); goalFlash('任务：'+curTaskText());
}

function talkComrade(cm){
  showLine(cm.who,cm.text,()=>{
    if(!cm.talked){
      cm.talked=true; cm.mark.visible=false;
      if(G.hp<G.maxHp){ G.hp++; updateHpHud(); toast('战友递来一壶水，生命 +1'); }
    }
  });
}
function readClue(c){
  showLine('线索碑 · 第'+CN_NUM[c.idx]+'位数字',c.text,()=>{
    c.got=true; c.rune.visible=false; c.halo.material.color.setHex(0x8FA36B);
    updateClueHud(); beep(900,.14,'triangle');
    toast('第'+CN_NUM[c.idx]+'位数字记下了（线索 '+(G.clues.filter(x=>x.got).length)+'/'+G.clues.length+'）');
  });
}
function pickCodex(){
  if(!collectMesh||G.gotCodex) return;
  G.gotCodex=true;
  if(!save.codex.includes('n'+G.lv.id)) save.codex.push('n'+G.lv.id);
  commitSave(); collectMesh.visible=false;
  beep(980,.25,'triangle'); toast('✦ 收集到历史笔记「'+CODEX[G.lv.id].title+'」，已存入图鉴');
}

function showLine(name,text,cb){
  G.lineOpen=true;
  $('line-name').textContent=name; $('line-text').textContent=uiText(text);
  $('ov-line').classList.add('active');
  $('btn-line-ok').onclick=()=>{ $('ov-line').classList.remove('active'); G.lineOpen=false; if(cb)cb(); };
}
function showPopup(p,cb){
  G.popupOpen=true; beep(520,.2,'triangle');
  $('popup-title').textContent=p.title; $('popup-text').textContent=uiText(p.text);
  $('ov-popup').classList.add('active');
  $('btn-popup-ok').onclick=()=>{ $('ov-popup').classList.remove('active'); G.popupOpen=false; if(cb)cb(); };
}
function showChoice(){
  G.choiceOpen=true;
  $('choice-a').textContent='先去照看伤员 / 战友（稳妥行事）';
  $('choice-b').textContent='先去警戒位站岗（任务优先）';
  $('ov-choice').classList.add('active');
  const done=()=>{ $('ov-choice').classList.remove('active'); G.choiceOpen=false; toast('无论先做什么，队伍都记住了你的担当'); afterTaskAdvance(); };
  $('choice-a').onclick=done; $('choice-b').onclick=done;
}

/* ================================================================
   历史影片（镜头推进 + 字幕 + 语音旁白）
================================================================ */
function playCinema(shots,cb){
  if(!shots||!shots.length){ if(cb)cb(); return; }
  G.cinema={shots,i:0,t:0,cb,walkZ:player?player.position.z:46};
  $('screen-game').classList.add('cinema');
  setComic('cine-comic','cine-comic-img',G.lv.id);
  startCineCast();
  startCineShot();
}
/* 行军队伍：影片里身边一起走的战友 */
function startCineCast(){
  G.cineCast=[];
  const offs=[[-1.9,1.4],[2.0,-1.2],[-2.6,-3.4],[2.4,-5.0]];
  offs.forEach((o,i)=>{
    const g=addNPC(pathX((G.cinema.walkZ)+o[1])+o[0],(G.cinema.walkZ)+o[1],0x7E8C9C);
    g.scale.setScalar(.92+i*.02);
    G.cineCast.push({g,ox:o[0],oz:o[1],ph:i*1.9});
  });
}
function tickCineCast(){
  if(!G.cineCast||!G.cinema) return;
  const wz=G.cinema.walkZ;
  G.cineCast.forEach(c=>{
    const z=wz+c.oz, x=pathX(z)+c.ox;
    c.g.position.set(x,terrainH(x,z)+Math.abs(Math.sin((G.walkT||0)*.7+c.ph))*.05,z);
    c.g.rotation.y=Math.PI;
  });
}
function startCineShot(){
  const c=G.cinema,s=c.shots[c.i];
  c.t=0; $('cine-sub').textContent=s.line;
  speak(s.line);
}
function cineCamPos(z,ox,oh){ return new THREE.Vector3(pathX(z)+ox,Math.max(terrainH(z),0)+oh,z); }
function tickCinema(dt){
  const c=G.cinema; if(!c) return;
  const s=c.shots[c.i]; c.t+=dt;
  // 人物随剧情向前行军（走到第一个任务点前停住，衔接关内操作）
  if(player){
    if(c.walkZ>35.5) c.walkZ=Math.max(35.5,c.walkZ-dt*1.4);
    const py=terrainH(pathX(c.walkZ),c.walkZ);
    player.position.set(pathX(c.walkZ),py,c.walkZ);
    player.rotation.y=Math.PI;
    G.walkT=(G.walkT||0)+dt*6.2;
    const sw=Math.sin(G.walkT)*.52;
    if(player.userData.legL){
      player.userData.legL.rotation.x=sw; player.userData.legR.rotation.x=-sw;
      player.userData.armL.rotation.x=-sw*.6; player.userData.armR.rotation.x=sw*.6;
    }
    if(playerShadow) playerShadow.position.set(player.position.x,py+.04,c.walkZ);
  }
  tickCineCast();
  // 相机：跟在人物侧后方，随镜头缓缓换侧，看清"队伍在路上走"
  const px=player?player.position.x:pathX(c.walkZ);
  const pz=player?player.position.z:c.walkZ;
  const py=player?player.position.y:terrainH(px,pz);
  const side=(s.ox<0?-1:1);
  const sway=Math.sin(c.t*.5+(s.ox||0)*.05)*1.3;
  const back=6.0+(s.oh>12?2.0:0);
  const cx=px+side*(2.1+sway), cz=pz+back;
  const cy=Math.max(terrainH(cx,cz)+1.5,py+3.0+(s.oh-11)*.16);
  camera3.position.set(cx,cy,cz);
  const ahead=c.walkZ-10;
  camera3.lookAt(pathX(ahead)+side*.5,py+1.35,ahead);
  clouds.forEach(cl=>{ cl.position.x+=cl.userData.drift*dt; if(cl.position.x>120)cl.position.x=-120; });
  if(c.t>=s.dur){
    c.i++;
    if(c.i>=c.shots.length) endCinema();
      else startCineShot();
  }
}
function endCinema(){
  const cb=G&&G.cinema&&G.cinema.cb;
  if(G&&G.cineCast){ G.cineCast.forEach(c=>{ if(c.g&&c.g.parent) scene.remove(c.g); }); G.cineCast=null; }
  if(!G) return;
  G.cinema=null;
  $('screen-game').classList.remove('cinema');
  $('cine-comic').style.display='none';
  $('cine-sub').textContent='—';
  stopSpeak();
  if(cb) cb();
}
$('btn-cine-skip').onclick=()=>{ if(G&&G.cinema) endCinema(); };

/* ================================================================
   岗位任务（每角色专属玩法）
================================================================ */
function roleHalo(color){ return new THREE.Mesh(new THREE.TorusGeometry(.7,.05,6,18),new THREE.MeshBasicMaterial({color:color||0xFFD968})); }
/* 敌人视野锥（跟守卫一起旋转，被发现时变红） */
function visionCone(range,half,color){
  const geo=new THREE.CircleGeometry(range,24,-half,half*2);
  geo.rotateX(-Math.PI/2);
  const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:color||0xFFD24A,transparent:true,opacity:.14,side:THREE.DoubleSide,depthWrite:false}));
  m.rotation.y=-Math.PI/2;   // 扇形 +x 对齐模型前方 +z
  m.position.y=.08;
  return m;
}
/* 掩体：草垛 / 石堆，靠近即隐蔽 */
function addCover(x,z,kind){
  const y=terrainH(x,z);
  const g=new THREE.Group(); g.position.set(x,y,z);
  if(kind==='plank'){
    for(let i=0;i<3;i++){
      const bd=new THREE.Mesh(new THREE.BoxGeometry(1.7,.16,.42),pmat(i%2?0x8A6A48:0x9A7B52));
      bd.position.set(0,.2+i*.19,(i-1)*.34); bd.rotation.y=(i-1)*.12; g.add(bd);
    }
    const pile=new THREE.Mesh(new THREE.BoxGeometry(1.5,.3,.5),pmat(0x7A5B3A)); pile.position.y=.72; g.add(pile);
  }else if(kind==='rock'){
    const r1=new THREE.Mesh(new THREE.DodecahedronGeometry(1.0,0),pmat(0x9A948A)); r1.position.y=.68; r1.rotation.set(.4,.8,.2); g.add(r1);
    const r2=new THREE.Mesh(new THREE.DodecahedronGeometry(.6,0),pmat(0x8A857C)); r2.position.set(1.0,.38,.4); g.add(r2);
  }else{
    const b=new THREE.Mesh(new THREE.CylinderGeometry(.95,1.05,.95,8),pmat(0xC9AE6E)); b.position.y=.48; g.add(b);
    const t=new THREE.Mesh(new THREE.ConeGeometry(1.08,1.15,8),pmat(0xD6BC7C)); t.position.y=1.5; g.add(t);
  }
  g.rotation.y=Math.random()*3;
  scene.add(g);
  return g;
}
function roleMarkMesh(x,z,color){
  const y=terrainH(x,z);
  const h=roleHalo(color); h.rotation.x=-Math.PI/2; h.position.set(x,y+.08,z); scene.add(h);
  const cone=new THREE.Mesh(new THREE.ConeGeometry(.16,.4,4),new THREE.MeshBasicMaterial({color:0xE8C45C}));
  cone.position.set(x,y+2.4,z); scene.add(cone);
  G.roleMeshes.push(h,cone);
  return {halo:h,cone};
}
function hintRole(){
  switch(G.role.id){
    case 'txy': return (G.roleState&&G.roleState.stage===1)
      ? '把回执带回后方指挥所，路上还是那几道巡逻线'
      : '借草垛石堆隐蔽，绕开敌人视野锥，到最远的前沿接应点';
    case 'wsy': return '走到伤员旁，连续按 E 包扎';
    case 'shy': return '站上号角台，连续按 E 吹号';
    case 'csy': return '先收集食材，再到灶台按 E 煮饭';
    case 'zcb': return '登上瞭望点按 E 侦察';
    default: return '在记录台连续按 E 写记录';
  }
}
function startRoleTask(){
  G.phase='role'; G.roleMeshes=[]; G.patrols=[]; G.roleMarks=[];
  updatePhaseHud(); crosshairOn(false);
  $('act-clue').classList.remove('pulse');
  G.roleEntry={x:player.position.x,z:player.position.z};
  const kind=G.role.id;
  if(kind==='txy') setupTx();
  else if(kind==='wsy') setupWsy();
  else if(kind==='shy') setupShy();
  else if(kind==='csy') setupCsy();
  else if(kind==='zcb') setupZcb();
  else setupWsw();
  updateRoleHud();
  showLine(G.role.name,ROLE_TASK[kind].intro(G.lv),()=>{ goalFlash('岗位任务：'+ROLE_TASK[kind].name+' — '+hintRole()); });
}
function setupTx(){
  const bridge=G.lv.feature==='bridge';
  const gz=bridge?-24:-48, gx=bridge?0:pathX(gz);   // 前沿接应点在最远端
  const npc=addNPC(gx,gz,0x5B6B7E); npc.rotation.y=Math.PI; G.roleMeshes.push(npc);
  const m=roleMarkMesh(gx,gz); m.halo.position.y=(bridge?.55:terrainH(gx,gz))+.08;
  // 后方指挥所（回执要送回这里）：一开始隐藏
  const bz=bridge?35:44, bx=bridge?0:pathX(bz);
  const backNpc=addNPC(bx,bz,0x5B6B7E); backNpc.visible=false; G.roleMeshes.push(backNpc);
  const bm=roleMarkMesh(bx,bz,'#7FB4D8');
  bm.halo.visible=false; bm.cone.visible=false;
  G.roleState={deliver:{x:gx,z:gz,got:false},back:{x:bx,z:bz,mark:bm,npc:backNpc},
    covers:[],hidden:false,spot:0,stage:0};
  G.roleMarks.push({x:gx,z:gz,color:'#9B6FB8'});
  const mkPatrol=(o)=>{
    const g=buildEnemyMesh(o.officer?'officer':'soldier');
    const cone=visionCone(o.range||8,o.half||.68);
    g.add(cone);
    const onBridge=bridge&&Math.abs(o.x0)<3;
    g.position.set(o.x0,onBridge?.42:terrainH(o.x0,o.z0),o.z0);
    g.rotation.y=o.axis==='z'?0:Math.PI/2;
    scene.add(g);
    G.patrols.push({mesh:g,cone,x1:o.x1,x2:o.x2,z1:o.z1,z2:o.z2,z:o.z0,dir:1,
      speed:o.speed,axis:o.axis,range:o.range||8,half:o.half||.68,facing:g.rotation.y});
    G.roleMeshes.push(g);
  };
  if(bridge){
    mkPatrol({axis:'z',x0:0,z0:-5,x1:0,x2:0,z1:-1,z2:-11,speed:1.2,range:5.6,half:.52});
    mkPatrol({axis:'z',x0:0,z0:-16,x1:0,x2:0,z1:-13,z2:-22,speed:1.4,range:5.6,half:.52,officer:true});
  }else{
    const z1=-4,z2=-20,z3=-34;
    mkPatrol({axis:'x',x0:pathX(z1)-9,x1:pathX(z1)-10,x2:pathX(z1)+10,z0:z1,speed:1.5,range:8,half:.7});
    mkPatrol({axis:'x',x0:pathX(z2)+9,x1:pathX(z2)-10,x2:pathX(z2)+10,z0:z2,speed:1.8,range:8.5,half:.7});
    mkPatrol({axis:'x',x0:pathX(z3)-9,x1:pathX(z3)-10,x2:pathX(z3)+10,z0:z3,speed:1.55,range:8,half:.7,officer:true});
  }
  // 沿途掩体：贴到草垛 / 石堆旁边就不会被发现
  const coverSpots=bridge?[[1.0,-4],[-1.0,-12],[0,-21]]:[[-4.6,-10],[4.6,-15],[-5.2,-27],[4.8,-39],[0.6,-31]];
  coverSpots.forEach((c,i)=>{
    const x=bridge?c[0]:pathX(c[1])+c[0], z=c[1];
    const g=addCover(x,z,bridge?'plank':(i%2?'rock':'hay'));
    G.roleState.covers.push({x,z,r:bridge?.75:2.0});
    G.roleMeshes.push(g);
  });
}
/* 岗位任务的目标区：从玩家当前位置往前铺开，避免目标落在身后找不到 */
function roleZone(){
  const bridge=G.lv.feature==='bridge';
  const pz=player.position.z;
  const z0=bridge?-8:Math.max(-38,Math.min(20,pz-10));
  const z1=bridge?-44:-46;
  return {bridge,z0,z1,at:(f)=>z0+(z1-z0)*f};
}
function setupWsy(){
  const Z=roleZone(), bridge=Z.bridge;
  const spots=bridge?[[0,Z.at(.22)],[0,Z.at(.72)]]
    :[[pathX(Z.at(.25))+6,Z.at(.25)],[pathX(Z.at(.72))-6,Z.at(.72)]];
  G.roleState={list:[]};
  spots.forEach((s,i)=>{
    const x=s[0],z=s[1],y=bridge?.2:terrainH(x,z);
    const g=new THREE.Group();
    const body=new THREE.Mesh(new THREE.CylinderGeometry(.3,.34,1.0,7),pmat(0x7E8C9C)); body.rotation.z=Math.PI/2; body.position.y=.34; g.add(body);
    const head=new THREE.Mesh(new THREE.SphereGeometry(.24,8,6),pmat(0xF0CBA5)); head.position.set(.62,.34,0); g.add(head);
    const cap=new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,.09,8),pmat(0x7E8C9C)); cap.rotation.z=Math.PI/2; cap.position.set(.62,.5,0); g.add(cap);
    const arm=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.5,5),pmat(0x7E8C9C)); arm.rotation.z=Math.PI/2; arm.position.set(.1,.5,.3); g.add(arm);
    g.position.set(x,y,z); g.rotation.y=i*1.1; scene.add(g);
    const cross=new THREE.Mesh(new THREE.ConeGeometry(.15,.36,4),new THREE.MeshBasicMaterial({color:0xE05A4E}));
    cross.position.set(x,y+1.5,z); cross.rotation.x=Math.PI; scene.add(cross);
    const halo=roleHalo(0xE05A4E); halo.rotation.x=-Math.PI/2; halo.position.set(x,y+.08,z); scene.add(halo);
    G.roleMeshes.push(g,cross,halo);
    G.roleState.list.push({x,z,grp:g,cross,halo,press:0,need:5,done:false,ph:i*2});
    G.roleMarks.push({x,z,color:'#E05A4E'});
  });
}
function setupShy(){
  const Z=roleZone(), bridge=Z.bridge;
  const z=Z.at(.55), x=bridge?0:pathX(z)+2.5;
  const y=terrainH(x,z);
  const g=new THREE.Group(); g.position.set(x,y,z);
  const plat=new THREE.Mesh(new THREE.BoxGeometry(2.0,.3,2.0),pmat(0x8A6A48)); plat.position.y=.5; g.add(plat);
  const leg1=new THREE.Mesh(new THREE.BoxGeometry(.22,.5,.22),pmat(0x6B4B2A)); leg1.position.set(-.7,.25,-.7); g.add(leg1);
  const leg2=leg1.clone(); leg2.position.x=.7; g.add(leg2);
  const leg3=leg1.clone(); leg3.position.z=.7; g.add(leg3);
  const leg4=leg1.clone(); leg4.position.set(.7,.25,.7); g.add(leg4);
  const horn=new THREE.Mesh(new THREE.ConeGeometry(.2,.9,7),pmat(0xC9A227)); horn.rotation.z=-Math.PI/2.6; horn.position.set(.4,1.35,0); g.add(horn);
  scene.add(g); G.roleMeshes.push(g);
  const glow=new THREE.Mesh(new THREE.TorusGeometry(.9,.05,6,18),new THREE.MeshBasicMaterial({color:0xFFD968}));
  glow.position.set(x,y+1.2,z); scene.add(glow); G.roleMeshes.push(glow);
  G.roleState={meter:0,need:12,x,z,glow};
  G.roleMarks.push({x,z,color:'#C9A227'});
}
function setupCsy(){
  const Z=roleZone(), bridge=Z.bridge;
  // 食材铺在玩家前方、离路不远的显眼处，并竖一根绿色光柱，远远就能看见
  const spots=bridge?[[0,Z.at(.2)],[0,Z.at(.5)]]
    :[[pathX(Z.at(.16))+4.2,Z.at(.16)],[pathX(Z.at(.42))-4.2,Z.at(.42)],[pathX(Z.at(.68))+4.2,Z.at(.68)]];
  G.roleState={foods:[],pot:null,cooked:0,need:4};
  spots.forEach((s,i)=>{
    const x=s[0],z=s[1],y=terrainH(x,z);
    const g=new THREE.Group();
    const basket=new THREE.Mesh(new THREE.CylinderGeometry(.34,.26,.3,7),pmat(0x9A7B52)); basket.position.y=.15; g.add(basket);
    const veg=new THREE.Mesh(new THREE.IcosahedronGeometry(.18,0),pmat(i%2?0x7C9C5E:0xC9A24E)); veg.position.y=.4; g.add(veg);
    g.position.set(x,y,z); scene.add(g);
    const halo=roleHalo(); halo.rotation.x=-Math.PI/2; halo.position.set(x,y+.08,z); scene.add(halo);
    const beam=lightBeam(x,y,z,0x7CC46E); G.roleMeshes.push(beam);
    G.roleMeshes.push(g,halo);
    G.roleState.foods.push({x,z,grp:g,halo,got:false,ph:i*1.4});
    G.roleMarks.push({x,z,color:'#7CA24E'});
  });
  const pz=Z.at(.92),px=bridge?0:pathX(pz);
  const fire=addCampfire(px,pz); G.roleMeshes.push(fire);
  const potM=new THREE.Mesh(new THREE.CylinderGeometry(.42,.36,.3,9),pmat(0x3E3E3C));
  potM.position.set(px,terrainH(px,pz)+1.0,pz); scene.add(potM); G.roleMeshes.push(potM);
  const m=roleMarkMesh(px,pz);
  G.roleMeshes.push(lightBeam(px,terrainH(px,pz),pz,0xE8C45C));
  G.roleState.pot={x:px,z:pz};
  G.roleMarks.push({x:px,z:pz,color:'#C9A227'});
}
/* 可远处看见的柔光柱（食材绿 / 灶台金），帮助找目标 */
function lightBeam(x,y,z,color){
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.30,.44,4.2,8,1,true),
    new THREE.MeshBasicMaterial({color,transparent:true,opacity:.20,side:THREE.DoubleSide,depthWrite:false}));
  beam.position.set(x,y+2.1,z); scene.add(beam);
  return beam;
}
function setupZcb(){
  const Z=roleZone(), bridge=Z.bridge;
  const z=Z.at(.6), x=bridge?0:pathX(z)+8;
  const y=terrainH(x,z);
  const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(1.3,0),pmat(0x9A948A));
  rock.position.set(x,y+.9,z); rock.rotation.set(.3,Math.random()*3,.15); scene.add(rock);
  const rock2=new THREE.Mesh(new THREE.DodecahedronGeometry(.8,0),pmat(0x8A857C));
  rock2.position.set(x+.9,y+.4,z+.5); scene.add(rock2);
  scene.add(rock2); G.roleMeshes.push(rock,rock2);
  const flag=addFlag3D(x,z,3.0); G.roleMeshes.push(flag);
  const halo=roleHalo(); halo.rotation.x=-Math.PI/2; halo.position.set(x,y+.08,z); scene.add(halo); G.roleMeshes.push(halo);
  G.roleState={x,z,done:false};
  G.roleMarks.push({x,z,color:'#5E86C4'});
}
function setupWsw(){
  const Z=roleZone(), bridge=Z.bridge;
  const z=Z.at(.78), x=bridge?0:pathX(z)-2.5;
  const y=terrainH(x,z);
  const g=new THREE.Group(); g.position.set(x,y,z);
  const stone=new THREE.Mesh(new THREE.BoxGeometry(1.4,1.0,1.0),pmat(0xA9A296)); stone.position.y=.5; g.add(stone);
  const book=new THREE.Mesh(new THREE.BoxGeometry(.5,.08,.36),pmat(0xC9B98F)); book.position.set(0,1.06,0); g.add(book);
  const pen=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.3,5),pmat(0x2E2620)); pen.rotation.z=1.1; pen.position.set(.22,1.12,0); g.add(pen);
  scene.add(g); G.roleMeshes.push(g);
  const halo=roleHalo(); halo.rotation.x=-Math.PI/2; halo.position.set(x,y+.08,z); scene.add(halo); G.roleMeshes.push(halo);
  G.roleState={x,z,w:0,need:4};
  G.roleMarks.push({x,z,color:'#9B8A5E'});
}
function roleInteract(){
  const k=G.role.id,st=G.roleState;
  if(k==='txy'){
    if(st.stage===0){
      if(dist2(st.deliver.x,st.deliver.z)<3.2){
        st.stage=1; st.deliver.got=true;
        const i=G.roleMarks.findIndex(m=>m.color==='#9B6FB8'); if(i>=0)G.roleMarks.splice(i,1);
        G.roleMarks.push({x:st.back.x,z:st.back.z,color:'#7FB4D8'});
        if(st.back.mark){ st.back.mark.halo.visible=true; st.back.mark.cone.visible=true; }
        if(st.back.npc) st.back.npc.visible=true;
        beep(880,.22,'triangle');
        updateRoleHud();
        showLine('接应战士','信收到了！这是回执——赶紧送回后方指挥所，路上还是那几道巡逻线。',()=>{
          goalFlash('岗位任务：把回执带回后方指挥所');
        });
      } else toast('前沿接应点在最远那头的蓝圈处，按 E 交信');
      return;
    }
    if(dist2(st.back.x,st.back.z)<3.6){
      showLine(G.role.name,'回执送到了。这一趟来回，都是跑着过来的。',()=>finishRoleTask());
    } else toast('把回执送回后方指挥所（浅蓝圈）');
    return;
  }
  if(k==='wsy'){
    let best=null,bd=3.4;
    st.list.forEach(w=>{ if(w.done) return; const d=dist2(w.x,w.z); if(d<bd){bd=d;best=w;} });
    if(!best){ toast('走到还没包扎的伤员旁（红圈）'); return; }
    best.press++; beep(560+best.press*60,.1,'sine',.1);
    if(best.press>=best.need){
      best.done=true; best.halo.material.color.setHex(0x8FA36B); best.cross.visible=false;
      const i=G.roleMarks.findIndex(m=>m.x===best.x&&m.z===best.z); if(i>=0)G.roleMarks.splice(i,1);
      toast('一名伤员包扎完毕！');
      if(st.list.every(w=>w.done)){
        G.hp=G.maxHp; updateHpHud();
        showLine(G.role.name,'伤员都抬上担架了。你的药包，守住了战友的生机。',()=>finishRoleTask());
      }
    }
    updateRoleHud(); return;
  }
  if(k==='shy'){
    if(dist2(st.x,st.z)<4.0){
      st.meter=Math.min(st.need,st.meter+2);
      beep(420+st.meter*36,.09,'square',.11);
      if(st.glow) st.glow.scale.setScalar(1+st.meter/st.need*.4);
      if(st.meter>=st.need){
        [523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.22,'triangle',.13),i*230));
        showLine(G.role.name,'号声嘹亮！队伍的脚步重新齐了。',()=>finishRoleTask());
      }
    } else toast('先站上号角台（金圈）再按 E');
    updateRoleHud(); return;
  }
  if(k==='csy'){
    let best=null,bd=3.0;
    st.foods.forEach(f=>{ if(f.got) return; const d=dist2(f.x,f.z); if(d<bd){bd=d;best=f;} });
    if(best){
      best.got=true; best.grp.visible=false; best.halo.material.color.setHex(0x8FA36B);
      const i=G.roleMarks.findIndex(m=>m.x===best.x&&m.z===best.z); if(i>=0)G.roleMarks.splice(i,1);
      beep(760,.14,'triangle'); toast('找回一份食材！');
      updateRoleHud(); return;
    }
    if(dist2(st.pot.x,st.pot.z)<3.4){
      if(st.foods.every(f=>f.got)){
        st.cooked++; beep(500+st.cooked*80,.12,'sine',.1);
        if(st.cooked>=st.need){
          G.hp=Math.min(G.maxHp,G.hp+2); updateHpHud();
          showLine(G.role.name,'热饭出锅！全队都吃上了热乎饭。',()=>finishRoleTask());
        }
      } else toast('还差 '+(st.foods.filter(f=>!f.got).length)+' 份食材，先去找回来');
    } else toast('靠近食材（绿圈）或灶台（金圈）按 E');
    updateRoleHud(); return;
  }
  if(k==='zcb'){
    if(dist2(st.x,st.z)<4.2){
      if(!st.done){
        st.done=true;
        const i=G.roleMarks.findIndex(m=>m.color==='#5E86C4'); if(i>=0)G.roleMarks.splice(i,1);
        for(let j=0;j<3;j++){ const zz=8-j*16; addFlag3D(pathX(zz)+(j%2?3:-3),zz,2.2); }
        const unread=G.clues.find(c=>!c.got);
        if(unread){ toast('侦察完毕！前路危险都标在小地图上了',3200); }
        else toast('侦察完毕！前路危险都标在小地图上了',3200);
        showLine(G.role.name,'侦察完毕：'+G.lv.name+'前路的情况都摸清了。',()=>finishRoleTask());
      }
    } else toast('登上瞭望点（蓝圈）按 E 侦察');
    return;
  }
  // wsw
  if(dist2(st.x,st.z)<3.4){
    st.w++; beep(620+st.w*70,.1,'sine',.1);
    if(st.w>=st.need){
      const unread=G.clues.find(c=>!c.got);
      if(unread){
        unread.got=true; unread.rune.visible=false; unread.halo.material.color.setHex(0x8FA36B);
        updateClueHud();
        showLine(G.role.name,'记录完成——你顺手把线索碑上的数字也抄进了本子（第'+CN_NUM[unread.idx]+'位）。',()=>finishRoleTask());
      }else{
        showLine(G.role.name,'记录完成。笔墨记下征途，让故事长久流传。',()=>finishRoleTask());
      }
    }
    updateRoleHud();
  } else toast('在记录台（褐圈旁）按 E 记录');
}
function hiddenByCover(){
  const list=(G.roleState&&G.roleState.covers)||(G.sneak&&G.sneak.covers)||[];
  return list.some(c=>Math.hypot(player.position.x-c.x,player.position.z-c.z)<c.r);
}
/* 单个巡逻兵：来回走 + 视野锥判定，返回是否看见玩家 */
function patrolStep(p,dt,hidden){
  if(p.axis==='z'){
    p.mesh.position.z+=p.dir*p.speed*dt;
    if(p.mesh.position.z>p.z1){p.mesh.position.z=p.z1;p.dir=-1;}
    if(p.mesh.position.z<p.z2){p.mesh.position.z=p.z2;p.dir=1;}
    p.mesh.rotation.y=p.dir>0?Math.PI:0;
  }else{
    p.mesh.position.x+=p.dir*p.speed*dt;
    if(p.mesh.position.x>p.x2){p.mesh.position.x=p.x2;p.dir=-1;}
    if(p.mesh.position.x<p.x1){p.mesh.position.x=p.x1;p.dir=1;}
    p.mesh.rotation.y=p.dir>0?Math.PI/2:-Math.PI/2;
  }
  p.facing=p.mesh.rotation.y;
  const dx=player.position.x-p.mesh.position.x, dz=player.position.z-p.mesh.position.z;
  const d=Math.hypot(dx,dz)||1;
  let inView=false;
  if(!hidden&&d<(p.range||8)){
    let diff=Math.atan2(dx,dz)-p.facing;
    while(diff>Math.PI)diff-=Math.PI*2;
    while(diff<-Math.PI)diff+=Math.PI*2;
    inView=Math.abs(diff)<(p.half||.68);
  }
  if(p.cone){
    p.cone.material.color.setHex(inView?0xE05A4E:0xFFD24A);
    p.cone.material.opacity=inView?.3:.14;
  }
  return inView;
}
/* 岗位任务阶段的巡逻兵 */
function updatePatrols(dt){
  const st=G.roleState; if(!st) return;
  const hidden=hiddenByCover();
  st.hidden=hidden;
  let seen=false;
  G.patrols.forEach(p=>{ if(patrolStep(p,dt,hidden)) seen=true; });
  if(seen) st.spot=Math.min(1,(st.spot||0)+dt*1.15);
  else st.spot=Math.max(0,(st.spot||0)-dt*.9);
  updateRoleHud();
  if(st.spot>=1&&!G.failing&&!G.over) softFail('被巡逻兵发现，退回隐蔽点');
}
function updateRole(dt,now){
  const k=G.role.id,st=G.roleState;
  roleIdleTick(dt);
  if(k==='txy'){ updatePatrols(dt); }
  if(k==='wsy'){
    st.list.forEach(w=>{
      if(w.done) return;
      w.cross.position.y=(w.cross.userData.baseY===undefined?(w.cross.userData.baseY=w.cross.position.y):w.cross.userData.baseY)+Math.sin(now/300+w.ph)*.1;
    });
  }
  if(k==='shy'&&st.meter<st.need){
    const before=Math.round(st.meter);
    st.meter=Math.max(0,st.meter-dt*1.1);
    if(Math.round(st.meter)!==before) updateRoleHud();
    if(st.glow) st.glow.scale.setScalar(1+st.meter/st.need*.4+Math.sin(now/300)*.04);
  }
  if(k==='csy'){
    st.foods.forEach(f=>{ if(f.got) return; f.halo.scale.setScalar(1+Math.sin(now/340+f.ph)*.1); });
  }
}
/* 岗位任务"卡住提醒"：16 秒没有进展就报一次目标方位与距离 */
function roleSig(){
  const k=G.role.id,st=G.roleState;
  if(k==='txy') return 't'+st.stage;
  if(k==='wsy') return 'w'+st.list.filter(w=>w.done).length;
  if(k==='shy') return 's'+Math.round(st.meter);
  if(k==='csy') return 'c'+st.foods.filter(f=>f.got).length+'_'+st.cooked;
  if(k==='zcb') return 'z'+(st.done?1:0);
  return 'b'+st.w;
}
function roleIdleTick(dt){
  const sig=roleSig();
  if(sig!==G.roleSig){ G.roleSig=sig; G.roleIdle=0; return; }
  G.roleIdle=(G.roleIdle||0)+dt;
  if(G.roleIdle<16||G.lineOpen||G.popupOpen||G.puzzleOpen||G.over) return;
  G.roleIdle=0;
  roleStuckHint();
}
function roleStuckHint(){
  const k=G.role.id,st=G.roleState;
  let msg=hintRole();
  if(k==='csy'){
    const left=st.foods.filter(f=>!f.got);
    if(left.length){
      const d=left.reduce((a,f)=>Math.min(a,dist2(f.x,f.z)),999);
      msg='食材还没找齐——跟着小地图上的绿点走，最近一处约 '+Math.round(d)+' 米；绿色光柱下面就是竹篮，走近按 E 捡起来。';
    }else{
      msg='食材齐了！灶台在小地图的金点上，走近按 E 下锅，连按 '+st.need+' 次把全队的饭煮熟。';
    }
  }else if(k==='wsy'){
    const w=st.list.find(x=>!x.done);
    if(w) msg='伤员在小地图的红点上，最近一位约 '+Math.round(dist2(w.x,w.z))+' 米；走近后连续按 E 包扎。';
  }else if(k==='shy'||k==='zcb'||k==='wsw'){
    msg=hintRole()+'——小地图上的标记约 '+Math.round(dist2(st.x,st.z))+' 米远。';
  }
  toast(msg,5200); goalFlash(msg); beep(560,.1,'sine',.07);
}
function finishRoleTask(){  // 本作是冒险·探索·解谜·科普向：没有射击环节，所有角色的"遭遇敌人"都改为潜行突围
  startSneak(SNEAK_FLAVOR[G.role.id]||null);
}

/* 各角色潜行阶段的引导文案（same 玩法，不同的岗位视角） */
const SNEAK_FLAVOR={
 txy:{banner:'穿越封锁线 · 把情报送到对岸，只能躲',arrive:'封锁线……一个人摸过来了。情报，送到位了。'},
 wsy:{banner:'匍匐突围 · 去前沿救治伤员，先躲过巡逻',arrive:'穿过封锁线了——伤员还等着我，快！'},
 shy:{banner:'摸上高地 · 吹响号角之前，别惊动哨兵',arrive:'上到高地了，没有人发现——该吹号了。'},
 csy:{banner:'避开巡逻 · 把热饭热汤送到前沿阵地',arrive:'饭还是热的。一路躲过来的，值了。'},
 zcb:{banner:'敌后侦察 · 数清敌人布防，别被发现',arrive:'布防看清楚了：三道哨、两挺机枪。回去报给连长。'},
 wsw:{banner:'夜里行军 · 护好文件，躲开巡逻队',arrive:'文件一页不少。这段夜路，值得记下来。'}
};

/* ================================================================
   潜行突围 —— 通讯员没有枪，只能躲
================================================================ */
function sneakGoalMesh(x,z){
  const y=terrainH(x,z);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1.6,.13,8,22),new THREE.MeshBasicMaterial({color:0xFFD968}));
  ring.rotation.x=-Math.PI/2; ring.position.set(x,y+.14,z); scene.add(ring);
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.07,.08,3.4,5),pmat(0x6B4B2A)); pole.position.set(x,y+1.7,z); scene.add(pole);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1.0),new THREE.MeshLambertMaterial({color:0xB03A2E,side:THREE.DoubleSide}));
  fl.position.set(x+.82,y+3.0,z); scene.add(fl);
  G.roleMeshes.push(ring,pole,fl);
  return ring;
}
function startSneak(flavor){
  flavor=flavor||{};
  G.phase='sneak'; G.enemies=[]; G.bolts=[]; guards=[];
  G.patrols=[]; G.roleMeshes=G.roleMeshes||[];
  const bridge=G.lv.feature==='bridge';
  const startZ=bridge?-2:-6;
  const goalZ=bridge?-24:-48, goalX=bridge?0:pathX(goalZ);
  G.sneak={goal:{x:goalX,z:goalZ},covers:[],startZ,spot:0,cleared:false,hidden:false,flavor};
  G.sneak.ring=sneakGoalMesh(goalX,goalZ);
  const mk=(o)=>{
    const g=buildEnemyMesh(o.officer?'officer':'soldier');
    const cone=visionCone(o.range||8.5,o.half||.66);
    g.add(cone);
    const onBridge=bridge&&Math.abs(o.x0)<3;
    g.position.set(o.x0,onBridge?.42:terrainH(o.x0,o.z0),o.z0);
    g.rotation.y=o.axis==='z'?0:Math.PI/2;
    scene.add(g);
    G.patrols.push({mesh:g,cone,x1:o.x1,x2:o.x2,z1:o.z1,z2:o.z2,dir:Math.random()<.5?1:-1,
      speed:o.speed,axis:o.axis,range:o.range||8.5,half:o.half||.66,facing:g.rotation.y});
    G.roleMeshes.push(g);
  };
  if(bridge){
    mk({axis:'z',x0:0,z0:-6,x1:0,x2:0,z1:-2,z2:-11,speed:1.3,range:5.2,half:.46});
    mk({axis:'z',x0:0,z0:-18,x1:0,x2:0,z1:-14,z2:-22,speed:1.45,range:5.2,half:.46,officer:true});
  }else{
    mk({axis:'x',x0:pathX(startZ-8)-10,x1:pathX(startZ-8)-11,x2:pathX(startZ-8)+11,z0:startZ-8,speed:1.7,range:8.5});
    mk({axis:'x',x0:pathX(startZ-20)+10,x1:pathX(startZ-20)-11,x2:pathX(startZ-20)+11,z0:startZ-20,speed:2.0,range:9});
    mk({axis:'x',x0:pathX(startZ-32)-10,x1:pathX(startZ-32)-11,x2:pathX(startZ-32)+11,z0:startZ-32,speed:1.8,range:8.5,officer:true});
  }
  const coverSpots=bridge?[[0.95,-4],[-0.95,-12],[0.95,-20]]
    :[[-5,-14],[5,-22],[-5.5,-32],[4.5,-42],[0,-38],[6,-8]];
  coverSpots.forEach((c,i)=>{
    const x=bridge?c[0]:pathX(c[1])+c[0], z=c[1];
    const g=addCover(x,z,bridge?'plank':(i%2?'rock':'hay'));
    G.sneak.covers.push({x,z,r:bridge?.75:2.0});
    G.roleMeshes.push(g);
  });
  crosshairOn(false);
  setMusic('sneak');
  updatePhaseHud(); updateClueHud();
  $('banner-text').textContent=flavor.banner||'穿越封锁线 · 没有枪，只能躲';
  $('banner-sub').textContent='　（警戒 ▯▯▯▯▯▯）';
  $('act-1-text').textContent='潜行接近';
  $('act-2-text').textContent='躲开视野锥 · 贴草垛石堆隐蔽';
  goalFlash('敌人封锁了道路：绕开视野锥，摸到红旗处');
  toast('地面上黄色扇形是敌人视野，变红说明你被发现了——快躲到草垛后面',4200);
  beep(200,.32,'square',.13);
}
function updateSneak(dt,now){
  const sn=G.sneak; if(!sn) return;
  const hidden=hiddenByCover(); sn.hidden=hidden;
  let seen=false;
  G.patrols.forEach(p=>{ if(patrolStep(p,dt,hidden)) seen=true; });
  if(seen) sn.spot=Math.min(1,(sn.spot||0)+dt*1.35);
  else sn.spot=Math.max(0,(sn.spot||0)-dt*.95);
  const bars=Math.round(sn.spot*6);
  $('banner-sub').textContent='　（'+(hidden?'已隐蔽 · ':'')+'警戒 '+('▮'.repeat(bars))+('▯'.repeat(6-bars))+'）';
  if(sn.ring) sn.ring.scale.setScalar(1+Math.sin(now/300)*.05);
  if(sn.spot>=1&&!G.failing&&!G.over) sneakBusted();
}
/* 潜行被发现：扣 1 血并退回隐蔽点（血量不恢复）；血量归零才全量失败 */
function sneakBusted(){
  G.hp--; G.shake=.3;
  $('hitflash').classList.add('on');
  setTimeout(()=>$('hitflash').classList.remove('on'),170);
  beep(180,.25,'square',.16);
  updateHpHud();
  if(G.hp<=0){ softFail('被敌人按住，战友们拼死把你救了回来'); return; }
  softFail('被敌人发现，生命 -1，退回隐蔽点',true);
}
function nearSneakGoal(){
  const sn=G.sneak; if(!sn||sn.cleared) return false;
  return Math.hypot(player.position.x-sn.goal.x,player.position.z-sn.goal.z)<3.0;
}
function sneakArrive(){
  const sn=G.sneak; if(!sn||sn.cleared) return;
  sn.cleared=true;
  beep(880,.28,'triangle');
  showLine(G.role.name,(G.sneak.flavor&&G.sneak.flavor.arrive)||'穿过封锁线——队伍可以继续前进了。',()=>{ afterBattleWin('穿过封锁线'); });
}
function resetSneak(){
  const sn=G.sneak; if(!sn) return;
  G.patrols.forEach((p,i)=>{
    p.dir=i%2?-1:1;
    if(p.axis==='z') p.mesh.position.z=p.dir>0?p.z1:p.z2;
    else p.mesh.position.x=p.dir>0?p.x1:p.x2;
  });
  sn.spot=0;
}
function resetRole(){
  if(!G.roleEntry) return;
  player.position.set(G.roleEntry.x,terrainH(G.roleEntry.x,G.roleEntry.z),G.roleEntry.z);
  const k=G.role.id,st=G.roleState;
  if(k==='txy'){
    G.patrols.forEach((p,i)=>{
      p.dir=i%2?-1:1;
      if(p.axis==='z') p.mesh.position.z=p.dir>0?p.z1:p.z2;
      else p.mesh.position.x=p.dir>0?p.x1:p.x2;
    });
    st.spot=0; st.hidden=false;
  }
  if(k==='wsy'){ st.list.forEach(w=>{ if(!w.done) w.press=0; }); }
  if(k==='shy'){ st.meter=0; }
  if(k==='csy'){ st.cooked=0; }
  if(k==='wsw'){ st.w=0; }
  updateRoleHud();
  toast('岗位任务重来：'+hintRole(),3200);
}
function updateRoleHud(){
  const k=G.role.id,st=G.roleState,rt=ROLE_TASK[k];
  let sub='';
  if(k==='txy'){
    const sp=Math.round((st.spot||0)*6);
    const tag=st.stage===1?'送回执':'送急信';
    sub='（'+tag+' · '+(st.hidden?'已隐蔽 · ':'')+'警戒 '+('▮'.repeat(sp))+('▯'.repeat(6-sp))+'）';
  }
  if(k==='wsy'){ const done=st.list.filter(w=>w.done).length; const pr=st.list.find(w=>!w.done&&w.press>0); sub='（伤员 '+done+'/'+st.list.length+(pr?' · 包扎 '+pr.press+'/'+pr.need:'')+'）'; }
  if(k==='shy') sub='（号声 '+Math.round(st.meter)+'/'+st.need+'）';
  if(k==='csy'){ const got=st.foods.filter(f=>f.got).length; sub=got<st.foods.length?('（食材 '+got+'/'+st.foods.length+'）'):('（煮饭 '+st.cooked+'/'+st.need+'）'); }
  if(k==='zcb') sub='（登上蓝圈了望点）';
  if(k==='wsw') sub='（记录 '+st.w+'/'+st.need+'）';
  $('banner-text').textContent='岗位任务 · '+rt.name;
  $('banner-sub').textContent='　'+sub;
  $('act-1-text').textContent=(k==='txy'&&st.stage===1)?'送回执':rt.verb;
  $('act-2-text').textContent=hintRole();
}

/* ================================================================
   潜行辅助（本作无射击环节：所有"遭遇敌人"均为潜行突围）
================================================================ */
function crosshairOn(on){
  $('crosshair').classList.toggle('on',!!on);
  canvas.style.cursor=on?'none':'grab';
}
function afterBattleWin(prefix){
  prefix=prefix||'敌人退去！';
  if(PUZZLE[G.lv.id]){
    G.phase='puzzle'; updatePhaseHud(); updateClueHud();
    $('banner-text').textContent=prefix+'前往发光的路口报出口令';
    $('banner-sub').textContent='　（线索 '+G.clues.filter(c=>c.got).length+'/'+G.clues.length+'）';
    $('act-clue').classList.add('pulse');
    $('act-1-text').textContent='报出口令';
    $('act-2-text').textContent='线索 '+G.clues.filter(c=>c.got).length+'/'+G.clues.length;
    goalFlash('去路口按 E 报出口令');
  }else{
    G.phase='done'; updatePhaseHud();
    $('banner-text').textContent=prefix+'战役结束！';
    $('banner-sub').textContent='';
    setTimeout(finishLevel,1300);
  }
}

/* ================================================================
   解密
================================================================ */
function openPuzzle(){
  const p=PUZZLE[G.lv.id]; if(!p||G.over) return;
  G.puzzleOpen=true; G.dials=[0,0,0];
  setMusic('camp');
  $('puzzle-title').textContent=p.title;
  $('puzzle-hint').textContent='按线索碑 1 → 2 → 3 的顺序输入，别把顺序弄反了';
  renderPuzzle();
  $('ov-puzzle').classList.add('active');
  beep(660,.12);
}
function renderPuzzle(){
  const p=PUZZLE[G.lv.id]; if(!p) return;
  const eq=p.hint.split('=')[1];
  const labels=eq?eq.split('·').map(s=>s.trim()):[];
  $('dial-labels').innerHTML=[0,1,2].map(i=>'<span>第'+CN_NUM[i]+'位 · '+(labels[i]||'?')+'</span>').join('');
  $('puzzle-clues').innerHTML=p.clues.map((c,i)=>{
    const got=G.clues[i]&&G.clues[i].got;
    return '<div class="clue-item'+(got?'':' locked')+'">'+(got?('<b>第'+CN_NUM[i]+'位：</b>'+c):('第'+CN_NUM[i]+'位：??? 还没找到这块线索碑'))+'</div>';
  }).join('');
  updateDialUI();
}
function updateDialUI(){
  for(let i=0;i<3;i++){ const el=$('dial-'+i); if(el) el.textContent=G.dials[i]; }
}
function confirmPuzzle(){
  const p=PUZZLE[G.lv.id]; if(!p) return;
  const code=G.dials.join('');
  if(code===p.code){
    G.puzzleOpen=false; $('ov-puzzle').classList.remove('active');
    beep(1040,.3,'triangle'); toast('口令正确！队伍顺利通过');
    finishLevel();
  }else{
    G.puzzleAttempts++;
    const card=document.querySelector('#ov-puzzle .paper-card');
    if(card){ card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake'); }
    beep(180,.2,'square',.12);
    $('puzzle-hint').textContent=G.puzzleAttempts>=2?('提示：'+p.hint):'口令不对，再看看线索碑上的数字。';
  }
}

/* ================================================================
   软失败 / 结算 / 暂停
================================================================ */
function softFail(reason,keepHp){
  if(!G||G.over||G.failing) return;
  G.failing=true; G.failCount++;
  beep(200,.35,'square',.12);
  $('fade').classList.add('on');
  setTimeout(()=>{
    if(!G){ $('fade').classList.remove('on'); return; }
    G.bolts.forEach(b=>{ if(b.mesh.parent) scene.remove(b.mesh); });
    G.bolts=[];
    if(G.scene==='room'){ player.position.set(0,0,4.6); }
    else if(G.phase==='sneak'&&G.sneak){
      const cz=G.sneak.startZ;
      player.position.set(pathX(cz),terrainH(pathX(cz),cz),cz);
    }
    else { player.position.set(pathX(46),terrainH(pathX(46),46),46); }
    if(!keepHp) G.hp=G.maxHp;
    G.inv=2.2;
    if(G.lv.timer) G.timer=G.lv.timer;
    if(G.lv.feature==='marsh'){ G.sink=0; G.wasInPatch=false; }
    if(G.phase==='role'){ resetRole(); }
    if(G.phase==='sneak'){ resetSneak(); }
    G.failing=false;
    $('fade').classList.remove('on');
    updateHpHud();
    toast(reason+'（星章 -1'+(keepHp?'':'，生命已恢复')+'）',3200);
  },480);
}
function finishLevel(){
  if(!G||G.over) return;
  G.over=true; crosshairOn(false);
  stopMusic();
  beep(880,.4); setTimeout(()=>beep(1046,.5),200);
  const stars=G.failCount===0?3:(G.failCount===1?2:1);
  const prog=roleProg(save.role);
  prog.stars[G.lv.id]=Math.max(prog.stars[G.lv.id]||0,stars);
  prog.unlocked=Math.max(prog.unlocked,Math.min(G.idx+2,10));
  let extraHtml='';
  if(save.role==='wsw'){
    if(!save.extras.includes('e'+G.lv.id)){ save.extras.push('e'+G.lv.id); extraHtml='<div id="result-extra">✦ 文书员专属：解锁隐藏历史笔记「'+EXTRA[G.lv.id].title+'」，已存入图鉴</div>'; }
  }else if(G.gotCodex){
    extraHtml='<div id="result-extra">✦ 已收集历史笔记「'+CODEX[G.lv.id].title+'」，存入图鉴</div>';
  }else{
    extraHtml='<div id="result-extra">本关还有一枚发光的笔记本未被找到，可以回头找找看</div>';
  }
  const gotClue=G.clues.filter(c=>c.got).length;
  if(G.clues.length){ extraHtml+='<div id="result-extra">'+(gotClue===G.clues.length?'✦ 三块线索碑全部读到，历史的细节记在心里。':'线索碑读了 '+gotClue+'/'+G.clues.length+' 块，下次可以补全。')+'</div>'; }
  commitSave();
  $('result-title').textContent='「'+G.lv.name+'」 战役结束';
  $('result-stars').textContent='★'.repeat(stars)+'☆'.repeat(3-stars);
  $('result-comment').textContent='【'+G.role.name+'】'+ROLE_COMMENTS[G.role.id];
  $('result-extra').innerHTML=extraHtml;
  const last=G.idx===9;
  $('btn-result-next').style.display=last?'none':'inline-block';
  if(last){ $('result-title').textContent='长征 · 胜利会师！'; }
  setTimeout(()=>{ if(G) showEpilogue(); },900);
}

/* ---------------- 结尾历史课堂 ---------------- */
function epiSpeechText(ep){
  return ep.title+'。战役结果：'+ep.result+'。'+ep.marks.map(m=>'重要史迹：'+m.text).join('');
}
function showEpilogue(){
  const ep=EPILOGUE[G.lv.id]; if(!ep){ $('ov-result').classList.add('active'); return; }
  $('epi-title').textContent=ep.title;
  setComic('epi-comic','epi-comic-img',G.lv.id);
  $('epi-result-text').textContent=ep.result;
  $('epi-list').innerHTML=ep.marks.map(it=>'<div class="epi-item"><span class="epi-tag">'+it.tag+'</span><p>'+it.text+'</p></div>').join('');
  $('ov-epi').classList.add('active');
  speak(epiSpeechText(ep));
}
$('btn-epi-ok').onclick=()=>{ $('ov-epi').classList.remove('active'); stopSpeak(); if(G) $('ov-result').classList.add('active'); };
$('btn-epi-replay').onclick=()=>{ if(G){ const ep=EPILOGUE[G.lv.id]; if(ep) speak(epiSpeechText(ep)); } };
$('btn-result-map').onclick=()=>{ closeGame(); openMap(); };
$('btn-result-next').onclick=()=>{ const i=G?G.idx:0; closeGame(); startLevel(Math.min(i+1,9)); };
function closeGame(){
  $('ov-result').classList.remove('active');
  $('ov-epi').classList.remove('active');
  stopSpeak(); endCinema(); stopMusic();
  G=null; crosshairOn(false);
  if(renderer) renderer.setAnimationLoop&&0;
}
function togglePause(){
  if(!G||G.over) return;
  if($('ov-codex').classList.contains('active')){ $('ov-codex').classList.remove('active'); return; }
  if($('ov-puzzle').classList.contains('active')){ $('ov-puzzle').classList.remove('active'); G.puzzleOpen=false; return; }
  if($('ov-epi').classList.contains('active')){ $('ov-epi').classList.remove('active'); stopSpeak(); $('ov-result').classList.add('active'); return; }
  G.paused=!G.paused;
  $('pause-phase').textContent=PHASE_TEXT[G.phase]||'—';
  $('ov-pause').classList.toggle('active',G.paused);
}
$('btn-resume').onclick=togglePause;
$('btn-pause-story').onclick=()=>{ if(G) openStory(G.idx,true); };
$('btn-quit').onclick=()=>{ $('ov-pause').classList.remove('active'); closeGame(); openMap(); };
$('act-1').onclick=()=>tryInteract();
$('btn-puzzle-ok').onclick=confirmPuzzle;
$('btn-puzzle-cancel').onclick=()=>{ G.puzzleOpen=false; $('ov-puzzle').classList.remove('active'); };
document.querySelectorAll('.dial-up').forEach(b=>{ b.onclick=()=>{ const i=+b.dataset.i; G.dials[i]=(G.dials[i]+1)%10; updateDialUI(); beep(700,.04,'sine',.05); }; });
document.querySelectorAll('.dial-down').forEach(b=>{ b.onclick=()=>{ const i=+b.dataset.i; G.dials[i]=(G.dials[i]+9)%10; updateDialUI(); beep(600,.04,'sine',.05); }; });
$('act-clue').onclick=()=>{
  if(!G) return;
  const p=PUZZLE[G.lv.id]; if(!p) return;
  const got=G.clues.filter(c=>c.got);
  if(!got.length){ toast('还没有读到线索碑，找找路边发光的石碑'); return; }
  showLine('记下的线索',got.map((c,i)=>(i+1)+'. '+c.text).join('\n\n'));
};

/* ---------------- HUD ---------------- */
function updateHpHud(){
  const box=$('hud-hp'); if(!box||!G) return;
  let h='<span class="hp-label">生命</span>';
  for(let i=0;i<G.maxHp;i++) h+='<span class="heart'+(i<G.hp?'':' off')+'">♥</span>';
  box.innerHTML=h;
}
function updatePhaseHud(){
  if(!G) return;
  const b=$('phase-badge');
  b.textContent='阶段 · '+(PHASE_TEXT[G.phase]||'—');
  b.classList.toggle('battle',G.phase==='sneak'&&!!G.sneak&&G.sneak.spot>.4);
}
function updateClueHud(){
  if(!G) return;
  const p=PUZZLE[G.lv.id];
  if(!p){ $('act-clue-text').textContent='无线索'; return; }
  const got=G.clues.filter(c=>c.got).length;
  $('act-clue-text').textContent='线索 '+got+'/'+G.clues.length;
}
function positionCrosshair(){
  const c=$('crosshair'); if(!c||!G) return;
  c.style.left=G.mx+'px'; c.style.top=G.my+'px';
}

$('btn-music').onclick=()=>{
  musicOn=!musicOn;
  if(!musicOn){ if(musicTimer){ clearInterval(musicTimer); musicTimer=null; } }
  else if(musicScene){ musicTimer=setInterval(musicTick,60); }
  if(save){ save.music=musicOn; commitSave(); }
  toast(musicOn?'♪ 音乐已开启':'音乐已关闭',1600);
};
if(typeof save!=='undefined'&&save&&save.music===false) musicOn=false;

/* ---------------- 小游戏（时机条）：营村玩耍 / 路上比一比 ---------------- */
const MINI={active:null,raf:0};
function startMiniGame(title,desc,cb){
  MINI.active={cb,round:0,score:0,dir:1,pos:.02,done:false};
  $('mini-title').textContent=title;
  $('mini-desc').textContent=desc;
  $('mini-score').textContent='第 1 / 3 轮';
  $('ov-mini').classList.add('active');
  if(G) G.popupOpen=true;
  $('btn-mini-go').onclick=miniStop;
  $('btn-mini-quit').onclick=()=>endMiniGame(false);
  MINI.last=performance.now();
  MINI.raf=requestAnimationFrame(miniLoop);
}
function miniLoop(now){
  const m=MINI.active; if(!m||m.done) return;
  const dt=Math.min(.05,(now-MINI.last)/1000); MINI.last=now;
  m.pos+=m.dir*(.55+.1*m.round)*dt;
  if(m.pos>1){ m.pos=1; m.dir=-1; }
  if(m.pos<0){ m.pos=0; m.dir=1; }
  $('mini-pin').style.left=(m.pos*100)+'%';
  MINI.raf=requestAnimationFrame(miniLoop);
}
function miniStop(){
  const m=MINI.active; if(!m||m.done) return;
  const d=Math.abs(m.pos-.5)*2;
  const pts=Math.max(0,Math.round(100-d*140));
  m.score+=pts; m.round++;
  if(pts>=80){ $('mini-score').textContent='好准！+'+pts+' 分'; beep(900,.12,'triangle'); }
  else if(pts>=45){ $('mini-score').textContent='不错，+'+pts+' 分'; beep(700,.1); }
  else { $('mini-score').textContent='差一点…+'+pts+' 分'; beep(240,.14,'square',.1); }
  if(m.round>=3){ setTimeout(()=>endMiniGame(true),650); return; }
  setTimeout(()=>{ const mm=MINI.active; if(mm&&!mm.done) $('mini-score').textContent='第 '+(mm.round+1)+' / 3 轮'; },550);
}
function endMiniGame(finished){
  const m=MINI.active; if(!m) return;
  m.done=true;
  if(MINI.raf) cancelAnimationFrame(MINI.raf);
  $('ov-mini').classList.remove('active');
  if(G) G.popupOpen=false;
  const cb=m.cb, score=m.score;
  MINI.active=null;
  if(finished&&cb) cb(score);
}

/* ================================================================
   输入
================================================================ */
const TOUCH={joyId:null,lookId:null,lastX:0,lastY:0,lastTouch:0};
addEventListener('keydown',e=>{
  if(MINI.active&&!MINI.active.done&&e.code==='Space'){ e.preventDefault(); miniStop(); return; }
  if(!G) return;
  G.keys[e.code]=true;
  if(e.code==='KeyE') tryInteract();
  if(e.code==='Escape') togglePause();
  if(e.code==='Tab'){ e.preventDefault(); if(G.scene==='world') openCodex(true); }
});
addEventListener('keyup',e=>{ if(G) G.keys[e.code]=false; });
canvas.addEventListener('mousedown',e=>{
  if(performance.now()-TOUCH.lastTouch<800) return; // 触屏合成的鼠标事件不重复处理
  if(!G||G.paused) return;
  G.dragOn=true; G.dragMoved=0; G.lastX=e.clientX; G.lastY=e.clientY;
  canvas.classList.add('dragging');
});
addEventListener('mousemove',e=>{
  if(!G) return;
  G.mx=e.clientX; G.my=e.clientY; positionCrosshair();
  if(!G.dragOn) return;
  G.dragMoved+=Math.abs(e.clientX-G.lastX)+Math.abs(e.clientY-G.lastY);
  G.yaw-=(e.clientX-G.lastX)*.006;
  G.pitch=Math.min(1.2,Math.max(.16,G.pitch+(e.clientY-G.lastY)*.004));
  G.lastX=e.clientX; G.lastY=e.clientY;
});
addEventListener('mouseup',e=>{
  if(!G) return;
  const wasDrag=(G.dragMoved||0)>8;
  if(G.dragOn) canvas.classList.remove('dragging');
  G.dragOn=false;
});
addEventListener('resize',()=>{
  if(renderer){ renderer.setSize(innerWidth,innerHeight,false); }
  if(camera3){ camera3.aspect=innerWidth/innerHeight; camera3.updateProjectionMatrix(); }
});

/* ---------- 移动端触控：摇杆行走 / 右侧滑动转向 / 大按钮 ---------- */
function joyVector(e){
  const base=$('joy-base'); if(!base) return;
  const r=base.getBoundingClientRect();
  const cx=r.left+r.width/2, cy=r.top+r.height/2, max=r.width*.38;
  let dx=e.clientX-cx, dy=e.clientY-cy;
  const len=Math.hypot(dx,dy);
  if(len>max){ dx=dx/len*max; dy=dy/len*max; }
  else if(len<max*.14){ dx=0; dy=0; }
  if(G) G.touchMove={x:dx/max,y:dy/max};
  const knob=$('joy-knob'); if(knob) knob.style.transform='translate('+dx+'px,'+dy+'px)';
}
function joyReset(){
  TOUCH.joyId=null;
  if(G) G.touchMove={x:0,y:0};
  const knob=$('joy-knob'); if(knob) knob.style.transform='translate(0,0)';
}
function setupTouch(){
  const base=$('joy-base'); if(!base) return;
  base.addEventListener('pointerdown',e=>{
    TOUCH.lastTouch=performance.now();
    if(!G||G.paused) return;
    TOUCH.joyId=e.pointerId;
    if(base.setPointerCapture) base.setPointerCapture(e.pointerId);
    joyVector(e); e.preventDefault();
  });
  base.addEventListener('pointermove',e=>{
    if(TOUCH.joyId!==e.pointerId) return;
    joyVector(e); e.preventDefault();
  });
  ['pointerup','pointercancel','lostpointercapture'].forEach(t=>base.addEventListener(t,e=>{
    if(TOUCH.joyId===e.pointerId) joyReset();
  }));
  // 屏幕右侧滑动 = 转视角（左侧留给摇杆）
  canvas.addEventListener('touchstart',e=>{
    TOUCH.lastTouch=performance.now();
    if(!G||G.paused||e.touches.length!==1) return;
    const t=e.touches[0];
    if(t.clientX<innerWidth*.32) return;
    TOUCH.lookId=t.identifier; TOUCH.lastX=t.clientX; TOUCH.lastY=t.clientY;
    e.preventDefault();
  },{passive:false});
  canvas.addEventListener('touchmove',e=>{
    if(TOUCH.lookId===null||!G) return;
    for(const t of e.touches){
      if(t.identifier===TOUCH.lookId){
        G.yaw-=(t.clientX-TOUCH.lastX)*.006;
        G.pitch=Math.min(1.2,Math.max(.16,G.pitch+(t.clientY-TOUCH.lastY)*.004));
        TOUCH.lastX=t.clientX; TOUCH.lastY=t.clientY;
        break;
      }
    }
    e.preventDefault();
  },{passive:false});
  const endLook=()=>{ TOUCH.lookId=null; };
  canvas.addEventListener('touchend',endLook);
  canvas.addEventListener('touchcancel',endLook);
  document.addEventListener('gesturestart',e=>e.preventDefault());
  const eBtn=$('btn-touch-e'), pBtn=$('btn-touch-pause');
  if(eBtn) eBtn.onclick=()=>{ TOUCH.lastTouch=performance.now(); tryInteract(); };
  if(pBtn) pBtn.onclick=()=>{ TOUCH.lastTouch=performance.now(); togglePause(); };
}
setupTouch();

/* ================================================================
   主循环
================================================================ */
function loop(now){
  if(!G) return;
  const dt=Math.min(.05,(now-lastT)/1000); lastT=now;
  if(G.cinema){
    tickCinema(dt);
    renderer.render(scene,camera3);
    requestAnimationFrame(loop);
    return;
  }
  const busy=G.paused||G.over||G.popupOpen||G.lineOpen||G.choiceOpen||G.puzzleOpen||
    $('ov-codex').classList.contains('active')||$('ov-story').classList.contains('active');
  if(!busy) update(dt,now);
  else{
    clouds.forEach(c=>{ c.position.x+=c.userData.drift*dt*.4; if(c.position.x>120)c.position.x=-120; });
    flagsDecor.forEach((f,i)=>{ const fl=f.children[1]; if(fl) fl.rotation.y=Math.sin(now/600+i)*.25; });
  }
  placeCamera();
  renderer.render(scene,camera3);
  requestAnimationFrame(loop);
}
function placeCamera(){
  const px=player.position.x,pz=player.position.z,py=player.position.y;
  let cx,cy,cz;
  if(G.scene==='room'){
    cx=Math.max(-8.2,Math.min(8.2,px+Math.sin(G.yaw)*7.2));
    cz=Math.max(-8.2,Math.min(8.2,pz+Math.cos(G.yaw)*7.2));
    cy=py+3.4+2.4*G.pitch;
  }else{
    cx=px+Math.sin(G.yaw)*8.5; cz=pz+Math.cos(G.yaw)*8.5;
    cy=Math.max(terrainH(cx,cz)+1.8,py+1.5+5.2*G.pitch);
  }
  if(G.shake>0){ cx+=(Math.random()-.5)*.4; cy+=(Math.random()-.5)*.4; }
  camera3.position.set(cx,cy,cz);
  camera3.lookAt(px,py+1.5,pz);
}

function update(dt,now){
  G.shootCd=Math.max(0,G.shootCd-dt);
  G.inv=Math.max(0,G.inv-dt);
  G.shake=Math.max(0,(G.shake||0)-dt);
  if(G.scene==='room'){ updateRoom(dt,now); return; }

  moveWorld(dt);

  if(G.phase==='role'){ updateRole(dt,now); }
  if(G.phase==='sneak'){ updateSneak(dt,now); }
  if(G.phase==='march'&&guards.length) updateGuards(dt);

  if(G.lv.timer&&!G.over&&G.phase!=='done'&&G.phase!=='puzzle'){
    G.timer-=dt;
    $('hud-timer').textContent='⏱ '+Math.ceil(Math.max(0,G.timer))+' 秒';
    if(G.timer<=0){ softFail('限时已到，队伍重新集结'); return; }
  }

  const ct=taskMeshes[G.taskIdx];
  if(ct&&ct.mark) ct.mark.position.y=terrainH(ct.x,ct.z)+2.9+Math.sin(now/300)*.18;

  if(collectMesh&&!G.gotCodex){
    collectMesh.rotation.y+=dt*.9;
    collectMesh.userData.orb.position.y=Math.sin(now/400)*.14;
    collectMesh.userData.halo.rotation.z+=dt*1.5;
    if(dist2(collectMesh.position.x,collectMesh.position.z)<1.9) pickCodex();
  }
  G.clues.forEach(c=>{
    if(c.got) return;
    c.rune.scale.setScalar(1+Math.sin(now/320+c.ph)*.14);
    c.halo.scale.setScalar(1+Math.sin(now/420+c.ph)*.08);
  });
  G.comrades.forEach(cm=>{ if(cm.mark.visible) cm.mark.position.y=2.55+Math.sin(now/380+cm.ph)*.09; });
  (G.roadEvents||[]).forEach(e=>{ if(e.done) return; e.mark.position.y=2.5+Math.sin(now/400+e.ph)*.09; });
  if(G.gate&&G.gate.glow) G.gate.glow.scale.setScalar(1+Math.sin(now/300)*.08);

  $('act-1').style.opacity=(nearTask()||nearClue()||nearComrade()||nearGate()||nearRoadEvent()||G.phase==='role')?'1':'.72';
  if((mmTick=(mmTick+1)%3)===0) drawMinimap();
}

function moveWorld(dt){
  const lv=G.lv;
  let mx=0,mz=0;
  if(G.keys['KeyW']||G.keys['ArrowUp'])mz-=1;
  if(G.keys['KeyS']||G.keys['ArrowDown'])mz+=1;
  if(G.keys['KeyA']||G.keys['ArrowLeft'])mx-=1;
  if(G.keys['KeyD']||G.keys['ArrowRight'])mx+=1;
  if(G.touchMove){ mx+=G.touchMove.x; mz+=G.touchMove.y; }
  const moving=(mx||mz);
  if(moving){
    const len=Math.hypot(mx,mz); mx/=len; mz/=len;
    const fx=-Math.sin(G.yaw),fz=-Math.cos(G.yaw);
    const rx=Math.cos(G.yaw),rz=-Math.sin(G.yaw);
    const dx=fx*(-mz)+rx*mx, dz=fz*(-mz)+rz*mx;
    let factor=1;
    if(lv.slowAll) factor*=lv.slowAll;
    let inPatch=null;
    if(lv.feature==='marsh'){
      for(const p of G.patches){
        const ddx=player.position.x-p[0],ddz=player.position.z-p[1];
        if(ddx*ddx+ddz*ddz<p[2]*p[2]){ inPatch=p; factor*=.36; break; }
      }
      if(inPatch&&!G.wasInPatch){
        G.sink++; toast('陷入泥潭！('+G.sink+'/3) 赶紧绕开深色草皮');
        if(G.sink>=3){ softFail('在泥潭里越陷越深'); return; }
      }
      G.wasInPatch=!!inPatch;
    }
    const spd=6.0*factor*dt;
    player.position.x+=dx*spd; player.position.z+=dz*spd;
    player.rotation.y=Math.atan2(dx,dz);
    G.walkT+=dt*9;
    const s1=Math.sin(G.walkT)*.55;
    player.userData.legL.rotation.x=s1; player.userData.legR.rotation.x=-s1;
    player.userData.armL.rotation.x=-s1*.7; player.userData.armR.rotation.x=s1*.7;
    player.position.y=terrainH(player.position.x,player.position.z)+Math.abs(Math.sin(G.walkT))*.07;
  }else{
    ['legL','legR','armL','armR'].forEach(k=>{ const o=player.userData[k]; if(o) o.rotation.x*=.8; });
    player.position.y=terrainH(player.position.x,player.position.z);
  }
  const bridgeLift=(lv.feature==='bridge'&&Math.abs(player.position.x)<2.6&&Math.abs(player.position.z)<40)?.42:0;
  player.position.y+=bridgeLift;
  playerShadow.position.set(player.position.x,terrainH(player.position.x,player.position.z)+.03+bridgeLift,player.position.z);
  if(lv.feature==='bridge'){
    if(player.position.z<38&&player.position.z>-28&&Math.abs(player.position.x)>1.2){
      softFail('从铁索桥上坠落，退回桥头'); return;
    }
  }
  const B=52;
  player.position.x=Math.max(-B,Math.min(B,player.position.x));
  player.position.z=Math.max(-B,Math.min(B,player.position.z));
}
function updateGuards(dt){
  for(const g of guards){
    g.mesh.position.x+=g.dir*g.speed*dt;
    if(g.mesh.position.x>g.x2)g.dir=-1; if(g.mesh.position.x<g.x1)g.dir=1;
    g.mesh.rotation.y=g.dir>0?Math.PI/2:-Math.PI/2;
    const dd=Math.hypot(player.position.x-g.mesh.position.x,player.position.z-g.mesh.position.z);
    if(dd<5){ softFail('被敌哨发现，退回隐蔽点'); return; }
  }
}
function updateRoom(dt,now){
  let mx=0,mz=0;
  if(G.keys['KeyW']||G.keys['ArrowUp'])mz-=1;
  if(G.keys['KeyS']||G.keys['ArrowDown'])mz+=1;
  if(G.keys['KeyA']||G.keys['ArrowLeft'])mx-=1;
  if(G.keys['KeyD']||G.keys['ArrowRight'])mx+=1;
  if(G.touchMove){ mx+=G.touchMove.x; mz+=G.touchMove.y; }
  if(mx||mz){
    const len=Math.hypot(mx,mz); mx/=len; mz/=len;
    const fx=-Math.sin(G.yaw),fz=-Math.cos(G.yaw);
    const rx=Math.cos(G.yaw),rz=-Math.sin(G.yaw);
    const dx=fx*(-mz)+rx*mx, dz=fz*(-mz)+rz*mx;
    const spd=4.6*dt;
    player.position.x+=dx*spd; player.position.z+=dz*spd;
    player.position.x=Math.max(-8.3,Math.min(8.3,player.position.x));
    player.position.z=Math.max(-7.4,Math.min(8.3,player.position.z));
    // 家具碰撞
    const solids=[[-4.7,-4.6,1.85,1.15],[2.5,-2.2,1.35,.8],[-6.8,.6,.85,.65]];
    for(const sd of solids){
      const ox0=player.position.x-sd[0], oz0=player.position.z-sd[1];
      if(Math.abs(ox0)<sd[2]+.34&&Math.abs(oz0)<sd[3]+.34){
        const ox=sd[2]+.34-Math.abs(ox0), oz=sd[3]+.34-Math.abs(oz0);
        if(ox<oz) player.position.x=sd[0]+(ox0>=0?1:-1)*(sd[2]+.34);
        else player.position.z=sd[1]+(oz0>=0?1:-1)*(sd[3]+.34);
      }
    }
    player.rotation.y=Math.atan2(dx,dz);
    G.walkT+=dt*9;
    const s1=Math.sin(G.walkT)*.5;
    player.userData.legL.rotation.x=s1; player.userData.legR.rotation.x=-s1;
    player.userData.armL.rotation.x=-s1*.7; player.userData.armR.rotation.x=s1*.7;
  }else{
    ['legL','legR','armL','armR'].forEach(k=>{ const o=player.userData[k]; if(o) o.rotation.x*=.8; });
  }
  playerShadow.position.set(player.position.x,.045,player.position.z);
  G.roomItems.forEach(it=>{
    if(it.got) return;
    it.halo.scale.setScalar(1+Math.sin(now/340+it.ph)*.12);
    it.grp.position.y=(it.grp.position.y||0);
    it.grp.rotation.y+=dt*.5;
  });
  (G.playItems||[]).forEach(p=>{
    if(p.done) return;
    p.halo.scale.setScalar(1+Math.sin(now/360+p.ph)*.12);
    p.grp.rotation.y+=dt*.4;
  });
  let pbest=null,pbd=2.6;
  (G.playItems||[]).forEach(p=>{ if(p.done) return; const d=dist2(p.x,p.z); if(d<pbd){pbd=d;pbest=p;} });
  let best=null,bd=3.0;
  G.roomItems.forEach(it=>{ if(it.got) return; const d=dist2(it.x,it.z); if(d<bd){bd=d;best=it;} });
  if(best){ $('act-1-text').textContent='收好'+best.name; }
  else if(pbest){ $('act-1-text').textContent=pbest.who.split('·')[1]||pbest.name; }
  else if(G.roomGot.length>=ROOM_ITEMS.length&&dist2(0,-8.6)<3.2){ $('act-1-text').textContent='推门出发'; }
  else { $('act-1-text').textContent='收拾行装'; }
}
function roomInteract(){
  let best=null,bd=3.0;
  G.roomItems.forEach(it=>{ if(it.got) return; const d=dist2(it.x,it.z); if(d<bd){bd=d;best=it;} });
  if(best){
    best.got=true; best.grp.visible=false; G.roomGot.push(best.key);
    beep(880,.14,'triangle');
    const left=ROOM_ITEMS.length-G.roomGot.length;
    $('banner-text').textContent=left?('收拾行装：还差 '+left+' 件'):'行装收拾完毕，推门出发';
    $('banner-sub').textContent='　（'+G.roomGot.length+'/'+ROOM_ITEMS.length+'）';
    $('act-2-text').textContent=left?('还要收 '+left+' 件行装'):'门口集合，准备出发';
    toast((left?'收好「'+best.name+'」：'+best.hint:'行装齐了！走到门口按 E 出发'),3000);
    return;
  }
  // 玩耍与日常：出发前，营村里的少年时光
  let play=null,pd=2.6;
  G.playItems.forEach(p=>{ if(p.done) return; const d=dist2(p.x,p.z); if(d<pd){pd=d;play=p;} });
  if(play){
    if(play.key==='caoxie'){
      startMiniGame('编草鞋','稻草三股拧一股！看准时机按空格（或点「动手」），把指针停在红心——连编 3 下，鞋底才结实！',(score)=>{
        play.done=true; play.halo.material.color.setHex(0x8FA36B);
        const good=score>=180;
        beep(good?980:760,.16,'triangle');
        showLine(play.who,(good?'「好手艺！」战友们传看着你编的草鞋，都说明天穿上它，路再远也不怕。（得分 '+score+'）':'草鞋编得歪歪扭扭，老班长笑着接过去帮你加固——「多练几双就熟了。」（得分 '+score+'）'),()=>{
          toast(play.name+' · '+(G.playItems.filter(x=>x.done).length)+'/'+G.playItems.length+' 件小事',2200);
          if(!save.plays) save.plays={}; save.plays['p'+play.key]=1; commitSave();
        });
      });
      return;
    }
    play.done=true; play.halo.material.color.setHex(0x8FA36B);
    beep(760,.16,'triangle');
    showLine(play.who,play.text,()=>{
      toast(play.name+' · '+(G.playItems.filter(x=>x.done).length)+'/'+G.playItems.length+' 件小事',2200);
      if(!save.plays) save.plays={}; save.plays['p'+play.key]=1; commitSave();
    });
    return;
  }
  if(dist2(0,-8.6)<3.2){
    if(G.roomGot.length<ROOM_ITEMS.length){ toast('还有 '+(ROOM_ITEMS.length-G.roomGot.length)+' 件行装没收拾'); return; }
    departRoom(); return;
  }
  toast('按 E 收行装；绿色光圈是出发前可以做的事（编草鞋、挑水、写家信）');
}
function departRoom(){
  $('fade').classList.add('on');
  setTimeout(()=>{
    showSceneCard('1934 年 10 月 · 于都河畔','队伍连夜渡河，向湘江急进');
    setTimeout(()=>{
      hideSceneCard();
      enterWorld();
      setTimeout(()=>$('fade').classList.remove('on'),120);
    },1900);
  },420);
}
function showSceneCard(big,small){
  const c=$('scene-card');
  c.innerHTML='<div class="big">'+big+'</div><div class="small">'+small+'</div>';
  c.classList.add('on');
}
function hideSceneCard(){ $('scene-card').classList.remove('on'); }

/* ---------------- 小地图 ---------------- */
function drawMinimap(){
  const ctx=mmCtx; if(!ctx||!player) return;
  const S=148,R=S/2,scale=.62;
  ctx.clearRect(0,0,S,S);
  ctx.save();
  ctx.beginPath(); ctx.arc(R,R,R-2,0,Math.PI*2); ctx.clip();
  ctx.fillStyle=G.lv.feature==='snow'?'#E9EDEA':(G.lv.feature==='marsh'?'#C9C6AC':'#E8DCC0');
  ctx.fillRect(0,0,S,S);
  const px=player.position.x,pz=player.position.z;
  const W=(wx,wz)=>[R+(wx-px)*scale,R+(wz-pz)*scale];
  ctx.strokeStyle='#B98A54'; ctx.lineWidth=5; ctx.lineCap='round';
  ctx.beginPath();
  for(let z=50;z>=-50;z-=4){ const a=W(pathX(z),z); if(z===50)ctx.moveTo(a[0],a[1]); else ctx.lineTo(a[0],a[1]); }
  ctx.stroke();
  taskMeshes.forEach((t,i)=>{
    const a=W(t.x,t.z);
    ctx.beginPath(); ctx.arc(a[0],a[1],5,0,Math.PI*2);
    ctx.fillStyle=i<G.taskIdx?'#8FA36B':(i===G.taskIdx?'#C9A227':'#9C8F72');
    ctx.fill(); ctx.strokeStyle='#6B4B2A'; ctx.lineWidth=1.5; ctx.stroke();
  });
  G.clues.forEach(c=>{
    if(c.got) return;
    const a=W(c.x,c.z);
    ctx.beginPath(); ctx.arc(a[0],a[1],4,0,Math.PI*2); ctx.fillStyle='#E8C45C'; ctx.fill();
  });
  G.comrades.forEach(c=>{
    const a=W(c.x,c.z);
    ctx.beginPath(); ctx.arc(a[0],a[1],3.4,0,Math.PI*2); ctx.fillStyle='#5B6B7E'; ctx.fill();
  });
  G.patrols.forEach(p=>{
    const a=W(p.mesh.position.x,p.mesh.position.z);
    ctx.fillStyle='#8E7A3E'; ctx.fillRect(a[0]-4,a[1]-4,8,8);
    ctx.strokeStyle='#3A2F1E'; ctx.lineWidth=1; ctx.strokeRect(a[0]-4,a[1]-4,8,8);
  });
  if(G.sneak&&!G.sneak.cleared){
    const a=W(G.sneak.goal.x,G.sneak.goal.z);
    ctx.beginPath(); ctx.arc(a[0],a[1],5.5,0,Math.PI*2); ctx.fillStyle='#C9A227'; ctx.fill();
    ctx.strokeStyle='#3A2F1E'; ctx.lineWidth=1.4; ctx.stroke();
  }
  (G.roleMarks||[]).forEach(m=>{
    const a=W(m.x,m.z);
    ctx.beginPath(); ctx.arc(a[0],a[1],5,0,Math.PI*2); ctx.fillStyle=m.color; ctx.fill();
    ctx.strokeStyle='#3A2F1E'; ctx.lineWidth=1.4; ctx.stroke();
  });
  if(G.gate){
    const a=W(G.gate.x,G.gate.z);
    ctx.fillStyle='#8A6A48'; ctx.fillRect(a[0]-5,a[1]-3,10,6);
  }
  if(collectMesh&&collectMesh.visible!==false&&!G.gotCodex){
    const a=W(collectMesh.position.x,collectMesh.position.z);
    ctx.beginPath(); ctx.arc(a[0],a[1],4,0,Math.PI*2); ctx.fillStyle='#FFD968'; ctx.fill();
  }
  G.enemies.forEach(e=>{
    if(!e.alive) return;
    const a=W(e.grp.position.x,e.grp.position.z);
    ctx.beginPath(); ctx.arc(a[0],a[1],4,0,Math.PI*2); ctx.fillStyle='#B03A2E'; ctx.fill();
  });
  if(G.lv.feature==='marsh'){
    ctx.fillStyle='rgba(57,66,46,.45)';
    G.patches.forEach(p=>{ const a=W(p[0],p[1]); ctx.beginPath(); ctx.arc(a[0],a[1],p[2]*scale,0,Math.PI*2); ctx.fill(); });
  }
  const a=W(px,pz);
  ctx.beginPath(); ctx.arc(a[0],a[1],6,0,Math.PI*2); ctx.fillStyle='#B03A2E'; ctx.fill();
  ctx.lineWidth=2; ctx.strokeStyle='#F7F0DF'; ctx.stroke();
  ctx.restore();
  ctx.strokeStyle='#8A7B5C'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.arc(R,R,R-2,0,Math.PI*2); ctx.stroke();
}
