export const MAX_ATTACHMENTS_PER_TASK = 5;
export const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024; // 5 MB

export const ATTACHMENT_ACCEPT =
  'image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt,text/plain,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function getDocumentBadge(name = '', type = '') {
  const lower = `${name} ${type}`.toLowerCase();
  if (lower.includes('pdf')) {
    return { label: 'PDF', bgClass: 'bg-red-50', textClass: 'text-[#dc2626]' };
  }
  if (lower.includes('doc') || lower.includes('word')) {
    return { label: 'DOC', bgClass: 'bg-blue-50', textClass: 'text-[#2563eb]' };
  }
  if (lower.includes('xls') || lower.includes('sheet') || lower.includes('excel')) {
    return { label: 'XLS', bgClass: 'bg-emerald-50', textClass: 'text-[#059669]' };
  }
  if (lower.includes('txt') || lower.includes('text/plain')) {
    return { label: 'TXT', bgClass: 'bg-slate-100', textClass: 'text-[#475569]' };
  }
  return { label: 'FILE', bgClass: 'bg-slate-100', textClass: 'text-[#475569]' };
}

export function compressImageBlob(file, maxSide = 1280, quality = 0.84) {
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const longest = Math.max(img.width, img.height);
      const scale = longest > maxSide ? maxSide / longest : 1;
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (webpBlob) => {
          if (webpBlob && webpBlob.size > 0) {
            resolve(webpBlob);
          } else {
            canvas.toBlob(
              (jpegBlob) => resolve(jpegBlob || file),
              'image/jpeg',
              quality,
            );
          }
        },
        'image/webp',
        quality,
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

export async function processAttachmentFiles(fileList, existingCount = 0, options = {}) {
  const {
    maxCountMessage = `Maksimal ${MAX_ATTACHMENTS_PER_TASK} lampiran per tugas.`,
    maxSizeMessage = 'Ukuran file maksimal 5 MB per file.',
    fallbackPrefix = 'Lampiran',
  } = options;
  const files = Array.from(fileList || []);
  if (files.length === 0) return { items: [], error: '' };

  let error = '';
  if (existingCount >= MAX_ATTACHMENTS_PER_TASK) {
    return {
      items: [],
      error: maxCountMessage,
    };
  }

  const remainingSlots = MAX_ATTACHMENTS_PER_TASK - existingCount;
  let candidateFiles = files;
  if (files.length > remainingSlots) {
    candidateFiles = files.slice(0, remainingSlots);
    error = maxCountMessage;
  }

  const items = [];
  for (let idx = 0; idx < candidateFiles.length; idx += 1) {
    const file = candidateFiles[idx];
    if (file.size > MAX_ATTACHMENT_BYTES) {
      error = maxSizeMessage;
      continue;
    }

    const isImage = file.type.startsWith('image/');
    const storedBlob = isImage ? await compressImageBlob(file, 1280, 0.84) : file;
    const id = `att-${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${idx}`;

    items.push({
      meta: {
        id,
        name: file.name || `${fallbackPrefix}-${idx + 1}`,
        type: storedBlob.type || file.type || 'application/octet-stream',
        size: storedBlob.size,
        isImage,
      },
      blob: storedBlob,
    });
  }

  return { items, error };
}
