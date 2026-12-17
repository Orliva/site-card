// Local-only design preview, opt-in via ?preview=1. No network or storage.
(() => {
  if (new URLSearchParams(location.search).get('preview') !== '1') return;
  const panel = document.getElementById('portrait-preview');
  const layout = document.getElementById('portrait-layout');
  const hero = document.querySelector('.hero');
  const background = document.getElementById('hero-background');
  const backgroundControls = document.getElementById('background-preview-controls');
  const applyBackground = () => {
    hero.dataset.heroBackground = ['subtle', 'plain', 'gradient', 'mountains', 'atmospheric'].includes(background.value) ? background.value : 'atmospheric';
  };
  background.addEventListener('change', applyBackground);
  applyBackground();
  const applyLayout = () => {
    hero.dataset.portraitLayout = ['integrated', 'framed', 'baseline'].includes(layout.value) ? layout.value : 'baseline';
    syncControls();
  };
  const input = document.getElementById('portrait-file');
  const image = document.getElementById('portrait-image');
  const figure = document.getElementById('hero-portrait');
  const clear = document.getElementById('portrait-clear');
  const position = document.getElementById('portrait-position');
  const scale = document.getElementById('portrait-scale');
  const horizontal = document.getElementById('portrait-horizontal');
  const hint = document.getElementById('portrait-layout-hint');
  const isIntegrated = () => hero.dataset.portraitLayout === 'integrated';
  function syncControls() {
    const integrated = isIntegrated();
    backgroundControls.hidden = hero.dataset.portraitLayout !== 'framed';
    background.disabled = figure.hidden || backgroundControls.hidden;
    position.closest('label').hidden = integrated;
    scale.closest('label').hidden = !integrated;
    horizontal.closest('label').hidden = !integrated;
    hint.hidden = !integrated;
    position.disabled = figure.hidden || integrated;
    scale.disabled = horizontal.disabled = figure.hidden || !integrated;
  }
  function updateSilhouette() {
    figure.style.setProperty('--silhouette-scale', String(Number(scale.value) / 100));
    figure.style.setProperty('--silhouette-x', ((Number(horizontal.value) - 50) / 5) + '%');
  }
  scale.addEventListener('input', updateSilhouette);
  horizontal.addEventListener('input', updateSilhouette);
  layout.addEventListener('change', applyLayout);
  layout.value = 'framed';
  applyLayout();
  updateSilhouette();
  position.addEventListener('input', () => { image.style.objectPosition = 'center ' + position.value + '%'; });
  const error = document.getElementById('preview-error');
  let activeURL = null, pendingURL = null, revision = 0;
  panel.hidden = false;
  const showError = () => {
    error.hidden = false;
    error.textContent = document.documentElement.lang === 'en' ? 'Could not open image. Choose a JPEG, PNG, WebP or AVIF file.' : 'Не удалось открыть изображение. Выбери JPEG, PNG, WebP или AVIF.';
  };
  function reset() {
    revision++;
    if (pendingURL) URL.revokeObjectURL(pendingURL);
    if (activeURL) URL.revokeObjectURL(activeURL);
    activeURL = pendingURL = null;
    figure.hidden = true;
    image.removeAttribute('src');
    input.value = '';
    clear.disabled = true;
    position.disabled = true;
    position.value = '35';
    scale.value = '100';
    horizontal.value = '50';
    updateSilhouette();
    syncControls();
    image.style.removeProperty('object-position');
    error.hidden = true;
  }
  input.addEventListener('change', () => {
    const file = input.files && input.files[0];
    if (!file) return;
    if (!/^image\/(jpeg|png|webp|avif)$/.test(file.type)) { showError(); input.value = ''; return; }
    const id = ++revision;
    if (pendingURL) URL.revokeObjectURL(pendingURL);
    const url = URL.createObjectURL(file);
    pendingURL = url;
    const probe = new Image();
    probe.onload = () => {
      if (id !== revision) return;
      if (activeURL) URL.revokeObjectURL(activeURL);
      pendingURL = null;
      activeURL = url;
      image.src = url;
      figure.hidden = false;
      clear.disabled = false;
      syncControls();
      error.hidden = true;
    };
    probe.onerror = () => {
      if (id !== revision) return;
      URL.revokeObjectURL(url);
      pendingURL = null;
      input.value = '';
      showError();
    };
    probe.src = url;
  });
  clear.addEventListener('click', reset);
  window.addEventListener('pagehide', reset);
})();
