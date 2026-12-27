/**
 * Renders post text with clickable #hashtag tokens (React safely escapes all text).
 */
export function renderCaptionWithHashtags(text, onHashtagClick) {
  if (!text) return null;
  const parts = text.split(/(#[a-zA-Z0-9_]+)/g);

  return parts.map((part, index) => {
    if (/^#[a-zA-Z0-9_]+$/.test(part)) {
      if (onHashtagClick) {
        return (
          <button
            key={`${part}-${index}`}
            type="button"
            className="hashtag-link"
            onClick={() => onHashtagClick(part)}
          >
            {part}
          </button>
        );
      }
      return (
        <span key={`${part}-${index}`} className="hashtag-link">
          {part}
        </span>
      );
    }
    return part;
  });
}
