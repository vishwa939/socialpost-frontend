import { useEffect } from 'react';

export default function ImageLightbox({ imageUrl, alt = 'Post image', onClose }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  if (!imageUrl) return null;

  return (
    <div className="lightbox" onClick={onClose} role="dialog" aria-modal="true">
      <button
        type="button"
        className="lightbox__close"
        onClick={onClose}
        aria-label="Close image preview"
      >
        ×
      </button>
      <img
        src={imageUrl}
        alt={alt}
        className="lightbox__image"
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );
}
