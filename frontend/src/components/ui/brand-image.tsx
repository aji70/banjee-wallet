import { cn } from "@/lib/utils";

/**
 * Every raster/SVG asset in `public/images`, in one place, so paths are never
 * hand-typed in pages and a rename is a one-line change.
 *
 *   public/images/currencies     Naira, USD, USDC, USDT coin marks
 *   public/images/networks       Stellar and Celo network marks
 *   public/images/illustrations  Colour spot illustrations (rewards, help, success)
 *   public/images/avatars        Default profile picture
 *   public/images/brands         Third-party marks (WhatsApp)
 */
const CURRENCIES = {
  ngn: { src: "/images/currencies/naira.png", label: "Naira" },
  usd: { src: "/images/currencies/usd.png", label: "US dollar" },
  usdc: { src: "/images/currencies/usdc.png", label: "USDC" },
  usdt: { src: "/images/currencies/usdt.png", label: "USDT" },
  // Celo Dollar has no mark of its own here; the generic dollar coin stands in.
  cusd: { src: "/images/currencies/usd.png", label: "cUSD" },
} as const;

const NETWORKS = {
  stellar: { src: "/images/networks/stellar.png", label: "Stellar" },
  celo: { src: "/images/networks/celo.png", label: "Celo" },
} as const;

const ILLUSTRATIONS = {
  "medal-gold": "/images/illustrations/medal-gold.svg",
  "medal-silver": "/images/illustrations/medal-silver.svg",
  "medal-bronze": "/images/illustrations/medal-bronze.svg",
  gift: "/images/illustrations/gift.svg",
  star: "/images/illustrations/star.svg",
  jewel: "/images/illustrations/jewel.svg",
  flag: "/images/illustrations/flag.svg",
  heart: "/images/illustrations/heart.svg",
  like: "/images/illustrations/like.svg",
  "paper-rocket": "/images/illustrations/paper-rocket.svg",
  mail: "/images/illustrations/mail.svg",
  phone: "/images/illustrations/phone.svg",
  "location-marker": "/images/illustrations/location-marker.svg",
  "success-check": "/images/illustrations/success-check.png",
} as const;

const WHATSAPP_SRC = "/images/brands/whatsapp.png";

export const DEFAULT_AVATAR_SRC = "/images/avatars/default-avatar.png";

export type CurrencyId = keyof typeof CURRENCIES;
export type NetworkId = keyof typeof NETWORKS;
export type IllustrationName = keyof typeof ILLUSTRATIONS;

function Img({
  src,
  size,
  alt,
  className,
}: {
  src: string;
  size: number;
  alt: string;
  className?: string;
}) {
  return (
    // Small static marks: next/image optimisation adds nothing and blocks SVGs by default.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      width={size}
      height={size}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      loading="lazy"
      decoding="async"
      draggable={false}
      className={cn("shrink-0 select-none object-contain", className)}
      style={{ width: size, height: size }}
    />
  );
}

/** Coin mark for a currency. Decorative unless `label` is set. */
export function CurrencyLogo({
  currency,
  size = 24,
  label,
  className,
}: {
  currency: CurrencyId;
  size?: number;
  /** Accessible name; omit when the currency is already named in text next to it. */
  label?: boolean;
  className?: string;
}) {
  const c = CURRENCIES[currency];
  return (
    <Img
      src={c.src}
      size={size}
      alt={label ? c.label : ""}
      // The Naira and USD coins are near-black: a hairline keeps their edge in dark mode.
      className={cn(
        "rounded-full",
        (currency === "ngn" || currency === "usd" || currency === "cusd") &&
          "dark:ring-1 dark:ring-white/20",
        className,
      )}
    />
  );
}

/** Blockchain network mark. Decorative unless `label` is set. */
export function NetworkLogo({
  network,
  size = 24,
  label,
  className,
}: {
  network: NetworkId;
  size?: number;
  label?: boolean;
  className?: string;
}) {
  const n = NETWORKS[network];
  return (
    <Img
      src={n.src}
      size={size}
      alt={label ? n.label : ""}
      // Stellar's mark is solid black; flip it to white on dark surfaces.
      className={cn(network === "stellar" && "dark:invert", className)}
    />
  );
}

/** A USDC coin with its network badged in the corner. */
export function UsdcOnNetwork({
  network,
  size = 36,
  className,
}: {
  network: NetworkId;
  size?: number;
  className?: string;
}) {
  const badge = Math.round(size * 0.46);
  return (
    <span className={cn("relative inline-flex shrink-0", className)} style={{ width: size, height: size }}>
      <CurrencyLogo currency="usdc" size={size} />
      <span
        className="absolute -bottom-0.5 -right-0.5 flex items-center justify-center rounded-full bg-surface ring-2 ring-surface"
        style={{ width: badge, height: badge }}
      >
        <NetworkLogo network={network} size={badge - 2} />
      </span>
    </span>
  );
}

/** Colour spot illustration. Always decorative — pair it with text. */
export function Illustration({
  name,
  size = 40,
  className,
}: {
  name: IllustrationName;
  size?: number;
  className?: string;
}) {
  return <Img src={ILLUSTRATIONS[name]} size={size} alt="" className={className} />;
}

/** "Stellar" / "Celo" with its mark, for summary rows. */
export function NetworkName({ network, size = 16 }: { network: NetworkId; size?: number }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <NetworkLogo network={network} size={size} />
      {NETWORKS[network].label}
    </span>
  );
}

/**
 * WhatsApp mark for anything that opens the chat: continuing in WhatsApp and
 * chatting with support. `onSolid` puts it on a white disc so the green mark
 * stays visible on green buttons and cards.
 */
export function WhatsAppLogo({
  size = 20,
  onSolid,
  className,
}: {
  size?: number;
  onSolid?: boolean;
  className?: string;
}) {
  if (onSolid) {
    return (
      <span
        aria-hidden
        className={cn("inline-flex shrink-0 items-center justify-center rounded-full bg-white", className)}
        style={{ width: size, height: size }}
      >
        <Img src={WHATSAPP_SRC} size={Math.round(size * 0.72)} alt="" />
      </span>
    );
  }
  return <Img src={WHATSAPP_SRC} size={size} alt="" className={className} />;
}
