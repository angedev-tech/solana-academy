type SolanaLogoProps = {
  size?: number;
  className?: string;
  alt?: string;
  variant?: "mark" | "wordmark";
};

export default function SolanaLogo({
  size = 28,
  className = "",
  alt = "",
  variant = "mark",
}: SolanaLogoProps) {
  if (variant === "wordmark") {
    return (
      <img
        src="/solana-wordmark.png"
        alt={alt}
        width={540}
        height={205}
        className={className}
      />
    );
  }

  return (
    <img
      src="/solana-mark.png"
      alt={alt}
      width={size}
      height={size}
      className={`shrink-0 rounded-full object-cover ${className}`}
    />
  );
}
