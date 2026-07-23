import Image from "next/image";

import { cn } from "@/lib/utils/cn";

interface BrandLogoProps {
  className?: string;
  compact?: boolean;
  eager?: boolean;
  src?: string;
}

export function BrandLogo({
  className,
  compact = false,
  eager = false,
  src = "/logo-brand-dark-v2.png",
}: BrandLogoProps) {
  const imageSrc =
    compact && src === "/logo-brand-dark-v2.png" ? "/logo-icon.png" : src;

  return (
    <span
      className={cn(
        "relative block shrink-0 overflow-hidden",
        compact ? "size-11 rounded-xl" : "aspect-[2.7/1] rounded-xl",
        className,
      )}
    >
      <Image
        src={imageSrc}
        alt="CHD Insight AI — Congenital Heart Disease Detection"
        width={1372}
        height={519}
        sizes={compact ? "44px" : "(max-width: 640px) 200px, 240px"}
        loading={eager ? "eager" : "lazy"}
        className={
          compact
            ? "size-full object-contain"
            : "size-full object-contain object-center"
        }
      />
    </span>
  );
}
