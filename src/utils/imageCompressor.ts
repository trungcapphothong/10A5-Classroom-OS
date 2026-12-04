/**
 * Low-End First Image Compressor
 * Resizes large camera photos (5-15MB) down to optimized WebP/JPEG + creates thumbnail
 * Completely executes client-side to prevent network saturation and high memory usage.
 */

export interface CompressionResult {
  thumbnailUrl: string;
  previewUrl: string;
  originalSizeKb: number;
  compressedSizeKb: number;
  width: number;
  height: number;
}

export async function compressAndThumbnailImage(
  file: File,
  maxDimension = 1280,
  thumbnailDimension = 240,
  quality = 0.75
): Promise<CompressionResult> {
  const originalSizeKb = Math.round(file.size / 1024);

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        try {
          // 1. Calculate aspect ratio for preview image
          let previewWidth = img.width;
          let previewHeight = img.height;
          if (previewWidth > maxDimension || previewHeight > maxDimension) {
            if (previewWidth > previewHeight) {
              previewHeight = Math.round((previewHeight * maxDimension) / previewWidth);
              previewWidth = maxDimension;
            } else {
              previewWidth = Math.round((previewWidth * maxDimension) / previewHeight);
              previewHeight = maxDimension;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = previewWidth;
          canvas.height = previewHeight;
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('Could not get canvas context');

          ctx.drawImage(img, 0, 0, previewWidth, previewHeight);
          const previewUrl = canvas.toDataURL('image/webp', quality) || canvas.toDataURL('image/jpeg', quality);

          // Estimate compressed size
          const head = 'data:image/webp;base64,';
          const compressedSizeKb = Math.round(((previewUrl.length - head.length) * 3) / 4 / 1024);

          // 2. Generate small thumbnail
          let thumbWidth = img.width;
          let thumbHeight = img.height;
          if (thumbWidth > thumbHeight) {
            thumbHeight = Math.round((thumbHeight * thumbnailDimension) / thumbWidth);
            thumbWidth = thumbnailDimension;
          } else {
            thumbWidth = Math.round((thumbWidth * thumbnailDimension) / thumbHeight);
            thumbHeight = thumbnailDimension;
          }

          const thumbCanvas = document.createElement('canvas');
          thumbCanvas.width = thumbWidth;
          thumbCanvas.height = thumbHeight;
          const thumbCtx = thumbCanvas.getContext('2d');
          if (!thumbCtx) throw new Error('Could not get thumb canvas context');

          thumbCtx.drawImage(img, 0, 0, thumbWidth, thumbHeight);
          const thumbnailUrl = thumbCanvas.toDataURL('image/webp', 0.6) || thumbCanvas.toDataURL('image/jpeg', 0.6);

          resolve({
            thumbnailUrl,
            previewUrl,
            originalSizeKb,
            compressedSizeKb: Math.max(12, compressedSizeKb),
            width: previewWidth,
            height: previewHeight
          });
        } catch (err) {
          reject(err);
        }
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
}
