// @ts-check
(() => {
  const theme = document.querySelector('.theme');
  const menu = document.getElementById('modes');
  const trigger = document.getElementById('theme');
  if (!(theme instanceof HTMLElement) || !menu?.hidePopover || !trigger) return;

  const key = 'beomq-portfolio-theme';
  const system = matchMedia('(prefers-color-scheme: light)');
  const choices = menu.querySelectorAll('button');
  let mode = 'dark';
  try {
    const saved = localStorage.getItem(key);
    if (saved === 'light' || saved === 'system') mode = saved;
  } catch (error) {
    // A file URL or private window may deny access to storage.
    if (!(error instanceof DOMException)) throw error;
  }

  function applyTheme() {
    const light = mode === 'system' ? system.matches : mode === 'light';
    document.documentElement.dataset.theme = light ? 'light' : 'dark';
    choices.forEach(item => item.setAttribute('aria-pressed', String(mode === item.value)));
  }

  theme.hidden = false;
  applyTheme();
  system.addEventListener('change', () => {
    if (mode === 'system') applyTheme();
  });
  for (const option of choices) {
    option.addEventListener('click', () => {
      mode = option.value;
      applyTheme();
      menu.hidePopover();
      trigger.focus({ preventScroll: true });
      try {
        localStorage.setItem(key, mode);
      } catch (error) {
        if (!(error instanceof DOMException)) throw error;
      }
    });
  }
})();

(() => {
  const gallery = document.querySelector('dialog');
  const frame = gallery?.querySelector('.screen');
  const caption = gallery?.querySelector('output');
  if (!gallery || !frame || !caption) return;
  /** @type {NodeListOf<HTMLImageElement>} */
  let slides;
  let index = 0;

  /** @param {number} step */
  const show = step => {
    index = (index + step + slides.length) % slides.length;
    const source = slides[index];
    const image = new Image();
    image.alt = source.alt;
    image.addEventListener('error', () => {
      if (frame.contains(image)) frame.textContent = '이미지를 불러오지 못했습니다. 다른 화면을 선택해 주세요.';
    });
    image.src = source.src;
    frame.replaceChildren(image);
    caption.value = `${source.alt} · ${index + 1} / ${slides.length}`;
  };

  for (const link of document.querySelectorAll('.preview')) {
    if (!(link instanceof HTMLAnchorElement)) continue;
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      slides = link.querySelectorAll('img');
      index = 0;
      show(0);
      gallery.showModal();
    });
  }
  for (const button of gallery.querySelectorAll('.paging button')) {
    if (button instanceof HTMLButtonElement) button.addEventListener('click', () => show(Number(button.value)));
  }
  gallery.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') show(-1);
    if (event.key === 'ArrowRight') show(1);
  });
})();
