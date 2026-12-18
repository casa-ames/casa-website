export {};

const TARGET_BYTES = 1_000_000;
const MAX_BYTES = 1_500_000;
const WEBSITE_MAX_SIDE = 2400;
const ZEFFY_MAX_SIDE = 1200;
const MAX_ZOOM = 8;

const extensions = new Map([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
]);

type ImageSource = { file: File; image: HTMLImageElement; url: string };
type Crop = { x: number; y: number; width: number; height: number };
type Prepared = { blob: Blob; width: number; height: number };
type Drag = { id: number; x: number; y: number; crop: Crop; scale: number };

const input = document.querySelector<HTMLInputElement>('#source-image')!;
const destinationInputs = [...document.querySelectorAll<HTMLInputElement>('[name="destination"]')];
const frameSelect = document.querySelector<HTMLSelectElement>('#frame-shape')!;
const orientation = document.querySelector<HTMLFieldSetElement>('#orientation')!;
const frameHelp = document.querySelector('#frame-help')!;
const shapeTip = document.querySelector<HTMLElement>('#shape-tip')!;
const zoom = document.querySelector<HTMLInputElement>('#zoom')!;
const backgroundChoice = document.querySelector<HTMLSelectElement>('#background-choice')!;
const backgroundColor = document.querySelector<HTMLInputElement>('#background-color')!;
const status = document.querySelector<HTMLElement>('#status')!;
const emptyState = document.querySelector<HTMLElement>('#empty-state')!;
const result = document.querySelector<HTMLElement>('#result')!;
const stage = document.querySelector<HTMLElement>('#crop-stage')!;
const preview = document.querySelector<HTMLImageElement>('#preview')!;
const originalStat = document.querySelector('#original-stat')!;
const preparedStat = document.querySelector('#prepared-stat')!;
const preparedLabel = document.querySelector('#prepared-label')!;
const outputName = document.querySelector('#output-name')!;
const download = document.querySelector<HTMLButtonElement>('#download')!;
const downloadAgain = document.querySelector<HTMLAnchorElement>('#download-again')!;

let source: ImageSource | undefined;
let outputUrl: string | undefined;
let websiteFrame = 'square';
let centerX = 0.5;
let centerY = 0.5;
let drag: Drag | undefined;
let loadingId = 0;
let revision = 0;
let processing = false;
let readyTimer: number | undefined;
let nativeWebP: boolean | undefined;

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const forZeffy = () => destinationInputs.some((input) => input.checked && input.value === 'zeffy');

function frameRatio() {
  if (frameSelect.value === 'banner') return 5 / 2;
  if (frameSelect.value === 'original' && source) {
    return source.image.naturalWidth / source.image.naturalHeight;
  }
  if (!frameSelect.value.includes(':')) return 1;
  const [short, long] = frameSelect.value.split(':').map(Number);
  return orientation.querySelector('[value="horizontal"]:checked') ? long / short : short / long;
}

function cropBox() {
  if (!source) return;
  const ratio = frameRatio();
  const { naturalWidth, naturalHeight } = source.image;
  const baseWidth = Math.min(naturalWidth, naturalHeight * ratio);
  const baseHeight = baseWidth / ratio;
  zoom.min = String(Math.min(baseWidth / naturalWidth, baseHeight / naturalHeight));
  zoom.max = String(Math.max(1, Math.min(MAX_ZOOM, baseWidth, baseHeight)));
  const magnification = zoom.valueAsNumber;
  const width = baseWidth / magnification;
  const height = baseHeight / magnification;
  const x = boundPosition(centerX * naturalWidth - width / 2, naturalWidth - width);
  const y = boundPosition(centerY * naturalHeight - height / 2, naturalHeight - height);
  return { x, y, width, height };
}

function boundPosition(position: number, available: number) {
  return clamp(position, Math.min(0, available), Math.max(0, available));
}

function hasPadding(crop: Crop, image: HTMLImageElement) {
  const epsilon = 1e-6;
  return crop.x < -epsilon || crop.y < -epsilon ||
    crop.x + crop.width > image.naturalWidth + epsilon ||
    crop.y + crop.height > image.naturalHeight + epsilon;
}

const selectedBackground = () => backgroundChoice.value === 'custom' ? backgroundColor.value : backgroundChoice.value;

function updatePreview() {
  stage.style.setProperty('--frame-ratio', String(frameRatio()));
  const crop = cropBox();
  if (!source || !crop) return;
  preview.style.width = `${100 * source.image.naturalWidth / crop.width}%`;
  preview.style.height = `${100 * source.image.naturalHeight / crop.height}%`;
  preview.style.transform = `translate3d(${-100 * crop.x / source.image.naturalWidth}%, ${-100 * crop.y / source.image.naturalHeight}%, 0)`;
  stage.style.backgroundColor = hasPadding(crop, source.image) || forZeffy()
    ? selectedBackground()
    : '';
  zoom.setAttribute('aria-valuetext', `${Math.round(zoom.valueAsNumber * 100)} percent`);
}

function setPosition(x: number, y: number, crop: Crop) {
  if (!source) return;
  const { naturalWidth, naturalHeight } = source.image;
  centerX = (boundPosition(x, naturalWidth - crop.width) + crop.width / 2) / naturalWidth;
  centerY = (boundPosition(y, naturalHeight - crop.height) + crop.height / 2) / naturalHeight;
  framingChanged();
}

function setStatus(message: string, error = false) {
  status.textContent = message;
  status.dataset.state = error ? 'error' : '';
}

function clearPreviewDownload() {
  revision += 1;
  window.clearTimeout(readyTimer);
  if (outputUrl) {
    const previous = outputUrl;
    // Downloads may still be reading the object URL when the framing changes.
    window.setTimeout(() => URL.revokeObjectURL(previous), 60_000);
  }
  outputUrl = undefined;
  downloadAgain.hidden = true;
  downloadAgain.removeAttribute('href');
  preparedLabel.textContent = 'Estimated download';
  updateDownloadButton();
}

function updateDownloadButton() {
  download.disabled = processing || !source;
  download.textContent = processing ? 'Processing…' : outputUrl ? 'Download again' : 'Download';
}

function outputSettings(current: ImageSource, crop: Crop, zeffy: boolean) {
  const { file, image } = current;
  const small = file.size < TARGET_BYTES;
  const type = zeffy ? 'image/jpeg' : small ? file.type : 'image/webp';
  const padded = hasPadding(crop, image);
  // Padding may add a very large blank area to an otherwise compact file.
  const maxSide = zeffy ? ZEFFY_MAX_SIDE : small && !padded ? Infinity : WEBSITE_MAX_SIDE;
  const scale = Math.min(1, maxSide / Math.max(crop.width, crop.height));
  const unchanged = small && type === file.type && scale === 1 && !padded &&
    Math.abs(crop.width - image.naturalWidth) < 1e-6 && Math.abs(crop.height - image.naturalHeight) < 1e-6;
  return { small, type, scale, unchanged };
}

function outputDimensions(crop: Crop, scale: number) {
  return {
    width: Math.max(1, Math.floor(crop.width * scale + 1e-6)),
    height: Math.max(1, Math.floor(crop.height * scale + 1e-6)),
  };
}

function fileName(current: ImageSource, type: string, zeffy: boolean) {
  const stem = current.file.name.replace(/\.[^.]+$/, '').replace(/[^a-z0-9_-]+/gi, '-').replace(/^-+|-+$/g, '') || 'casa-image';
  return `${stem}-${zeffy ? 'zeffy' : 'web'}.${extensions.get(type) ?? ''}`;
}

function updateEstimate() {
  const crop = cropBox();
  if (!source || !crop) return;
  const { file, image } = source;
  const zeffy = forZeffy();
  const { type, scale, unchanged } = outputSettings(source, crop, zeffy);
  const { width, height } = outputDimensions(crop, scale);
  const visibleWidth = Math.min(image.naturalWidth, crop.x + crop.width) - Math.max(0, crop.x);
  const visibleHeight = Math.min(image.naturalHeight, crop.y + crop.height) - Math.max(0, crop.y);
  const visibleArea = visibleWidth * visibleHeight * scale * scale;
  const sourceArea = image.naturalWidth * image.naturalHeight;
  // A rough estimate from the visible pixel area, format and flat padding.
  // The real size depends on the encoder and the amount of detail in the crop.
  const compression = type === 'image/webp' && type !== file.type ? 0.7 : 1;
  const paddingArea = Math.max(0, width * height - visibleArea);
  const estimated = unchanged ? file.size : Math.min(MAX_BYTES, file.size - 1, Math.max(1,
    file.size * visibleArea / sourceArea * compression + paddingArea * 0.004));
  preparedStat.textContent = `${width} × ${height} · ${unchanged ? '' : '~'}${formatBytes(estimated)}`;
  outputName.textContent = fileName(source, type, zeffy);
}

function framingChanged() {
  clearPreviewDownload();
  updatePreview();
  updateEstimate();
  if (!processing && source) setStatus('');
}

function formatBytes(bytes: number) {
  if (bytes < 1000) return `${bytes}\u00a0B`;
  if (bytes < TARGET_BYTES) return `${(bytes / 1000).toFixed(0)}\u00a0KB`;
  return `${(bytes / TARGET_BYTES).toFixed(2)}\u00a0MB`;
}

function canvasBlob(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
}

async function encodeImage(context: CanvasRenderingContext2D, type: string, quality: number) {
  const { canvas } = context;
  if (type !== 'image/webp' || nativeWebP !== false) {
    const blob = await canvasBlob(canvas, type, quality);
    if (type === 'image/webp') nativeWebP = blob?.type === type;
    if (blob?.type === type) return blob;
    if (type !== 'image/webp') throw new Error('This browser could not save the crop. Try another image.');
  }
  // Safari can display WebP but its canvas may encode the same request as PNG.
  const { default: encodeWebP } = await import('@jsquash/webp/encode.js');
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  const bytes = await encodeWebP(pixels, { quality: Math.round(quality * 100) });
  return new Blob([bytes], { type });
}

async function prepareCrop(current: ImageSource, crop: Crop, zeffy: boolean, background: string, id: number): Promise<Prepared | undefined> {
  const { file, image } = current;
  const { small, type, scale: initialScale, unchanged } = outputSettings(current, crop, zeffy);
  const fillBackground = type === 'image/jpeg' || hasPadding(crop, image);

  if (unchanged) {
    return { blob: file, width: image.naturalWidth, height: image.naturalHeight };
  }
  if (Math.min(crop.width, crop.height) < 1 - 1e-6) {
    throw new Error('This image is too small for that crop. Try a different shape.');
  }

  const hardLimit = Math.min(MAX_BYTES, file.size - 1);
  const target = Math.min(hardLimit, TARGET_BYTES);
  const qualities = type === 'image/png' ? [1] : [0.92, 0.86, 0.79, 0.71, 0.62, 0.53];
  if (small && type !== 'image/png') qualities.unshift(1);
  const canvas = document.createElement('canvas');
  let scale = initialScale;

  try {
    while (id === revision) {
      const { width, height } = outputDimensions(crop, scale);
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d', { alpha: !fillBackground });
      if (!context) throw new Error('This browser could not prepare the crop.');
      if (fillBackground) {
        context.fillStyle = background;
        context.fillRect(0, 0, width, height);
      }
      context.imageSmoothingQuality = 'high';
      const scaleX = width / crop.width;
      const scaleY = height / crop.height;
      context.drawImage(image, -crop.x * scaleX, -crop.y * scaleY,
        image.naturalWidth * scaleX, image.naturalHeight * scaleY);

      let underLimit: Prepared | undefined;
      for (const quality of qualities) {
        const blob = await encodeImage(context, type, quality);
        if (id !== revision) return;
        if (blob.size <= target) return { blob, width, height };
        if (blob.size <= hardLimit) underLimit ??= { blob, width, height };
      }
      if (underLimit) return underLimit;
      if (width === 1 && height === 1) break;
      scale *= 0.8;
    }
  } finally {
    canvas.width = canvas.height = 1;
  }
  if (id === revision) throw new Error('This crop could not be saved smaller than the original. Try a different image.');
}

async function downloadImage() {
  if (processing) return;
  if (outputUrl) {
    downloadAgain.click();
    return;
  }
  const current = source;
  const crop = cropBox();
  if (!current || !crop) return;
  const id = revision;
  const zeffy = forZeffy();
  const background = selectedBackground();
  processing = true;
  updateDownloadButton();
  setStatus('Preparing your crop…');

  // Give the browser a chance to paint the processing state before encoding.
  await new Promise<void>((resolve) => requestAnimationFrame(() => window.setTimeout(resolve, 0)));
  try {
    if (id !== revision) return;
    const prepared = await prepareCrop(current, crop, zeffy, background, id);
    if (!prepared || id !== revision) return;
    const { blob, width, height } = prepared;
    const filename = fileName(current, blob.type, zeffy);
    outputUrl = URL.createObjectURL(blob);
    downloadAgain.href = outputUrl;
    downloadAgain.download = filename;
    outputName.textContent = filename;
    preparedLabel.textContent = 'Final download';
    preparedStat.textContent = `${width} × ${height} · ${formatBytes(blob.size)}`;
    setStatus('Ready. If your download did not start, choose Download again.');
    downloadAgain.click();
  } catch (error) {
    if (id === revision) {
      setStatus(error instanceof Error ? error.message : 'The crop could not be prepared. Try another image.', true);
    }
  } finally {
    processing = false;
    updateDownloadButton();
    if (id !== revision && source) setStatus('');
    if (id === revision && outputUrl) {
      download.textContent = 'Ready';
      readyTimer = window.setTimeout(updateDownloadButton, 1500);
    }
  }
}

function resetFraming() {
  drag = undefined;
  centerX = centerY = 0.5;
  zoom.value = '1';
  framingChanged();
}

function fitEntireImage() {
  if (!cropBox()) return;
  centerX = centerY = 0.5;
  zoom.value = zoom.min;
  framingChanged();
}

function updateShapeControls() {
  const zeffy = forZeffy();
  frameSelect.disabled = zeffy;
  frameSelect.value = zeffy ? 'square' : websiteFrame;
  orientation.hidden = !frameSelect.value.includes(':');
  shapeTip.hidden = zeffy;
  frameHelp.textContent = zeffy
    ? 'Zeffy uses a square. The download will be a square JPG.'
    : 'The download will use the exact crop you see in the preview.';
}

input.addEventListener('change', async () => {
  const id = ++loadingId;
  clearPreviewDownload();
  if (source) URL.revokeObjectURL(source.url);
  source = undefined;
  updateDownloadButton();
  drag = undefined;
  preview.removeAttribute('src');
  emptyState.hidden = false;
  result.hidden = true;
  setStatus('');

  const file = input.files?.[0];
  if (!file) return;
  if (!extensions.has(file.type)) {
    setStatus('Choose a JPG, PNG or WebP image.', true);
    return;
  }

  const url = URL.createObjectURL(file);
  const image = new Image();
  image.src = url;
  setStatus('Opening your image…');
  try {
    await image.decode();
  } catch {
    URL.revokeObjectURL(url);
    if (id === loadingId) setStatus('This image could not be opened. Try another JPG, PNG or WebP.', true);
    return;
  }
  if (id !== loadingId) {
    URL.revokeObjectURL(url);
    return;
  }
  source = { file, image, url };
  preview.src = url;
  originalStat.textContent = `${image.naturalWidth} × ${image.naturalHeight} · ${formatBytes(file.size)}`;
  emptyState.hidden = true;
  result.hidden = false;
  resetFraming();
});

destinationInputs.forEach((element) => element.addEventListener('change', () => {
  updateShapeControls();
  resetFraming();
}));
frameSelect.addEventListener('change', () => {
  websiteFrame = frameSelect.value;
  updateShapeControls();
  resetFraming();
});
orientation.addEventListener('change', resetFraming);
document.querySelector('#reset')!.addEventListener('click', resetFraming);
document.querySelector('#fit')!.addEventListener('click', fitEntireImage);
download.addEventListener('click', downloadImage);
backgroundChoice.addEventListener('change', () => {
  backgroundColor.hidden = backgroundChoice.value !== 'custom';
  framingChanged();
});
backgroundColor.addEventListener('input', framingChanged);

zoom.addEventListener('input', framingChanged);
zoom.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight' && event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
  event.preventDefault();
  const direction = event.key === 'ArrowRight' || event.key === 'ArrowUp' ? 1 : -1;
  zoom.value = String(clamp(zoom.valueAsNumber + direction * 0.1, Number(zoom.min), Number(zoom.max)));
  framingChanged();
});

stage.addEventListener('pointerdown', (event) => {
  const crop = cropBox();
  if (!crop || drag || event.button !== 0) return;
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY, crop, scale: crop.width / stage.clientWidth };
  stage.setPointerCapture(event.pointerId);
});
stage.addEventListener('pointermove', (event) => {
  if (!drag || drag.id !== event.pointerId) return;
  const { x, y, crop, scale } = drag;
  setPosition(crop.x - (event.clientX - x) * scale, crop.y - (event.clientY - y) * scale, crop);
});
stage.addEventListener('lostpointercapture', (event) => {
  if (!drag || drag.id !== event.pointerId) return;
  drag = undefined;
});
stage.addEventListener('keydown', (event) => {
  const offsets: Record<string, [number, number]> = {
    ArrowLeft: [1, 0],
    ArrowRight: [-1, 0],
    ArrowUp: [0, 1],
    ArrowDown: [0, -1],
  };
  const crop = cropBox();
  const offset = offsets[event.key];
  if (!crop || !offset) return;
  event.preventDefault();
  const step = event.shiftKey ? 0.1 : 0.025;
  setPosition(crop.x + offset[0] * crop.width * step, crop.y + offset[1] * crop.height * step, crop);
});

updateShapeControls();
