(() => {
  'use strict';
  const sky = document.createElement('div');
  sky.className = 'night-sky';
  sky.setAttribute('aria-hidden', 'true');
  const globe = document.createElement('canvas');
  globe.className = 'jupiter';
  const size = 288;
  const margin = 128;
  globe.width = size + 2 * margin;
  globe.height = size;
  const ctx = globe.getContext('2d');
  if (!ctx) return;
  const orbit = document.createElement('div');
  orbit.className = 'jupiter-orbit';
  orbit.append(globe);
  sky.append(orbit);
  document.body.append(sky);

  // Cache the visible hemisphere's longitude, latitude and fixed sunlight.
  // During rotation only the texture longitude changes.
  const image = ctx.createImageData(size, size);
  const longitude = new Float32Array(size * size);
  const latitude = new Uint32Array(size * size);
  const light = new Float32Array(size * size);
  const texture = new Image();
  let pixels;
  texture.onload = () => {
    const map = document.createElement('canvas');
    map.width = texture.width;
    map.height = texture.height;
    const source = map.getContext('2d');
    source.drawImage(texture, 0, 0);
    pixels = source.getImageData(0, 0, map.width, map.height).data;
    for (let i = 0; i < light.length; i++) {
      const x = 2 * (i % size + .5) / size - 1;
      const y = 2 * (Math.floor(i / size) + .5) / size - 1;
      const r2 = x*x + y*y;
      if (r2 >= 1) continue;
      const z = Math.sqrt(1 - r2);
      longitude[i] = .5 + Math.atan2(x, z) / (2 * Math.PI);
      latitude[i] = Math.floor((.5 + Math.asin(y) / Math.PI) * map.height) * map.width;
      light[i] = .08 + 1.12 * Math.sqrt(Math.max(0, .76*z - .55*x - .35*y));
      image.data[4*i+3] = Math.min(255, (1-r2)*size*64);
    }
    render();
  };
  texture.src = '/images/jupiter.webp';

  let seconds = 0, last = null, frame;
  function render() {
    if (!pixels) return;
    const offset = seconds / 36 % 1;
    for (let i = 0; i < light.length; i++) {
      const k = light[i];
      if (!k) continue;
      const u = Math.floor(((longitude[i] + 1 - offset) % 1) * texture.width);
      const p = (latitude[i] + u) * 4;
      image.data[4*i] = pixels[p] * k + 3;
      image.data[4*i+1] = pixels[p+1] * k + 6;
      image.data[4*i+2] = pixels[p+2] * k + 16;
    }
    ctx.clearRect(0, 0, globe.width, globe.height);
    ctx.putImageData(image, margin, 0);
    ring(true);
    ring(false);
  }

  // Draw the far half behind the opaque planet. Dust on inner orbits
  // travels faster than the highlights along the outer rim.
  function ring(far) {
    const tau = Math.PI * 2;
    ctx.save();
    ctx.translate(globe.width / 2, size / 2);
    if (far) ctx.globalCompositeOperation = 'destination-over';
    const start = far ? Math.PI : 0;
    for (const [r, width, color] of [
      [214, 10, '#ffca8640'], [201, 2, '#fff4d4aa'],
      [225, 4, '#ffd19488'], [240, 1.8, '#ffe9bbaa'], [252, 1, '#b2d6ff99']
    ]) {
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * .265, 0, start, start + Math.PI);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    }
    for (let i = 0; i < 220; i++) {
      const r = 195 + (i * 37 % 57);
      const a = i * 2.4 + seconds * tau / (10 * Math.pow(r / 220, 1.5));
      if ((Math.sin(a) < 0) !== far) continue;
      const bright = i % 29 === 0;
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * .265, 0, a, a + (bright ? .16 : .018));
      ctx.lineWidth = bright ? 3 : 1.6;
      ctx.strokeStyle = bright ? '#fffbe5' : '#ffe2aead';
      ctx.stroke();
    }
    ctx.restore();
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let nextMeteor = .7;
  function meteor() {
    const streak = document.createElement('i');
    streak.className = 'meteor';
    const w = sky.clientWidth, h = sky.clientHeight;
    const startY = h * (.02 + Math.random() * .32);
    const endY = h * (.68 + Math.random() * .32);
    const angle = -Math.atan2(endY - startY, w);
    const tail = Math.min(360, Math.hypot(w, h) * .22);
    streak.style.width = tail + 'px';
    sky.append(streak);
    // The luminous head leads the trail completely off the opposite edge.
    const position = x => 'translate3d(' + x + 'px,' +
      (startY + (x - w) * Math.tan(angle)) + 'px,0) rotate(' + angle + 'rad)';
    const animation = streak.animate([
      { transform: position(w + 10) },
      { transform: position(-tail - 10) }
    ], { duration: 1700 + Math.random() * 650, easing: 'linear' });
    animation.onfinish = () => streak.remove();
    nextMeteor = seconds + 3.5 + Math.random() * 2.5;
  }
  let nextStar = .5;
  function twinkle() {
    const star = document.createElement('i');
    star.className = 'starlight';
    star.style.left = (2 + Math.random()*96) + '%';
    star.style.top = (10 + Math.random()*87) + '%';
    sky.append(star);
    const animation = star.animate([
      { opacity: 0, transform: 'scale(.2)' },
      { opacity: 1, transform: 'scale(1)', offset: .36 },
      { opacity: 0, transform: 'scale(.35)' }
    ], { duration: 1200 + Math.random()*850, easing: 'ease-in-out' });
    animation.onfinish = () => star.remove();
    nextStar = seconds + 1.5 + Math.random()*2.3;
  }
  function tick(now) {
    if (last === null) last = now;
    if (now - last >= 40) {
      seconds += (now - last) / 1000;
      last = now;
      render();
      if (seconds >= nextStar) twinkle();
      if (seconds >= nextMeteor) meteor();
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    sky.querySelectorAll('.starlight, .meteor').forEach(star => star.remove());
    last = null;
    if (!document.hidden && !reduced.matches) frame = requestAnimationFrame(tick);
  }
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  sync();
})();
