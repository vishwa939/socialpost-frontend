import { useEffect, useRef, useState } from 'react';
import { getErrorMessage } from '../../../shared/api/axiosClient.js';
import Avatar from '../../../shared/components/Avatar.jsx';
import { Spinner } from '../../../shared/components/Loader.jsx';
import { CloseIcon, ImageIcon } from '../../../shared/components/Icons.jsx';
import {
  removeAvatarRequest,
  updateProfileRequest,
  uploadAvatarRequest,
} from '../api/profileApi.js';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export default function EditProfileModal({ isOpen, profile, onClose, onSaved }) {
  const fileInputRef = useRef(null);

  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen || !profile) return;
    setDisplayName(profile.displayName || '');
    setUsername(profile.username || '');
    setBio(profile.bio || '');
    setAvatarPreview(profile.avatar || null);
    setError('');
  }, [isOpen, profile]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !saving && !uploadingAvatar) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, saving, uploadingAvatar, onClose]);

  if (!isOpen || !profile) return null;

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Only JPEG, PNG, WEBP, and GIF images are allowed.');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError('Profile photo must be 5 MB or smaller.');
      return;
    }

    setUploadingAvatar(true);
    setError('');
    try {
      const data = await uploadAvatarRequest(file);
      setAvatarPreview(data.profile.avatar);
      onSaved(data.profile, { avatarOnly: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Could not upload profile photo.'));
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemoveAvatar = async () => {
    setUploadingAvatar(true);
    setError('');
    try {
      const data = await removeAvatarRequest();
      setAvatarPreview(null);
      onSaved(data.profile, { avatarOnly: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Could not remove profile photo.'));
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanUsername = username.trim();
    if (cleanUsername.length < 3 || cleanUsername.length > 25) {
      setError('Username must be between 3 and 25 characters.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const data = await updateProfileRequest({
        displayName: displayName.trim(),
        username: cleanUsername,
        bio: bio.trim(),
      });
      onSaved(data.profile, { avatarOnly: false });
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, 'Could not update profile.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      onClick={() => !saving && !uploadingAvatar && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label="Edit profile"
    >
      <div className="edit-profile-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-card__header">
          <h3>Edit Profile</h3>
          <button
            type="button"
            className="btn-icon"
            onClick={() => !saving && !uploadingAvatar && onClose()}
            aria-label="Close edit profile"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="edit-profile-avatar-row">
          <Avatar username={username || profile.username} src={avatarPreview} size="lg" ring />
          <div className="edit-profile-avatar-actions">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleAvatarChange}
              hidden
              id="dp-file-input"
            />
            <label htmlFor="dp-file-input" className="btn btn--primary btn--sm">
              {uploadingAvatar ? (
                <Spinner size="sm" />
              ) : (
                <>
                  <ImageIcon size={15} /> {avatarPreview ? 'Change Photo' : 'Upload Photo'}
                </>
              )}
            </label>
            {avatarPreview && (
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={handleRemoveAvatar}
                disabled={uploadingAvatar}
              >
                Remove
              </button>
            )}
          </div>
        </div>

        {error && <div className="alert alert--error" style={{ margin: '0 20px' }}>{error}</div>}

        <form className="edit-profile-form" onSubmit={handleSubmit}>
          <label className="edit-profile-field">
            <span>Display Name</span>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Your full name (optional)"
              maxLength={40}
            />
          </label>

          <label className="edit-profile-field">
            <span>Username</span>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Username"
              minLength={3}
              maxLength={25}
              required
            />
          </label>

          <label className="edit-profile-field">
            <span>Bio</span>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell people a bit about yourself..."
              maxLength={160}
              rows={3}
            />
            <small className="profile-bio-count">{bio.length}/160</small>
          </label>

          <div className="edit-profile-actions">
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={onClose}
              disabled={saving || uploadingAvatar}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn--primary btn--sm"
              disabled={saving || uploadingAvatar}
            >
              {saving ? <Spinner size="sm" /> : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
