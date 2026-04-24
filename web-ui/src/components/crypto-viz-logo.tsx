export function CryptoVizLogo({ className = "h-8 w-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Icon part - Crypto symbol */}
      <circle cx="20" cy="20" r="18" stroke="currentColor" strokeWidth="2" fill="none" />
      <path
        d="M20 8 L20 32 M12 20 L28 20 M15 14 L25 14 M15 26 L25 26"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      
      {/* Text part - CryptoViz */}
      <text
        x="45"
        y="26"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontSize="20"
        fontWeight="700"
        fill="currentColor"
      >
        CryptoViz
      </text>
    </svg>
  )
}
