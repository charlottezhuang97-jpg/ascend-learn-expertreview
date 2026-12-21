
(() => {
  'use strict';
  const source=window.BIRD_MOTION;
  if(!source?.frames?.length)throw new Error('Original bird motion must load first.');
  const REFERENCE=17,frames=source.frames,fps=source.fps;
  const duration=frames.length/fps,key=p=>p[0]+','+p[1];
  const clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
  const bell=(x,c,w)=>Math.exp(-(((x-c)/w)**2));
  const masks=frames.map(frame=>new Set(frame.map(key)));
  const cells=Array.from(new Set(frames.flat().map(key)),s=>s.split(',').map(Number))
    .sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const occupancy=masks.map(mask=>Float32Array.from(cells,p=>mask.has(key(p))?1:0));
  const body=cells.filter(p=>masks.every(mask=>mask.has(key(p))));
  const minX=Math.min(...cells.map(p=>p[0]))-2,minY=Math.min(...cells.map(p=>p[1]))-2;
  const GW=Math.max(...cells.map(p=>p[0]))-minX+3;
  const GH=Math.max(...cells.map(p=>p[1]))-minY+3,GS=GW*GH;
  const gridIndex=(x,y)=>(y-minY)*GW+x-minX;
  const neighbors=[[-1,0,1],[1,0,1],[0,-1,1],[0,1,1],[-1,-1,Math.SQRT2],[1,-1,Math.SQRT2],[-1,1,Math.SQRT2],[1,1,Math.SQRT2]];
  const coreMask=new Uint8Array(GS);
  const bodyColumns=Array.from({length:GW},()=>[]);
  for(const [x,y] of body){coreMask[gridIndex(x,y)]=1;bodyColumns[x-minX].push(y);}
  const bodyProfile=bodyColumns.map((column,i)=>{
    if(!column.length)return null;
    let center=0,radius=0,weight=0;
    for(let offset=-2;offset<=2;offset++){
      const values=bodyColumns[i+offset];
      if(!values?.length)continue;
      const w=3-Math.abs(offset),lo=Math.min(...values),hi=Math.max(...values);
      center+=(lo+hi)*.5*w;radius+=(hi-lo+1)*.5*w;weight+=w;
    }
    return {center:center/weight,radius:radius/weight+.35};
  });

  // Separate the two visible wings from the persistent head, torso and tail.
  // Each current silhouette supplies its own swept centerline and chord width.
  function wingProfile(frame,upper){
    const rootY=upper?60:61,rows=new Map();
    const points=frame.filter(([x,y])=>(upper?y<=rootY:y>=rootY)
      &&!(x<26&&y>57)&&!(x>42&&y<63));
    const tipY=upper?Math.min(...points.map(p=>p[1])):Math.max(...points.map(p=>p[1]));
    for(const [x,y] of points){
      const row=rows.get(y)||{left:x,right:x};
      row.left=Math.min(row.left,x);row.right=Math.max(row.right,x);rows.set(y,row);
    }
    function nearest(y){
      if(rows.has(y))return rows.get(y);
      for(let d=1;d<GH;d++){
        if(rows.has(y-d))return rows.get(y-d);
        if(rows.has(y+d))return rows.get(y+d);
      }
    }
    const profile=new Map();
    for(let y=Math.min(tipY,rootY);y<=Math.max(tipY,rootY);y++){
      let left=0,right=0,weight=0;
      for(let offset=-2;offset<=2;offset++){
        const yy=Math.max(Math.min(tipY,rootY),Math.min(Math.max(tipY,rootY),y+offset));
        const row=nearest(yy),w=3-Math.abs(offset);
        left+=row.left*w;right+=row.right*w;weight+=w;
      }
      profile.set(y,{left:left/weight,right:right/weight});
    }
    return (x,y)=>{
      const row=profile.get(Math.max(Math.min(tipY,rootY),Math.min(Math.max(tipY,rootY),y)));
      const width=row.right-row.left+1;
      const s=clamp((y-rootY)/(tipY-rootY||1));
      const t=clamp((row.right-x+.5)/width);
      const chord=Math.sqrt(Math.max(0,4*t*(1-t)));
      const lead=bell(t,.20+.10*s,.30);
      const shoulder=bell(s,0,.25)*chord;
      const coverts=bell(s,.30,.32)*bell(t,.43,.43);
      const thickness=.40+1.70*(1-s)**1.4;
      const height=(thickness*chord+.55*(1-s)*lead+.65*coverts)
        *( .70+.30*Math.sqrt(clamp(width/16)) );
      return {s,t,shoulder,coverts,height};
    };
  }

  function surface(frame){
    const mask=new Uint8Array(GS),root=new Float32Array(GS),heightGrid=new Float32Array(GS);
    const inside=new Float32Array(GS),partGrid=new Uint8Array(GS);
    const spanGrid=new Float32Array(GS),chordGrid=new Float32Array(GS);
    const shoulderGrid=new Float32Array(GS),covertsGrid=new Float32Array(GS);
    const volumeGrid=new Float32Array(GS);
    root.fill(Infinity);
    for(const [x,y] of frame)mask[gridIndex(x,y)]=1;
    const outer=new Map();
    for(const [x,y] of frame){
      for(const [dx,dy] of neighbors){
        if(!mask[gridIndex(x+dx,y+dy)])outer.set((x+dx)+','+(y+dy),[x+dx,y+dy]);
      }
    }
    const boundary=Array.from(outer.values()),queue=[];
    for(const [x,y] of body){const id=gridIndex(x,y);root[id]=0;queue.push(id);}
    for(let cursor=0;cursor<queue.length;cursor++){
      const id=queue[cursor],x=id%GW+minX,y=Math.floor(id/GW)+minY;
      for(const [dx,dy,cost] of neighbors){
        const next=gridIndex(x+dx,y+dy);
        if(mask[next]&&root[next]>root[id]+cost+.00001){root[next]=root[id]+cost;queue.push(next);}
      }
    }
    let maxRoot=1;
    for(const [x,y] of frame){
      const id=gridIndex(x,y);let nearest=Infinity;
      for(const [bx,by] of boundary)nearest=Math.min(nearest,(x-bx)**2+(y-by)**2);
      inside[id]=Math.max(.5,Math.sqrt(nearest)-.5);
      if(!Number.isFinite(root[id])){
        let distance=Infinity;
        for(const [bx,by] of body)distance=Math.min(distance,Math.hypot(x-bx,y-by));
        root[id]=distance;
      }
      maxRoot=Math.max(maxRoot,root[id]);
    }
    const upperWing=wingProfile(frame,true),lowerWing=wingProfile(frame,false);
    // One continuous cambered surface per wing. Rounded body volume, shoulders,
    // coverts and tapered tips replace the previous repeated feather stripes.
    for(const [x,y] of frame){
      const id=gridIndex(x,y),profile=bodyProfile[x-minX];
      let bodyHeight=0;
      if(profile){
        const cross=(y-profile.center)/profile.radius;
        const bulk=1+3.3*smooth((x-23)/7)*(1-.55*smooth((x-36)/8));
        bodyHeight=bulk*Math.sqrt(Math.max(0,1-cross*cross));
      }
      const tail=x<26&&y>57,head=x>39&&y>55&&y<63;
      const wing=(y<60.5?upperWing:lowerWing)(x,y);
      const wingHeight=tail||head?0:wing.height;
      heightGrid[id]=Math.hypot(bodyHeight,wingHeight);
      volumeGrid[id]=bodyHeight*bodyHeight/(bodyHeight*bodyHeight+wingHeight*wingHeight+.01);
      partGrid[id]=tail?3:head?2:coreMask[id]?1:y<60.5?4:5;
      spanGrid[id]=wing.s;chordGrid[id]=wing.t;
      shoulderGrid[id]=tail||head?0:wing.shoulder;
      covertsGrid[id]=tail||head?0:wing.coverts;
    }
    // Smooth the scanned outline before differentiating it, so individual
    // source pixels do not become tiny artificial highlights on the skin.
    for(let pass=0;pass<2;pass++){
      const copy=new Float32Array(heightGrid);
      for(const [x,y] of frame){
        const id=gridIndex(x,y);let sum=copy[id]*4,weight=4;
        for(const [dx,dy] of neighbors){
          const next=gridIndex(x+dx,y+dy);
          if(mask[next]){sum+=copy[next];weight++;}
        }
        heightGrid[id]=sum/weight;
      }
    }
    const density=new Float32Array(cells.length),height=new Float32Array(cells.length);
    const roots=new Float32Array(cells.length),contours=new Float32Array(cells.length),parts=new Uint8Array(cells.length);
    const spans=new Float32Array(cells.length),chords=new Float32Array(cells.length);
    const shoulders=new Float32Array(cells.length),coverts=new Float32Array(cells.length),facings=new Float32Array(cells.length);
    for(let j=0;j<cells.length;j++){
      const [x,y]=cells[j],id=gridIndex(x,y);
      if(!mask[id])continue;
      const h=heightGrid[id];
      const sample=(dx,dy)=>{const next=gridIndex(x+dx,y+dy);return mask[next]?heightGrid[next]:h;};
      const dx=(sample(1,0)-sample(-1,0))*.5,dy=(sample(0,1)-sample(0,-1))*.5;
      const length=Math.hypot(dx,dy,1);
      const facing=clamp((-.35*dx+.60*dy+.72)/length);
      const slope=clamp(Math.hypot(dx,dy)/1.6);
      const part=partGrid[id];
      const tailThin=(1-smooth((x-23)/5))*smooth((y-55)/4);
      const base=.18+.05*volumeGrid[id]-.04*tailThin;
      const projected=base+.43*facing+.08*slope
        +.09*shoulderGrid[id]+.09*covertsGrid[id];
      // Expand the broad surface light, rather than placing dense spots or
      // making the persistent body mask an artificially bright central patch.
      density[j]=.08+.86*smooth((projected-.27)/.43);
      height[j]=h;roots[j]=root[id]/maxRoot;contours[j]=inside[id];parts[j]=part;
      spans[j]=spanGrid[id];chords[j]=chordGrid[id];
      shoulders[j]=shoulderGrid[id];coverts[j]=covertsGrid[id];facings[j]=facing;
    }
    return {density,height,roots,contours,parts,spans,chords,shoulders,coverts,facings};
  }
  const surfaces=frames.map(surface);

  function create(count){
    if(!Number.isInteger(count)||count<cells.length)throw new RangeError('Fit at least one particle per original occupied cell.');
    const x=new Float32Array(count),y=new Float32Array(count),indices=new Uint16Array(count);
    const internalAlpha=new Float32Array(count),materialAlpha=new Float32Array(count),materialSize=new Float32Array(count),depth=new Float32Array(count);
    const selector=new Float32Array(count),micro=new Float32Array(count),sizeSeed=new Float32Array(count),anchor=new Uint8Array(count);
    const cellCounts=new Uint16Array(cells.length),seen=new Uint16Array(cells.length);
    const cellDensity=new Float32Array(cells.length),cellHeight=new Float32Array(cells.length);
    const cellRootDistance=new Float32Array(cells.length),cellContourDistance=new Float32Array(cells.length),cellPart=new Uint8Array(cells.length);
    const cellSpan=new Float32Array(cells.length),cellChord=new Float32Array(cells.length);
    const cellShoulder=new Float32Array(cells.length),cellCoverts=new Float32Array(cells.length),cellFacing=new Float32Array(cells.length);
    let seed=917113;
    const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    // Uniform material support; visible density is selected by the moving surface.
    for(let i=0;i<count;i++){const j=Math.floor(i/count*cells.length);indices[i]=j;cellCounts[j]++;}
    for(let i=0;i<count;i++){
      const j=indices[i],cell=cells[j],ordinal=seen[j]++;
      anchor[i]=ordinal===0?1:0;
      selector[i]=ordinal===0?0:(ordinal-.35)/Math.max(1,cellCounts[j]-1);
      x[i]=cell[0]-36+(random()-.5)*.92;y[i]=cell[1]-59+(random()-.5)*.92;
      micro[i]=(random()-.5)*.06;sizeSeed[i]=.90+random()*.18;
    }
    const result={x:null,y:null,alpha:null,frame:REFERENCE};
    function sample(seconds,outX,outY,outAlpha=internalAlpha){
      if(outX.length<count||outY.length<count||outAlpha.length<count)throw new RangeError('Output arrays must fit all bird particles.');
      const local=((seconds%duration)+duration)%duration,clock=REFERENCE+local*fps;
      const index=Math.floor(clock)%frames.length,f=clock-Math.floor(clock),next=(index+1)%frames.length;
      const a=occupancy[index],b=occupancy[next],fa=surfaces[index],fb=surfaces[next];
      for(let j=0;j<cells.length;j++){
        const wa=a[j]*(1-f),wb=b[j]*f,total=wa+wb;
        if(total>1e-8){
          // Missing surfaces must not flatten an existing wing during a crossfade.
          cellDensity[j]=(fa.density[j]*wa+fb.density[j]*wb)/total;
          cellHeight[j]=(fa.height[j]*wa+fb.height[j]*wb)/total;
          cellRootDistance[j]=(fa.roots[j]*wa+fb.roots[j]*wb)/total;
          cellContourDistance[j]=(fa.contours[j]*wa+fb.contours[j]*wb)/total;
          cellPart[j]=wa>=wb?fa.parts[j]:fb.parts[j];
          cellSpan[j]=(fa.spans[j]*wa+fb.spans[j]*wb)/total;
          cellChord[j]=(fa.chords[j]*wa+fb.chords[j]*wb)/total;
          cellShoulder[j]=(fa.shoulders[j]*wa+fb.shoulders[j]*wb)/total;
          cellCoverts[j]=(fa.coverts[j]*wa+fb.coverts[j]*wb)/total;
          cellFacing[j]=(fa.facings[j]*wa+fb.facings[j]*wb)/total;
        }else{
          cellDensity[j]=cellHeight[j]=cellRootDistance[j]=cellContourDistance[j]=cellPart[j]=0;
          cellSpan[j]=cellChord[j]=cellShoulder[j]=cellCoverts[j]=cellFacing[j]=0;
        }
      }
      for(let i=0;i<count;i++){
        const j=indices[i],d=cellDensity[j],coverage=smooth((d-selector[i]+.20)/.44);
        outX[i]=x[i];outY[i]=y[i];outAlpha[i]=a[j]+(b[j]-a[j])*f;
        materialAlpha[i]=anchor[i]?.28+.42*d:.02+.82*coverage*(.60+.40*d);
        materialSize[i]=(.76+.28*Math.sqrt(d))*sizeSeed[i];
        depth[i]=cellHeight[j]+micro[i];
      }
      result.x=outX;result.y=outY;result.alpha=outAlpha;result.frame=index;
      return result;
    }
    return {
      count,cycleDuration:duration,amplitudeGain:1,mirrored:false,
      materialAlpha,materialSize,depth,cellIndices:indices,cellDensity,cellHeight,
      cellRootDistance,cellContourDistance,cellPart,cellSpan,cellChord,cellShoulder,cellCoverts,cellFacing,cellCounts,
      sourceFrameCount:frames.length,sourceFps:fps,
      mode:'original-frame-occupancy',densityMode:'anatomical-surfaces',sample,
    };
  }
  window.STABLE_BIRD_FIELD={
    create,cycleDuration:duration,referenceFrame:REFERENCE,
    source:'Original bird poses with rounded anatomy and pose-relative cambered wing surfaces',
  };
})();
