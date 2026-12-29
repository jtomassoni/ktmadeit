import Link from "next/link";

export function Wordmark({
  href = "/",
  className = "",
}: {
  href?: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`font-heading text-[1.65rem] leading-none tracking-tight text-forest ${className}`}
    >
      Katie Did
    </Link>
  );
}

export function Monogram({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={className}
      fill="none"
    >
      <rect width="64" height="64" rx="8" fill="#354B3D" />
      <text
        x="32"
        y="40"
        textAnchor="middle"
        fill="#FAF7F2"
        fontFamily="Georgia, serif"
        fontSize="26"
      >
        KD
      </text>
    </svg>
  );
}
