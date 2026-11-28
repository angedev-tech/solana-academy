type SolanaLogoProps = {
  size?: number;
  className?: string;
  alt?: string;
};

export default function SolanaLogo({
  size = 28,
  className = "",
  alt = "",
}: SolanaLogoProps) {
  return (
    <img
      src="/solana-logo.jpg"
      alt={alt}
      width={size}
      height={size}
      className={`shrink-0 rounded-full object-cover ${className}`}
    />
  );
}
