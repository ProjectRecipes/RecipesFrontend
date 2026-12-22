export const PHOTO_ACCEPT = '.png,.jpg,.jpeg,.webp,.gif';
export const VIDEO_ACCEPT = '.mp4,.webm,.mov';
export const MAX_EXTRA_PHOTOS = 5;

const MB = 1024 * 1024;

export function photoError(file: File): string | null {
  if (!isAllowed(file, 'image/', PHOTO_ACCEPT)) {
    return `"${file.name}" is not a PNG, JPG, WebP or GIF image.`;
  }
  return file.size > 10 * MB ? `"${file.name}" is larger than 10 MB.` : null;
}

export function videoError(file: File): string | null {
  if (!isAllowed(file, 'video/', VIDEO_ACCEPT)) {
    return `"${file.name}" is not an MP4, WebM or MOV video.`;
  }
  return file.size > 100 * MB ? `"${file.name}" is larger than 100 MB.` : null;
}

function isAllowed(file: File, typePrefix: string, accept: string): boolean {
  const extension = '.' + file.name.split('.').pop()?.toLowerCase();
  return file.size > 0 && file.type.startsWith(typePrefix) && accept.split(',').includes(extension);
}
