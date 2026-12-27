import { forwardRef, useEffect, useRef, useState } from 'react';
import { useAuth } from '../../auth/context/AuthContext.jsx';
import { getAvatarColor, getInitials } from '../../../shared/utils/formatTime.js';
import { getErrorMessage } from '../../../shared/api/axiosClient.js';
import { Spinner } from '../../../shared/components/Loader.jsx';

const MAX_TEXT = 1000;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

const CreatePost = forwardRef(function CreatePost({ onCreatePost }, ref) {
  const { user } = useAuth();
  const fileInputRef = useRef(null);

  const [text, setText] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const clearImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(null);
    setPreviewUrl('');
    if (fileInputRef.current) fileInputRef.current.value = '';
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
      setText('');
      clearImage();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not publish your post.'));
    } finally {
      setSubmitting(false);
    }
  };

  const canSubmit = (text.trim().length > 0 || Boolean(imageFile)) && !submitting;

  return (
    <form className="composer" onSubmit={handleSubmit}>
      <div className="composer__top">
        <span
          className="avatar avatar--md"
          style={{ backgroundColor: getAvatarColor(user?.username) }}
        >
          {getInitials(user?.username)}
        </span>
        <textarea
          ref={ref}
          className="composer__input"
          placeholder={`What's on your mind, ${user?.username}?`}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError('');
          }}
          maxLength={MAX_TEXT}
          rows={3}
        />
      </div>

      {previewUrl && (
        <div className="composer__preview">
          <img src={previewUrl} alt="Selected upload preview" />
          <button
            type="button"
            className="composer__remove-img"
            onClick={clearImage}
            aria-label="Remove selected image"
          >
            ×
          </button>
        </div>
      )}

      {error && <div className="alert alert--error">{error}</div>}

      <div className="composer__footer">
        <div className="composer__tools">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFileChange}
            hidden
            id="post-image-input"
          />
          <label htmlFor="post-image-input" className="btn btn--ghost btn--sm">
            📷 Photo
          </label>
          <span
            className={`composer__counter ${
              text.length > MAX_TEXT - 100 ? 'is-near-limit' : ''
            }`}
          >
            {text.length}/{MAX_TEXT}
          </span>
        </div>

        <button
          type="submit"
          className="btn btn--primary btn--sm"
          disabled={!canSubmit}
        >
          {submitting ? <Spinner size="sm" /> : 'Post'}
        </button>
      </div>
    </form>
  );
});

export default CreatePost;
