import Image from "next/image";
import Link from "next/link";

interface SilentraBrandProps {
  href?: string;
  size?: "sm" | "md";
}

export function SilentraBrand({
  href = "/",
  size = "md",
}: SilentraBrandProps) {
  const iconPx = size === "sm" ? 24 : 28;
  const textClass = size === "sm" ? "text-[17px]" : "text-[19px]";

  return (
    <Link
      href={href}
      replace
      className="inline-flex items-center gap-2.5 focus-visible:outline-none"
    >
      <Image
        src="/logo.png"
        alt="Logo SILENTRA"
        width={iconPx}
        height={iconPx}
        priority
        className="shrink-0 object-contain"
      />
      <span
        className={`font-serif ${textClass} font-semibold tracking-[0.02em] text-[var(--ink)]`}
      >
        SILENTRA<span className="text-[var(--cyan)]">.</span>
      </span>
    </Link>
  );
}
