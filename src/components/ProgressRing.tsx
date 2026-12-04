interface ProgressRingProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  accentColor?: string;
  label?: string;
}

export function ProgressRing({
  percent,
  size = 52,
  strokeWidth = 5,
  accentColor = '#2563EB',
  label,
}: ProgressRingProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{width: size, height: size}}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={accentColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-300"
        />
      </svg>
      <span className="absolute font-mono text-xs font-medium text-slate-900 tabular-nums">
        {label ?? `${clamped}%`}
      </span>
    </div>
  );
}
