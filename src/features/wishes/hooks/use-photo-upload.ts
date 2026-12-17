"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { fitWithin, MAX_PHOTO_SIDE, PHOTO_BUCKET, PHOTO_QUALITY, photoFileError, photoPath } from "../lib/photo";

/**
 * Sube la foto que eligió la persona a Supabase Storage y devuelve su URL
 * pública. Antes la achica a JPEG (una foto de celular pesa 3-12 MB; queda
 * en ~300 KB) y le pone fondo blanco a los PNG transparentes.
 */
export function usePhotoUpload() {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File): Promise<string | null> {
    const invalid = photoFileError(file);
    if (invalid) {
      setError(invalid);
      return null;
    }

    setUploading(true);
    setError(null);
    try {
      const jpeg = await toJpeg(file);
      const supabase = createClient();
      const { data } = await supabase.auth.getSession();
      if (!data.session) throw new Error("Sin sesión");

      const path = photoPath(data.session.user.id, crypto.randomUUID());
      const bucket = supabase.storage.from(PHOTO_BUCKET);
      const { error: uploadError } = await bucket.upload(path, jpeg, {
        contentType: "image/jpeg",
        cacheControl: "31536000",
        upsert: false,
      });
      if (uploadError) throw uploadError;
      return bucket.getPublicUrl(path).data.publicUrl;
    } catch {
      setError("No pudimos subir la foto. Probá con otra.");
      return null;
    } finally {
      setUploading(false);
    }
  }

  return { upload, uploading, error };
}

/** Decodifica (respetando la orientación EXIF), achica y exporta a JPEG. */
async function toJpeg(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const { width, height } = fitWithin(bitmap.width, bitmap.height, MAX_PHOTO_SIDE);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas no disponible");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No se pudo exportar"))), "image/jpeg", PHOTO_QUALITY),
  );
}
