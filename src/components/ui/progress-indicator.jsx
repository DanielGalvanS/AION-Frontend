/**
 * ProgressBar - Clean progress bar (like GitHub/Linear)
 */
export function ProgressBar({ value, max = 100, size = "md", variant = "default", showLabel = false, className = "" }) {
  const percentage = Math.min((value / max) * 100, 100);

  const sizeClasses = {
    sm: "h-1",
    md: "h-2",
    lg: "h-3"
  };

  const variantClasses = {
    default: "bg-blue-500",
    success: "bg-emerald-500",
    warning: "bg-amber-500",
    error: "bg-red-500"
  };

  return (
    <div className={className}>
      {showLabel && (
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-400">Progress</span>
          <span className="text-sm font-medium text-white">{Math.round(percentage)}%</span>
        </div>
      )}
      <div className={`w-full bg-gray-800 rounded-full overflow-hidden ${sizeClasses[size]}`}>
        <div
          className={`h-full ${variantClasses[variant]} transition-all duration-300 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

/**
 * StatusDot - Simple status indicator
 */
export function StatusDot({ status = "default", pulse = false, label, className = "" }) {
  const statusColors = {
    success: "bg-emerald-500",
    warning: "bg-amber-500",
    error: "bg-red-500",
    info: "bg-blue-500",
    default: "bg-gray-500"
  };

  return (
    <div className={`inline-flex items-center gap-2 ${className}`}>
      <div className="relative">
        <div className={`w-2 h-2 rounded-full ${statusColors[status]}`} />
        {pulse && (
          <div className={`absolute inset-0 w-2 h-2 rounded-full ${statusColors[status]} animate-ping opacity-75`} />
        )}
      </div>
      {label && <span className="text-sm text-gray-300">{label}</span>}
    </div>
  );
}

/**
 * StatusBadge - Clean flat badge (no gradients)
 */
export function StatusBadge({ status = "default", children, size = "md", className = "" }) {
  const statusStyles = {
    success: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    warning: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    error: "bg-red-500/10 text-red-500 border-red-500/20",
    info: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    default: "bg-gray-500/10 text-gray-400 border-gray-500/20"
  };

  const sizeClasses = {
    sm: "text-xs px-2 py-0.5",
    md: "text-xs px-2.5 py-1",
    lg: "text-sm px-3 py-1.5"
  };

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md border font-medium ${statusStyles[status]} ${sizeClasses[size]} ${className}`}>
      {children}
    </span>
  );
}

/**
 * SeverityBadge - Clean severity indicator
 */
export function SeverityBadge({ severity, showDot = true, className = "" }) {
  const severityConfig = {
    critical: { label: "Critical", color: "text-red-500", bg: "bg-red-500/10", border: "border-red-500/20", dot: "bg-red-500" },
    high: { label: "High", color: "text-orange-500", bg: "bg-orange-500/10", border: "border-orange-500/20", dot: "bg-orange-500" },
    medium: { label: "Medium", color: "text-amber-500", bg: "bg-amber-500/10", border: "border-amber-500/20", dot: "bg-amber-500" },
    low: { label: "Low", color: "text-blue-500", bg: "bg-blue-500/10", border: "border-blue-500/20", dot: "bg-blue-500" }
  };

  const config = severityConfig[severity] || severityConfig.low;

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-md border font-medium ${config.color} ${config.bg} ${config.border} ${className}`}>
      {showDot && <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />}
      {config.label}
    </span>
  );
}
