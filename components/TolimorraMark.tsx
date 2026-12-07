interface TolimorraMarkProps {
  className?: string;
}

export function TolimorraMark({ className = "w-7 h-7" }: TolimorraMarkProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer accretion ring */}
      <circle
        cx="18"
        cy="18"
        r="14.5"
        stroke="#5E8C7A"
        strokeWidth="1.5"
        strokeOpacity="0.45"
      />
      {/* Tilted orbital ring */}
      <ellipse
        cx="18"
        cy="18"
        rx="15"
        ry="5.5"
        transform="rotate(-24 18 18)"
        stroke="#7AA896"
        strokeWidth="1.5"
      />
      {/* Core star / horizon */}
      <circle cx="18" cy="18" r="5" fill="#141717" stroke="#5E8C7A" strokeWidth="1.75" />
      <circle cx="18" cy="18" r="1.75" fill="#7AA896" />
    </svg>
  );
}
