// Two independent gallop cycles. Local coordinates face right, ground at y=200.
(() => {
  'use strict';
  const layer = document.createElement('canvas');
  layer.className = 'runner-layer';
  layer.setAttribute('aria-hidden', 'true');
  const screen = layer.getContext('2d');
  const sprite = document.createElement('canvas');
  const c = sprite.getContext('2d');
  const halo=document.createElement('canvas');
  halo.width=40; halo.height=34;
  const bloom=halo.getContext('2d');
  if (!screen || !c || !bloom) return;
  document.body.appendChild(layer);
  const tau = Math.PI * 2;
  const { sin, cos, min, max, abs } = Math;
  const navy = '#5588ff', teal = '#00c6cc', ice = '#caffff', violet = '#783eda';
  const paths = new Map();
  function shape(d, fill, stroke, width = 1) {
    if (!paths.has(d)) paths.set(d, new Path2D(d));
    const p = paths.get(d);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(p); }
  }
  function line(points, color, width) {
    c.beginPath();
    for (const [x,y] of points) c.lineTo(x,y);
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke();
  }
  // Tapered muscle, tendon and rim light share the same moving endpoints.
  function segment(x,y,u,v,a,b,color) {
    c.save();
    c.translate(x,y);
    c.rotate(Math.atan2(v-y,u-x));
    const l=Math.hypot(u-x,v-y);
    c.beginPath();
    c.moveTo(-a*.8,0);
    c.bezierCurveTo(-a*.8,-a*1.7,l*.5,-a,l,-b);
    c.quadraticCurveTo(l+b*1.6,0,l,b);
    c.bezierCurveTo(l*.45,b,l*.38,a*1.5,0,a*.8);
    c.closePath();
    const facets=c.createLinearGradient(0,-a,0,a);
    facets.addColorStop(0,ice);
    facets.addColorStop(.25,color);
    facets.addColorStop(.52,'#11256b');
    facets.addColorStop(.81,color);
    facets.addColorStop(1,'#7afaff');
    c.fillStyle=facets; c.fill();
    c.strokeStyle=color; c.lineWidth=1.4; c.stroke();
    line([[0,-a*.6],[l*.3,a*.32],[l*.67,-b*.54],[l,b*.6]],'#bffcffbb',.95);
    line([[0,-a*.72],[l*.45,-a*.57],[l,-b*.68]],ice,1.1);
    line([[1,a*.6],[l*.47,0],[l,b*.55]],'#ffffff80',.85);
    c.restore();
  }

  // A gallop has staggered footfalls. The stag gathers its legs under
  // the body for longer and pushes off with both hind feet almost together.
  const front = [[32,32,73,56],[22,41,43,85],[5,46,11,96],[-13,44,-21,96],
    [-19,38,-50,79],[-3,30,-43,49],[21,23,-11,46],[38,19,36,56]];
  const rear = [[-43,16,-85,37],[-35,28,-73,56],[-12,38,-51,62],[8,40,-17,68],
    [15,41,39,85],[-3,46,13,96],[-26,40,-19,96],[-38,28,-55,73]];
  const bound = [[38,21,77,44],[34,24,62,59],[20,37,32,89],[0,45,4,96],
    [-15,39,-29,91],[-1,30,-37,54],[25,16,-8,40],[37,12,17,46]];
  const leap = [[-45,9,-88,29],[-37,17,-80,39],[-14,31,-53,45],[12,36,-14,54],
    [22,39,34,70],[5,46,27,94],[-23,40,-5,96],[-41,25,-52,70]];
  function leg(x,phase,lift,fore,far,deer) {
    const poses = deer ? (fore ? bound : leap) : (fore ? front : rear);
    const k = (phase + (far ? (deer ? .069 : .121) : 0)) % 1 * poses.length;
    const i = Math.floor(k), f = k-i;
    // Periodic cubic interpolation keeps velocity continuous between poses.
    const [dx,dy,hx,hy] = poses[i].map((b,j) => {
      const a=poses[(i+7)%8][j], n=poses[(i+1)%8][j], d=poses[(i+2)%8][j];
      return b+.5*f*(n-a+f*(2*a-5*b+4*n-d+f*(3*(b-n)+d-a)));
    });
    const y=104-lift, u=x+dx, v=y+dy;
    const foot=x+hx, ground=min(200,104+hy-lift*min(1,max(0,(96-hy)/18)));
    const w=deer ? .91 : 1.06;
    const color=far ? '#6053dc' : (fore ? '#02dbff' : '#7483ff');
    if (fore) {
      segment(x,y-3,u,v,12*w,4*w,color);
    } else {
      const knee=x+9+dx*.61;
      segment(x,y-5,knee,y+17,19*w,10*w,color);
      segment(knee,y+17,u,v,10*w,4*w,color);
    }
    const ankle=foot-3, base=ground-11;
    segment(u,v,ankle,base,4*w,2.6*w,color);
    segment(ankle,base,foot,ground-4,3*w,2.6*w,color);
    c.save(); c.translate(foot,ground-5);
    c.rotate(Math.atan2(u-foot,ground-v)*.75);
    shape('M-3 -2L3 -2 7 5H-4Z',color);
    shape('M-3 0L3 -1 6 3',null,ice,.95);
    c.restore();
  }

  // The atlas stores inward-facing profiles. Draw both facing right in
  // local coordinates before reflecting the entire stag and its gait.
  const atlas=new Image();
  atlas.src='/images/crystal.webp';
  function animal(deer,phase) {
    const angle=phase*tau;
    const lift=deer ? 19*Math.pow(.5+.5*cos(angle-.48),2) : 10*(.5+.5*cos(angle*2-.5));
    const hip=deer ? 97 : 98, shoulder=deer ? 194 : 198;
    leg(hip+4,phase,lift,false,true,deer);
    leg(shoulder+4,phase,lift,true,true,deer);
    leg(hip,phase,lift,false,false,deer);
    leg(shoulder,phase,lift,true,false,deer);
    c.save();
    c.globalCompositeOperation='screen';
    c.translate(150,104-lift);
    c.rotate(.043*sin(angle*(deer ? 1 : 2)+.2));
    c.translate(-150,-104);
    if(deer) {
      c.translate(282,0);
      c.scale(-1,1);
      c.drawImage(atlas,887,0,887,887,0,-82,256,256);
    } else {
      c.drawImage(atlas,0,0,887,887,1,-72,254,254);
    }
    c.restore();
  }

  let width, height, scale, ratio, frame, previous, elapsed = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function resize() {
    width = layer.clientWidth; height = layer.clientHeight;
    ratio = min(devicePixelRatio || 1, 2);
    layer.width = Math.round(width*ratio); layer.height = Math.round(height*ratio);
    screen.setTransform(ratio,0,0,ratio,0,0);
    scale = min(.96, max(.2,(height-60)/550), width/410, max(.46,width/1660));
    const detail=max(1.6,scale*ratio);
    sprite.width = Math.ceil(300*detail);
    sprite.height = Math.ceil(320*detail);
    c.setTransform(detail,0,0,detail,0,109*detail);
    c.lineJoin = c.lineCap = 'round';
  }
  // Each gate has a recessed core, two rotating broken rims and orbiting shards.
  function portal(x,y,power,deer,t) {
    if(power<=0) return;
    screen.save();
    screen.translate(x,y);
    screen.scale(scale*(x<width/2 ? 1 : -1),scale*power*1.16);
    const tint=deer ? '#7434ef' : '#0087e4';
    screen.globalAlpha=.88*power;
    const glow=screen.createLinearGradient(-35,0,36,0);
    glow.addColorStop(0,'transparent');
    glow.addColorStop(.39,tint+'99');
    glow.addColorStop(.52,'#99ffff');
    glow.addColorStop(.72,tint+'55');
    glow.addColorStop(1,'transparent');
    screen.fillStyle=glow;
    screen.beginPath(); screen.ellipse(0,0,35,123,0,0,tau); screen.fill();
    for(let i=0;i<6;i++) {
      screen.beginPath();
      screen.ellipse(i<2 ? -7 : 0,0,12+i*3.6,106+i*5,0,0,tau);
      screen.lineWidth=[2,5,1.8,2.6,1,1.5][i];
      screen.strokeStyle=[tint,tint,ice,deer ? '#a86bf9' : teal,tint,navy][i];
      screen.setLineDash(i<3 ? [] : [18,6,2,9,36,14]);
      screen.lineDashOffset=t*(i%2 ? 85 : -65);
      screen.stroke();
    }
    screen.fillStyle=tint;
    for(let i=0;i<42;i++) {
      const a=t*1.8+i*2.4;
      screen.fillRect(32*cos(a),127*sin(a),1.3,i%3+1);
    }
    screen.restore();
  }

  // Displace thin slices of the actual silhouette as it crosses the gate.
  // Drawing in local coordinates keeps the effect mirrored for the stag.
  function project(deer,t,gate,exit,alpha) {
    const color=deer ? violet : '#009ddd';
    screen.globalAlpha=alpha;
    if(abs(gate)>189) {
      screen.drawImage(sprite,-150,-160,300,320);
    } else {

      const start=max(0,min(300,gate+150+(exit ? -37 : 37)));
      if(exit && start>0) screen.drawImage(sprite,0,0,sprite.width*start/300,sprite.height,-150,-160,start,320);
      if(!exit && start<300) screen.drawImage(sprite,sprite.width*start/300,0,sprite.width*(300-start)/300,sprite.height,start-150,-160,300-start,320);
      for(let i=0;i<100;i++) {
        const h=3.2, drift=(1+sin(i*31+t*26))*.5;
        const w=37*drift;
        const from=max(0,start-(exit ? 0 : w));
        const to=min(300,start+(exit ? w : 0));
        if(to<=from) continue;
        screen.drawImage(sprite,from*sprite.width/300,i*sprite.height/100,
          (to-from)*sprite.width/300,sprite.height/100,from-150+(exit ? 1 : -1)*drift*6,i*h-160,to-from,h);
      }
      screen.fillStyle=color;
      for(let i=0;i<115;i++) {
        const a=(t*1.8+i*.618)%1;
        const spread=exit ? 1-a : a;
        const px=gate-spread*(exit ? 1 : -1)*(13+i%47);
        const py=sin(74*i)*(42+i%67)+9*cos(i+t*7);
        screen.globalAlpha=alpha*(1-spread);
        screen.fillRect(px,py,i%7===0 ? 8 : 2,1+i%3);
      }
    }
  }

  function wake(deer,t) {
    const tint=deer ? violet : '#008cd9';
    const origin=deer ? -63 : -99;
    screen.fillStyle=tint;
    for(let i=0;i<68;i++) {
      const age=(t*1.45+.618*i)%1;
      const px=origin-age*(88+i%65);
      const py=(deer ? 22 : 40)+sin(i*17)*(11+age*20)+7*sin(t*7-age*4);
      screen.globalAlpha=.54*(1-age);
      screen.fillRect(px,py,i%6===0 ? 10 : 1.7,1.35);
    }
    for(let i=0;i<4;i++) {
      const g=screen.createLinearGradient(origin-124,0,origin,0);
      g.addColorStop(0,'transparent'); g.addColorStop(1,i%2 ? tint : teal);
      screen.strokeStyle=g; screen.globalAlpha=.46; screen.lineWidth=1.2;
      const y=(deer ? 14 : 32)+i*4;
      screen.beginPath(); screen.moveTo(origin+14,y);
      screen.bezierCurveTo(origin-25,y-12,origin-65,y+21*sin(t*6+i),origin-132,y-6);
      screen.stroke();
    }
  }

  function run(deer,t) {
    const distance = width/scale+392;
    const speed = deer ? 338 : 361;
    const turns = t*speed/distance+(deer ? .19 : .16);
    const travel = (turns%1)*distance;
    const x = deer ? width-(travel-196)*scale : (travel-196)*scale;
    // Change lanes between crossings while keeping the two silhouettes apart.
    const lane = .28+.085*sin(Math.floor(turns)*2.4+1);
    const limit = 155*scale;
    const upper = max(limit+52,min(height/2-limit+20,height*lane));
    const y = deer ? upper : height-upper+48;
    const edge = 38*scale;
    const opening = min(1,travel/88,(distance-travel)/88);
    const left = min(opening,max(0,(263-x/scale)/120));
    const right = min(opening,max(0,(263-(width-x)/scale)/120));
    c.clearRect(0,-109,300,320);
    animal(deer,(t*(deer ? 1.23 : 1.43))%1);
    screen.save();
    screen.beginPath(); screen.rect(edge,0,width-2*edge,height); screen.clip();
    screen.translate(x,y);
    screen.scale(deer ? -scale : scale,scale);
    const gate=((x<width/2 ? edge : width-edge)-x)/(deer ? -scale : scale);
    // Low-resolution bloom follows the silhouette without blurring the page.
    bloom.clearRect(0,0,40,34);
    bloom.drawImage(sprite,2,2,36,30);
    screen.globalAlpha=.23;
    screen.drawImage(halo,-167,-179,334,358);
    wake(deer,t);
    project(deer,t,gate,travel>distance/2,.84+.16*max(left,right));
    screen.restore();
    portal(edge,y,left,deer,t);
    portal(width-edge,y,right,deer,t);
  }
  function tick(now) {
    if (previous !== null) elapsed += max(0,min(.05,(now-previous)/1000));
    previous = now;
    screen.clearRect(0,0,width,height);
    run(false,elapsed); run(true,elapsed);
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (!atlas.naturalWidth || document.hidden || reduced.matches) return;
    resize();
    previous = null;
    frame = requestAnimationFrame(tick);
  }
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
  atlas.onload=sync;
  sync();
})();
