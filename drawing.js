// @ts-check
(() => {
  const button = document.querySelector('.drawing');
  const pen = button?.querySelector('canvas')?.getContext('2d');
  if (!(button instanceof HTMLButtonElement) || !pen) return;

  const shapes = [
    { count: 98, width: 120, height: 215, angle: -.32, twist: 2.3, arc: true, dx: 98, dy: 72 },
    { count: 102, width: 132, height: 236, angle: -.29, twist: 3.35, arc: false, dx: 200, dy: -132 },
    { count: 116, width: 141, height: 218, angle: .46, twist: 3.8, arc: false, dx: -162, dy: 185 },
  ];
  let index = 0;
  let frame = 0;

  /** @param {number} [drawn] */
  const draw = (drawn = shapes[index].count) => {
    const light = document.documentElement.dataset.theme === 'light';
    const { count, width, height, angle, twist, arc, dx, dy } = shapes[index];
    pen.resetTransform();
    pen.clearRect(0, 0, pen.canvas.width, pen.canvas.height);
    pen.translate(pen.canvas.width / 2, pen.canvas.height / 2);
    pen.scale(2.58, 2.58);
    pen.lineWidth = 1.1;
    pen.fillStyle = light ? '#faf9f608' : '#17171808';
    for (let i = 0; i <= drawn; i++) {
      const progress = i / count;
      const offset = progress - .5;
      const x = arc ? dx * Math.sin(Math.PI * offset) : dx * offset;
      const y = arc ? dy * Math.cos(2 * Math.PI * offset) - 8 : dy * offset;
      pen.save();
      pen.translate(x, y);
      pen.rotate(angle + twist * offset);
      pen.beginPath();
      pen.roundRect(-width / 2, -height / 2, width, height, width * .23);
      pen.strokeStyle = 'hsl(' + (228 - 30 * progress) + ' 100% ' + (light ? 48 - 12 * progress : 65 + 17 * progress) + '%)';
      pen.fill();
      pen.stroke();
      pen.restore();
    }
  };
  const label = () => button.setAttribute('aria-label', '다음 선 그림 보기, 현재 ' + (index + 1) + ' / ' + shapes.length);

  label();
  draw();
  button.hidden = false;
  button.addEventListener('click', () => {
    index = (index + 1) % shapes.length;
    label();
    cancelAnimationFrame(frame);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return draw();
    const { count } = shapes[index];
    const start = performance.now();
    /** @param {number} now */
    const stack = now => {
      const time = Math.min(1, (now - start) / 640);
      draw(Math.round(count * (1 - (1 - time) ** 3)));
      if (time < 1) frame = requestAnimationFrame(stack);
    };
    frame = requestAnimationFrame(stack);
  });
  new MutationObserver(() => draw()).observe(document.documentElement, { attributeFilter: ['data-theme'] });
})();
