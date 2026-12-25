import { put, head } from '@vercel/blob';

const STORE_ID = process.env.BLOB_READ_WRITE_TOKEN?.match(/^vercel_blob_rw_([a-z0-9]+)_[a-z0-9]+$/i)?.[1].toLowerCase();
export const BLOB_BASE_URL = `https://${STORE_ID}.public.blob.vercel-storage.com`;

const BLOB_READ_TIMEOUT_MS = 8000;
const BLOB_WRITE_TIMEOUT_MS = 5000;

export const uploadImage = async (fileBuffer, fileName, folder = 'images', { ttlDays } = {}) => {
  // The SDK retries 10 times when the store is failing. An AbortController,
  // not AbortSignal.timeout: it only stops on an AbortError and retries a TimeoutError
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), BLOB_WRITE_TIMEOUT_MS);
  try {
    const filePath = `${folder}/${fileName}`;
    const blob = await put(filePath, fileBuffer, {
      access: 'public',
      addRandomSuffix: false,
      allowOverwrite: true,
      abortSignal: controller.signal,
      ...(ttlDays && { ttlDays }),
    });
    return blob.url;
  } catch (error) {
    console.error('Error uploading file to Vercel Blob:', error);
    throw new Error('Failed to upload file');
  } finally {
    clearTimeout(timer);
  }
};

/**
 * Whether a file is in the Blob store (metadata lookup, no download).
 * @returns {Promise<boolean>}
 */
export const blobExists = async (fileName, folder = 'images') => {
  try {
    await head(`${folder}/${fileName}`);
    return true;
  } catch {
    return false;
  }
};

export const downloadImage = async (fileName, folder = 'images', options = {}) => {
  try {
    const filePath = `${BLOB_BASE_URL}/${folder}/${fileName}`;
    const timeout = AbortSignal.timeout(BLOB_READ_TIMEOUT_MS);
    const response = await fetch(filePath, {
      signal: options.signal ? AbortSignal.any([options.signal, timeout]) : timeout,
    });
    if (!response.ok) {
      throw new Error(`Failed to download image: ${response.status} ${response.statusText}`);
    }
    const imageBuffer = await response?.arrayBuffer();
    return imageBuffer;
  } catch (error) {
    console.error(`Error downloading ${fileName} from Vercel Blob:`, error);
    throw new Error('Failed to download file');
  }
};
