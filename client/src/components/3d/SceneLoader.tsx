export function SceneLoader() {
  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center gap-3 rounded-[2.5rem] bg-gradient-to-br from-blush-50 via-cream to-beige-100 border border-white/80"
      role="status"
      aria-label="Loading 3D cake preview"
    >
      <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-blush-200 bg-blush-50 shadow-[var(--shadow-card)]">
        <img
          src="/images/brand-character.jpg"
          alt="SonSon Cake & Bakery"
          className="h-full w-full object-cover animate-pulse"
        />
      </div>
      <div className="flex items-center gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-blush-400 animate-bounce" style={{ animationDelay: '0ms' }} />
        <span className="h-1.5 w-1.5 rounded-full bg-blush-400 animate-bounce" style={{ animationDelay: '150ms' }} />
        <span className="h-1.5 w-1.5 rounded-full bg-blush-400 animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
      <span className="text-[11px] font-semibold tracking-wide text-brown-500">
        SonSon 3D Bakery
      </span>
    </div>
  );
}
