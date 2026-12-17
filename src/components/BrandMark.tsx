import React from 'react';

interface BrandMarkProps {
  className?: string;
  framed?: boolean;
  frameClassName?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  className = 'w-8 h-8',
  framed = false,
  frameClassName = 'w-9 h-9 rounded-xl p-1.5',
}) => {
  const iconMark = (
    <img
      src="/assets/images/krelqon_icon.png"
      alt=""
      className={framed ? 'w-full h-full object-contain' : `object-contain ${className}`}
      aria-hidden="true"
    />
  );

  if (!framed) {
    return iconMark;
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center bg-[#02060E] border border-[#9303C5]/45 shadow-[0_8px_22px_-6px_rgba(147,3,197,0.42),inset_0_1px_0_rgba(255,255,255,0.14)] ${frameClassName}`}
      aria-hidden="true"
    >
      {iconMark}
    </span>
  );
};
