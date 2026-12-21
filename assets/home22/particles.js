
(() => {
  'use strict';
  const canvas = document.querySelector('#homeMotion');
  const stage = canvas.parentElement;
  const hero=stage.closest('.hero');
  const videoBridge=new window.OriginalVideoBridge(hero);
  const videoBackdrop=hero.querySelector('.particle-backdrop');
  let inView=true, held=false;
  const ctx = canvas.getContext('2d', {alpha:true});
  const W=1920, H=1080, DURATION=18, TAU=Math.PI*2;
  const FLIERS=3200, BINS=16,BIRD_RATE=1.2;
  const params=new URLSearchParams(location.search);
  const requested=params.has('t')?Number(params.get('t')):NaN;
  const frozen=Number.isFinite(requested)?requested:null;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=x=>Math.min(1,Math.max(0,x));
  const ease=x=>{x=clamp(x);return x*x*x*(x*(x*6-15)+10);};
  const mix=(a,b,t)=>a+(b-a)*t;
  const bell=(x,c,w)=>Math.exp(-(((x-c)/w)**2));
  let seed=714903;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  let width,height,ratio,scale,ox,oy,raf=null,last=null,elapsed=0;
  let metricTime=-1,frameCount=0,fps=0;

  function mountainAmount(t){
    if(t<1.8)return 0;
    if(t<4.5)return ease((t-1.8)/2.7);
    if(t<13.2)return 1;
    if(t<16.4)return 1-ease((t-13.2)/3.2);
    return 0;
  }

  function basis(u,v,sheet){
    const a=Math.abs(u),side=u<0?-1:1,d=v*2-1;
    const fan=Math.sin(a*Math.PI/2),level=1-sheet*.18;
    const wave=52*Math.sin(a*4.7+d*1.8+side*.75+sheet*.22)
      +22*Math.sin(d*2.8-a*2.2+side*.4);
    const curl=190*Math.sin(a*Math.PI*.86)+72*a*a;
    const corner=65*bell(a,.8,.29)*Math.sin(d*1.9+side*.75-sheet*.12);
    const spineOpening=80*a*Math.exp(-((a/.32)**2));
    const zBook=18+fan*(level*(curl+wave+corner)-sheet*32)+spineOpening;
    const xBook=u*(680+sheet*22)+side*22*Math.sin(v*Math.PI)*a;
    const yBook=d*(248+sheet*8)+36*Math.sin(a*Math.PI)*Math.sin(v*Math.PI);
    const edge=Math.max(0,1-a*a)**.65*Math.max(0,1-d*d)**.48;
    const ridge=(center,depth,spread,rise)=>{
      const dx=(u-center-.09*Math.sin(d*2.3))/spread,dy=(d-depth)/.64;
      return rise*Math.exp(-1.55*Math.sqrt(dx*dx+dy*dy+.018));
    };
    const ridgeA=edge*ridge(.05,-.22,.26,470),ridgeB=edge*ridge(-.47,.12,.25,390);
    const ridgeC=edge*ridge(.54,.3,.24,400),ridgeD=edge*ridge(-.21,-.68,.26,200);
    const detail=20*Math.sin(u*19+d*6)+11*Math.sin(u*33-d*8);
    const zMountain=7+ridgeA+ridgeB+ridgeC+ridgeD+edge*detail-sheet*3.6*fan;
    return {
      xBook,yBook,zBook,u,v,ridgeA,ridgeB,ridgeC,ridgeD,
      xMountain:u*(716+sheet*2.2)*Math.sqrt(1-.24*d*d),
      yMountain:d*269*Math.sqrt(1-.22*u*u),
      zMountain,
      footMask:ease((1-a)/.17)*ease((1-Math.abs(d))/.18)*(.48+.52*ease((zMountain-10)/70)),
      fold:34*fan*Math.sin(u*7-d*3),
      breathSin:3.3*fan*level*Math.cos(u*2.3+d*1.2),
      breathCos:3.3*fan*level*Math.sin(u*2.3+d*1.2),
      windSin:14*fan*(.35+.65*a)*(1-sheet*.1)*Math.cos(u*3.8+d*2-sheet*.65),
      windCos:14*fan*(.35+.65*a)*(1-sheet*.1)*Math.sin(u*3.8+d*2-sheet*.65),
    };
  }

  // Intrinsic surface signals remain attached to the material as it morphs.
  let signalSin=0,signalCos=1,signalGate=0,attention=0,attentionTarget=0;
  const composer=stage.closest?.('.hero')?.querySelector('#heroForm');
  if(composer){
    composer.addEventListener('focusin',()=>{attentionTarget=1;});
    composer.addEventListener('focusout',event=>{
      if(!composer.contains(event.relatedTarget))attentionTarget=0;
    });
  }
  function prepareMaterial(p){
    const bookCoord=.69*Math.abs(p.u)+.23*p.v+.08*p.sheet/3;
    const terrainCoord=.50*clamp(p.zMountain/360)+.34*(p.u+1)/2+.16*p.v;
    p.bookSignalCos=Math.cos(TAU*bookCoord);p.bookSignalSin=Math.sin(TAU*bookCoord);
    p.terrainSignalCos=Math.cos(TAU*terrainCoord);p.terrainSignalSin=Math.sin(TAU*terrainCoord);
    p.bookAttention=Math.exp(-((Math.abs(p.u)/.16)**2+((p.v-.55)/.38)**2));
    p.terrainAttention=clamp((p.ridgeA+p.ridgeB+p.ridgeC+p.ridgeD)/300)
      *Math.exp(-((p.u/.45)**2));
  }
  function prepareSignal(t){
    const q=(t%6)/1.6;
    signalGate=ease(q/.13)*(1-ease((q-.87)/.13));
    const phase=TAU*q;
    signalSin=Math.sin(phase);signalCos=Math.cos(phase);
  }
  function surfaceActivation(p,m){
    let book=Math.max(0,signalCos*p.bookSignalCos+signalSin*p.bookSignalSin);
    let terrain=Math.max(0,signalCos*p.terrainSignalCos+signalSin*p.terrainSignalSin);
    book*=book;book*=book;book*=book;
    terrain*=terrain;terrain*=terrain;terrain*=terrain;
    return signalGate*mix(book,terrain,m);
  }

  const particles=[];
  function add(u,v,sheet,edge=false,flier=-1){
    const r=random(),twinkle=random()*TAU;
    particles.push({
      ...basis(u,v,sheet),sheet,edge,flier,
      size:(edge?2.0:1.45)+r*(r>.97?2.9:1.85),
      light:.43+random()*.42+(edge?.12:0),
      square:random()<.72,
      twinkleSin:Math.sin(twinkle),twinkleCos:Math.cos(twinkle),
      delay:random()*1.2,
      scatterX:random()*2-1,scatterY:random()*2-1,
    });
    prepareMaterial(particles[particles.length-1]);
  }

  // Unconnected samples, with denser page edges. No mesh strokes or surface fills.
  [12000,7200,4800,3200].forEach((count,sheet)=>{
    for(let i=0;i<count;i++)add(random()*2-1,random(),sheet);
    for(let i=0;i<400;i++){
      const q=(i+.5)/400,edge=Math.floor(q*4),t=q*4-edge;
      const jitter=(random()-.5)*.004;
      add(edge<2?t*2-1:edge===2?-1+jitter:1+jitter,
        edge===0?clamp(jitter):edge===1?1-clamp(jitter):t,sheet,true);
    }
  });
  const flierStart=particles.length;
  for(let i=0;i<FLIERS;i++){
    // The bird is released from the upper, central part of the same terrain.
    add(mix(-.52,.62,random()),mix(.16,.82,random()),0,false,i);
  }
  const sourcePixels=window.VIDEO_HANDOFF_DATA.bookPoints;
  particles.forEach((particle,index)=>{particle.sourcePixel=sourcePixels[(index*193+37)%sourcePixels.length];});
  const COUNT=particles.length;
  const px=new Float32Array(COUNT),py=new Float32Array(COUNT);
  const sizes=new Float32Array(COUNT),bins=new Uint8Array(COUNT),visible=new Uint8Array(COUNT);
  const buckets=Array.from({length:BINS},()=>new Uint32Array(COUNT)),bucketCounts=new Uint32Array(BINS);
  const birdField=window.STABLE_BIRD_FIELD.create(FLIERS);
  const birdX=new Float32Array(FLIERS),birdY=new Float32Array(FLIERS),birdAlpha=new Float32Array(FLIERS);

  function update(t){
    const viewLeft=-ox/scale-8,viewRight=(width-ox)/scale+8;
    const viewTop=-oy/scale-8,viewBottom=(height-oy)/scale+8;
    const m=mountainAmount(t),phase=t/DURATION*TAU;
    const sine=Math.sin(phase),cosine=Math.cos(phase),fold=Math.sin(Math.PI*m);
    const shimmerSin=Math.sin(phase*2),shimmerCos=Math.cos(phase*2);
    const windSine=Math.sin(phase*4),windCosine=Math.cos(phase*4);
    const yaw=.072*(t-4.5)*m,yawSin=Math.sin(yaw),yawCos=Math.cos(yaw);
    const peakA=.10*Math.sin(phase*3+.4),peakB=.12*Math.sin(phase*3+2.2);
    const peakC=.13*Math.sin(phase*3+4.1),peakD=.09*Math.sin(phase*3+1.3);
    const flight=Math.max(0,t-5.1);
    // The destination is already moving while the bird gathers. No hold gate.
    const anchorX=1120+85*flight+65*flight*flight,anchorY=245-24*flight-2*flight*flight;
    const pitch=5.4;
    birdField.sample(flight*BIRD_RATE,birdX,birdY,birdAlpha);
    prepareSignal(t);
    bucketCounts.fill(0);
    let flying=0,rendered=0;
    for(let i=0;i<COUNT;i++){
      const p=particles[i];
      const bookX=p.xBook,bookY=p.yBook;
      const bookZ=p.zBook+p.breathSin*sine+p.breathCos*cosine
        +p.windSin*windSine+p.windCos*windCosine;
      const drift=m*(1-p.footMask)*22;
      const terrainX=p.xMountain+p.scatterX*drift,terrainY=p.yMountain+p.scatterY*drift;
      const mountainX=(terrainX*yawCos+terrainY*yawSin)*1.23;
      const mountainY=(-terrainX*yawSin+terrainY*yawCos)*1.10;
      const mountainZ=(p.zMountain+p.ridgeA*peakA+p.ridgeB*peakB+p.ridgeC*peakC+p.ridgeD*peakD)*1.12;
      const x=mix(bookX,mountainX,m),y=mix(bookY,mountainY,m);
      const z=mix(bookZ,mountainZ,m)+p.fold*fold;
      const rx=x*.982+y*.189,depth=-x*.189+y*.982;
      const perspective=2050/(2050+depth*.34);
      let sx=960+rx*perspective,sy=680+depth*.57-z*.94;
      // Preserve the original continuous turn, with a moderate ground-bearing
      // correction. A portion of depth motion stays visible so it reads as rotation.
      const standingDepth=-(terrainX*1.23)*.189+(terrainY*1.10)*.982;
      const turnedDepth=-mountainX*.189+mountainY*.982;
      const groundCorrection=(standingDepth-turnedDepth)*.57*.72*m;
      const compositionX=mix(1,1.12,m),compositionY=mix(1,1.12,m);
      sx=960+(sx-960)*compositionX;
      sy=600+(sy-600+groundCorrection)*compositionY-100*(1-m);
      if(m<1){
        const layout=videoBridge.layout,sourcePixel=p.sourcePixel;
        const sourceX=(layout.offsetX+sourcePixel[0]*layout.scale-ox)/scale;
        const sourceY=(layout.offsetY+sourcePixel[1]*layout.scale-oy)/scale;
        const mountainRX=mountainX*.982+mountainY*.189;
        const mountainDepth=-mountainX*.189+mountainY*.982;
        const mountainPerspective=2050/(2050+mountainDepth*.34);
        const targetX=960+mountainRX*mountainPerspective*1.12;
        const targetY=600+(680+mountainDepth*.57-mountainZ*.94-600+(standingDepth-turnedDepth)*.57*.72)*1.12;
        sx=mix(sourceX,targetX,m)+Math.sin(Math.PI*m)*p.scatterX*12;
        sy=mix(sourceY,targetY,m)-Math.sin(Math.PI*m)*(28+p.delay*16);
      }
      let birdWeight=0;
      let birdSize=1,materialLight=1;
      let visibility=mix(1,p.edge?0:p.footMask,m);
      if(p.flier>=0){
        if(t<11){
          birdWeight=ease((t-5.1-p.delay*.3)/1.35);
          // The original renderer uses positive local X and rightward travel.
          const depth=birdField.depth[p.flier];
          const bx=anchorX+(birdX[p.flier]+depth*.18)*pitch;
          const by=anchorY+(birdY[p.flier]+depth*.32)*pitch;
          sx=mix(sx,bx,birdWeight);
          sy=mix(sy,by,birdWeight)-Math.sin(Math.PI*birdWeight)*(45+p.delay*40);
          visibility=mix(visibility,1,birdWeight)*(1-ease((t-9.6)/.3));
          visibility*=mix(1,birdAlpha[p.flier],birdWeight);
          materialLight=mix(1,birdField.materialAlpha[p.flier]*(.88+depth*.06),birdWeight);
          birdSize=mix(1,birdField.materialSize[p.flier],birdWeight);
          if(birdWeight>.5&&sx<W+80)flying++;
        }else{
          // The bird has already left the frame. New book particles emerge later;
          // there is no visible reversal or return flight.
          visibility*=ease((t-15)/1.4);
        }
      }
      const shimmer=mix(.045,.012,m)*(shimmerSin*p.twinkleCos+shimmerCos*p.twinkleSin)*(1-birdWeight);
      const sheetDim=(1-p.sheet*.18)*mix(1,p.sheet===0?1:.46,m);
      const activity=surfaceActivation(p,m);
      const attentionWeight=mix(p.bookAttention,p.terrainAttention,m);
      const signalGain=mix(1,.80+.34*activity+.10*attention*attentionWeight,m*(1-birdWeight));
      const light=(mix(p.light*sheetDim,.87+(p.light-.6)*.2,birdWeight)+shimmer)*visibility*materialLight*signalGain;
      px[i]=sx;py[i]=sy;
      sizes[i]=p.size*mix(1,1.02,birdWeight)*birdSize*(1+.08*activity*m*(1-birdWeight))*mix(1,1.35,m*(1-birdWeight));
      bins[i]=Math.min(BINS-1,Math.max(0,Math.floor(light*BINS)));
      visible[i]=light>.035&&sx>viewLeft&&sx<viewRight&&sy>viewTop&&sy<viewBottom?1:0;
      rendered+=visible[i];
      if(visible[i])buckets[bins[i]][bucketCounts[bins[i]]++]=i;
    }
    return {m,flying,rendered,yaw,peak:peakA,wind:windSine};
  }

  function render(seconds){
    const wall=((seconds%15.725)+15.725)%15.725;
    const t=wall<1.125?0:wall+.675;
    const state=update(t);
    videoBridge.draw(wall,state.m);
    videoBackdrop.style.opacity=String(state.m);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,width,height);
    ctx.translate(ox,oy);ctx.scale(scale,scale);
    ctx.globalAlpha=wall<1.125?0:t<4.5?ease((t-1.8)/.72):t>13.2?ease(state.m/.55):1;
    for(let bin=0;bin<BINS;bin++){
      ctx.beginPath();
      for(let slot=0;slot<bucketCounts[bin];slot++){
        const i=buckets[bin][slot];
        const size=sizes[i],x=px[i],y=py[i];
        if(particles[i].square)ctx.rect(x-size*.5,y-size*.5,size,size);
        else {ctx.moveTo(x+size*.5,y);ctx.arc(x,y,size*.5,0,TAU);}
      }
      ctx.fillStyle=`rgba(255,255,255,${(bin+.7)/BINS})`;
      ctx.fill();
    }
    ctx.globalAlpha=1;
    canvas.dataset.time=seconds.toFixed(3);
    canvas.dataset.videoBridge='original-video-to-v6-mountain-bird';
    canvas.dataset.wall=wall.toFixed(3);
    canvas.dataset.morph=state.m.toFixed(4);
    canvas.dataset.particles=String(COUNT);
    canvas.dataset.flying=String(state.flying);
    canvas.dataset.lines='0';
    canvas.dataset.fps=String(fps);
    canvas.dataset.rendered=String(state.rendered);
    canvas.dataset.pageTurn='0';
    canvas.dataset.yaw=state.yaw.toFixed(4);
    canvas.dataset.peakMotion=state.peak.toFixed(4);
    canvas.dataset.wind=state.wind.toFixed(4);
    canvas.dataset.mountainScale='1.23';
    canvas.dataset.mountainZoom='1.12';
    canvas.dataset.mountainParticleScale='1.35';
    canvas.dataset.bookComposition='1,1,500';
    canvas.dataset.bookLift='100';
    canvas.dataset.bookGeometry='original-spread-soft-hinge';
    canvas.dataset.spineAngle='6.7';
    canvas.dataset.mountainTurn='continuous';
    canvas.dataset.groundStability='0.72';
    canvas.dataset.surfaceSignal='terrain-activation';
    canvas.dataset.signalGate=signalGate.toFixed(3);
    canvas.dataset.attention=attention.toFixed(3);
    canvas.dataset.flapGain=String(birdField.amplitudeGain);
    canvas.dataset.birdMotion=birdField.mode;
    canvas.dataset.birdDensity=birdField.densityMode;
    canvas.dataset.birdMirrored=String(birdField.mirrored);
    canvas.dataset.cycle='15.725';
    canvas.dataset.birdRate=String(BIRD_RATE);
    canvas.dataset.stage=t<1.8?'wind-book':t<4.5?'forming':t<5.1?'mountain':t<9.6?'flight':t<13.2?'living-mountain':t<16.4?'return':'wind-book';
  }

  // The scroll renderer takes a single snapshot of this exact frame. Coordinates and
  // point sizes are relative to the displayed hero width (including desktop scaling).
  hero.scrollParticleSource = {
    hold(value) {
      if (held === value) return;
      held = value;
      videoBridge.suspended = value;
      if (held) videoBridge.video.pause();
      resume();
    },
    sample() {
      const box = hero.getBoundingClientRect();
      const drawing = canvas.getBoundingClientRect();
      const xScale = drawing.width / width, yScale = drawing.height / height;
      const dots = [];
      function dot(x, y, alpha, size) {
        dots.push([x / box.width, y / box.width, alpha, size / box.width]);
      }
      const videoAlpha = Number(videoBridge.canvas.dataset.videoAlpha);
      if (videoAlpha > .03) {
        const plane = videoBridge.canvas.getBoundingClientRect(), layout = videoBridge.layout;
        const kx = plane.width / layout.width, ky = plane.height / layout.height;
        for (const group of [videoBridge.source.bookPoints, videoBridge.source.birdPoints]) {
          for (const [x, y, r, g, b] of group) {
            dot(plane.left - box.left + (layout.offsetX + x * layout.scale) * kx,
              plane.top - box.top + (layout.offsetY + y * layout.scale) * ky,
              videoAlpha * (r + g + b) / 765, Math.max(.9, 1.8 * layout.scale * kx));
          }
        }
      }
      const wall = Number(canvas.dataset.wall);
      const t = wall < 1.125 ? 0 : wall + .675;
      const sceneAlpha = wall < 1.125 ? 0 : t < 4.5 ? ease((t-1.8)/.72)
        : t > 13.2 ? ease(Number(canvas.dataset.morph)/.55) : 1;
      if (sceneAlpha > .03) {
        for (let i = 0; i < COUNT; i += 3) {
          if (visible[i]) dot(drawing.left - box.left + (ox + scale * px[i]) * xScale,
            drawing.top - box.top + (oy + scale * py[i]) * yScale,
            sceneAlpha * (bins[i] + .7) / BINS, sizes[i] * scale * xScale);
        }
      }
      return dots;
    }
  };

  function tick(now){
    raf=null;
    const dt=last===null?1/60:Math.max(0,(now-last)/1000);
    attention+=(attentionTarget-attention)*(1-Math.exp(-dt*5));
    if(last!==null)elapsed+=dt;
    last=now;frameCount++;
    if(metricTime<0)metricTime=now;
    if(now-metricTime>1000){fps=Math.round(frameCount*1000/(now-metricTime));metricTime=now;frameCount=0;}
    render(elapsed);raf=requestAnimationFrame(tick);
  }
  function resize(){
    width=canvas.clientWidth;height=canvas.clientHeight;ratio=Math.min(devicePixelRatio||1,2);
    stage.style.setProperty('--motion-glow',Math.max(stage.clientWidth*.61,stage.clientHeight*.72)+'px');
    videoBackdrop.style.setProperty('--motion-glow',Math.max(stage.clientWidth*.61,stage.clientHeight*.72)+'px');
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
    scale=Math.min(width/W,height/H);ox=(width-W*scale)/2;oy=(height-H*scale)/2;
    render(frozen!==null?frozen:motion.matches?0:elapsed);
  }
  function resume(){
    if(raf!==null)cancelAnimationFrame(raf);
    raf=null;last=null;
    const playing=!held&&!document.hidden&&inView&&!motion.matches&&frozen===null;
    canvas.dataset.playing=String(playing);
    if(playing)raf=requestAnimationFrame(tick);
    else if (!held) resize();
  }
  addEventListener('resize',resize,{passive:true});
  document.addEventListener('visibilitychange',resume);
  motion.addEventListener('change',resume);
  addEventListener('layoutscalechange',resize);
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(resize).observe(stage);
  if(typeof IntersectionObserver!=='undefined')new IntersectionObserver(entries=>{
    const next=entries[0].isIntersecting;
    if(next!==inView){inView=next;resume();}
  },{threshold:0}).observe(stage);
  resize();resume();
})();
