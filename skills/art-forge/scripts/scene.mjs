const clamp = v => Math.max(0,Math.min(1,v));
const mix = (a,b,t) => a.map((v,i)=>v+(b[i]-v)*clamp(t));
function check(ok,message) { if (!ok) throw Error(message); }
function num(v,min=0,max=1) {
  check(Number.isFinite(v) && v>=min && v<=max, 'expected number in '+min+'..'+max+', got '+v);
  return v;
}
function integer(v,min,max) {
  check(Number.isInteger(v),'expected integer, got '+v);
  return num(v,min,max);
}
function random(seed) {
  return () => (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
}
const fields = {
  orb:'x y radius', ridge:'profile roughness trees', lake:'y x light',
  stars:'count size', rain:'count size', birds:'count x y size',
  polygon:'points', line:'points size', waves:'y size count amplitude cycles gap'
};
function validate(obj,keys) {
  check(obj && typeof obj==='object' && !Array.isArray(obj),'expected object');
  for (const key of Object.keys(obj)) check(keys.split(' ').includes(key),'unknown field '+key);
}

export function render(scene) {
  validate(scene,'width height scale seed background grain layers');
  const scale=integer(scene.scale??1,1,32);
  const width=integer(scene.width,16,4096),height=integer(scene.height,16,4096);
  const w=width,h=height,unit=Math.min(w,h);
  check(Math.max(w,h)*scale<=4096,'scaled output exceeds 4096');
  const seed=integer(scene.seed,0,4294967295);
  const pixels=new Uint8ClampedArray(w*h*3);
  const color = hex => {
    check(typeof hex==='string' && /^#[0-9a-f]{6}$/i.test(hex),'invalid RGB color '+hex);
    return hex.slice(1).match(/../g).map(v=>parseInt(v,16));
  };
  function paint(fill) {
    const colors=(Array.isArray(fill)?fill:[fill]).map(color);
    check(colors.length>0,'empty gradient');
    if(colors.length===1) return ()=>colors[0];
    return t=>{
      const p=clamp(t)*(colors.length-1),i=Math.min(Math.floor(p),colors.length-2);
      return mix(colors[i],colors[i+1],p-i);
    };
  }
  let alpha=1;
  function put(x,y,c,a=1) {
    x=Math.floor(x); y=Math.floor(y);
    if(x<0||x>=w||y<0||y>=h)return;
    const i=(y*w+x)*3;
    for(let k=0;k<3;k++) pixels[i+k]+=(c[k]-pixels[i+k])*a*alpha;
  }
  function line(x,y,u,v,size,ink) {
    const n=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)));
    const r=Math.max(0,Math.round((size-1)/2));
    const horizontal=Math.abs(u-x)>=Math.abs(v-y);
    for(let i=0;i<=n;i++) {
      const c=typeof ink==='function'?ink(i/n):ink;
      const px=x+(u-x)*i/n,py=y+(v-y)*i/n;
      for(let j=-r;j<=r;j++) put(horizontal?px:px+j,horizontal?py+j:py,c);
    }
  }
  const sky=paint(scene.background);
  for(let y=0;y<h;y++) {
    const c=sky(y/(h-1));
    for(let x=0;x<w;x++)put(x,y,c);
  }

  function draw(l,index) {
    check(typeof l?.type==='string' && Object.hasOwn(fields,l.type),'unknown layer type '+l?.type);
    validate(l,'type color opacity seed '+fields[l.type]);
    const rand=random(integer(l.seed??((seed+Math.imul(index+1,2654435761))>>>0),0,4294967295));
    const ink=paint(l.color);
    alpha=num(l.opacity??1);
    const X=()=>num(l.x,-1,2)*w,Y=()=>num(l.y,-1,2)*h;
    const size=v=>num(l.size??v,.0001,.1)*unit;
    switch(l.type) {
      case 'orb': {
        const cx=X(),cy=Y(),r=num(l.radius,.001,2)*unit;
        for(let y=Math.max(0,Math.floor(cy-r));y<Math.min(h,cy+r);y++){
          const dy=y+.5-cy,span=Math.sqrt(Math.max(0,r*r-dy*dy));
          const c=ink((dy+r)/(2*r));
          for(let x=Math.max(0,Math.round(cx-span));x<Math.min(w,Math.round(cx+span));x++)put(x,y,c);
        }
        break;
      }
      case 'ridge': {
        const p=l.profile;
        check(Array.isArray(p)&&p.length>=2,'profile needs at least two heights');
        p.forEach(v=>num(v,-1,2));
        const rough=num(l.roughness??.08,0,.5), trees=num(l.trees??0,0,.5);
        const ridge=new Float32Array(w);
        // Start with the art-directed silhouette, then add finer octaves.
        for(let x=0;x<w;x++){
          const t=x/(w-1)*(p.length-1),a=Math.min(p.length-2,Math.floor(t));
          ridge[x]=h*(p[a]+(p[a+1]-p[a])*(t-a));
        }
        for(let step=1;step<=1024;step*=2){
          let a=rand()-.5,b=rand()-.5;
          for(let x=0;x<w;x++){
            const t=x*step/w*6;
            if(x>0 && Math.floor(t)>Math.floor((x-1)*step/w*6)){a=b;b=rand()-.5;}
            ridge[x]+=(a+(b-a)*(t%1))*rough*h/step**.72;
          }
          if(step*6>=w)break;
        }
        const ramp=Array.from({length:h},(_,i)=>ink(i/(h-1)));
        for(let x=0;x<w;x++){
          const top=Math.round(ridge[x]);
          for(let y=Math.max(top,0);y<h;y++)put(x,y,ramp[Math.min(h-1,y-top)]);
        }
        if(trees) {
          const c=ink(0);
          for(let i=0;i<Math.min(w*1.5,w*18/(trees*unit));i++){
            const x=Math.floor(rand()*w),base=ridge[x]+2,t=unit*trees*(.18+.82*rand());
            for(let j=0;j<t;j++){
              const span=(.6+.15*j)*(.38+.68*rand());
              for(let k=-Math.floor(span);k<=span;k++)
                if(k===0||rand()>.12)put(x+k,base-t+j+.58*Math.abs(k),c);
            }
          }
        }
        break;
      }
      case 'lake': {
        const top=Math.round(num(l.y)*h),cx=X(),light=color(l.light);
        for(let y=top;y<h;y++){
          const t=(y-top)/Math.max(1,h-top-1),c=ink(t);
          const phase=rand()*8,shift=(rand()-.5)*unit*(.03+.14*t);
          for(let x=0;x<w;x++){
            const d=Math.abs(x-cx-shift)/unit;
            const reflection=d<(.01+.11*t)*rand() && rand()>.24;
            put(x,y,reflection?light:c);
            if(!reflection)put(x,y,light,.045*(1+Math.cos(x/unit*34+phase))*rand());
          }
        }
        break;
      }
      case 'rain':case 'stars':case 'birds': {
        const n=integer(l.count,1,50000),c=ink(0);
        const s=size(l.type==='stars'?.002:.025);
        const cx=l.type==='birds'?X():0,cy=l.type==='birds'?Y():0;
        for(let i=0;i<n;i++){
          const x=rand()*w,y=rand()*h,r=s*(.38+rand()*.62);
          if(l.type==='rain')line(x,y,x-r*.28,y+r,1,c);
          if(l.type==='stars'){
            put(x,y,c,.2+.8*rand());
            if(rand()<.09){line(x-r,y,x+r,y,1,c);line(x,y-r,x,y+r,1,c);}
          }
          if(l.type==='birds'){
            const a=cx+(x-w/2)*.24,b=cy+(y-h/2)*.09,tilt=(rand()-.5)*.44;
            for(let j=-r;j<=r;j+=.5){
              const v=b-.36*r*Math.sin(2*Math.abs(j)/r)+j*tilt;
              line(a+j,v,a+j,v+r*.085,1,c);
            }
          }
        }
        break;
      }
      case 'waves': {
        const y=Y(),amp=num(l.amplitude,0,1)*unit,gap=num(l.gap,0,1)*unit;
        const n=integer(l.count,1,500),cycles=num(l.cycles,0,16),weight=size(.002);
        for(let i=0;i<n;i++){
          const t=i/Math.max(1,n-1),c=ink(t);
          let prev;
          for(let x=0;x<w;x++){
            const u=x/w*cycles*Math.PI*2;
            const v=y+i*gap+amp*(Math.sin(u+t*2)+.32*Math.sin(u*1.7-t));
            if(x)line(x-1,prev,x,v,weight,c);
            prev=v;
          }
        }
        break;
      }
      case 'line':case 'polygon': {
        const poly=l.type==='polygon';
        check(Array.isArray(l.points)&&l.points.length>=(poly?3:2),'too few points');
        const points=l.points.map(p=>{
          check(Array.isArray(p)&&p.length===2,'expected [x,y]');
          return [num(p[0],-1,2)*w,num(p[1],-1,2)*h];
        });
        if(!poly) {
          const weight=size(.003);
          points.slice(1).forEach((b,i)=>line(...points[i],...b,weight,t=>ink((i+t)/(points.length-1))));
          break;
        }
        for(let y=0;y<h;y++){
          const cuts=[],c=ink(y/h);
          points.forEach(([x1,y1],i)=>{
            const [x2,y2]=points[(i+1)%points.length];
            if((y1>y+.5)!==(y2>y+.5)) cuts.push(x1+(x2-x1)*(y+.5-y1)/(y2-y1));
          });
          cuts.sort((a,b)=>a-b);
          for(let i=0;i<cuts.length;i+=2)
            for(let x=Math.round(cuts[i]);x<Math.round(cuts[i+1]);x++) put(x,y,c);
        }
      }
    }
  }
  check(Array.isArray(scene.layers),'expected layers array');
  scene.layers.forEach((layer,i)=>{
    try { draw(layer,i); } catch(e) { throw Error('layers['+i+'] '+e.message); }
  });
  const grain=num(scene.grain??0,0,1)*64,rand=random(seed);
  if(grain)for(let i=0;i<pixels.length;i+=3){
    const v=(rand()+rand()+rand()-1.5)*grain;
    for(let j=0;j<3;j++) pixels[i+j]+=v;
  }
  return {pixels,width,height,scale};
}
