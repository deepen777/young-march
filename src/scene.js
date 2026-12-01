function pathX(z){ return Math.sin(z*0.045)*9+Math.sin(z*0.021)*3.5; }
function baseNoise(x,z){
  return Math.sin(x*0.043+1.3)*Math.cos(z*0.036)*2.6
       + Math.sin(x*0.021+z*0.016+2.0)*3.4
       + Math.cos(x*0.087)*Math.sin(z*0.075+0.5)*1.1;
}
function terrainH(x,z){
  const F=G&&G.lv?G.lv.feature:'plain';
  if(F==='bridge'){ return (Math.abs(x)<2.5||Math.abs(z)>40)?0:(Math.abs(x)<6?((Math.abs(x)-2.5)*0.8):(baseNoise(x,z)*0.8+3)); }
  const d=Math.abs(x-pathX(z));
  const flat=Math.min(1,Math.max(0,(d-3.5)/7));
  let h=baseNoise(x,z)*flat;
  h+=Math.max(0,(d-26)/30)*5;
  const r=Math.hypot(x,(z-6)*1.1);
  h+=Math.max(0,(r-58)/45)*11;
  if(F==='marsh') h*=0.45;
  if(F==='hills') h*=1.55;
  if(F==='town') h*=0.5;
  if(F==='finale') h*=0.78;
  if(F==='river') h-=1.5*Math.exp(-Math.pow(z/8,2));
  if(F==='snow') h+=Math.max(0,(-z-8)/60)*5;
  return h;
}
function groundColor(x,z){
  const F=G.lv.feature;
  const n=(Math.sin(x*0.11+z*0.13)+Math.sin(x*0.031-z*0.047))/2;
  const c=new THREE.Color();
  const P=new THREE.Color();
  if(F==='snow'){
    c.setHex(0xECF0EE); P.setHex(0xD6DEE2); c.lerp(P,(n+1)/2*0.65);
    if(Math.abs(x-pathX(z))<2.6) c.lerp(new THREE.Color(0xC9C6BC),0.75);
  }else if(F==='marsh'){
    c.setHex(0x71835A); P.setHex(0x5C6E4C); c.lerp(P,(n+1)/2*0.7);
    for(const p of G.patches){ const dd=Math.hypot(x-p[0],z-p[1]); if(dd<p[2]+1) c.lerp(new THREE.Color(0x39422E),Math.min(1,(p[2]+1-dd)/2.5+0.35)); }
    if(Math.abs(x-pathX(z))<2.4) c.lerp(new THREE.Color(0xA08A66),0.6);
  }else if(F==='bridge'){
    c.setHex(0x86A066); P.setHex(0x72905A); c.lerp(P,(n+1)/2*0.6);
    if(Math.abs(x)<3.2) c.setHex(0x8D9E9A);
  }else{
    c.setHex(0x95B06E); P.setHex(0x7C9B5F); c.lerp(P,(n+1)/2*0.8);
    if(F==='finale') c.lerp(new THREE.Color(0xA8A266),0.3);
    const d=Math.abs(x-pathX(z));
    if(d<2.2) c.setHex(0xC9AC7C);
    else if(d<5.5) c.lerp(new THREE.Color(0xC9AC7C),1-(d-2.2)/3.3);
    if(F==='river'){ const zz=Math.abs(z); if(zz<14) c.lerp(new THREE.Color(0xBCA97C),Math.max(0,1-zz/11)); }
  }
  return c;
}
/* ---- 材质与装饰 ---- */
function pmat(color){ return new THREE.MeshPhongMaterial({color,flatShading:true,shininess:0}); }
function addTree(x,z,snowy,shadeIdx){
  const y=terrainH(x,z); const g=new THREE.Group(); g.position.set(x,y,z);
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,1.5,5),pmat(0x7A5B3A)); trunk.position.y=.75; g.add(trunk);
  const greens=[0x6F8F55,0x7C9C5E,0x5E7F4A,0x8AA363];
  const c1=snowy?0x4E6450:greens[(shadeIdx||0)%4];
  const cone1=new THREE.Mesh(new THREE.ConeGeometry(1.5,2.4,6),pmat(c1)); cone1.position.y=2.4; g.add(cone1);
  const cone2=new THREE.Mesh(new THREE.ConeGeometry(1.1,1.9,6),pmat(c1)); cone2.position.y=3.7; g.add(cone2);
  if(snowy){ const cap=new THREE.Mesh(new THREE.ConeGeometry(.75,1.1,6),pmat(0xF2F4F1)); cap.position.y=4.75; g.add(cap); }
  g.rotation.y=Math.random()*3; const s=.8+Math.random()*.6; g.scale.setScalar(s);
  scene.add(g);
}
function addBush(x,z){
  const y=terrainH(x,z);
  const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.7,0),pmat(Math.random()<.5?0x7C9C5E:0x8AA363));
  m.position.set(x,y+.45,z); m.scale.y=.75; scene.add(m);
}
function addGrass(x,z){
  const y=terrainH(x,z);
  const m=new THREE.Mesh(new THREE.ConeGeometry(.16,.5,4),pmat(Math.random()<.5?0x9DB874:0x86A45F));
  m.position.set(x,y+.22,z); m.rotation.z=(Math.random()-.5)*.5; scene.add(m);
}
function addRock(x,z,s){
  const y=terrainH(x,z);
  const m=new THREE.Mesh(new THREE.DodecahedronGeometry(.7*s,0),pmat(0x9A948A));
  m.position.set(x,y+.3*s,z); m.rotation.set(Math.random(),Math.random()*3,0); scene.add(m);
}
function addHouse(x,z){
  const y=terrainH(x,z); const g=new THREE.Group(); g.position.set(x,y,z);
  const body=new THREE.Mesh(new THREE.BoxGeometry(3.6,2.3,2.8),pmat(0xE3D6B8)); body.position.y=1.15; g.add(body);
  const roof=new THREE.Mesh(new THREE.ConeGeometry(3.1,1.7,4),pmat(0x8A6A48)); roof.position.y=3.0; roof.rotation.y=Math.PI/4; g.add(roof);
  const door=new THREE.Mesh(new THREE.BoxGeometry(.7,1.3,.1),pmat(0x6B4B2A)); door.position.set(0,.65,1.45); g.add(door);
  scene.add(g); return g;
}
function addFlag3D(x,z,h){
  const y=terrainH(x,z); const g=new THREE.Group(); g.position.set(x,y,z);
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.07,.09,h,5),pmat(0x6B4B2A)); pole.position.y=h/2; g.add(pole);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1.05),new THREE.MeshLambertMaterial({color:0xB03A2E,side:THREE.DoubleSide}));
  fl.position.set(.9,h-.62,0); g.add(fl);
  scene.add(g); flagsDecor.push(g); return g;
}
function addCampfire(x,z){
  const y=terrainH(x,z); const g=new THREE.Group(); g.position.set(x,y,z);
  for(let i=0;i<4;i++){ const log=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,1,5),pmat(0x6B4B2A)); log.rotation.z=Math.PI/2; log.rotation.y=i*Math.PI/4; log.position.y=.1; g.add(log); }
  const flame=new THREE.Mesh(new THREE.ConeGeometry(.35,.9,6),new THREE.MeshBasicMaterial({color:0xE8963E})); flame.position.y=.55; g.add(flame);
  scene.add(g); return g;
}
function addCloud(x,y,z){
  const g=new THREE.Group();
  for(let i=0;i<3;i++){
    const m=new THREE.Mesh(new THREE.SphereGeometry(2.2+Math.random()*1.6,7,5),new THREE.MeshLambertMaterial({color:0xFFFFFF,transparent:true,opacity:.85}));
    m.position.set(i*2.6-2.6,Math.random()*.8,Math.random()*1.4); m.scale.y=.55; g.add(m);
  }
  g.position.set(x,y,z); g.userData.drift=.3+Math.random()*.5; scene.add(g); clouds.push(g);
}
function addNPC(x,z,accent){
  const y=terrainH(x,z); const g=new THREE.Group(); g.position.set(x,y,z);
  const uni=0x7E8C9C;
  const body=new THREE.Mesh(new THREE.CylinderGeometry(.4,.48,1.2,7),pmat(accent||uni)); body.position.y=.85; g.add(body);
  const legL=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.6,5),pmat(0x8B97A4)); legL.position.set(.14,.3,0); g.add(legL);
  const legR=legL.clone(); legR.position.x=-.14; g.add(legR);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.32,8,6),pmat(0xE8C39E)); head.position.y=1.78; g.add(head);
  const hat=new THREE.Mesh(new THREE.CylinderGeometry(.4,.42,.14,8),pmat(accent||uni)); hat.position.y=2.02; g.add(hat);
  const brim=new THREE.Mesh(new THREE.BoxGeometry(.52,.05,.3),pmat(accent||uni)); brim.position.set(0,1.94,.36); g.add(brim);
  const star=new THREE.Mesh(new THREE.CircleGeometry(.09,3),new THREE.MeshBasicMaterial({color:0xB03A2E})); star.position.set(0,2.05,.42); star.rotation.x=-.35; g.add(star);
  scene.add(g); return g;
}
function buildRoleMesh(role){
  const g=new THREE.Group();
  /* 对齐角色立绘：蓝灰军装 + 八角帽红星 + 红领章 + 绑腿草鞋 */
  const uni=0x7E8C9C;            // 蓝灰军装
  const legWrap=0x8B97A4;        // 稍浅的绑腿
  function limb(px,py,r,len,mat){
    const pivot=new THREE.Group(); pivot.position.set(px,py,0);
    const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r*.8,len,6),mat); m.position.y=-len/2; pivot.add(m);
    g.add(pivot); return pivot;
  }
  const legMat=pmat(legWrap), armMat=pmat(uni);
  g.userData.legL=limb(.16,.62,.13,.62,legMat);
  g.userData.legR=limb(-.16,.62,.13,.62,legMat);
  // 草鞋（编织凉鞋）
  const shoeL=new THREE.Mesh(new THREE.BoxGeometry(.26,.13,.4),pmat(0xB99868)); shoeL.position.set(0,-.6,.05); g.userData.legL.add(shoeL);
  const strapL=new THREE.Mesh(new THREE.BoxGeometry(.26,.05,.08),pmat(0xA08050)); strapL.position.set(0,-.52,.14); g.userData.legL.add(strapL);
  const shoeR=shoeL.clone(); g.userData.legR.add(shoeR);
  const strapR=strapL.clone(); g.userData.legR.add(strapR);
  // 上衣 + 腰带
  const body=new THREE.Mesh(new THREE.CylinderGeometry(.36,.44,1.05,7),pmat(uni)); body.position.y=1.12; g.add(body);
  const skirt=new THREE.Mesh(new THREE.CylinderGeometry(.44,.46,.18,7),pmat(uni)); skirt.position.y=.66; g.add(skirt);
  const belt=new THREE.Mesh(new THREE.CylinderGeometry(.46,.46,.1,7),pmat(0x5B432C)); belt.position.y=.72; g.add(belt);
  const buckle=new THREE.Mesh(new THREE.BoxGeometry(.12,.08,.05),pmat(0xC9A227)); buckle.position.set(0,.72,.44); g.add(buckle);
  // 红领章
  const collar=new THREE.Mesh(new THREE.BoxGeometry(.5,.12,.42),pmat(0xB03A2E)); collar.position.y=1.62; g.add(collar);
  // 口袋（胸前两只）
  const pk1=new THREE.Mesh(new THREE.BoxGeometry(.16,.18,.03),pmat(0x748394)); pk1.position.set(.14,1.28,.42); g.add(pk1);
  const pk2=pk1.clone(); pk2.position.x=-.14; g.add(pk2);
  // 手臂 + 浅色袖口
  g.userData.armL=limb(.48,1.5,.1,.55,armMat);
  g.userData.armR=limb(-.48,1.5,.1,.55,armMat);
  const cuffL=new THREE.Mesh(new THREE.CylinderGeometry(.105,.105,.09,6),pmat(0xD9CFC0)); cuffL.position.y=-.5; g.userData.armL.add(cuffL);
  const cuffR=cuffL.clone(); g.userData.armR.add(cuffR);
  // 头（大头卡通比例）+ 黑发
  const head=new THREE.Mesh(new THREE.SphereGeometry(.32,9,7),pmat(0xF0C8A0)); head.position.y=1.92; g.add(head);
  const hair=new THREE.Mesh(new THREE.SphereGeometry(.33,9,7,0,Math.PI*2,0,1.15),pmat(0x352A20)); hair.position.set(0,1.95,-.04); g.add(hair);
  // 八角帽 + 帽檐 + 红星
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(.36,.38,.17,8),pmat(uni)); cap.position.y=2.22; g.add(cap);
  const brim=new THREE.Mesh(new THREE.BoxGeometry(.52,.05,.3),pmat(uni)); brim.position.set(0,2.14,.36); g.add(brim);
  const star=new THREE.Mesh(new THREE.CircleGeometry(.09,3),new THREE.MeshBasicMaterial({color:0xC23A2A})); star.position.set(0,2.26,.37); star.rotation.x=-.3; g.add(star);
  // 岗位装具（对应立绘道具）
  function acc(){
    switch(role.id){
      case 'txy':{ // 斜挎信件包：斜背带 + 侧挂帆布包（内有信件）
        const strap=new THREE.Mesh(new THREE.BoxGeometry(.08,.86,.06),pmat(0xA08050));
        strap.position.set(0,1.28,.4); strap.rotation.z=.5; g.add(strap);
        const b=new THREE.Mesh(new THREE.BoxGeometry(.42,.5,.2),pmat(0x9A7B52)); b.position.set(-.46,1.02,0);
        const flap=new THREE.Mesh(new THREE.BoxGeometry(.44,.16,.22),pmat(0x8A6A42)); flap.position.set(0,.2,.01); b.add(flap);
        const letter=new THREE.Mesh(new THREE.BoxGeometry(.26,.08,.02),pmat(0xEFE3C4)); letter.position.set(.02,.18,.11); b.add(letter);
        return b; }
      case 'wsy':{ // 白色红十字药包（背后大背包）+ 腰间白色小包
        const pack=new THREE.Mesh(new THREE.BoxGeometry(.5,.6,.26),pmat(0xEFE9DA)); pack.position.set(0,1.25,-.44);
        const cross=new THREE.Mesh(new THREE.BoxGeometry(.1,.26,.02),pmat(0xB03A2E)); cross.position.set(0,.02,.14); pack.add(cross);
        const cross2=new THREE.Mesh(new THREE.BoxGeometry(.26,.1,.02),pmat(0xB03A2E)); cross2.position.set(0,.02,.14); pack.add(cross2);
        g.add(pack);
        const roll=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.32,6),pmat(0xE8E2D2)); roll.position.set(.42,.85,.1); roll.rotation.z=.2; g.add(roll);
        const small=new THREE.Mesh(new THREE.BoxGeometry(.24,.26,.12),pmat(0xE4DCD0)); small.position.set(-.44,.72,.02); g.add(small);
        return null; }
      case 'shy':{ // 腰间铜号
        const b=new THREE.Mesh(new THREE.CylinderGeometry(.05,.16,.6,7),pmat(0xC9A227)); b.rotation.z=-Math.PI/2.6; b.position.set(.52,.88,.12);
        const rim=new THREE.Mesh(new THREE.TorusGeometry(.16,.03,6,10),pmat(0xB8922A)); rim.rotation.y=Math.PI/2.6; rim.position.set(.72,.72,.12); b.add(rim);
        return b; }
      case 'csy':{ // 背后小铁锅 + 腰间米袋
        const grp=new THREE.Group();
        const pan=new THREE.Mesh(new THREE.CylinderGeometry(.32,.28,.14,9),pmat(0x4A4A48)); pan.rotation.z=Math.PI/2; pan.position.set(0,1.3,-.52); grp.add(pan);
        const handle=new THREE.Mesh(new THREE.BoxGeometry(.05,.05,.3),pmat(0x3C3C3C)); handle.position.set(0,1.3,-.32); grp.add(handle);
        g.add(grp);
        const bag=new THREE.Mesh(new THREE.SphereGeometry(.26,7,5),pmat(0xD8CBB0)); bag.position.set(-.42,1.0,-.1); g.add(bag);
        return null; }
      case 'zcb':{ // 大草帽 + 手持指南针
        const h=new THREE.Mesh(new THREE.CylinderGeometry(.6,.68,.07,10),pmat(0xD3B26A)); h.position.y=2.36;
        const dome=new THREE.Mesh(new THREE.SphereGeometry(.34,8,6,0,Math.PI*2,0,1.2),pmat(0xC9A45A)); dome.position.y=2.36; h.add(dome);
        const comp=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,.05,8),pmat(0xC9A227)); comp.position.set(.46,.85,.28); comp.rotation.x=Math.PI/2; g.add(comp);
        return h; }
      case 'wsw':{ // 腋下笔记本 + 别着的炭笔
        const n=new THREE.Mesh(new THREE.BoxGeometry(.34,.46,.07),pmat(0xC9B98F)); n.position.set(-.48,.98,.16); n.rotation.z=.25;
        const line=new THREE.Mesh(new THREE.BoxGeometry(.26,.02,.005),pmat(0x8A7B5C)); line.position.set(0,.06,.04); n.add(line);
        const pen=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.3,5),pmat(0x2E2620)); pen.position.set(-.4,1.28,.2); pen.rotation.z=.9; g.add(pen);
        return n; }
    }
    return null;
  }
  const a=acc(); if(a) g.add(a);
  return g;
}

/* ================================================================
   敌军（国民党军）造型：土黄军装 + 钢盔/大檐帽，与我军灰蓝军装明显区别
================================================================ */
function buildEnemyMesh(kind){
  kind=kind||'soldier';
  const g=new THREE.Group();
  const khaki=0xB2A26C;       // 土黄军装
  const pants=0x8F8155;       // 军裤
  const puttee=0x6C6244;      // 绑腿
  const boot=0x2E2A24;        // 皮鞋
  function limb(px,py,r,len,mat){
    const pivot=new THREE.Group(); pivot.position.set(px,py,0);
    const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r*.82,len,6),mat); m.position.y=-len/2; pivot.add(m);
    g.add(pivot); return pivot;
  }
  g.userData.legL=limb(.17,.66,.14,.64,pmat(pants));
  g.userData.legR=limb(-.17,.66,.14,.64,pmat(pants));
  [g.userData.legL,g.userData.legR].forEach(l=>{
    const p=new THREE.Mesh(new THREE.CylinderGeometry(.148,.148,.26,6),pmat(puttee)); p.position.y=-.42; l.add(p);
    const b=new THREE.Mesh(new THREE.BoxGeometry(.26,.14,.42),pmat(boot)); b.position.set(0,-.64,.06); l.add(b);
  });
  // 上身
  const body=new THREE.Mesh(new THREE.CylinderGeometry(.38,.46,1.08,7),pmat(khaki)); body.position.y=1.16; g.add(body);
  const belt=new THREE.Mesh(new THREE.CylinderGeometry(.47,.47,.12,7),pmat(0x5E4E2E)); belt.position.y=.74; g.add(belt);
  const buckle=new THREE.Mesh(new THREE.BoxGeometry(.14,.1,.05),pmat(0xA89258)); buckle.position.set(0,.74,.45); g.add(buckle);
  const baldric=new THREE.Mesh(new THREE.BoxGeometry(.1,.92,.05),pmat(0x5E4E2E)); baldric.position.set(0,1.22,.42); baldric.rotation.z=.44; g.add(baldric);
  const pk=new THREE.Mesh(new THREE.BoxGeometry(.16,.16,.03),pmat(0xA2925E)); pk.position.set(.15,1.32,.44); g.add(pk);
  const pk2=pk.clone(); pk2.position.x=-.15; g.add(pk2);
  const pouch=new THREE.Mesh(new THREE.BoxGeometry(.52,.17,.15),pmat(0x7A6A44)); pouch.position.set(0,.98,.43); g.add(pouch);
  // 手臂
  g.userData.armL=limb(.5,1.52,.11,.56,pmat(khaki));
  g.userData.armR=limb(-.5,1.52,.11,.56,pmat(khaki));
  const cuffL=new THREE.Mesh(new THREE.CylinderGeometry(.115,.115,.08,6),pmat(0x9E8E5C)); cuffL.position.y=-.5; g.userData.armL.add(cuffL);
  const cuffR=cuffL.clone(); g.userData.armR.add(cuffR);
  // 头
  const head=new THREE.Mesh(new THREE.SphereGeometry(.31,9,7),pmat(0xDFB287)); head.position.y=1.9; g.add(head);
  if(kind==='officer'){
    // 大檐帽
    const crown=new THREE.Mesh(new THREE.CylinderGeometry(.39,.36,.15,10),pmat(0xA8985F)); crown.position.y=2.21; g.add(crown);
    const band=new THREE.Mesh(new THREE.CylinderGeometry(.367,.367,.07,10),pmat(0x4A4028)); band.position.y=2.11; g.add(band);
    const brim=new THREE.Mesh(new THREE.CylinderGeometry(.45,.47,.045,12),pmat(0x3A3324)); brim.position.set(0,2.05,.06); g.add(brim);
    const badge=new THREE.Mesh(new THREE.CircleGeometry(.055,10),new THREE.MeshBasicMaterial({color:0xF0EFE6})); badge.position.set(0,2.15,.37); badge.rotation.x=-.12; g.add(badge);
    const c1=new THREE.Mesh(new THREE.BoxGeometry(.15,.1,.04),pmat(0x8E2F26)); c1.position.set(.17,1.62,.42); g.add(c1);
    const c2=c1.clone(); c2.position.x=-.17; g.add(c2);
    const holster=new THREE.Mesh(new THREE.BoxGeometry(.15,.22,.11),pmat(0x4A3A28)); holster.position.set(.42,.7,.12); g.add(holster);
  }else{
    // 德式钢盔
    const dome=new THREE.Mesh(new THREE.SphereGeometry(.35,10,8,0,Math.PI*2,0,1.5),pmat(0x8A8256)); dome.position.y=1.94; g.add(dome);
    const rim=new THREE.Mesh(new THREE.CylinderGeometry(.385,.415,.07,12),pmat(0x77703F)); rim.position.y=1.89; g.add(rim);
    const badge=new THREE.Mesh(new THREE.CircleGeometry(.05,8),new THREE.MeshBasicMaterial({color:0xEFEEE4})); badge.position.set(0,1.93,.375); badge.rotation.x=-.1; g.add(badge);
  }
  // 背包 + 水壶 + 步枪
  const pack=new THREE.Mesh(new THREE.BoxGeometry(.52,.6,.26),pmat(0x7A6C4A)); pack.position.set(0,1.18,-.46); g.add(pack);
  const bedroll=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.52,6),pmat(0x8A7A52)); bedroll.rotation.z=Math.PI/2; bedroll.position.set(0,1.5,-.46); g.add(bedroll);
  const flask=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.18,7),pmat(0x6E6A50)); flask.position.set(.34,.86,-.22); g.add(flask);
  const rifleGrp=new THREE.Group();
  const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,1.0,6),pmat(0x3A3A38)); barrel.position.y=.28; rifleGrp.add(barrel);
  const stock=new THREE.Mesh(new THREE.BoxGeometry(.11,.46,.13),pmat(0x5E4326)); stock.position.y=-.32; rifleGrp.add(stock);
  const bayonet=new THREE.Mesh(new THREE.ConeGeometry(.04,.26,4),pmat(0xB9BCC0)); bayonet.position.y=.9; rifleGrp.add(bayonet);
  rifleGrp.position.set(.44,1.0,-.12); rifleGrp.rotation.z=.34; rifleGrp.rotation.x=-.18; g.add(rifleGrp);
  g.userData.rifle=rifleGrp;
  return g;
}

/* ================================================================
   环境装饰（多地貌：竹林 / 油菜花田 / 稻田 / 梯田 / 池塘 / 芦苇 / 草垛 / 村舍 / 路标 / 枯树 / 敌哨楼）
================================================================ */
function addBamboo(x,z){
  const y=terrainH(x,z), g=new THREE.Group(); g.position.set(x,y,z);
  const n=3+Math.floor(Math.random()*3);
  for(let i=0;i<n;i++){
    const h=3.4+Math.random()*2.4;
    const st=new THREE.Mesh(new THREE.CylinderGeometry(.07,.09,h,5),pmat(0x93A85E));
    st.position.set((Math.random()-.5)*1.4,h/2,(Math.random()-.5)*1.4); g.add(st);
    for(let k=0;k<3;k++){
      const lf=new THREE.Mesh(new THREE.ConeGeometry(.36,.55,4),pmat(0x7CA650));
      lf.position.set(st.position.x+(Math.random()-.5)*.6, h*.6+k*.52, st.position.z+(Math.random()-.5)*.6);
      lf.rotation.z=(Math.random()-.5)*1.7; lf.rotation.x=(Math.random()-.5)*1.3; g.add(lf);
    }
  }
  scene.add(g);
}
function addFlowerField(x,z,r){
  const g=new THREE.Group(); g.position.set(x,terrainH(x,z),z);
  const base=new THREE.Mesh(new THREE.CylinderGeometry(r,r*.93,.14,12),pmat(0xBFBE6A)); base.position.y=.07; g.add(base);
  for(let i=0;i<24;i++){
    const a=Math.random()*6.28, rr=Math.sqrt(Math.random())*r*.9;
    const f=new THREE.Mesh(new THREE.IcosahedronGeometry(.17,0),pmat(Math.random()<.72?0xE9D45C:0xD6C046));
    f.position.set(Math.cos(a)*rr,.28+Math.random()*.1,Math.sin(a)*rr); g.add(f);
  }
  g.rotation.y=Math.random()*3; scene.add(g);
}
function addPaddy(x,z,w,d){
  const y=terrainH(x,z);
  const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=(Math.random()-.5)*.3;
  const water=new THREE.Mesh(new THREE.BoxGeometry(w,.06,d),new THREE.MeshPhongMaterial({color:0x9DBBA4,transparent:true,opacity:.85,shininess:40}));
  water.position.y=.1; g.add(water);
  for(let i=0;i<4;i++){
    const ridge=new THREE.Mesh(new THREE.BoxGeometry(w,.16,.24),pmat(0xA98E62)); ridge.position.set(0,.11,-d/2+d*(i/3)); g.add(ridge);
  }
  for(let i=0;i<22;i++){
    const s=new THREE.Mesh(new THREE.ConeGeometry(.09,.34,3),pmat(0x8FB05A));
    s.position.set((Math.random()-.5)*w*.9,.26,(Math.random()-.5)*d*.9); g.add(s);
  }
  scene.add(g);
}
function addTerraces(cx,cz){
  for(let i=0;i<4;i++){
    const w=16+i*5, y=terrainH(cx,cz)+i*.55;
    const step=new THREE.Mesh(new THREE.BoxGeometry(w,.5,w*.7),pmat(i%2?0xA8A268:0x93A45E));
    step.position.set(cx+(Math.random()-.5)*2,y+i*.1,cz+(i-1.5)*6); step.rotation.y=(Math.random()-.5)*.12; scene.add(step);
    const edge=new THREE.Mesh(new THREE.BoxGeometry(w,.22,.4),pmat(0x8A7A52));
    edge.position.set(step.position.x,y+i*.1+.34,step.position.z+w*.35); scene.add(edge);
  }
}
function addPond(x,z,r){
  const y=terrainH(x,z);
  const w=new THREE.Mesh(new THREE.CylinderGeometry(r,r*.9,.1,14),new THREE.MeshPhongMaterial({color:0x7FA6B8,transparent:true,opacity:.9,shininess:60}));
  w.position.set(x,y+.04,z); scene.add(w);
  for(let i=0;i<7;i++){
    const a=Math.random()*6.28;
    const rk=new THREE.Mesh(new THREE.DodecahedronGeometry(.3+Math.random()*.3,0),pmat(0x9A948A));
    rk.position.set(x+Math.cos(a)*r*1.02,y+.12,z+Math.sin(a)*r*1.02); scene.add(rk);
  }
  for(let i=0;i<8;i++){
    const lf=new THREE.Mesh(new THREE.CircleGeometry(.26,7),pmat(0x7C9C5E));
    lf.rotation.x=-Math.PI/2; lf.position.set(x+(Math.random()-.5)*r*1.3,y+.09,z+(Math.random()-.5)*r*1.3); scene.add(lf);
  }
}
function addReeds(x,z){
  const y=terrainH(x,z), g=new THREE.Group(); g.position.set(x,y,z);
  for(let i=0;i<9;i++){
    const h=.9+Math.random()*1.1;
    const st=new THREE.Mesh(new THREE.CylinderGeometry(.03,.04,h,4),pmat(0xA8A468));
    st.position.set((Math.random()-.5)*2.4,h/2,(Math.random()-.5)*2.4); st.rotation.z=(Math.random()-.5)*.3; g.add(st);
    const tip=new THREE.Mesh(new THREE.SphereGeometry(.07,5,4),pmat(0x8A7B4E)); tip.position.set(st.position.x,h,st.position.z); g.add(tip);
  }
  scene.add(g);
}
function addHaystack(x,z){
  const y=terrainH(x,z), g=new THREE.Group(); g.position.set(x,y,z);
  const base=new THREE.Mesh(new THREE.CylinderGeometry(.9,1.0,.9,8),pmat(0xC9AE6E)); base.position.y=.45; g.add(base);
  const top=new THREE.Mesh(new THREE.ConeGeometry(1.02,1.1,8),pmat(0xD6BC7C)); top.position.y=1.42; g.add(top);
  g.rotation.y=Math.random()*3; scene.add(g);
  return {x,z};
}
function addVillage(x,z,n){
  n=n||3;
  for(let i=0;i<n;i++){
    const hx=x+(i%2?1:-1)*(3.6+Math.random()*7), hz=z-(i*5.4)+Math.random()*3;
    const h=addHouse(hx,hz);
    h.rotation.y=(Math.random()-.5)*.5;
    const fence=new THREE.Mesh(new THREE.BoxGeometry(2.4,.5,.16),pmat(0xB29A6C));
    fence.position.set(hx+2.1,terrainH(hx+2.1,hz)+.25,hz+.6); scene.add(fence);
  }
}
function addSignpost(x,z){
  const y=terrainH(x,z), g=new THREE.Group(); g.position.set(x,y,z);
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.06,.07,1.9,5),pmat(0x8A6A48)); pole.position.y=.95; g.add(pole);
  const board=new THREE.Mesh(new THREE.BoxGeometry(.9,.32,.06),pmat(0xC9B98F)); board.position.set(.38,1.6,0); board.rotation.z=-.06; g.add(board);
  const board2=new THREE.Mesh(new THREE.BoxGeometry(.7,.26,.06),pmat(0xC9B98F)); board2.position.set(-.3,1.2,0); g.add(board2);
  scene.add(g);
}
function addDeadTree(x,z){
  const y=terrainH(x,z), g=new THREE.Group(); g.position.set(x,y,z);
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.16,.3,3.2,5),pmat(0x6B5B48)); trunk.position.y=1.6; trunk.rotation.z=(Math.random()-.5)*.2; g.add(trunk);
  for(let i=0;i<4;i++){
    const br=new THREE.Mesh(new THREE.CylinderGeometry(.05,.1,1.3+Math.random(),4),pmat(0x6B5B48));
    br.position.set((Math.random()-.5)*.9,2.0+i*.35,(Math.random()-.5)*.9);
    br.rotation.z=(Math.random()-.5)*2.2; br.rotation.x=(Math.random()-.5)*1.6; g.add(br);
  }
  scene.add(g);
}
function addWatchtower(x,z){
  const y=terrainH(x,z), g=new THREE.Group(); g.position.set(x,y,z);
  for(const sx of [.9,-.9]) for(const sz of [.9,-.9]){
    const leg=new THREE.Mesh(new THREE.CylinderGeometry(.1,.13,4.2,5),pmat(0x8A7A52));
    leg.position.set(sx,2.1,sz); leg.rotation.z=sx*.03; g.add(leg);
  }
  const floor=new THREE.Mesh(new THREE.BoxGeometry(2.6,.2,2.6),pmat(0x9A8A5E)); floor.position.y=4.2; g.add(floor);
  const rail=new THREE.Mesh(new THREE.BoxGeometry(2.6,.5,.12),pmat(0xA8985F)); rail.position.set(0,4.5,-1.24); g.add(rail);
  const rail2=rail.clone(); rail2.position.z=1.24; g.add(rail2);
  const roof=new THREE.Mesh(new THREE.ConeGeometry(2.1,1.2,4),pmat(0x7A6A48)); roof.position.y=5.5; roof.rotation.y=Math.PI/4; g.add(roof);
  scene.add(g);
  return g;
}
function addOxcart(x,z){
  const y=terrainH(x,z), g=new THREE.Group(); g.position.set(x,y,z);
  const bed=new THREE.Mesh(new THREE.BoxGeometry(1.6,.14,2.4),pmat(0x9A7B52)); bed.position.y=.62; g.add(bed);
  for(const sx of [.8,-.8]){
    const wheel=new THREE.Mesh(new THREE.TorusGeometry(.5,.08,6,12),pmat(0x6B4B2A));
    wheel.position.set(sx,.5,0); wheel.rotation.y=Math.PI/2; g.add(wheel);
  }
  const shaft=new THREE.Mesh(new THREE.BoxGeometry(.12,.12,1.8),pmat(0x8A6A48)); shaft.position.set(.3,.72,1.8); g.add(shaft);
  g.rotation.y=Math.random()*3; scene.add(g);
}
function addBoat(x,z,ry){
  const y=terrainH(x,z), g=new THREE.Group(); g.position.set(x,y+.12,z);
  const hull=new THREE.Mesh(new THREE.BoxGeometry(1.15,.4,3.2),pmat(0x8A6A48)); g.add(hull);
  const bow=new THREE.Mesh(new THREE.ConeGeometry(.58,.95,4),pmat(0x8A6A48));
  bow.rotation.x=-Math.PI/2; bow.position.set(0,.02,1.98); g.add(bow);
  const rim=new THREE.Mesh(new THREE.BoxGeometry(1.32,.12,3.3),pmat(0x9A7B52)); rim.position.y=.2; g.add(rim);
  const seat=new THREE.Mesh(new THREE.BoxGeometry(1.1,.08,.3),pmat(0xB29A6C)); seat.position.set(0,.24,.4); g.add(seat);
  g.rotation.y=ry||0; scene.add(g);
}
function addFenceRun(z0,z1,side){
  for(let z=z0;z>z1;z-=3.4){
    const x=pathX(z)+side*3.6, y=terrainH(x,z);
    const post=new THREE.Mesh(new THREE.BoxGeometry(.12,1.0,.12),pmat(0x8A6A48));
    post.position.set(x,y+.5,z); post.rotation.z=(Math.random()-.5)*.12; scene.add(post);
    const rail=new THREE.Mesh(new THREE.BoxGeometry(.08,.1,3.2),pmat(0x9A7B52));
    rail.position.set(x,y+.72,z-1.7); rail.rotation.x=(Math.random()-.5)*.08; scene.add(rail);
  }
}
function addPole(x,z){
  const y=terrainH(x,z);
  const p1=new THREE.Mesh(new THREE.CylinderGeometry(.1,.13,5.2,5),pmat(0x6B5B48));
  p1.position.set(x,y+2.6,z); scene.add(p1);
  const arm=new THREE.Mesh(new THREE.BoxGeometry(1.3,.1,.1),pmat(0x6B5B48));
  arm.position.set(x,y+4.7,z); scene.add(arm);
}
function addMilestone(x,z){
  const y=terrainH(x,z);
  const st=new THREE.Mesh(new THREE.BoxGeometry(.42,1.1,.24),pmat(0xB0A896)); st.position.set(x,y+.55,z); st.rotation.y=(Math.random()-.5)*.3; scene.add(st);
}

function buildWorld(){
  const lv=G.lv;
  if(!renderer){
    renderer=new THREE.WebGLRenderer({canvas,antialias:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<900?1.5:2));
  }
  renderer.setSize(innerWidth,innerHeight,false);
  scene=new THREE.Scene();
  scene.background=new THREE.Color(lv.sky);
  scene.fog=new THREE.FogExp2(lv.sky,lv.fog);
  camera3=new THREE.PerspectiveCamera(56,innerWidth/innerHeight,.1,400);
  scene.add(new THREE.HemisphereLight(0xFFF8E8,0x8A9B78,1.0));
  const sun=new THREE.DirectionalLight(0xFFF2D8,.85); sun.position.set(35,55,25); scene.add(sun);
  G.patches=[[-8,10,5.5],[7,-6,6],[-5,-24,5],[11,-32,4.5],[3,24,4]];
  clouds=[]; flagsDecor=[]; patchFlags=[];
  // 天空穹顶（渐变）
  const skyGeo=new THREE.SphereGeometry(190,18,10);
  const sc=[]; const posA=skyGeo.attributes.position;
  const zen=new THREE.Color(lv.sky).multiplyScalar(.92), hor=new THREE.Color(0xEDE8D8);
  for(let i=0;i<posA.count;i++){
    const t=Math.min(1,Math.max(0,(posA.getY(i)/190+1)/2));
    const c=hor.clone().lerp(zen,t); sc.push(c.r,c.g,c.b);
  }
  skyGeo.setAttribute('color',new THREE.Float32BufferAttribute(sc,3));
  scene.add(new THREE.Mesh(skyGeo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false})));
  // 地形（顶点位移 + 顶点色，土路画进地形）
  let geo=new THREE.PlaneGeometry(280,280,112,112);
  geo.rotateX(-Math.PI/2);
  const pos=geo.attributes.position;
  const colors=[];
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i);
    pos.setY(i,terrainH(x,z));
    const c=groundColor(x,z); colors.push(c.r,c.g,c.b);
  }
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo=geo.toNonIndexed(); geo.computeVertexNormals();
  const ground=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true}));
  scene.add(ground);
  // 远山
  for(let i=0;i<14;i++){
    const ang=(i/14)*Math.PI*2+Math.random()*.3;
    const R=95+Math.random()*35;
    const m=new THREE.Mesh(new THREE.ConeGeometry(14+Math.random()*12,16+Math.random()*16,5),
      pmat(i%2?0x8FA08C:0x7E9083));
    m.position.set(Math.cos(ang)*R,0,Math.sin(ang)*R-10);
    scene.add(m);
  }
  // 云
  for(let i=0;i<7;i++) addCloud((Math.random()-.5)*160,30+Math.random()*14,(Math.random()-.5)*160);
  // 水面（河流关）
  if(lv.feature==='river'){
    waterMesh=new THREE.Mesh(new THREE.PlaneGeometry(280,26,1,1),
      new THREE.MeshLambertMaterial({color:0x6FA3C4,transparent:true,opacity:.92}));
    waterMesh.rotation.x=-Math.PI/2; waterMesh.position.set(0,-.5,0); scene.add(waterMesh);
    for(let i=0;i<6;i++){
      const raft=new THREE.Mesh(new THREE.BoxGeometry(3.6,.35,1.7),pmat(0x9A7B52));
      const rz=(i<3?18+Math.random()*10:-18-Math.random()*10);
      raft.position.set(pathX(rz)+(Math.random()-.5)*8,-.25,rz); raft.rotation.y=(Math.random()-.5)*.5; scene.add(raft);
    }
  }
  // 铁索桥（泸定桥）
  if(lv.feature==='bridge'){
    waterMesh=new THREE.Mesh(new THREE.PlaneGeometry(280,34,1,1),
      new THREE.MeshLambertMaterial({color:0x5E86A8,transparent:true,opacity:.95}));
    waterMesh.rotation.x=-Math.PI/2; waterMesh.position.set(0,-1.1,5); scene.add(waterMesh);
    for(let z=37;z>=-27;z-=2.1){
      const plank=new THREE.Mesh(new THREE.BoxGeometry(2.0,.22,1.6),pmat(0x9A7B52));
      plank.position.set(0,.35,z); if(Math.random()<.15) plank.rotation.z=.06; scene.add(plank);
    }
    for(const sx of [1.05,-1.05]){
      const cable=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,66,5),pmat(0x7A5B3A));
      cable.rotation.x=Math.PI/2; cable.position.set(sx,1.1,5); scene.add(cable);
    }
    for(const zz of [38,-28]){
      const tow=new THREE.Mesh(new THREE.BoxGeometry(3.4,4.6,2.2),pmat(0x8A8274)); tow.position.set(0,2.3,zz); scene.add(tow);
      const roof=new THREE.Mesh(new THREE.ConeGeometry(2.8,1.6,4),pmat(0x8A6A48)); roof.position.set(0,5.4,zz); roof.rotation.y=Math.PI/4; scene.add(roof);
    }
    for(let i=0;i<12;i++){ addTree((Math.random()<.5?-1:1)*(9+Math.random()*26),40+Math.random()*30); addTree((Math.random()<.5?-1:1)*(9+Math.random()*26),-30-Math.random()*30); }
  }
  // 植被与装饰（多地貌分层布置）
  const F=lv.feature;
  const away=(x,z,d)=>Math.abs(x-pathX(z))>d;
  // 通用底层：草丛 + 路边碎石
  for(let i=0;i<88;i++){
    const x=(Math.random()-.5)*172,z=(Math.random()-.5)*158;
    if(!away(x,z,2.8)) continue;
    addGrass(x,z);
  }
  for(let z=44;z>=-44;z-=6) addRock(pathX(z)+(Math.random()<.5?-3.6:3.6)+(Math.random()-.5),z+(Math.random()-.5)*3,.3+Math.random()*.28);

  if(F==='plain'||F==='town'){
    for(let i=0;i<26;i++){ const x=(Math.random()-.5)*164,z=(Math.random()-.5)*144; if(away(x,z,6)) addTree(x,z,false,i); }
    for(let i=0;i<16;i++){ const x=(Math.random()-.5)*150,z=(Math.random()-.5)*130; if(away(x,z,5)) addBush(x,z); }
    for(let i=0;i<5;i++){ const x=(Math.random()<.5?-1:1)*(15+Math.random()*28),z=-32+Math.random()*68; addBamboo(x,z); }
    for(let i=0;i<3;i++){ const x=(Math.random()<.5?-1:1)*(19+Math.random()*16),z=-28+Math.random()*62; addFlowerField(x,z,3.0+Math.random()*2.2); }
    for(let i=0;i<2;i++){ const x=(Math.random()<.5?-1:1)*(21+Math.random()*10),z=-18+Math.random()*48; addPaddy(x,z,10,7); }
    addPond((Math.random()<.5?-1:1)*25,-4+Math.random()*22,4.4);
    for(let i=0;i<4;i++){ const x=(Math.random()<.5?-1:1)*(13+Math.random()*15),z=-34+Math.random()*70; addHaystack(x,z); }
    for(let z=26;z>=-30;z-=22) addSignpost(pathX(z)+(Math.random()<.5?-3.4:3.4),z);
    addFenceRun(30,-6,1); addFenceRun(6,-26,-1);
    for(let z=24;z>=-32;z-=16) addPole(pathX(z)+(Math.random()<.5?-7:7),z);
  }
  if(F==='town'){
    addVillage(pathX(24)-12,24,3);
    addVillage(pathX(-13)+13,-13,2);
    addOxcart(pathX(10)-8,10); addOxcart(pathX(-26)+9,-26);
    addMilestone(pathX(0)+3.6,0);
  }
  if(F==='hills'){
    for(let i=0;i<3;i++) addTerraces((Math.random()<.5?-1:1)*(20+Math.random()*16),-26+Math.random()*56);
    for(let i=0;i<22;i++){ const x=(Math.random()-.5)*160,z=(Math.random()-.5)*140; if(away(x,z,5.5)) addTree(x,z,false,i); }
    for(let i=0;i<5;i++){ const x=(Math.random()<.5?-1:1)*(38+Math.random()*26),z=(Math.random()-.5)*100; addRock(x,z,1.5+Math.random()); }
    for(let i=0;i<4;i++){ const x=(Math.random()<.5?-1:1)*(15+Math.random()*20),z=-30+Math.random()*60; addBamboo(x,z); }
    addWatchtower(pathX(-18)-14,-18);
    for(let i=0;i<3;i++){ const x=(Math.random()<.5?-1:1)*(24+Math.random()*14),z=-24+Math.random()*50; addHaystack(x,z); }
  }
  if(F==='river'){
    for(let i=0;i<26;i++){ const x=(Math.random()-.5)*170,z=(Math.random()-.5)*150; if(away(x,z,4)) addReeds(x,z); }
    for(let i=0;i<20;i++){ const x=(Math.random()-.5)*160,z=(Math.random()-.5)*140; if(away(x,z,6)) addTree(x,z,false,i); }
    for(let i=0;i<14;i++){ const x=(Math.random()-.5)*92,z=(Math.random()-.5)*82; addRock(x,z,.8+Math.random()*1.2); }
    for(let i=0;i<3;i++) addWatchtower((Math.random()<.5?-1:1)*(20+Math.random()*8),-34+Math.random()*46);
    for(let i=0;i<4;i++){ const x=(Math.random()<.5?-1:1)*(15+Math.random()*11),z=-30+Math.random()*52; addBamboo(x,z); }
    addSignpost(pathX(20)-4,20);
    for(let i=0;i<3;i++) addHaystack((Math.random()<.5?-1:1)*(12+Math.random()*10),-24+Math.random()*46);
    if(G.idx===5){                                   // 金沙江：渡口边的木船
      for(let i=0;i<4;i++) addBoat(pathX(-30+i*7)+((i%2)?-7:7),-30+i*7,(Math.random()-.5)*.5);
      for(let i=0;i<6;i++){
        const zz=-34+i*4, xx=pathX(zz)+(i%2?4.2:-4.2);
        const pile=new THREE.Mesh(new THREE.CylinderGeometry(.12,.14,1.5,5),pmat(0x7A5B3A));
        pile.position.set(xx,terrainH(xx,zz)+.7,zz); scene.add(pile);
      }
    }
    if(G.idx===4){ for(let i=0;i<3;i++) addTerraces((i%2?1:-1)*(20+i*3),-24+i*22); }
  }
  if(F==='bridge'){
    for(let i=0;i<10;i++){
      const sx=(i%2?1:-1)*(9+Math.random()*22), zz=40-Math.random()*76;
      const cliff=new THREE.Mesh(new THREE.ConeGeometry(5+Math.random()*6,12+Math.random()*16,5),pmat(0x8A8578));
      cliff.position.set(sx,4,zz); cliff.rotation.y=Math.random()*3; scene.add(cliff);
    }
    for(let i=0;i<16;i++){ const x=(Math.random()<.5?-1:1)*(10+Math.random()*26),z=-34+Math.random()*70; addTree(x,z,false,i); }
    for(let i=0;i<8;i++){ const x=(Math.random()<.5?-1:1)*(11+Math.random()*14),z=-30+Math.random()*60; addBamboo(x,z); }
  }
  if(F==='plain'){ for(let i=0;i<3;i++) addFlag3D(pathX(30-i*18)+4.5,30-i*18,3.6); }
  if(F==='finale'){ for(let i=0;i<6;i++) addFlag3D(pathX(18)+(-14+i*5.6),18-Math.abs(i-2.5)*1.5,4.2); addCampfire(pathX(0)-5,0); addCampfire(pathX(-12)+5,-12); }
  if(F==='snow'){
    for(let i=0;i<24;i++){ const x=(Math.random()-.5)*170,z=(Math.random()-.5)*150; if(away(x,z,6)) addTree(x,z,true); }
    for(let i=0;i<10;i++){ const x=(Math.random()-.5)*150,z=(Math.random()-.5)*130; if(away(x,z,5)) addRock(x,z,.8+Math.random()); }
    for(let z=40;z>=-40;z-=6){ const rp=new THREE.Mesh(new THREE.ConeGeometry(.14,.7,4),pmat(0xC9B98F)); rp.position.set(pathX(z)+3.2,terrainH(pathX(z)+3.2,z)+.35,z); scene.add(rp); }
    addCampfire(pathX(14)+3.5,14); addCampfire(pathX(-14)+3.5,-14);
    for(let i=0;i<6;i++) addSignpost(pathX(-38+i*15)+(i%2?3.2:-3.2),-38+i*15);
    for(let i=0;i<9;i++){ const x=(Math.random()-.5)*124,z=(Math.random()-.5)*112; if(away(x,z,6)) addDeadTree(x,z); }
  }
  if(F==='marsh'){
    for(let i=0;i<9;i++){ const x=(Math.random()-.5)*160,z=(Math.random()-.5)*140; if(away(x,z,5)) addTree(x,z,false,i); }
    for(let i=0;i<46;i++){ const x=(Math.random()-.5)*150,z=(Math.random()-.5)*130; addGrass(x,z); }
    for(let i=0;i<22;i++){ const x=(Math.random()-.5)*150,z=(Math.random()-.5)*130; if(away(x,z,3.2)) addReeds(x,z); }
    for(let i=0;i<11;i++){ const x=(Math.random()-.5)*132,z=(Math.random()-.5)*122; if(away(x,z,6)) addDeadTree(x,z); }
    addPond(-22,12,3.4); addPond(18,-16,2.8);
  }
  if(F==='finale'){
    addVillage(pathX(-24)+15,-24,3);
    for(let i=0;i<8;i++) addHaystack((Math.random()<.5?-1:1)*(12+Math.random()*17),-30+Math.random()*60);
    for(let i=0;i<14;i++){ const x=(Math.random()-.5)*140,z=(Math.random()-.5)*120; if(away(x,z,6)) addTree(x,z,false,i); }
  }
  // 任务点
  taskMeshes=[]; patchFlags=[];
  const offs=lv.offs||[0,0,0];
  for(let i=0;i<lv.tasks.length;i++){
    const z=34-i*20, x=pathX(z)+(offs[i%offs.length]||0)*0.8;
    const ty=terrainH(x,z);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(1.25,.13,8,22),new THREE.MeshBasicMaterial({color:0xC9A227}));
    ring.rotation.x=-Math.PI/2; ring.position.set(x,ty+.12,z); scene.add(ring);
    const npc=addNPC(x,z);
    const mk=new THREE.Group();
    const bar=new THREE.Mesh(new THREE.BoxGeometry(.16,.42,.16),new THREE.MeshBasicMaterial({color:0xB03A2E})); mk.add(bar);
    const dot=new THREE.Mesh(new THREE.SphereGeometry(.1,6,5),new THREE.MeshBasicMaterial({color:0xB03A2E})); dot.position.y=-.34; mk.add(dot);
    mk.position.set(x,ty+2.9,z); scene.add(mk);
    taskMeshes.push({x,z,ring,npc,mark:mk,done:false});
  }
  // 收集物
  const zc=10-(G.idx%4)*14, xc=pathX(zc)+((G.idx%2)?9:-9);
  const grp=new THREE.Group();
  const orb=new THREE.Mesh(new THREE.SphereGeometry(.42,10,8),new THREE.MeshBasicMaterial({color:0xFFD968})); grp.add(orb);
  const halo=new THREE.Mesh(new THREE.TorusGeometry(.72,.06,8,18),new THREE.MeshBasicMaterial({color:0xFFE28A})); halo.rotation.x=-Math.PI/2; grp.add(halo);
  grp.position.set(xc,terrainH(xc,zc)+.95,zc); scene.add(grp);
  collectMesh=grp; collectMesh.userData.orb=orb; collectMesh.userData.halo=halo;
  // 敌哨（国民党军）
  guards=[];
  if(lv.guards){
    const gz=-10,gx=pathX(gz);
    const g=buildEnemyMesh('soldier');
    g.position.set(gx-16,terrainH(gx-16,gz),gz); g.rotation.y=Math.PI/2; scene.add(g);
    guards.push({mesh:g,x1:gx-18,x2:gx+18,z:gz,dir:1,speed:2.0});
  }
  // 玩家
  player=buildRoleMesh(G.role);
  player.position.set(pathX(46),terrainH(pathX(46),46),46);
  player.rotation.y=Math.PI; scene.add(player);
  playerShadow=new THREE.Mesh(new THREE.CircleGeometry(.55,12),new THREE.MeshBasicMaterial({color:0x2E2A1E,transparent:true,opacity:.22}));
  playerShadow.rotation.x=-Math.PI/2; scene.add(playerShadow);
  G.walkT=0;
  mmCtx=$('minimap').getContext('2d');
  updateTaskVisuals();
}
