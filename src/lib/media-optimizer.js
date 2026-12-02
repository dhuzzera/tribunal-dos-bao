import heic2any from 'heic2any';

const MAX_EDGE = 2048;
const THUMB_EDGE = 480;
const PHOTO_QUALITY = 0.84;
const THUMB_QUALITY = 0.76;

function canvasBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('O navegador não conseguiu otimizar esta imagem.'));
    }, type, quality);
  });
}

async function renderWebp(bitmap, maxEdge, quality) {
  const ratio = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * ratio));
  const height = Math.max(1, Math.round(bitmap.height * ratio));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { alpha: true });
  if (!context) throw new Error('Canvas 2D indisponível neste navegador.');
  context.drawImage(bitmap, 0, 0, width, height);
  return { blob: await canvasBlob(canvas, 'image/webp', quality), width, height };
}

export async function optimizePhoto(file) {
  if (!(file instanceof File)) throw new TypeError('Arquivo de imagem inválido.');
  if (file.type === 'image/gif') {
    return { main: file, thumbnail: null, contentType: file.type, extension: 'gif', width: null, height: null, animated: true, originalBytes: file.size };
  }

  let bitmap;
  let source = file;
  const extension = file.name.split('.').pop()?.toLowerCase() || '';
  const isHeic = ['heic', 'heif'].includes(extension) || ['image/heic', 'image/heif', 'image/heic-sequence', 'image/heif-sequence'].includes(file.type.toLowerCase());
  try {
    if (isHeic) {
      const converted = await heic2any({ blob: file, toType: 'image/jpeg', quality: 0.94 });
      source = Array.isArray(converted) ? converted[0] : converted;
    }
    bitmap = await createImageBitmap(source, { imageOrientation: 'from-image' });
    const main = await renderWebp(bitmap, MAX_EDGE, PHOTO_QUALITY);
    const thumbnail = await renderWebp(bitmap, THUMB_EDGE, THUMB_QUALITY);
    const shouldKeepOriginal = !isHeic && main.blob.size >= file.size * 0.96;
    return {
      main: shouldKeepOriginal ? file : main.blob,
      thumbnail: thumbnail.blob,
      contentType: shouldKeepOriginal ? (file.type || 'application/octet-stream') : 'image/webp',
      extension: shouldKeepOriginal ? (file.name.split('.').pop()?.toLowerCase() || 'bin') : 'webp',
      width: main.width,
      height: main.height,
      animated: false,
      originalBytes: file.size,
      optimizedBytes: shouldKeepOriginal ? file.size : main.blob.size,
    };
  } catch (error) {
    if (isHeic) throw new Error(`Não foi possível converter ${file.name}. Tente salvar a imagem como JPG e enviar novamente.`);
    return {
      main: file,
      thumbnail: null,
      contentType: file.type || 'application/octet-stream',
      extension: file.name.split('.').pop()?.toLowerCase() || 'bin',
      width: null,
      height: null,
      animated: false,
      originalBytes: file.size,
      optimizedBytes: file.size,
      optimizationSkipped: true,
    };
  } finally {
    bitmap?.close();
  }
}

export async function sha256File(file) {
  const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return '—';
  return new Intl.NumberFormat('pt-BR', { style: 'unit', unit: 'megabyte', maximumFractionDigits: 2 }).format(bytes / 1024 / 1024);
}
