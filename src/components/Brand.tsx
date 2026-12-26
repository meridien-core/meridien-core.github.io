export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 800 800"
      className={className}
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <polygon points="162,621 303,260 408,412 227,609" />
      <polygon points="282,599 553,260 683,621 586,601 513,507 537,450 419,574" />
      <polygon points="445,576 490,524 544,592" />
    </svg>
  )
}

export function BrandWordmark({ className = '' }: { className?: string }) {
  return (
    <span
      className={`font-display font-bold leading-tight tracking-[-0.03em] text-foreground ${className}`}
    >
      ميريديان{' '}
      <span className="text-[0.74em] font-bold leading-none text-primary">كور</span>
    </span>
  )
}
