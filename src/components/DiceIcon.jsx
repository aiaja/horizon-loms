export function DiceIcon({ size = 16, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M12 2.2 L20.4 6.7 C20.8 6.9 20.8 7.5 20.4 7.7 L12 12.1 L3.6 7.7 C3.2 7.5 3.2 6.9 3.6 6.7 L12 2.2 Z"
        fill="#141414"
      />
      <path
        d="M3.1 8.8 L11.1 13.1 V21.2 C11.1 21.6 10.7 21.9 10.3 21.7 L3.6 18.1 C3.3 17.9 3.1 17.5 3.1 17.1 V8.8 Z"
        fill="#141414"
      />
      <path
        d="M20.9 8.8 V17.1 C20.9 17.5 20.7 17.9 20.4 18.1 L13.7 21.7 C13.3 21.9 12.9 21.6 12.9 21.2 V13.1 L20.9 8.8 Z"
        fill="#141414"
      />
      <circle cx="8" cy="7.2" r="1.25" fill="#FFFFFF" />
      <circle cx="12" cy="7.2" r="1.25" fill="#FFFFFF" />
      <circle cx="16" cy="7.2" r="1.25" fill="#FFFFFF" />
      <circle cx="8.9" cy="14.3" r="1.25" fill="#FFFFFF" />
      <circle cx="5.2" cy="16.4" r="1.25" fill="#FFFFFF" />
      <circle cx="16.9" cy="15.2" r="1.35" fill="#FFFFFF" />
    </svg>
  );
}
