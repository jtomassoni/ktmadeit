export function PhotoFallback({
  label,
  ratio = "square",
  className = "",
}: {
  label: string;
  ratio?: "square" | "portrait" | "landscape" | "hero" | "wide";
  className?: string;
}) {
  const ratioClass = {
    square: "aspect-square",
    portrait: "aspect-[4/5]",
    landscape: "aspect-[3/2]",
    hero: "aspect-[16/9]",
    wide: "aspect-[2/1]",
  }[ratio];

  return (
    <div
      className={`relative overflow-hidden bg-cream ${ratioClass} ${className}`}
      role="img"
      aria-label={label}
    >
      <div className="absolute inset-3 border border-forest/15" />
      <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
        <p className="font-heading text-2xl text-forest">Katie Did</p>
        <p className="mt-2 text-sm tracking-wide text-espresso/70">{label}</p>
      </div>
    </div>
  );
}
