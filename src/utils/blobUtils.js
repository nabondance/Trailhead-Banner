import { put, head } from '@vercel/blob';

const STORE_ID = process.env.BLOB_READ_WRITE_TOKEN?.match(/^vercel_blob_rw_([a-z0-9]+)_[a-z0-9]+$/i)?.[1].toLowerCase();
export const BLOB_BASE_URL = `https://${STORE_ID}.public.blob.vercel-storage.com`;

const BLOB_READ_TIMEOUT_MS = 8000;
const BLOB_WRITE_TIMEOUT_MS = 5000;

// A profile with 70 certifications reads 70 files: all at once, some connections stall until the timeout
const MAX_CONCURRENT_READS = 16;
let activeReads = 0;
const waitingReads = [];

async function withReadSlot(read) {
  if (activeReads >= MAX_CONCURRENT_READS) await new Promise((resolve) => waitingReads.push(resolve));
  else activeReads++;
  try {
    return await read();
  } finally {
    // The slot goes straight to the next read in line
    if (waitingReads.length) waitingReads.shift()();
    else activeReads--;
  }
}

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
  // Counts the wait for a slot too, so a store that hangs costs one timeout, not one per batch
  const timeout = AbortSignal.timeout(BLOB_READ_TIMEOUT_MS);
  const signal = options.signal ? AbortSignal.any([options.signal, timeout]) : timeout;
  try {
    return await withReadSlot(async () => {
      const response = await fetch(`${BLOB_BASE_URL}/${folder}/${fileName}`, { signal });
      if (!response.ok) {
        throw new Error(`Failed to download image: ${response.status} ${response.statusText}`);
      }
      return response.arrayBuffer();
    });
  } catch (error) {
    console.error(`Error downloading ${fileName} from Vercel Blob:`, error);
    throw new Error('Failed to download file');
  }
};
