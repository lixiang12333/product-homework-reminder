import React from 'react';

interface StatsCardProps {
  label: string;
  value: number;
  sub: string;
  borderColor: string;
  hoverBorder: string;
  valueColor: string;
  labelColor?: string;
}

const StatsCard: React.FC<StatsCardProps> = ({
  label,
  value,
  sub,
  borderColor,
  hoverBorder,
  valueColor,
  labelColor,
}) => {
  return (
    <div 
      className="rounded-2xl p-4 sm:p-5 transition-all duration-300 hover:shadow-lg"
      style={{ 
        background: 'oklch(0.208 0.024 264)', 
        border: `1px solid ${borderColor}`,
      }}
    >
      <p 
        className="text-xs uppercase tracking-wide font-medium mb-2" 
        style={{ color: labelColor || 'oklch(0.62 0.02 248)' }}
      >
        {label}
      </p>
      <p 
        className="text-3xl font-bold" 
        style={{ color: valueColor }}
      >
        {value}
      </p>
      <p 
        className="text-xs mt-1" 
        style={{ color: 'oklch(0.62 0.02 248)' }}
      >
        {sub}
      </p>
    </div>
  );
};

export default React.memo(StatsCard);
