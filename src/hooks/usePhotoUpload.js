import { useState, useCallback } from 'react';
import {
  isSupabaseConfigured,
  supabase,
  STORAGE_BUCKET,
} from '../lib/supabase';

const MIME_TO_EXT = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export default function usePhotoUpload() {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const uploadPhoto = useCallback(async (file, userId) => {
    if (!file || !userId) return null;

    if (!isSupabaseConfigured) {
      setError('Konfigurasi Supabase belum diisi.');
      return null;
    }

    setUploading(true);
    setError(null);

    try {
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        throw new Error('Ukuran file maksimal 5MB');
      }

      const ext = MIME_TO_EXT[file.type];
      if (!ext) {
        throw new Error('Format file harus JPG, PNG, atau WebP');
      }

      const fileName = `${userId}/avatar-${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(fileName, file, {
          cacheControl: '3600',
          contentType: file.type,
          upsert: true,
        });

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(fileName);

      return publicUrl;
    } catch (err) {
      setError(err.message || 'Gagal mengunggah foto');
      return null;
    } finally {
      setUploading(false);
    }
  }, []);

  return { uploadPhoto, uploading, error };
}
