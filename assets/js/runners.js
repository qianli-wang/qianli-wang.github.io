// Two independent gallop cycles. Local coordinates face right, ground at y=200.
(() => {
  'use strict';
  const layer = document.createElement('canvas');
  layer.className = 'runner-layer';
  layer.setAttribute('aria-hidden', 'true');
  const screen = layer.getContext('2d');
  const sprite = document.createElement('canvas');
  const c = sprite.getContext('2d');
  if (!screen || !c) return;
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
  function segment(x,y,u,v,a,b,color) {
    c.save();
    c.translate(x,y);
    c.rotate(Math.atan2(v-y,u-x));
    const length = Math.hypot(u-x,v-y);
    c.beginPath();
    c.moveTo(-2,-a); c.lineTo(length,-b); c.lineTo(length+2,b);
    c.lineTo(0,a); c.closePath();
    c.fillStyle = color; c.fill();
    line([[0,-a*.7],[length,-b*.6]],ice,1.1);
    c.restore();
  }

  // Key poses are knee/hock and hoof offsets from the shoulder or hip.
  // In stance the hoof moves back at the same speed as the ground.
  const front = [[30,36,67,63],[19,42,40,87],[3,47,9,96],[-14,44,-23,96],
    [-21,36,-51,77],[-6,33,-46,49],[18,29,-16,53],[34,25,29,61]];
  const rear = [[-41,19,-85,40],[-33,30,-71,60],[-9,39,-38,73],[12,42,16,76],
    [14,44,43,87],[-3,46,13,96],[-25,41,-19,96],[-41,27,-56,72]];
  function leg(x,phase,lift,fore,far,deer) {
    const poses = fore ? front : rear;
    const k = (phase + (far ? .135 : 0)) % 1 * poses.length;
    const i = Math.floor(k), f = k-i;
    const [dx,dy,hx,hy] = poses[i].map((v,j) => v+(poses[(i+1)%8][j]-v)*f);
    const y = 104-lift, u = x+dx, v = y+dy;
    const foot = x+hx, ground = 104+hy-lift*min(1,(96-hy)/18);
    const w = deer ? .73 : 1;
    const color = far ? navy : (fore ? '#1175ce' : '#5147ca');
    if (fore) {
      segment(x,y,u,v,12*w,4*w,color);
    } else {
      const knee = x+13+dx*.5;
      segment(x,y,knee,y+21,17*w,9*w,color);
      segment(knee,y+21,u,v,10*w,4*w,color);
    }
    segment(u,v,foot,ground-5,4*w,2.6*w,color);
    joint(u,v,4*w,color); joint(u,v,2*w,teal);
    c.save(); c.translate(foot,ground-5);
    c.rotate(Math.atan2(u-foot,ground-v)*.75);
    shape('M-3 -2L3 -2 7 5H-4Z',navy);
    c.restore();
  }
  function antlers() {
    for (const far of [true,false]) {
      c.save();
      c.translate(far ? 237 : 229,55);
      if (far) { c.rotate(.31); c.scale(.81,.95); }
      const color = far ? violet : '#006db9';
      shape('M0 0L-11 -19 -35 -24 -57 -41 -69 -63 -53 -44 -34 -31 -8 -24Z',color);
      shape('M-12 -21L-12 -42 -4 -59 -8 -43 -7 -20 M-34 -27L-39 -52 -34 -67 -34 -52 -29 -26 M-54 -41L-72 -43 -94 -58 -71 -48 -54 -47 M-40 -32L-61 -27 -83 -32 -61 -31 -45 -37 M-11 -22L9 -38 16 -51 12 -34 -7 -16',color);
      shape('M-1 -2L-10 -22 -35 -28 -55 -43 -67 -60M-35 -28L-37 -51 -34 -65M-10 -22L-10 -41 -4 -57',null,teal,1.8);
      c.restore();
    }
  }
  function animal(deer,phase) {
    const angle = phase*tau;
    const lift = (deer ? 14 : 10)*(.5+.5*cos(angle*2-.5));
    const coat = c.createLinearGradient(89,130,225,58);
    coat.addColorStop(0,deer ? '#5733d6' : '#3350d9');
    coat.addColorStop(.55,deer ? '#2562cb' : '#008aca');
    coat.addColorStop(1,teal);
    leg(102,phase,lift,false,true,deer);
    leg(194,phase,lift,true,true,deer);
    c.save();
    c.translate(0,-lift);
    if (deer) {
      shape('M90 88Q64 85 64 66L92 78Z',violet);
    } else {
      for (let i=0;i<6;i++) {
        const h = 85+i*2;
        const end = 98+i*7+12*sin(angle+i*.54);
        c.beginPath(); c.moveTo(96,h);
        c.bezierCurveTo(60,h-31,51,end+14,4+i*3,end);
        c.bezierCurveTo(44,end-3,62,h-42,96,h-5);
        c.fillStyle = [violet,teal,navy][i%3]; c.fill();
      }
    }
    shape('M80 108Q72 71 111 76Q148 84 182 76L210 85Q225 113 191 124Q166 133 135 122L109 119Z',coat,navy,1.4);
    shape('M81 99L107 78 144 93 122 110Z','#538cef');
    shape('M120 113L181 82 162 121Z','#0758b8');
    shape('M138 119L183 102 175 126Z',navy);
    shape('M89 92L109 81 145 94 177 81M116 109L145 94 161 118 186 90M119 114L137 114 147 106H164',null,ice,1.5);
    joint(164,106,2.4,ice);
    c.translate(193,94); c.rotate(.061*sin(angle*2+.6)); c.translate(-193,-94);
    if (deer) {
      antlers();
      shape('M165 85Q196 76 220 50L241 61 222 100 207 116 209 105 192 120Z',coat);
      shape('M181 84L223 58 205 101 219 76 193 108Z',navy);
      shape('M226 57Q206 59 197 43Q219 42 228 53L235 36 239 56Z',navy);
      shape('M218 61L231 49 250 52 258 62 277 65 272 74 248 77 229 72Z',coat,navy,1.4);
      shape('M232 67L249 61 272 72 248 74Z',ice);
      shape('M270 65L278 65 275 71 269 70Z',navy);
      for (let i=0;i<6;i++) joint(117+i*9,88+(i%2)*6,2,ice);
    } else {
      for (let i=0;i<8;i++) {
        const y = 42+i*5;
        line([[233-i*4,y],[190-i*4,y-9+4*cos(angle+i*.42)],[165-i*4,y+9*sin(angle+i*.45)],
          [136-i*6,y-8+12*sin(angle+i*.45)]],[violet,navy,teal][i%3],i%2?2:5);
      }
      shape('M162 82Q186 47 213 39L238 38 239 62Q219 68 215 107L195 118Z',coat);
      shape('M173 82L220 43 194 85 222 61 200 105Z',navy);
      shape('M213 46L210 23 225 37 231 19 235 39 250 48 260 69 274 84 266 95 254 94 244 79 221 70 213 58Z',coat,navy,1.6);
      shape('M217 49L237 42 251 68 231 65Z','#0d59a7');
      shape('M243 49L258 74 270 85 262 85Z',ice);
      shape('M253 86L271 81 274 89 266 95 256 94Z',navy);
      joint(265,86,2,teal);
    }
    shape('M175 86L193 77 212 56M190 98L212 76',null,ice,1.8);
    const eyeY = deer ? 59 : 53;
    joint(244,eyeY,4,navy); joint(245,eyeY,2.1,ice);
    c.restore();
    leg(99,phase,lift,false,false,deer);
    leg(191,phase,lift,true,false,deer);
    for (const x of [99,191]) {
      joint(x,103-lift,9,navy); joint(x,103-lift,6,teal); joint(x,103-lift,3,ice);
    }
  }

  let width, height, scale, ratio, frame, previous, elapsed = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function resize() {
    width = layer.clientWidth; height = layer.clientHeight;
    ratio = min(devicePixelRatio || 1, 2);
    layer.width = Math.round(width*ratio); layer.height = Math.round(height*ratio);
    screen.setTransform(ratio,0,0,ratio,0,0);
    scale = min(.96, max(.2,(height-60)/550), width/410, max(.46,width/1660));
    sprite.width = Math.ceil(300*scale*ratio);
    sprite.height = Math.ceil(250*scale*ratio);
    c.setTransform(scale*ratio,0,0,scale*ratio,0,34*scale*ratio);
    c.lineJoin = c.lineCap = 'round';
  }
  function portal(x,y,power,deer,t) {
    if (power<=0) return;
    screen.save();
    screen.translate(x,y);
    screen.scale(scale,scale*power);
    screen.globalAlpha = .78*power;
    screen.strokeStyle = deer ? violet : '#007dcc';
    const glow = screen.createLinearGradient(-25,0,25,0);
    glow.addColorStop(0,'transparent');
    glow.addColorStop(.5,deer ? '#a16bff99' : '#27ddff99');
    glow.addColorStop(1,'transparent');
    screen.fillStyle = glow;
    screen.beginPath();
    screen.ellipse(0,0,25,123,0,0,tau);
    screen.fill();
    for (let i=0;i<3;i++) {
      screen.beginPath();
      screen.ellipse(0,0,15+i*6,115+i*6,0,0,tau);
      screen.lineWidth = i===0 ? 5 : 2;
      screen.stroke();
      screen.setLineDash([28,11,5,10]);
      screen.lineDashOffset = t*85;
      screen.strokeStyle = i ? navy : teal;
    }
    screen.restore();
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
    animal(deer,(t*(deer ? 1.34 : 1.43))%1);
    screen.save();
    screen.beginPath(); screen.rect(edge,0,width-2*edge,height); screen.clip();
    screen.translate(x,y);
    if (deer) screen.scale(-1,1);
    screen.globalAlpha = (width<640 ? .30 : .4)+.32*max(left,right);
    screen.drawImage(sprite,-150*scale,-125*scale,300*scale,250*scale);
    screen.restore();
    portal(edge,y,left,deer,t);
    portal(width-edge,y,right,deer,t);
  }
  function tick(now) {
    elapsed += min(.05,(now-previous)/1000);
    previous = now;
    screen.clearRect(0,0,width,height);
    run(false,elapsed); run(true,elapsed);
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (document.hidden || reduced.matches) return;
    resize();
    previous = performance.now();
    frame = requestAnimationFrame(tick);
  }
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
  sync();
})();
