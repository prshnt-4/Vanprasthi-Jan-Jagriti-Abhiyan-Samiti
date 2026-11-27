'use client';

import React, { useState } from 'react';
import { ImagePlus, LoaderCircle } from 'lucide-react';
import { auth } from '@/lib/firebase';

type ImageUploadFieldProps = {
  value: string;
  onChange: (url: string) => void;
};

export function ImageUploadField({ value, onChange }: ImageUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const uploadImage = async (file?: File) => {
    if (!file) return;

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
    if (!cloudName || !uploadPreset) {
      setError('Cloudinary needs NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET in .env.local.');
      return;
    }

    if (!auth?.currentUser) {
      setError('Sign in to the admin account before uploading images.');
      return;
    }

    setError('');
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', uploadPreset);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: 'POST', body: formData }
      );
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error?.message || 'Image upload failed.');
      }

      if (typeof result.secure_url !== 'string') {
        throw new Error('Cloudinary returned an invalid image URL.');
      }

      onChange(result.secure_url);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block font-medium text-gray-700 mb-1">Upload image from your device</label>
      <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-cream-300 bg-cream-50 px-4 py-2.5 font-semibold text-forest-800 hover:bg-cream-100">
        {uploading ? (
          <LoaderCircle className="h-4 w-4 animate-spin" />
        ) : (
          <ImagePlus className="h-4 w-4" />
        )}
        <span>{uploading ? 'Uploading image…' : 'Choose image'}</span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="sr-only"
          disabled={uploading}
          onChange={(event) => {
            void uploadImage(event.target.files?.[0]);
            event.currentTarget.value = '';
          }}
        />
      </label>
      <p className="text-[11px] text-gray-500">JPEG, PNG, WebP or GIF. Powered by Cloudinary CDN.</p>
      {error && <p role="alert" className="text-xs font-medium text-red-700">{error}</p>}
      {value && (
        <div className="space-y-2">
          <img
            src={value}
            alt="Selected image preview"
            className="h-32 w-full rounded-xl border border-cream-300 object-cover sm:w-56"
          />
          <button
            type="button"
            onClick={() => onChange('')}
            className="text-xs font-semibold text-red-700 underline"
          >
            Remove image
          </button>
        </div>
      )}
    </div>
  );
}
