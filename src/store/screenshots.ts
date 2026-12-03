import type { ContentData, Screenshot } from "../data/content";

export const screenshotBucket = "guide-screenshots";
export const screenshotAccept = "image/png,image/jpeg,image/webp";
export const maxScreenshotBytes = 5 * 1024 * 1024;
export const maxScreenshotDataLength = 4 * Math.ceil(maxScreenshotBytes / 3) + "data:image/jpeg;base64,".length;
export const screenshotDataPattern = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
export const screenshotPathPattern = /^[0-9a-f]{64}\.(png|jpg|webp)$/;

function imageFormat(bytes: Uint8Array) {
  const png = [137, 80, 78, 71, 13, 10, 26, 10];
  if (png.every((byte, index) => byte === bytes[index])) return "png";
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return "jpeg";
  if (String.fromCharCode(...bytes.slice(0, 4)) === "RIFF"
      && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") return "webp";
  return null;
}

function checkSize(size: number) {
  if (size === 0 || size > maxScreenshotBytes) {
    throw new Error("Выберите непустое изображение размером до 5 МБ.");
  }
}

export async function encodeScreenshot(file: Blob, checkImage = false): Promise<{ dataUrl: string }> {
  checkSize(file.size);
  const format = imageFormat(new Uint8Array(await file.slice(0, 12).arrayBuffer()));
  if (!format) throw new Error("Подойдут изображения в PNG, JPG или WebP.");
  const image = file.slice(0, file.size, `image/${format}`);

  if (checkImage) {
    try {
      const bitmap = await createImageBitmap(image);
      bitmap.close();
    } catch {
      throw new Error("Не удалось открыть изображение. Попробуйте сохранить его заново.");
    }
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Не удалось прочитать изображение."));
    reader.readAsDataURL(image);
  });
  return { dataUrl };
}

export async function screenshotUpload(dataUrl: string) {
  const separator = dataUrl.indexOf(",");
  let bytes: Uint8Array<ArrayBuffer>;
  try {
    bytes = Uint8Array.from(atob(dataUrl.slice(separator + 1)), (character) => character.charCodeAt(0));
  } catch {
    throw new Error("Скриншот в резервной копии повреждён.");
  }
  checkSize(bytes.length);
  const format = imageFormat(bytes);
  if (!format || dataUrl.slice(0, separator) !== `data:image/${format};base64`) {
    throw new Error("Скриншот в резервной копии повреждён.");
  }
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  const hex = Array.from(hash, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return {
    path: `${hex}.${format === "jpeg" ? "jpg" : format}`,
    bytes,
    type: `image/${format}`,
  };
}

export async function mapScreenshots(
  content: ContentData,
  transform: (screenshot: Screenshot) => Promise<Screenshot>,
): Promise<ContentData> {
  const mocks = { ...content.mocks };
  for (const [key, spec] of Object.entries(mocks)) {
    if (spec.screenshot) mocks[key] = { ...spec, screenshot: await transform(spec.screenshot) };
  }
  return { ...content, mocks };
}
