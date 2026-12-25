export default function StepHeader({
  number,
  icon,
  title,
  subtitle,
  badge,
  variant = 'default',
}) {
  const numberStyles = {
    alert: 'bg-[#F47265] text-white shadow-xs',
    data: 'bg-[#D1EDF2] text-[#008E9B] border border-[#A8DCE6]',
    default: 'bg-earth-700 text-white shadow-xs',
  };

  const badgeStyles = {
    alert: 'border-[#F5CFBA] bg-[#FBE8DA] text-[#C85343]',
    data: 'border-[#B4D4EA] bg-[#CEE5F3] text-[#1A5D8A]',
    default: 'border-border-subtle bg-earth-100/70 text-earth-900',
  };

  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div className="flex items-start gap-3">
        <span
          className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
            numberStyles[variant] || numberStyles.default
          }`}
        >
          {icon || number}
        </span>
        <div>
          <h2 className="font-display text-lg font-semibold leading-tight text-ink sm:text-xl">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-sm leading-snug text-ink-secondary">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      {badge && (
        <span
          className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold ${
            badgeStyles[variant] || badgeStyles.default
          }`}
        >
          {badge}
        </span>
      )}
    </div>
  );
}
