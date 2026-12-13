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
  const navy = '#133c91', teal = '#00c6cc', ice = '#caffff', violet = '#783eda';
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
  function joint(x,y,r,color) {
    c.beginPath(); c.arc(x,y,r,0,tau);
    c.fillStyle = color; c.fill();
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
    c.fillStyle=color; c.fill();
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
    const w=deer ? .76 : 1;
    const color=far ? (deer ? '#9674eb' : '#459de2') : (deer ? '#4126b7' : '#064aa2');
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

  function antlers() {
    for (const far of [true,false]) {
      c.save();
      c.translate(far ? 238 : 230,55);
      if (far) { c.rotate(.38); c.scale(.72,.82); }
      const color=far ? '#8153fa' : '#4124b8';
      shape('M3 0Q0 -20 -23 -25Q-58 -31 -77 -66Q-68 -35 -37 -25Q-7 -18 -4 1Z',color);
      shape('M-8 -17Q-7 -37 4 -55Q-11 -44 -13 -19M-25 -23Q-33 -45 -23 -70Q-38 -54 -30 -24M-47 -31Q-55 -44 -51 -67Q-61 -53 -52 -32M-61 -43Q-84 -45 -97 -63Q-89 -43 -58 -39M-32 -25Q-67 -17 -87 -37Q-73 -16 -29 -21M-3 -10Q13 -16 19 -37Q9 -19 -7 -17',color);
      shape('M-1 0Q-5 -19 -28 -24Q-63 -33 -76 -63M-28 -24Q-36 -47 -24 -67M-11 -19Q-11 -36 2 -51M-61 -42L-82 -48 -95 -61',null,far ? '#10c0ff' : '#a67dff',1.7);
      for(const [x,y] of [[-24,-68],[-52,-66],[-96,-62],[-77,-65],[4,-55],[18,-36]]) joint(x,y,1.6,'#008aff');
      c.restore();
    }
  }
  function fibers(x,y,length,spread,angle,tail) {
    for(let i=0;i<27;i++) {
      const f=i/26, h=y+f*spread, a=angle+f*2;
      const end=x-length*(.7+.29*sin(i*21.1+2));
      const tip=h+(tail ? 24 : -9)+12*sin(a-2);
      c.beginPath();
      c.moveTo(x-f*(tail ? 0 : 46),h);
      c.bezierCurveTo(x-length*.36,h-22+6*sin(a),end+29,tip+17*cos(a-1),end,tip);
      c.strokeStyle=['#00bfd9','#0d54bc','#64eefe','#247af5','#4843d8'][i%5];
      c.lineWidth=i%4===0 ? 2.7 : 1;
      c.stroke();
      if(i%3===0) joint(end,tip,1.3,teal);
    }
  }
  function animal(deer,phase) {
    const angle=phase*tau;
    const lift=deer ? 19*Math.pow(.5+.5*cos(angle-.48),2) : 10*(.5+.5*cos(angle*2-.5));
    const coat=c.createLinearGradient(112,137,144,66);
    [deer ? '#251584' : '#002584',deer ? '#6852ec' : '#0474d6',
      deer ? '#4231bd' : '#004ca3',deer ? '#967bff' : '#00cdf0'].forEach((v,i)=>coat.addColorStop(i/3,v));
    leg(102,phase,lift,false,true,deer);
    leg(194,phase,lift,true,true,deer);
    c.save(); c.translate(0,-lift);
    if(deer) shape('M94 88Q71 90 68 66Q84 70 97 81Z',violet);
    else fibers(100,82,97,15,angle,true);
    shape(deer ?
      'M78 108Q72 72 101 75C135 78 151 85 191 72L212 89Q214 128 169 122Q123 109 104 119Z' :
      'M76 108C70 81 89 67 115 75Q144 85 178 73L207 86Q224 111 196 124Q168 136 136 123Q117 114 103 123Z',coat,navy,1.2);
    shape('M80 94L104 76 141 87 125 108 106 92Z','#74faff78');
    shape('M112 117L140 88 157 107 181 78 162 121Z','#0a146e88');
    shape('M135 119L158 108 187 89 175 122Z','#83ecff66');
    shape('M83 91L106 77 141 87 177 77M113 117L141 87 157 108 176 79M105 92L125 108 157 108 161 121M140 87L172 94 155 115',null,ice,1);
    c.translate(193,94); c.rotate(.073*sin(angle*(deer ? 1 : 2)+.6)); c.translate(-193,-94);
    if(deer) {
      for(let i=0;i<7;i++) {
        const h=8+i*4;
        c.beginPath();
        c.moveTo(190,h);
        c.bezierCurveTo(154,h-7,123,h+8*sin(angle+i*.4),81+i*5,h-9);
        c.lineWidth=.9;
        c.strokeStyle=i%2 ? '#7554f575' : '#00aeff60';
        c.stroke();
        joint(81+i*5,h-9,1.3,'#687aff');
      }
      antlers();
      shape('M163 82Q195 75 223 48L241 61 220 101 208 115 211 103 193 119 176 100Z',coat);
      shape('M184 82L223 54 205 101 219 76 193 109Z','#2a139a');
      shape('M226 57Q206 59 197 43Q219 42 228 53L235 36 239 56Z',navy);
      shape('M218 61L231 49 250 52 258 62 277 65 272 74 248 77 229 72Z',coat,navy,1.4);
      shape('M232 67L249 61 272 72 248 74Z',ice);
      shape('M270 65L278 65 275 71 269 70Z',navy);
    } else {
      fibers(232,40,126,37,angle,false);
      shape('M158 83C184 59 199 32 232 39L239 62Q220 73 215 103L197 120Z',coat);
      shape('M169 86L221 42 191 87 223 58 198 110Z','#033794');
      shape('M213 46L210 23 225 37 234 18 235 39 250 48 260 69 274 84Q275 99 258 95L241 78Q213 80 213 58Z',coat,navy,1.5);
      shape('M217 49L237 42 251 68 231 65Z','#0d59a7');
      shape('M243 49L258 74 270 85 262 85Z',ice);
      shape('M253 86L271 81 274 89 266 95 256 94Z',navy);
      joint(265,86,2,teal);
    }
    shape('M173 84L193 77 212 56M186 99L214 73 229 63M193 77L200 98 222 61 235 47 252 62',null,ice,1.35);
    const eyeY=deer ? 59 : 53;
    joint(244,eyeY,4,navy); joint(245,eyeY,2.3,'white');
    // A narrow flare follows the head, including its rotation.
    const flare=c.createRadialGradient(245,eyeY,0,245,eyeY,10);
    flare.addColorStop(0,'#ffffff');
    flare.addColorStop(.35,'#9bfaffab');
    flare.addColorStop(1,'#23ccff00');
    joint(245,eyeY,10,flare);
    line([[228,eyeY],[254,eyeY]],'#ddffffcd',.85);
    c.restore();
    leg(99,phase,lift,false,false,deer);
    leg(191,phase,lift,true,false,deer);
    c.save(); c.translate(0,-lift);
    shape('M80 105Q77 82 101 79L118 91 106 111 94 119Z M177 105L193 84 207 95 198 116 185 120Z',coat);
    shape('M82 104L102 81 115 91 91 101 104 111 115 91M180 104L193 86 203 97 184 112 197 114 203 97',null,ice,1.1);
    c.restore();
    c.save();
    c.globalCompositeOperation='source-atop';
    c.fillStyle='#cdffff42';
    for(let y=-32;y<207;y+=4) c.fillRect(0,y,300,.85);
    for(let i=0;i<92;i++) {
      const x=80+(i*71)%145, y=76+(i*37)%50-lift;
      joint(x,y,.45+.6*(1+sin(i+angle)),'#e6ffffdc');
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
    sprite.height = Math.ceil(250*detail);
    c.setTransform(detail,0,0,detail,0,34*detail);
    c.lineJoin = c.lineCap = 'round';
  }
  // Each gate has a recessed core, two rotating broken rims and orbiting shards.
  function portal(x,y,power,deer,t) {
    if(power<=0) return;
    screen.save();
    screen.translate(x,y);
    screen.scale(scale*(x<width/2 ? 1 : -1),scale*power);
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
      screen.drawImage(sprite,-150,-125,300,250);
    } else {

      const start=max(0,min(300,gate+150+(exit ? -37 : 37)));
      if(exit && start>0) screen.drawImage(sprite,0,0,sprite.width*start/300,sprite.height,-150,-125,start,250);
      if(!exit && start<300) screen.drawImage(sprite,sprite.width*start/300,0,sprite.width*(300-start)/300,sprite.height,start-150,-125,300-start,250);
      for(let i=0;i<100;i++) {
        const h=2.5, drift=(1+sin(i*31+t*26))*.5;
        const w=37*drift;
        const from=max(0,start-(exit ? 0 : w));
        const to=min(300,start+(exit ? w : 0));
        if(to<=from) continue;
        screen.drawImage(sprite,from*sprite.width/300,i*sprite.height/100,
          (to-from)*sprite.width/300,sprite.height/100,from-150+(exit ? 1 : -1)*drift*6,i*h-125,to-from,h);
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
    const origin=deer ? -49 : -99;
    screen.fillStyle=tint;
    for(let i=0;i<68;i++) {
      const age=(t*1.45+.618*i)%1;
      const px=origin-age*(88+i%65);
      const py=(deer ? -19 : 4)+sin(i*17)*(11+age*20)+7*sin(t*7-age*4);
      screen.globalAlpha=.54*(1-age);
      screen.fillRect(px,py,i%6===0 ? 10 : 1.7,1.35);
    }
    for(let i=0;i<4;i++) {
      const g=screen.createLinearGradient(origin-124,0,origin,0);
      g.addColorStop(0,'transparent'); g.addColorStop(1,i%2 ? tint : teal);
      screen.strokeStyle=g; screen.globalAlpha=.46; screen.lineWidth=1.2;
      const y=(deer ? -26 : -2)+i*4;
      screen.beginPath(); screen.moveTo(origin+14,y);
      screen.bezierCurveTo(origin-25,y-12,origin-65,y+21*sin(t*6+i),origin-132,y-6);
      screen.stroke();
    }
  }

  function run(deer,t) {
    const distance = width/scale+392;
    const speed = deer ? 338 : 361;
    const turns = t*speed/distance+(deer ? .29 : .22);
    const travel = (turns%1)*distance;
    const x = deer ? width-(travel-196)*scale : (travel-196)*scale;
    // Change lanes between crossings while keeping the two silhouettes apart.
    const lane = .28+.085*sin(Math.floor(turns)*2.4+1);
    const limit = 140*scale;
    const upper = max(limit+52,min(height/2-limit,height*lane));
    const y = deer ? upper : height-upper+48;
    const edge = 38*scale;
    const opening = min(1,travel/88,(distance-travel)/88);
    const left = min(opening,max(0,(263-x/scale)/120));
    const right = min(opening,max(0,(263-(width-x)/scale)/120));
    c.clearRect(0,-34,300,250);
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
    screen.drawImage(halo,-167,-142,334,284);
    wake(deer,t);
    project(deer,t,gate,travel>distance/2,.62+.23*max(left,right));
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
    if (document.hidden || reduced.matches) return;
    resize();
    previous = null;
    frame = requestAnimationFrame(tick);
  }
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
  sync();
})();
