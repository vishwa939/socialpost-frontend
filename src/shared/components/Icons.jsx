function BaseIcon({ size = 22, className = '', children, ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export function HomeIcon({ filled = false, ...props }) {
  return (
    <BaseIcon
      {...props}
      fill={filled ? 'currentColor' : 'none'}
      strokeWidth={filled ? '1.6' : '1.9'}
    >
      <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1z" />
    </BaseIcon>
  );
}

export function FlameIcon({ filled = false, ...props }) {
  return (
    <BaseIcon {...props} fill={filled ? 'currentColor' : 'none'}>
      <path d="M12 22c4.4 0 7.5-3 7.5-7.2 0-3.2-2-5.4-3.7-7.1-.7-.7-1.4-1.5-1.8-2.7-.2-.6-.9-.7-1.3-.3C10.9 6.5 9.5 8.8 9.2 11c-.8-.6-1.4-1.6-1.7-2.6-.1-.5-.8-.7-1.2-.3C5 9.4 4.5 12 4.5 14.8 4.5 19 7.6 22 12 22Z" />
    </BaseIcon>
  );
}

export function UserIcon({ filled = false, ...props }) {
  return (
    <BaseIcon {...props} fill={filled ? 'currentColor' : 'none'}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20.5a8 8 0 0 1 16 0" />
    </BaseIcon>
  );
}

export function PlusSquareIcon(props) {
  return (
    <BaseIcon {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <path d="M12 8v8M8 12h8" />
    </BaseIcon>
  );
}

export function SearchIcon(props) {
  return (
    <BaseIcon {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.8-3.8" />
    </BaseIcon>
  );
}

export function HeartIcon({ filled = false, ...props }) {
  return (
    <BaseIcon
      {...props}
      fill={filled ? 'currentColor' : 'none'}
      stroke={filled ? 'currentColor' : 'currentColor'}
    >
      <path d="M20.8 4.6a5.4 5.4 0 0 0-7.7 0L12 5.7l-1.1-1.1a5.4 5.4 0 0 0-7.7 7.7l1.1 1.1L12 21l7.7-7.6 1.1-1.1a5.4 5.4 0 0 0 0-7.7Z" />
    </BaseIcon>
  );
}

export function CommentIcon(props) {
  return (
    <BaseIcon {...props}>
      <path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 21l1.9-5.2A8.5 8.5 0 1 1 21 11.5Z" />
    </BaseIcon>
  );
}

export function SunIcon(props) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </BaseIcon>
  );
}

export function MoonIcon(props) {
  return (
    <BaseIcon {...props}>
      <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a7 7 0 1 0 11 11Z" />
    </BaseIcon>
  );
}

export function LogOutIcon(props) {
  return (
    <BaseIcon {...props}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5" />
      <path d="M21 12H9" />
    </BaseIcon>
  );
}

export function LogInIcon(props) {
  return (
    <BaseIcon {...props}>
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
      <path d="m10 17 5-5-5-5" />
      <path d="M15 12H3" />
    </BaseIcon>
  );
}

export function MoreHorizontalIcon(props) {
  return (
    <BaseIcon {...props} fill="currentColor" stroke="none">
      <circle cx="5" cy="12" r="1.8" />
      <circle cx="12" cy="12" r="1.8" />
      <circle cx="19" cy="12" r="1.8" />
    </BaseIcon>
  );
}

export function ImageIcon(props) {
  return (
    <BaseIcon {...props}>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <path d="m21 15-5-5L5 21" />
    </BaseIcon>
  );
}

export function CloseIcon(props) {
  return (
    <BaseIcon {...props}>
      <path d="M18 6 6 18M6 6l12 12" />
    </BaseIcon>
  );
}

export function EyeIcon(props) {
  return (
    <BaseIcon {...props}>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </BaseIcon>
  );
}

export function EyeOffIcon(props) {
  return (
    <BaseIcon {...props}>
      <path d="M17.9 17.9A10.9 10.9 0 0 1 12 19c-6.5 0-10-7-10-7a18 18 0 0 1 5.1-5.9" />
      <path d="M9.9 4.2A10.4 10.4 0 0 1 12 4c6.5 0 10 7 10 7a18 18 0 0 1-2.2 3.2" />
      <path d="M14.1 14.1a3 3 0 0 1-4.2-4.2" />
      <path d="M2 2l20 20" />
    </BaseIcon>
  );
}

export function CheckIcon(props) {
  return (
    <BaseIcon {...props} strokeWidth="2.4">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </BaseIcon>
  );
}

export function BookmarkIcon({ filled = false, ...props }) {
  return (
    <BaseIcon {...props} fill={filled ? 'currentColor' : 'none'}>
      <path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v17l-6-4-6 4V4Z" />
    </BaseIcon>
  );
}

export function ShareIcon(props) {
  return (
    <BaseIcon {...props}>
      <path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7" />
      <path d="M16 6 12 2 8 6" />
      <path d="M12 2v13" />
    </BaseIcon>
  );
}

export function GridIcon(props) {
  return (
    <BaseIcon {...props}>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </BaseIcon>
  );
}
