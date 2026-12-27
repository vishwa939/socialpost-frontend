import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../auth/context/AuthContext.jsx';
import { getAvatarColor, getInitials } from '../../../shared/utils/formatTime.js';
import { getErrorMessage } from '../../../shared/api/axiosClient.js';
import { Spinner } from '../../../shared/components/Loader.jsx';
import { CloseIcon, ImageIcon } from '../../../shared/components/Icons.jsx';

const MAX_TEXT = 1000;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export default function CreatePostModal({ isOpen, onClose, onCreatePost }) {
  const { user } = useAuth();
  const fileInputRef = useRef(null);

  const [text, setText] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, submitting, onClose]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  if (!isOpen) return null;

  const clearImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(null);
    setPreviewUrl('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const resetAndClose = () => {
    setText('');
    setError('');
    clearImage();
    onClose();
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Only JPEG, PNG, WEBP, and GIF images are allowed.');
      clearImage();
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setError('Image must be 5 MB or smaller.');
      clearImage();
      return;
    }

    setError('');
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = text.trim();

    if (!trimmed && !imageFile) {
      setError('Write something or attach a photo to share a post.');
      return;
    }

    const formData = new FormData();
    if (trimmed) formData.append('text', trimmed);
    if (imageFile) formData.append('image', imageFile);

    setSubmitting(true);
    setError('');

    try {
      await onCreatePost(formData);
      resetAndClose();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not publish your post.'));
    } finally {
      setSubmitting(false);
    }
  };

  const canSubmit = (text.trim().length > 0 || Boolean(imageFile)) && !submitting;

  return (
    <div
      className="modal-backdrop"
      onClick={() => !submitting && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label="Create new post"
    >
      <form
        className="composer-modal"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <div className="composer-modal__header">
          <h3>Create Post</h3>
          <button
            type="button"
            className="btn-icon"
            onClick={() => !submitting && onClose()}
            aria-label="Close composer"
          >
            <CloseIcon size={20} />
          </button>
        </div>

        <div className="composer-modal__grid">
          <div className="composer-modal__media">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleFileChange}
              hidden
              id="modal-post-image-input"
            />
            {previewUrl ? (
              <div className="composer-modal__preview">
                <img src={previewUrl} alt="Selected upload preview" />
                <div className="composer-modal__preview-bar">
                  <label htmlFor="modal-post-image-input" className="btn btn--ghost btn--sm">
                    Change Photo
                  </label>
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={clearImage}
                  >
                    Remove
                  </button>
                </div>
                {imageFile && (
                  <div className="composer-modal__filename">{imageFile.name}</div>
                )}
              </div>
            ) : (
              <label htmlFor="modal-post-image-input" className="composer-dropzone">
                <ImageIcon size={38} />
                <strong>Add a photo (optional)</strong>
                <span>JPEG, PNG, WEBP, or GIF up to 5 MB</span>
                <span className="btn btn--primary btn--sm" style={{ marginTop: '6px' }}>
                  Select Photo
                </span>
              </label>
            )}
          </div>

          <div className="composer-modal__body">
            <div className="composer-modal__author">
              <span className="avatar-ring">
                <span
                  className="avatar avatar--sm"
                  style={{ backgroundColor: getAvatarColor(user?.username) }}
                >
                  {getInitials(user?.username)}
                </span>
              </span>
              <span>{user?.username}</span>
            </div>

            <textarea
              className="composer-modal__textarea"
              placeholder="Write a caption or share your thoughts..."
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (error) setError('');
              }}
              maxLength={MAX_TEXT}
              rows={7}
              autoFocus
            />

            <div
              className={`composer-modal__counter ${
                text.length > MAX_TEXT - 100 ? 'is-near-limit' : ''
              }`}
            >
              {text.length}/{MAX_TEXT}
            </div>

            {error && <div className="alert alert--error">{error}</div>}

            <div className="composer-modal__actions">
              <button
                type="submit"
                className="btn btn--primary btn--full"
                disabled={!canSubmit}
              >
                {submitting ? <Spinner size="sm" /> : 'Share Post'}
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--full"
                onClick={resetAndClose}
                disabled={submitting}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
