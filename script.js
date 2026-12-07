/* Use original project images; no simulated App UI or fabricated signal graphics. */
const lightbox = document.querySelector('.lightbox');
const previewImage = lightbox.querySelector('img');
const previewCaption = lightbox.querySelector('.lightbox-caption');
const previewStage = lightbox.querySelector('.lightbox-stage');
const zoomOutput = lightbox.querySelector('.lightbox-zoom');
let opener = null;
let zoom = 1;

const setZoom = nextZoom => {
  if (!previewImage.naturalWidth) return;
  zoom = Math.min(4, Math.max(.1, nextZoom));
  previewImage.style.width = `${Math.round(previewImage.naturalWidth * zoom)}px`;
  previewImage.dataset.zoomed = zoom > fitZoom() + .02 ? 'true' : 'false';
  zoomOutput.value = `${Math.round(zoom * 100)}%`;
};

const fitZoom = () => {
  if (!previewImage.naturalWidth || !previewImage.naturalHeight) return 1;
  const availableWidth = Math.max(100, previewStage.clientWidth - 36);
  return Math.min(1, availableWidth / previewImage.naturalWidth);
};

const fitImage = () => {
  setZoom(fitZoom());
  previewStage.scrollTo({ left: 0, top: 0 });
};

document.querySelectorAll('[data-lightbox]').forEach(button => {
  button.addEventListener('click', () => {
    const source = button.querySelector('img');
    if (!source) return;
    opener = button;
    previewImage.src = button.dataset.original || source.src;
    previewImage.alt = button.dataset.caption || source.alt;
    previewCaption.textContent = button.dataset.caption || source.alt;
    lightbox.showModal();
    document.body.classList.add('preview-open');
    if (previewImage.complete) fitImage();
  });
});
previewImage.addEventListener('load', fitImage);
lightbox.querySelector('[data-zoom-out]').addEventListener('click', () => setZoom(zoom - .25));
lightbox.querySelector('[data-zoom-in]').addEventListener('click', () => setZoom(zoom + .25));
lightbox.querySelector('[data-zoom-fit]').addEventListener('click', fitImage);
lightbox.querySelector('[data-zoom-original]').addEventListener('click', () => setZoom(1));
previewImage.addEventListener('click', () => {
  if (zoom > fitZoom() + .02) fitImage();
  else setZoom(1);
});
lightbox.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
lightbox.addEventListener('click', event => {
  if (event.target !== lightbox) return;
  const box = lightbox.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) lightbox.close();
});
lightbox.addEventListener('close', () => {
  document.body.classList.remove('preview-open');
  if (opener) opener.focus({ preventScroll: true });
});
