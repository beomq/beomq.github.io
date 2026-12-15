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
  const dialog = document.querySelector('dialog');
  const heading = dialog?.querySelector('#app-name');
  const copy = dialog?.querySelector('.story-copy');
  const frame = dialog?.querySelector('.screen');
  const caption = dialog?.querySelector('output');
  if (!dialog?.showModal || !heading || !copy || !(frame instanceof HTMLAnchorElement) || !caption) return;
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
    frame.href = source.src;
    frame.setAttribute('aria-label', `${source.alt} 새 탭에서 크게 보기`);
    frame.replaceChildren(image);
    caption.value = `${source.alt} · ${index + 1} / ${slides.length}`;
  };

  for (const card of document.querySelectorAll('.projects article')) {
    const preview = card.querySelector('.preview');
    const name = card.querySelector('h3');
    const details = card.querySelector('details');
    const story = details?.querySelector('.story');
    const links = card.querySelector('.links');
    if (!(preview instanceof HTMLAnchorElement) || !name || !details || !story || !links) continue;

    details.hidden = true;
    preview.removeAttribute('title');
    preview.setAttribute('aria-haspopup', 'dialog');
    preview.setAttribute('aria-label', `${name.textContent} 자세히 보기`);
    card.addEventListener('click', event => {
      if (!(event instanceof MouseEvent) || !(event.target instanceof Element)) return;
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      if (event.target.closest('.links')) return;
      if (!preview.contains(event.target) && window.getSelection()?.type === 'Range') return;
      event.preventDefault();
      heading.replaceChildren(...Array.from(name.childNodes, node => node.cloneNode(true)));
      copy.replaceChildren(story.cloneNode(true), links.cloneNode(true));
      slides = preview.querySelectorAll('img');
      index = 0;
      show(0);
      preview.focus({ preventScroll: true });
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  }
  for (const button of dialog.querySelectorAll('.paging button')) {
    if (button instanceof HTMLButtonElement) button.addEventListener('click', () => show(Number(button.value)));
  }
  dialog.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (event.key === 'ArrowLeft') show(-1);
    if (event.key === 'ArrowRight') show(1);
  });
})();
