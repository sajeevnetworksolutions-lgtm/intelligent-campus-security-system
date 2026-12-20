import React from 'react';

interface ProjectLogoProps {
  size?: number;
  showText?: boolean;
  subtitle?: string;
  compact?: boolean;
}

export const ProjectLogo: React.FC<ProjectLogoProps> = ({
  size = 40,
  showText = true,
  subtitle = 'Campus Cybersecurity SOC',
  compact = false,
}) => {
  return (
    <div className={`inline-flex items-center ${compact ? 'gap-2' : 'gap-3'}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="flex-shrink-0 drop-shadow-sm"
        aria-label="CampusShield AI Logo"
      >
        <defs>
          <linearGradient id="cs-bg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1d4ed8" />
            <stop offset="100%" stopColor="#4f46e5" />
          </linearGradient>
          <linearGradient id="cs-shield" x1="32" y1="10" x2="32" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
            <stop offset="100%" stopColor="#e0e7ff" stopOpacity="0.95" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#cs-bg)" />
        <rect x="2.75" y="2.75" width="58.5" height="58.5" rx="15.25" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="1.5" />
        {/* Outer Shield */}
        <path
          d="M32 11L49 18.2V31.5C49 42.1 41.7 50.8 32 54C22.3 50.8 15 42.1 15 31.5V18.2L32 11Z"
          fill="url(#cs-shield)"
        />
        {/* Campus Network Constellation */}
        <line x1="32" y1="22" x2="24" y2="33" stroke="#1d4ed8" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="32" y1="22" x2="40" y2="33" stroke="#1d4ed8" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="24" y1="33" x2="32" y2="41" stroke="#4f46e5" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="40" y1="33" x2="32" y2="41" stroke="#4f46e5" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="24" y1="33" x2="40" y2="33" stroke="#60a5fa" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="32" cy="22" r="3.4" fill="#1d4ed8" />
        <circle cx="24" cy="33" r="3" fill="#2563eb" />
        <circle cx="40" cy="33" r="3" fill="#4f46e5" />
        <circle cx="32" cy="41" r="3.6" fill="#10b981" />
        <circle cx="32" cy="41" r="1.4" fill="#ffffff" />
      </svg>

      {showText && (
        <div className="leading-tight text-left">
          <div className="font-extrabold tracking-tight text-slate-900 text-sm">
            Campus<span className="text-blue-700">Shield</span> AI
          </div>
          <div className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
            {subtitle}
          </div>
        </div>
      )}
    </div>
  );
};
