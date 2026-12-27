export function Spinner({ size = 'md' }) {
  return <span className={`spinner spinner--${size}`} aria-label="Loading" />;
}

export function PostSkeleton() {
  return (
    <div className="post-card skeleton-card" aria-hidden="true">
      <div className="skeleton-row">
        <div className="skeleton skeleton--circle" />
        <div className="skeleton-meta">
          <div className="skeleton skeleton--line skeleton--short" />
          <div className="skeleton skeleton--line skeleton--xs" />
        </div>
      </div>
      <div className="skeleton skeleton--line skeleton--full" />
      <div className="skeleton skeleton--line skeleton--mid" />
      <div className="skeleton skeleton--block" />
    </div>
  );
}
