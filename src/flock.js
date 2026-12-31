import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const { sin, cos, PI } = Math;
const cream = 0xfff4da, ivory = 0xfff9e9, apricot = 0xffbf4e;
const brown = 0x512d2b, espresso = 0x321b23, blush = 0xff8466, gold = 0xf8ae47;

// The horns curl in the plane of the face. Both their front and back stay
// visible as the sheep turn. Vary the tube radius along the curl for a ribbed tip.
function curl(side) {
  const points=[];
  for(let i=0;i<=50;i++){
    const u=i/50, angle=PI*(1.08-u*2.51), r=.315-.272*u;
    points.push(new T.Vector3(side*(.859+r*cos(angle)),.823+r*sin(angle),.018+.105*u));
  }
  const path=new T.CatmullRomCurve3(points);
  const geo=new T.TubeGeometry(path,50,.12,10,false);
  const pos=geo.attributes.position;
  const p=new T.Vector3(),center=new T.Vector3();
  for(let i=0;i<=50;i++){
    const u=i/50;
    path.getPointAt(u,center);
    const k=(1.26-.76*u)*(1-.071*(.5+.5*cos(11*2*PI*u))**3);
    for(let j=0;j<=10;j++){
      const v=i*11+j;
      p.fromBufferAttribute(pos,v).sub(center).multiplyScalar(k).add(center);
      pos.setXYZ(v,p.x,p.y,p.z);
    }
  }
  geo.computeVertexNormals();
  return {geo,tip:points.at(-1)};
}

// A repeatable fine nap on the wool. The texture is shared by the entire flock.
function fleeceMap(){
  const n=128, pixels=new Uint8Array(n*n*4);
  let state=2027;
  for(let p=0;p<pixels.length;p+=4){
    state=(Math.imul(1664525,state)+1013904223)>>>0;
    const v=215+Math.floor((state/4294967296)*41);
    pixels[p]=pixels[p+1]=pixels[p+2]=v;
    pixels[p+3]=255;
  }
  const map=new T.DataTexture(pixels,n,n);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.magFilter=T.LinearFilter;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  return map;
}

// Merge each set of rigid parts once. Each material/pose then needs just one
// instanced draw call for all the visible spectators.
export function createFlock(parent,capacity,colorAt,metal) {
  const groups=new Map();
  const ball=new T.SphereGeometry(1,12,9);
  const smooth=new T.SphereGeometry(1,30,20);
  const puff=new T.SphereGeometry(1,14,10);
  function add(group,geo,paint,x=0,y=0,z=0,sx=1,sy=1,sz=1,rz=0){
    const shape=geo.clone().scale(sx,sy,sz).rotateZ(rz).translate(x,y,z);
    const color=new T.Color(paint);
    const pos=shape.attributes.position;
    const rgb=new Float32Array(pos.count*3);
    for(let i=0;i<pos.count;i++){
      const ao=group==='fleece' ? .78+.22*Math.min(1,Math.abs(pos.getZ(i))+.2+.2*pos.getY(i)) : 1;
      rgb.set([color.r*ao,color.g*ao,color.b*ao],i*3);
    }
    shape.setAttribute('color',new T.BufferAttribute(rgb,3));
    if(!groups.has(group))groups.set(group,[]);
    groups.get(group).push(shape);
  }
  const wool=(x,y,z,rx,ry=rx,rz=rx)=>add('fleece',puff,cream,x,y,z,rx,ry,rz);
  function stitch(group,points,width,color) {
    const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));
    add(group,new T.TubeGeometry(path,10,width,6,false),color);
  }
  // A scalloped fleece cap, a fringe over the forehead, and a woolly tail.
  add('fleece',smooth,cream,0,.24,0,.897,.751,.766);
  for(let i=0;i<15;i++){
    const a=(i+.25)*PI*2/15, d=.229+.018*cos(i*3.15);
    wool(.733*cos(a),.261+.637*sin(a),.032,d,d,.394);
    wool(.598*cos(a),.266+.52*sin(a),-.422,.232,.204,.235);
  }
  for(let i=0;i<7;i++){
    const a=i*2*PI/7;
    wool(.341*cos(a),.25+.303*sin(a),-.616,.226,.237,.19);
  }
  wool(0,.25,-.681,.28,.289,.164);
  for(let i=0;i<13;i++){
    const a=i*PI*2/13;
    wool(.692*cos(a),.234+.572*sin(a),.411,.199,.208,.204);
  }
  for(let i=-2;i<=2;i++){
    wool(i*.208,.816-.038*i*i,.57,.201,.206+.032*cos(i*3),.218);
  }
  wool(-.087,1.002,.242,.235,.193,.22);
  wool(.142,.954,.323,.2,.194,.239);
  add('fleece',smooth,ivory,0,-.658,-.01,.588,.46,.509);
  for(let i=0;i<9;i++){
    const a=i*PI*2/9;
    wool(.431*cos(a),-.792,.334*sin(a),.157,.181,.16);
  }
  wool(.07,-.826,-.484,.171,.165,.16);
  // A heart-shaped nose on a pale, two-lobed muzzle.
  add('face',smooth,apricot,0,.19,.544,.68,.575,.475);
  wool(.023,.705,.704,.173,.15,.127);
  for(const s of [-1,1]){
    const horn=curl(s);
    add('horn',horn.geo,0xc16b2d);
    add('horn',ball,0xd68536,...horn.tip.toArray(),.061,.061,.061);
    add('ear'+s,smooth,0xffca77,s*1.018,.334,-.012,.359,.152,.149,-s*.39);
    add('ear'+s,ball,0xf59372,s*1.078,.308,.088,.236,.085,.081,-s*.39);
    add('ear'+s,ball,0xffab80,s*1.092,.301,-.09,.219,.081,.072,-s*.39);
    add('face',ball,blush,s*.461,.074,.888,.112,.064,.039);
    add('face',ball,0xffedbf,s*.098,.027,.979,.168,.135,.089);
    add('face',ball,brown,s*.026,.104,1.066,.061,.043,.032,s*.32);
    add('eye',smooth,espresso,s*.292,.228,.973,.078,.111,.057);
    add('glint',ball,0xfffcdf,s*.292-.019,.264,1.024,.025,.027,.014);
    add('glint',ball,0xfffafa,s*.292+.026,.202,1.027,.011,.011,.006);
    stitch('blink',[[s*.214,.215,.999],[s*.29,.197,1.01],[s*.366,.216,.986]],.017,espresso);
    stitch('smile',[[0,.038,1.06],[s*.047,-.017,1.069],[s*.108,-.025,1.069],[s*.161,.013,1.063]],.014,brown);
    add('gasp',ball,brown,s*.293,.429,.943,.086,.023,.017,-s*.33);
    // Short forelegs with dark hooves below the scarf.
    add('fleece',ball,ivory,s*.575,-.588,-.01,.165,.254,.197,s*.59);
    add('fleece',ball,0x704028,s*.705,-.733,.052,.122,.125,.149,s*.54);
    add('foot'+s,ball,brown,s*.271,-1.061,.012,.191,.129,.222);
    add('foot'+s,ball,0x97502b,s*.271,-1.029,.034,.175,.081,.225);
  }
  add('smile',ball,brown,0,.055,1.065,.014,.053,.014);
  add('gasp',smooth,espresso,0,-.049,1.066,.081,.097,.026);
  // Scarves, headphones, a tiny bell and striped paper party hats.
  add('colors',smooth,0xffffff,0,-.411,-.035,.731,.146,.708);
  add('colors',ball,0xf8e5d8,-.041,-.49,-.022,.675,.112,.643,.093);
  add('colors',ball,0xffffff,.39,-.703,-.44,.12,.263,.09,.414);
  add('metal',smooth,0xffffff,0,-.547,.627,.13,.137,.117);
  add('face',ball,brown,0,-.591,.738,.024,.042,.012);
  add('phones',new T.TorusGeometry(.947,.075,9,36,PI),0xffffff,0,.051,-.33,1,1.174,1);
  for(const s of [-1,1]){
    add('phones',smooth,0xffffff,s*.92,.013,-.226,.197,.261,.26);
    add('trim',ball,gold,s*1.077,.022,-.22,.064,.174,.17);
  }
  add('cap',new T.ConeGeometry(.246,.566,20),0xffffff,.137,1.324,-.057,1,1,1,-.158);
  add('capTrim',ball,ivory,.181,1.605,-.055,.081,.081,.081);
  add('capTrim',ball,ivory,.102,1.137,-.058,.229,.04,.229,-.158);
  add('capTrim',ball,ivory,.142,1.364,-.058,.121,.033,.125,-.158);

  const cloth=new T.MeshPhongMaterial({vertexColors:true,shininess:8,specular:0x18151a});
  const nap=fleeceMap();
  const fleece=new T.MeshPhongMaterial({vertexColors:true,map:nap,bumpMap:nap,bumpScale:.11,shininess:4,specular:0x0a0805});
  const satin=new T.MeshPhongMaterial({vertexColors:true,shininess:36,specular:0x353037});
  const enamel=new T.MeshBasicMaterial({vertexColors:true});
  const parts=[];
  for(const [key,geometries] of groups){
    const mat=['metal','trim'].includes(key)?metal:key==='glint'?enamel:key==='fleece'?fleece:
      ['eye','horn','phones'].includes(key)?satin:cloth;
    const obj=new T.InstancedMesh(mergeGeometries(geometries),mat,capacity);
    obj.frustumCulled=false;
    obj.instanceMatrix.setUsage(T.DynamicDrawUsage);
    const dyed=['colors','phones','cap'].includes(key);
    if(dyed){
      obj.setColorAt(0,new T.Color());
      obj.instanceColor.setUsage(T.DynamicDrawUsage);
    }
    parent.add(obj);
    parts.push({obj,key,dyed,ear:key.startsWith('ear')?Number(key.slice(3)):0,foot:key.startsWith('foot')?Number(key.slice(4)):0});
    for(const geo of geometries)geo.dispose();
  }
  const transform=new T.Matrix4(),turn=new T.Matrix4(),base=new T.Matrix4();
  const colors=Array.from({length:capacity},(_,i)=>new T.Color(colorAt(i)));
  function begin(){for(const {obj} of parts)obj.count=0}
  function draw(i,node,hat,shock,time,step,noMotion,displayWidth,displayHeight){
    const radius=node.scale.x;
    if(radius<.05||Math.abs(node.position.x)>displayWidth*.5+radius*1.7||Math.abs(node.position.y)>displayHeight*.5+radius*1.9)return;
    const blink=!shock&&!noMotion&&(time+i*.811)%(3.81+i%4*.22)<.105;
    const flap=noMotion?0:.07*sin(time*3+i)+.119*step;
    for(const {obj,key,dyed,ear,foot} of parts){
      if((key==='phones'||key==='trim')&&hat!==2)continue;
      if((key==='cap'||key==='capTrim')&&hat!==1)continue;
      if((key==='gasp'&&!shock)||(key==='smile'&&shock))continue;
      if((key==='blink'&&!blink)||((key==='eye'||key==='glint')&&blink))continue;
      let m=node.matrix;
      if(ear){
        transform.makeTranslation(ear*.776,.4,0).multiply(turn.makeRotationZ(ear*flap)).multiply(base.makeTranslation(-ear*.776,-.4,0));
        m=transform.premultiply(node.matrix);
      }else if(foot&&step){
        m=transform.makeTranslation(0,Math.max(0,foot*step)*.17,foot*step*.23).premultiply(node.matrix);
      }
      obj.setMatrixAt(obj.count,m);
      if(dyed)obj.setColorAt(obj.count,colors[i]);
      obj.count++;
    }
  }
  function finish(){
    for(const {obj,dyed} of parts){
      obj.instanceMatrix.needsUpdate=true;
      if(dyed)obj.instanceColor.needsUpdate=true;
    }
  }
  return {begin,draw,finish};
}
