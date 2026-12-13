(() => {
  'use strict';
  const sky = document.createElement('div');
  sky.className = 'night-sky';
  sky.setAttribute('aria-hidden', 'true');
  const globe = document.createElement('canvas');
  globe.className = 'jupiter';
  const size = 288;
  globe.width = globe.height = size;
  const ctx = globe.getContext('2d');
  if (!ctx) return;
  sky.append(globe);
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
    ctx.putImageData(image, 0, 0);
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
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
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    sky.querySelectorAll('.starlight').forEach(star => star.remove());
    last = null;
    if (!document.hidden && !reduced.matches) frame = requestAnimationFrame(tick);
  }
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  sync();
})();
