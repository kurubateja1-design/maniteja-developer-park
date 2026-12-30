/* Original low-poly park. No downloaded models, music, tracking, or API keys.
   The geometry is batched into two meshes: the park and a movable marker. */
(() => {
  'use strict';
  const canvas = document.getElementById('park');
  const stage = document.getElementById('park-stage');
  const loading = document.getElementById('loading');
  const modeButton = document.getElementById('mode-button');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let gl, program, staticBuffer, avatarBuffer, positionLocation, colorLocation, sizeLocation, offsetLocation;
  let staticCount = 0, scale = 1, width = 1, height = 1, still = false, ready = false;
  let avatar = {x:0, z:3.7};
  const labelAnchors = [
    {id:'label-1', x:-4.7,y:2.5,z:1.3},
    {id:'label-2', x:4.7,y:2.5,z:1.3},
    {id:'label-3', x:0,y:3.8,z:-2.9}
  ];
  const C = {grass:'#7fa878',grass2:'#8eb584',path:'#e7d2ab',soil:'#587d55',tree:'#4a8158',leaf:'#6c9c64',trunk:'#876a51',blue:'#74a7b7',gold:'#dbad62',cream:'#f4e9d2',dark:'#294b42',light:'#bee1d5',gray:'#b9c7c8'};
  function rgb(hex, shade=1) {
    return [1,3,5].map(i=>Math.min(1,parseInt(hex.slice(i,i+2),16)/255*shade));
  }
  function box(out,x,y,z,w,h,d,hex) {
    const X=x+w/2, x0=x-w/2,Y=y+h,y0=y,Z=z+d/2,z0=z-d/2;
    const faces=[
      [[x0,Y,z0],[X,Y,z0],[X,Y,Z],[x0,Y,Z],1.1],
      [[x0,y0,Z],[X,y0,Z],[X,Y,Z],[x0,Y,Z],.86],
      [[X,y0,z0],[X,y0,Z],[X,Y,Z],[X,Y,z0],.72],
      [[x0,y0,z0],[x0,y0,Z],[x0,Y,Z],[x0,Y,z0],.78],
      [[x0,y0,z0],[X,y0,z0],[X,Y,z0],[x0,Y,z0],.70],
      [[x0,y0,z0],[X,y0,z0],[X,y0,Z],[x0,y0,Z],.65]
    ];
    for(const f of faces) {const col=rgb(hex,f[4]);for(const i of [0,1,2,0,2,3])out.push(...f[i],...col);}
  }
  function tree(a,x,z,s=1) {
    box(a,x,0,z,.24*s,1.25*s,.24*s,C.trunk);
    box(a,x,1.05*s,z,.98*s,1.03*s,.98*s,C.tree);
    box(a,x-.1*s,1.78*s,z-.1*s,.63*s,.55*s,.63*s,C.leaf);
  }
  function bench(a,x,z) {
    for(const dx of [-.6,.6])box(a,x+dx,.02,z,.17,.35,.34,C.dark);
    box(a,x,.35,z,1.45,.14,.50,C.trunk);
    box(a,x,.48,z-.21,1.45,.35,.10,C.trunk);
  }
  function station(a,x,z,col) {
    box(a,x,.03,z,2.65,.17,2.45,C.path);
    box(a,x,.2,z,1.9,.30,1.65,col);
    box(a,x,.50,z,1.8,1.1,1.35,C.cream);
    box(a,x,1.6,z,2.2,.20,1.75,col);
    box(a,x,1.8,z,.25,.6,.25,C.dark);
    box(a,x,2.12,z,.84,.48,.18,col);
    for(const dx of [-.34,.34]) box(a,x+dx,.52,z+.7,.20,.60,.09,C.dark);
  }
  function makePark() {
    const a=[];
    box(a,0,-.75,0,16,.70,12,C.soil);
    box(a,0,-.05,0,16,.10,12,C.grass);
    // Walkways and project platforms.
    box(a,0,.05,0,2.1,.045,11.5,C.path);
    box(a,0,.05,1.3,15.3,.045,1.85,C.path);
    box(a,0,.055,-2.9,5.5,.05,4.7,C.path);
    for(const x of [-6.5,-3.5,3.5,6.5]) for(const z of [-4.8,4.8]) tree(a,x,z,(x<0?1:.9));
    tree(a,-6.8,-1.9,.85);tree(a,6.8,-1.9,.9);
    for(const x of [-2.3,2.3]) {box(a,x,.04,3.4,.9,.08,1.0,C.grass2);bench(a,x,3.4);}
    station(a,-4.7,1.3,C.blue);station(a,4.7,1.3,C.gold);
    // Laptop: platform, keyboard, upright display and code lines.
    box(a,0,.13,-2.9,4.7,.28,3.6,C.dark);
    box(a,0,.41,-2.9,3.8,.19,2.55,C.gray);
    box(a,0,.6,-3.85,3.8,2.28,.23,C.dark);
    box(a,0,.81,-3.70,3.4,1.84,.085,'#163c38');
    for(let i=0;i<5;i++)box(a,-.42+(i%2)*.35,2.27-i*.27,-3.64,1.9-(i%3)*.28,.105,.024,i%2?'#9fe0b5':'#75a8b9');
    for(let row=0;row<4;row++) for(let col=0;col<10;col++)box(a,-1.44+col*.32,.61,-3.1+row*.27,.23,.045,.17,C.dark);
    box(a,0,.606,-1.91,.9,.035,.4,'#8ba9a3');
    // Small planters, lights and border details.
    for(const x of [-7.2,7.2])for(const z of [-5.4,5.4]){
      box(a,x,.05,z,.65,.48,.65,C.cream);box(a,x,.52,z,.42,.35,.42,C.leaf);
    }
    for(const x of [-1.35,1.35])for(const z of [4.7,-.5]){
      box(a,x,.06,z,.14,1.22,.14,C.dark);box(a,x,1.28,z,.39,.35,.39,'#f2cb79');box(a,x,1.63,z,.43,.10,.43,C.dark);
    }
    return new Float32Array(a);
  }
  function makeAvatar(){
    const a=[],{x,z}=avatar;
    box(a,x,.1,z,.6,.15,.6,'#315c47');
    box(a,x,.25,z,.42,.58,.42,'#f1c86d');
    box(a,x,.83,z,.34,.30,.34,'#f8e3a7');
    box(a,x,.78,z+.183,.19,.08,.025,C.dark);
    return new Float32Array(a);
  }
  const vertexSource=`
    attribute vec3 aPosition;
    attribute vec3 aColor;
    uniform vec2 uSize;
    uniform vec2 uOffset;
    varying vec3 vColor;
    void main(){
      float sx=(aPosition.x-aPosition.z)*0.80;
      float sy=(aPosition.x+aPosition.z)*0.43-aPosition.y*0.93;
      float depth=-(aPosition.x+aPosition.z+aPosition.y*0.9)/40.0;
      gl_Position=vec4(sx*uSize.x+uOffset.x,-sy*uSize.y+uOffset.y,depth,1.0);
      vColor=aColor;
    }`;
  const fragmentSource=`precision mediump float; varying vec3 vColor; void main(){gl_FragColor=vec4(vColor,1.0);}`;
  function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
  function setup(){
    gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'});
    if(!gl)return false;
    program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vertexSource));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragmentSource));gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);positionLocation=gl.getAttribLocation(program,'aPosition');colorLocation=gl.getAttribLocation(program,'aColor');sizeLocation=gl.getUniformLocation(program,'uSize');offsetLocation=gl.getUniformLocation(program,'uOffset');
    gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
    staticBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,staticBuffer);const data=makePark();gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);staticCount=data.length/6;
    avatarBuffer=gl.createBuffer();
    ready=true;return true;
  }
  function placeLabels(){
    for(const p of labelAnchors){const el=document.getElementById(p.id);el.style.left=Math.max(54,Math.min(width-54,width/2+(p.x-p.z)*.8*scale))+'px';el.style.top=Math.max(27,height*.55+((p.x+p.z)*.43-p.y*.93)*scale)+'px';}
  }
  function resize(){
    const r=stage.getBoundingClientRect();width=Math.max(1,r.width);height=Math.max(1,r.height);scale=Math.min(width/24.4,height/16.8);placeLabels();
    if(!ready||still)return;
    const dpr=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);gl.viewport(0,0,canvas.width,canvas.height);draw();
  }
  function drawBuffer(buffer,count){
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.vertexAttribPointer(positionLocation,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(colorLocation,3,gl.FLOAT,false,24,12);gl.enableVertexAttribArray(colorLocation);
    gl.drawArrays(gl.TRIANGLES,0,count);
  }
  function draw(){
    if(!ready||still||!gl)return;
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);gl.uniform2f(sizeLocation,2*scale/width,2*scale/height);gl.uniform2f(offsetLocation,0,-.1);
    drawBuffer(staticBuffer,staticCount);
    const vertices=makeAvatar();gl.bindBuffer(gl.ARRAY_BUFFER,avatarBuffer);gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.DYNAMIC_DRAW);drawBuffer(avatarBuffer,vertices.length/6);
    // Exactly two draw calls each time the scene is rendered.
    canvas.dataset.drawCalls='2';
  }
  function setStill(value){
    still=value;stage.classList.toggle('still-mode',value);modeButton.setAttribute('aria-pressed',String(value));modeButton.textContent=value?'3D view':'Still view';
    loading.hidden=true;document.querySelectorAll('[data-move]').forEach(b=>b.disabled=value);
    if(!value&&ready)resize();
  }
  function move(direction){
    if(still||!ready)return;
    const d=.48;
    if(direction==='left'){avatar.x-=d;avatar.z+=d;}
    if(direction==='right'){avatar.x+=d;avatar.z-=d;}
    if(direction==='up'){avatar.x-=d;avatar.z-=d;}
    if(direction==='down'){avatar.x+=d;avatar.z+=d;}
    avatar.x=Math.max(-6.7,Math.min(6.7,avatar.x));avatar.z=Math.max(-.4,Math.min(5.3,avatar.z));draw();
  }
  document.querySelectorAll('[data-move]').forEach(b=>b.addEventListener('click',()=>move(b.dataset.move)));
  window.addEventListener('keydown',e=>{
    const directions={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',a:'left',d:'right',w:'up',s:'down'};
    if(still||!ready||!directions[e.key]||e.ctrlKey||e.altKey||e.metaKey)return;
    if (e.target.closest && e.target.closest('a,button,input,textarea'))return;
    const r=stage.getBoundingClientRect();if(r.bottom<0||r.top>window.innerHeight)return;
    e.preventDefault();move(directions[e.key]);
  });
  modeButton.addEventListener('click',()=>{
    if(reducedMotion.matches){setStill(true);return;}
    if(still&&!ready){try{if(!setup()){setStill(true);return;}}catch{setStill(true);return;}}
    setStill(!still);
  });
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;setStill(true);});
  canvas.addEventListener('webglcontextrestored',()=>{if(!reducedMotion.matches){try{if(setup())setStill(false);}catch{setStill(true);}}});
  if(reducedMotion.addEventListener)reducedMotion.addEventListener('change',e=>{if(e.matches)setStill(true);});
  new ResizeObserver(resize).observe(stage);
  try{if(reducedMotion.matches||!setup())setStill(true);else{setStill(false);}}catch{setStill(true);}
})();
