export default function StepHeader({ number, title, subtitle, badge }) {
  return (
    <div className="flex items-start justify-between gap-3 mb-4">
      <div className="flex items-start gap-3">
        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-earth-700 text-sm font-semibold text-white">
          {number}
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
        <span className="shrink-0 rounded-full border border-border-subtle bg-surface-muted px-2.5 py-1 text-xs font-medium text-ink-secondary">
          {badge}
        </span>
      )}
    </div>
  );
}
