import { TrendingUp, TrendingDown } from "lucide-react";

/**
 * StatCard - Clean professional metric card (like Linear/Stripe/GitHub)
 * Simple, flat, focused on data
 */
export function StatCard({
  label,
  value,
  change,
  icon: Icon,
  trend = "neutral",
  subtitle,
  className = ""
}) {
  const getTrendColor = () => {
    if (trend === "up") return "text-emerald-600";
    if (trend === "down") return "text-red-600";
    return "text-gray-500";
  };

  const getTrendIcon = () => {
    if (trend === "up") return <TrendingUp className="w-3.5 h-3.5" />;
    if (trend === "down") return <TrendingDown className="w-3.5 h-3.5" />;
    return null;
  };

  return (
    <div className={`bg-[var(--panel)] border border-gray-700 rounded-lg p-5 hover:border-gray-600 transition-colors ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-gray-400">{label}</span>
        {Icon && <Icon className="w-4 h-4 text-gray-500" />}
      </div>

      {/* Value */}
      <div className="space-y-2">
        <div className="text-3xl font-semibold text-white tracking-tight">
          {value}
        </div>

        {/* Change/Subtitle */}
        {(change || subtitle) && (
          <div className="flex items-center gap-2">
            {change && (
              <div className={`flex items-center gap-1 text-sm font-medium ${getTrendColor()}`}>
                {getTrendIcon()}
                <span>{change}</span>
              </div>
            )}
            {subtitle && (
              <span className="text-sm text-gray-500">
                {subtitle}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * StatGroup - Clean stat comparisons (like GitHub insights)
 */
export function StatGroup({ stats, className = "" }) {
  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 ${className}`}>
      {stats.map((stat, index) => (
        <StatCard key={index} {...stat} />
      ))}
    </div>
  );
}

/**
 * CompactStat - Inline stat (for sidebars/smaller spaces)
 */
export function CompactStat({ label, value, className = "" }) {
  return (
    <div className={`flex items-center justify-between py-2 ${className}`}>
      <span className="text-sm text-gray-400">{label}</span>
      <span className="text-sm font-semibold text-white">{value}</span>
    </div>
  );
}
