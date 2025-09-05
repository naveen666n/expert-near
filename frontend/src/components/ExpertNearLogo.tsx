import React from 'react';

interface ExpertNearLogoProps {
  size?: number;
  variant?: 'default' | 'white' | 'dark';
  showText?: boolean;
  animated?: boolean;
  className?: string;
}

const ExpertNearLogo: React.FC<ExpertNearLogoProps> = ({
  size = 56,
  variant = 'default',
  showText = true,
  animated = false,
  className = ''
}) => {
  const getColors = () => {
    switch (variant) {
      case 'white':
        return {
          primary: '#ffffff',
          secondary: '#f8fafc',
          accent: '#e2e8f0',
          text: '#ffffff'
        };
      case 'dark':
        return {
          primary: '#1e293b',
          secondary: '#334155',
          accent: '#475569',
          text: '#1e293b'
        };
      default:
        return {
          primary: '#3b82f6',
          secondary: '#8b5cf6',
          accent: '#ec4899',
          text: '#1e293b'
        };
    }
  };

  const colors = getColors();
  const animationClass = animated ? 'expert-logo-animated' : '';

  return (
    <div className={`d-flex align-items-center gap-3 ${className}`}>
      <div className={`position-relative ${animationClass}`} style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="expert-near-logo"
        >
          <defs>
            <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={colors.primary} />
              <stop offset="50%" stopColor={colors.secondary} />
              <stop offset="100%" stopColor={colors.accent} />
            </linearGradient>
            <linearGradient id="logoGradientAlt" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={colors.accent} />
              <stop offset="50%" stopColor={colors.secondary} />
              <stop offset="100%" stopColor={colors.primary} />
            </linearGradient>
            <filter id="logoShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="4" floodColor="rgba(0,0,0,0.1)" />
            </filter>
          </defs>

          {/* Outer Ring - represents "Near" (proximity) */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="url(#logoGradient)"
            strokeWidth="3"
            opacity="0.6"
            className="logo-ring-outer"
          />

          {/* Inner Ring - represents connection */}
          <circle
            cx="50"
            cy="50"
            r="35"
            fill="none"
            stroke="url(#logoGradientAlt)"
            strokeWidth="2"
            opacity="0.4"
            className="logo-ring-inner"
          />

          {/* Central Star/Expert Symbol */}
          <g transform="translate(50, 50)" filter="url(#logoShadow)">
            {/* Main Star Shape */}
            <path
              d="M0,-20 L6,-6 L20,-6 L10,2 L16,16 L0,8 L-16,16 L-10,2 L-20,-6 L-6,-6 Z"
              fill="url(#logoGradient)"
              className="logo-star"
            />
            
            {/* Inner Diamond - represents expertise */}
            <path
              d="M0,-8 L6,0 L0,8 L-6,0 Z"
              fill="url(#logoGradientAlt)"
              className="logo-diamond"
            />

            {/* Center Dot - represents precision */}
            <circle
              cx="0"
              cy="0"
              r="3"
              fill={variant === 'white' ? colors.primary : '#ffffff'}
              className="logo-center"
            />
          </g>

          {/* Location Pin Elements - subtle indicators */}
          <g opacity="0.3">
            <circle cx="25" cy="25" r="2" fill={colors.primary} className="logo-pin logo-pin-1" />
            <circle cx="75" cy="25" r="2" fill={colors.secondary} className="logo-pin logo-pin-2" />
            <circle cx="25" cy="75" r="2" fill={colors.accent} className="logo-pin logo-pin-3" />
            <circle cx="75" cy="75" r="2" fill={colors.primary} className="logo-pin logo-pin-4" />
          </g>
        </svg>
      </div>

      {showText && (
        <div className="logo-text">
          <h1 className="mb-0 fw-bold" style={{
            fontSize: size > 40 ? '1.5rem' : '1.25rem',
            color: colors.text,
            letterSpacing: '-0.025em',
            lineHeight: '1.2'
          }}>
            Expert Near
          </h1>
          <p className="mb-0 small text-muted" style={{
            fontSize: size > 40 ? '0.75rem' : '0.7rem',
            opacity: 0.8,
            letterSpacing: '0.05em',
            textTransform: 'uppercase'
          }}>
            Elite Local Professionals
          </p>
        </div>
      )}

      <style>{`
        .expert-logo-animated .logo-ring-outer {
          animation: logoRotate 20s linear infinite;
          transform-origin: center;
        }
        
        .expert-logo-animated .logo-ring-inner {
          animation: logoRotate 30s linear infinite reverse;
          transform-origin: center;
        }
        
        .expert-logo-animated .logo-star {
          animation: logoPulse 3s ease-in-out infinite;
        }
        
        .expert-logo-animated .logo-diamond {
          animation: logoShimmer 2s ease-in-out infinite alternate;
        }
        
        .expert-logo-animated .logo-pin {
          animation: logoPinPulse 4s ease-in-out infinite;
        }
        
        .expert-logo-animated .logo-pin-1 { animation-delay: 0s; }
        .expert-logo-animated .logo-pin-2 { animation-delay: 1s; }
        .expert-logo-animated .logo-pin-3 { animation-delay: 2s; }
        .expert-logo-animated .logo-pin-4 { animation-delay: 3s; }
        
        .expert-near-logo {
          transition: all 0.3s ease;
        }
        
        .expert-near-logo:hover {
          filter: drop-shadow(0 4px 20px rgba(59, 130, 246, 0.3));
        }

        @keyframes logoRotate {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        @keyframes logoPulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.05); opacity: 0.9; }
        }
        
        @keyframes logoShimmer {
          0% { opacity: 0.8; }
          100% { opacity: 1; }
        }
        
        @keyframes logoPinPulse {
          0%, 100% { transform: scale(1); opacity: 0.3; }
          50% { transform: scale(1.5); opacity: 0.7; }
        }
      `}</style>
    </div>
  );
};

export default ExpertNearLogo;