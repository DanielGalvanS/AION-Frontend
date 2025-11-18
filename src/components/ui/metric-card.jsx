import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

/**
 * MetricCard - Componente profesional para mostrar métricas con contexto
 *
 * @param {Object} props
 * @param {ReactNode} props.icon - Icono del métrica
 * @param {string|number} props.value - Valor principal (número grande)
 * @param {string} props.label - Label descriptivo
 * @param {Object} props.change - Cambio vs periodo anterior { value: number, period: string, positive: boolean }
 * @param {string} props.gradient - Gradiente a usar (opcional): 'critical', 'success', 'info', etc.
 * @param {ReactNode} props.children - Contenido adicional (sparkline, breakdown, etc.)
 * @param {string} props.className - Clases adicionales
 */
export function MetricCard({
  icon,
  value,
  label,
  change,
  gradient,
  children,
  className = ""
}) {
  const getGradientClass = (gradientType) => {
    const gradients = {
      critical: "from-[#FF416C] to-[#FF4B2B]",
      high: "from-[#FF6B6B] to-[#EE5A6F]",
      warning: "from-[#f093fb] to-[#f5576c]",
      medium: "from-[#FFA94D] to-[#FF8C42]",
      success: "from-[#4facfe] to-[#00f2fe]",
      info: "from-[#667eea] to-[#764ba2]",
    };
    return gradients[gradientType] || "";
  };

  const getTrendIcon = () => {
    if (!change) return null;

    const isPositive = change.positive ?? (change.value > 0);
    const isNeutral = change.value === 0;

    if (isNeutral) {
      return <Minus className="w-3 h-3 text-gray-400" />;
    }

    return isPositive ? (
      <TrendingUp className={`w-3 h-3 ${change.value > 0 ? "text-green-400" : "text-red-400"}`} />
    ) : (
      <TrendingDown className="w-3 h-3 text-red-400" />
    );
  };

  const getTrendColor = () => {
    if (!change) return "text-gray-400";

    const isPositive = change.positive ?? (change.value > 0);

    if (change.value === 0) return "text-gray-400";
    return isPositive ? "text-green-400" : "text-red-400";
  };

  const formatChangeValue = () => {
    if (!change) return null;

    const absValue = Math.abs(change.value);
    const prefix = change.value > 0 ? "+" : "";
    const suffix = change.period ? ` ${change.period}` : "";

    return `${prefix}${absValue}%${suffix}`;
  };

  return (
    <Card className={`bg-[var(--panel)] border-gray-600 hover:shadow-lg transition-all duration-300 ${className}`}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-gray-400">{label}</span>
          {gradient && (
            <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${getGradientClass(gradient)}`} />
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Hero Value */}
        <div className="flex items-center gap-3">
          {icon && (
            <div className={gradient ? `p-2 rounded-lg bg-gradient-to-br ${getGradientClass(gradient)}` : ""}>
              {icon}
            </div>
          )}
          <span className="text-4xl font-bold text-white tracking-tight">
            {value}
          </span>
        </div>

        {/* Change Indicator */}
        {change && (
          <div className={`flex items-center gap-1 text-sm font-medium ${getTrendColor()}`}>
            {getTrendIcon()}
            <span>{formatChangeValue()}</span>
          </div>
        )}

        {/* Additional Content (sparklines, breakdowns, etc.) */}
        {children && (
          <div className="pt-2 border-t border-gray-700">
            {children}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/**
 * MetricCardBreakdown - Componente para mostrar desglose de métricas
 * Uso: Dentro de MetricCard como children
 */
export function MetricCardBreakdown({ items }) {
  return (
    <div className="flex gap-2 flex-wrap">
      {items.map((item, index) => (
        <div
          key={index}
          className={`px-2 py-1 rounded text-xs font-medium ${item.className || "bg-blue-500 text-white"}`}
        >
          {item.label}: {item.value}
        </div>
      ))}
    </div>
  );
}

/**
 * MetricCardSkeleton - Loading state para MetricCard
 */
export function MetricCardSkeleton() {
  return (
    <Card className="bg-[var(--panel)] border-gray-600">
      <CardHeader className="pb-2">
        <div className="h-4 w-24 bg-gray-700 rounded animate-pulse" />
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gray-700 rounded-lg animate-pulse" />
          <div className="h-10 w-20 bg-gray-700 rounded animate-pulse" />
        </div>
        <div className="h-4 w-32 bg-gray-700 rounded animate-pulse" />
      </CardContent>
    </Card>
  );
}
