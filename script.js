const $ = s => document.querySelector(s);
const menu = $('.menu');
menu.hidden = false;
function toggle(open) {
  menu.setAttribute('aria-expanded', String(open));
  $('#nav').classList.toggle('open', open);
  menu.textContent = open ? 'Zavřít' : 'Menu';
}
menu.onclick = () => toggle(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#nav').classList.contains('open')) {
    toggle(false);
    menu.focus();
  }
});
$('header').addEventListener('click', e => { if (e.target.closest('a')) toggle(false); });

const box = $('dialog');
if (box) {
  const links = [...document.querySelectorAll('.piece')];
  let shown = links, index = 0;
  const count = $('.gallery-count');
  function report() {
    count.textContent = 'Zobrazeno ' + shown.length + ' z ' + links.length + ' fotografií';
  }
  $('.filters').hidden = count.hidden = false;
  report();
  document.querySelectorAll('[data-filter]').forEach(button => {
    button.onclick = () => {
      $('.filters [aria-pressed=true]').setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-pressed', 'true');
      const cat = button.dataset.filter;
      shown = links.filter(a => {
        a.hidden = cat !== '0' && cat !== a.dataset.cat;
        return !a.hidden;
      });
      report();
    };
  });
  function show(n) {
    index = (n + shown.length) % shown.length;
    const a = shown[index];
    $('dialog img').src = a.href;
    $('dialog span').textContent = a.textContent.trim() + ' · ' + (index + 1) + ' / ' + shown.length;
  }
  if (box.showModal) links.forEach(a => {
    a.onclick = e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      show(shown.indexOf(a));
      box.showModal();
    };
  });
  $('.close').onclick = () => box.close();
  box.onclick = e => { if (e.target === box) box.close(); };
  $('.prev').onclick = () => show(index - 1);
  $('.next').onclick = () => show(index + 1);
  const photo = $('dialog img');
  let start;
  photo.onpointerdown = e => {
    start = e.pointerType === 'touch' && e.isPrimary ? e : null;
  };
  photo.onpointercancel = () => { start = null; };
  photo.onpointerup = e => {
    if (!start || start.pointerId !== e.pointerId) return;
    const dx = e.clientX - start.clientX, dy = e.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
      show(index + (dx < 0 ? 1 : -1));
    }
  };
  box.onkeydown = e => {
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  };
}

// Z disku i bez JavaScriptu zůstanou přímé odkazy na YouTube.
if (/^https?:$/.test(location.protocol)) {
  const list = [...document.querySelectorAll('.playlist [data-video]')];
  document.querySelectorAll('[data-video]').forEach(a => {
    a.onclick = e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      const id = a.dataset.video;
      const active = list.find(item => item.dataset.video === id);
      list.forEach(item => item.removeAttribute('aria-current'));
      active.setAttribute('aria-current', 'true');
      $('.direct').href = a.href;
      const frame = document.createElement('iframe');
      frame.title = active.lastChild.textContent;
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1';
      $('#video').replaceChildren(frame);
      frame.scrollIntoView({block:'nearest'});
      frame.focus({preventScroll:true});
    };
  });
}
