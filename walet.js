// A stack of thin, elliptical sections traces the S between the two wings of the mark.
(() => {
  const canvas = document.querySelector('#flight');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const theme = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = 2 * Math.PI;
  const {sin, cos, pow} = Math;
  let tx = 0, ty = 0, x = 0, y = 0, frame;
  const stops = [
    [0, '#071326'], [.13, '#142948'], [.34, '#436295'], [.43, '#b7cee2'],
    [.49, '#e2e8ed'], [.56, '#8ca4c7'], [.72, '#233e62'], [.9, '#07172f'], [1, '#020916']
  ];
  const silk = [
    [0, '#524b47'], [.18, '#afa393'], [.42, '#eee2d1'], [.52, '#fffdf4'],
    [.65, '#e7ded2'], [.82, '#a69e94'], [1, '#615c55']
  ];

  function draw() {
    const dark = theme.dataset.theme === 'dark';
    ctx.setTransform(canvas.width / 640, 0, 0, canvas.height / 600, 0, 0);
    ctx.clearRect(0, 0, 640, 600);
    const shadow = ctx.createRadialGradient(0,0,0,0,0,1);
    shadow.addColorStop(0, dark ? '#000a' : '#14243d45');
    shadow.addColorStop(.52, dark ? '#0004' : '#14243d16');
    shadow.addColorStop(1, '#15244000');
    ctx.save();
    ctx.translate(309 + x * 21, 563);
    ctx.scale(184, 18);
    ctx.fillStyle = shadow;
    ctx.fillRect(-1,-1,2,2);
    ctx.restore();
    ctx.save();
    ctx.translate(302,278);
    ctx.scale(1.15,.85);
    ctx.translate(-320,-290);
    const count = 218;
    for (let i = 0; i <= count; i++) {
      const s = i / count;
      const t = .5 * s + .25 * (1 - cos(Math.PI * s)), a = t * tau;
      const radius = pow(sin(t * Math.PI), 0.83);
      const u = 536 - 392*t - 220 * sin(a) + x * sin(2*a)*17;
      const v = 78 + t * 410 - 56 * sin(a) + y * cos(a)*16;
      const turn = -0.54 + 0.86 * sin(a - .5) + x*.15;
      const w = 1.8 + radius*(139 + 34*cos(a)), h = 1 + radius*(56 + 38*sin(2*a+.25));
      ctx.save();
      ctx.translate(u, v);
      ctx.rotate(turn);
      ctx.beginPath();
      ctx.ellipse(0,0,w,h,0,0,tau);
      const light = .72 * sin(a+1.3) + y*.23;
      const bx = cos(light) * w, by = sin(light) * h;
      const paint = ctx.createLinearGradient(-bx,-by,bx,by);
      const cream = t > .3 && t < .42;
      for (const [s,c] of cream ? silk : stops) paint.addColorStop(s, c);
      ctx.fillStyle = paint;
      ctx.fill();
      ctx.strokeStyle = cream ? '#423a304a' : '#020718bf';
      ctx.lineWidth = 1.25;
      ctx.stroke();
      ctx.strokeStyle = cream ? '#ffffffdc' : '#d7ebff98';
      ctx.lineWidth = .62;
      ctx.translate(0,.6);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
  function resize() {
    const w = Math.min(1920, Math.round(canvas.clientWidth * Math.max(1.5,devicePixelRatio || 1)));
    if (!w) return;
    canvas.width = w;
    canvas.height = Math.round(w * 600 / 640);
    draw();
  }
  function animate() {
    frame = 0;
    x += .13 * (tx - x);
    y += .13 * (ty - y);
    draw();
    if (Math.abs(tx-x)+Math.abs(ty-y) > .004) frame = requestAnimationFrame(animate);
  }
  function move(dx, dy) {
    if (reduced.matches) return;
    tx = dx;
    ty = dy;
    if (!frame) frame = requestAnimationFrame(animate);
  }
  canvas.addEventListener('pointermove', event => {
    move(2 * event.offsetX / canvas.clientWidth - 1, 2 * event.offsetY / canvas.clientHeight - 1);
  });
  canvas.addEventListener('pointerleave', () => move(0,0));
  reduced.addEventListener('change', () => {
    cancelAnimationFrame(frame);
    frame = x = y = tx = ty = 0;
    draw();
  });
  new MutationObserver(draw).observe(theme, {attributes:true, attributeFilter:['data-theme']});
  resize();
  canvas.classList.add('ready');
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize', resize);
})();
