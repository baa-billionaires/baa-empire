import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl' | number;
  variant?: 'full' | 'icon' | 'badge';
  showText?: boolean;
  className?: string;
  customLogoUrl?: string | null;
}

export const Logo: React.FC<LogoProps> = ({
  size = 'md',
  variant = 'full',
  showText = true,
  className = '',
  customLogoUrl = null,
}) => {
  const pixelSize =
    typeof size === 'number'
      ? size
      : size === 'sm'
      ? 32
      : size === 'md'
      ? 48
      : size === 'lg'
      ? 64
      : 84;

  const logoSrc = customLogoUrl || '/assets/aistudio/baa_logo_a3de46ae.png';

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      <div
        className="relative flex items-center justify-center shrink-0 rounded-xl overflow-hidden"
        style={{ width: pixelSize, height: pixelSize }}
      >
        <img
          src={logoSrc}
          alt="Billionaire AI Academy (BAA) Main Logo"
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain drop-shadow-[0_0_14px_rgba(255,215,0,0.4)]"
        />
      </div>

      {/* Brand Typography */}
      {showText && variant !== 'icon' && (
        <div className="flex flex-col text-left leading-tight">
          <div className="flex items-center gap-2 font-heading font-black tracking-tight text-lg sm:text-2xl drop-shadow-sm">
            <span className="bg-gradient-to-r from-[#FFF275] via-[#FFD700] to-[#E5A800] bg-clip-text text-transparent">
              BILLIONAIRES
            </span>
            <span className="bg-gradient-to-r from-[#00F0FF] to-[#00A3FF] bg-clip-text text-transparent">
              AI ACADEMY
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] tracking-[0.14em] font-mono text-zinc-300 font-semibold uppercase">
            <span className="text-[#FFD700]">SOVEREIGN INSTITUTION</span>
            <span className="text-zinc-500">•</span>
            <span className="text-[#00D4FF]">AFRICA BLOCKCHAIN &amp; DATA CENTER</span>
          </div>
        </div>
      )}
    </div>
  );
};
export default Logo;
