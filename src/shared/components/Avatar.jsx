import { getAvatarColor, getInitials } from '../utils/formatTime.js';
import { resolveMediaUrl } from '../utils/mediaUrl.js';

export default function Avatar({
  username = '',
  src = null,
  size = 'md',
  ring = false,
  className = '',
}) {
  const imageUrl = resolveMediaUrl(src);

  const circle = imageUrl ? (
    <img
      src={imageUrl}
      alt={username || 'User avatar'}
      className={`avatar avatar-img avatar--${size} ${className}`}
    />
  ) : (
    <span
      className={`avatar avatar--${size} ${className}`}
      style={{ backgroundColor: getAvatarColor(username) }}
    >
      {getInitials(username)}
    </span>
  );

  if (ring) {
    return <span className={`avatar-ring ${size === 'profile' ? 'profile-avatar-ring' : ''}`}>{circle}</span>;
  }

  return circle;
}
