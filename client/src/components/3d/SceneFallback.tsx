export function SceneFallback({ className = '' }: { className?: string }) {
  return (
    <div
      className={`relative flex h-full w-full items-center justify-center rounded-[2.5rem] bg-gradient-to-br from-blush-100 via-cream to-beige-100 p-4 border-4 border-white shadow-[var(--shadow-soft)] ${className}`}
    >
      <img
        src="/images/brand-character.jpg"
        alt="SonSon Cake & Bakery"
        className="h-full w-full max-h-[380px] max-w-[380px] rounded-[2rem] object-cover"
      />
    </div>
  );
}
