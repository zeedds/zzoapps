export function Footer() {
  return (
    <footer className="mt-6 border-t border-border-subtle py-5 px-4 text-center text-sm text-ink-muted">
      <div className="mx-auto flex max-w-6xl items-center justify-center gap-2">
        <span>Desenvolvido por</span>
        <img
          src={`${import.meta.env.BASE_URL}logo.png`}
          alt="zzoapps"
          className="h-6 w-auto object-contain invert"
        />
      </div>
    </footer>
  );
}