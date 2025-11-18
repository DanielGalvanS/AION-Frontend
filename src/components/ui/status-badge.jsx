import { Badge } from "@/components/ui/badge";

/**
 * StatusBadge - Badge profesional con gradientes y severidades
 *
 * @param {Object} props
 * @param {string} props.status - Estado: 'critical', 'high', 'medium', 'low', 'success', 'warning', 'info'
 * @param {ReactNode} props.children - Contenido del badge
 * @param {boolean} props.gradient - Usar gradiente (default: true)
 * @param {boolean} props.withDot - Mostrar dot indicator (default: false)
 * @param {string} props.className - Clases adicionales
 */
export function StatusBadge({
  status = "info",
  children,
  gradient = true,
  withDot = false,
  className = ""
}) {
  const statusStyles = {
    critical: {
      gradient: "bg-gradient-to-r from-[#FF416C] to-[#FF4B2B]",
      flat: "bg-[#FF416C]",
      text: "text-white",
      dot: "bg-[#FF416C]"
    },
    high: {
      gradient: "bg-gradient-to-r from-[#FF6B6B] to-[#EE5A6F]",
      flat: "bg-[#FF6B6B]",
      text: "text-white",
      dot: "bg-[#FF6B6B]"
    },
    warning: {
      gradient: "bg-gradient-to-r from-[#f093fb] to-[#f5576c]",
      flat: "bg-[#FFD93D]",
      text: "text-gray-900",
      dot: "bg-[#FFD93D]"
    },
    medium: {
      gradient: "bg-gradient-to-r from-[#FFA94D] to-[#FF8C42]",
      flat: "bg-[#FFA94D]",
      text: "text-white",
      dot: "bg-[#FFA94D]"
    },
    low: {
      gradient: "bg-gradient-to-r from-[#4ECDC4] to-[#44A08D]",
      flat: "bg-[#4ECDC4]",
      text: "text-white",
      dot: "bg-[#4ECDC4]"
    },
    success: {
      gradient: "bg-gradient-to-r from-[#4facfe] to-[#00f2fe]",
      flat: "bg-[#51CF66]",
      text: "text-white",
      dot: "bg-[#51CF66]"
    },
    info: {
      gradient: "bg-gradient-to-r from-[#667eea] to-[#764ba2]",
      flat: "bg-[#667eea]",
      text: "text-white",
      dot: "bg-[#667eea]"
    },
    pending: {
      gradient: "bg-gradient-to-r from-gray-500 to-gray-600",
      flat: "bg-gray-500",
      text: "text-white",
      dot: "bg-gray-500"
    }
  };

  const style = statusStyles[status] || statusStyles.info;
  const bgClass = gradient ? style.gradient : style.flat;

  return (
    <Badge className={`${bgClass} ${style.text} border-0 font-medium ${className}`}>
      {withDot && (
        <span className={`inline-block w-1.5 h-1.5 rounded-full ${style.dot} mr-1.5 animate-pulse`} />
      )}
      {children}
    </Badge>
  );
}

/**
 * SeverityIndicator - Indicador visual de severidad con dots
 */
export function SeverityIndicator({ severity, showLabel = false }) {
  const severityConfig = {
    critical: { dots: 4, color: "bg-red-500", label: "Critical" },
    high: { dots: 3, color: "bg-orange-500", label: "High" },
    medium: { dots: 2, color: "bg-yellow-500", label: "Medium" },
    low: { dots: 1, color: "bg-blue-500", label: "Low" }
  };

  const config = severityConfig[severity] || severityConfig.low;

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-0.5">
        {Array.from({ length: config.dots }).map((_, i) => (
          <div
            key={i}
            className={`w-1.5 h-1.5 rounded-full ${config.color}`}
          />
        ))}
      </div>
      {showLabel && (
        <span className="text-xs text-gray-400">{config.label}</span>
      )}
    </div>
  );
}

/**
 * RiskScoreBadge - Badge especializado para risk scores con gradiente dinámico
 */
export function RiskScoreBadge({ score, size = "default" }) {
  const getRiskLevel = (score) => {
    if (score >= 80) return { level: "Very High", gradient: "from-[#FF416C] to-[#C71585]", text: "Very High" };
    if (score >= 60) return { level: "High", gradient: "from-[#FF6B6B] to-[#EE5A6F]", text: "High" };
    if (score >= 40) return { level: "Medium", gradient: "from-[#FFD93D] to-[#F7B731]", text: "Medium" };
    if (score >= 20) return { level: "Low", gradient: "from-[#4ECDC4] to-[#44A08D]", text: "Low" };
    return { level: "Very Low", gradient: "from-[#51CF66] to-[#38A169]", text: "Very Low" };
  };

  const risk = getRiskLevel(score);
  const sizeClasses = {
    sm: "text-xs px-2 py-0.5",
    default: "text-sm px-3 py-1",
    lg: "text-base px-4 py-1.5"
  };

  return (
    <div className={`inline-flex items-center gap-2 rounded-full bg-gradient-to-r ${risk.gradient} text-white font-semibold ${sizeClasses[size]}`}>
      <span>{risk.text}</span>
      <span className="opacity-90">{score}</span>
    </div>
  );
}
