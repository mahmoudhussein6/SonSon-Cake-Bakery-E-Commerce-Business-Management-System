import { v2 as cloudinary } from 'cloudinary';
import { env } from './env.js';

export const isCloudinaryConfigured = Boolean(
  env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET
);

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export interface UploadResult {
  url: string;
  publicId: string;
}

export const uploadBufferToCloudinary = (
  buffer: Buffer,
  folder: string,
  mimeType = 'image/jpeg'
): Promise<UploadResult> => {
  if (!isCloudinaryConfigured) {
    // Graceful dev fallback: store base64 data URL only when Cloudinary env vars are not set
    const base64 = buffer.toString('base64');
    return Promise.resolve({
      url: `data:${mimeType};base64,${base64}`,
      publicId: `local_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    });
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `sonson-bakery/${folder}`,
        resource_type: 'image',
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error || !result) {
          return reject(error ?? new Error('Failed to upload image to Cloudinary'));
        }
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    stream.end(buffer);
  });
};

export const deleteFromCloudinary = async (publicId: string): Promise<void> => {
  if (!isCloudinaryConfigured || !publicId || publicId.startsWith('local_')) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.warn('[Cloudinary] Failed to delete asset:', publicId, err);
  }
};

export { cloudinary };
