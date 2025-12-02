import React, { useState, useEffect } from "react";
import { AlertTriangle, Star, Clock } from "lucide-react";
import { api } from "@/lib/apiClient";
import { useAuth } from "@/lib/AuthContext";

const AnomalyAnalysis = ({ logId, externalAnalysis, metricGroup, log }) => {
  const auth = useAuth();
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState("");

  // No mostrar análisis IA para logs operacionales
  // Verificar de múltiples formas si es operacional
  const isOperational = 
    metricGroup === "operativa" || 
    metricGroup === "Operativa" ||
    log?._group === "operativa" ||
    log?._group === "Operativa" ||
    log?.urgencia === "Operativa";

  if (isOperational) {
    console.log("🚫 Log operacional detectado - ocultando análisis IA", {
      metricGroup,
      log_group: log?._group,
      urgencia: log?.urgencia
    });
    return null;
  }

  useEffect(() => {
    if (externalAnalysis) {
      setAnalysis(externalAnalysis);
      setError("");
      setLoading(false);
    }
  }, [externalAnalysis]);

  const handleAnalyze = async () => {
    setLoading(true);
    setError("");
    setAnalysis(null);

    try {
      // Ejecutar análisis IA
      const { data } = await api.post("/api/anomalies/analyze-one", { logId });

      if (data.error) {
        throw new Error(data.error || "Error en el análisis");
      }

      setAnalysis(data);

      // Guardar historial en la base de datos
      await api.post("/api/analysis/history", {
        logId,
        userId: auth?.appUser?.id || auth?.user?.id || null,
        prompt: "Análisis IA automático",
        result: data,
      });

      console.log("Historial guardado correctamente");
    } catch (err) {
      console.error("Error en análisis:", err);
      setError("No se pudo analizar la anomalía.");
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (efectividad) => {
    const num = Math.round(parseInt(efectividad || "0", 10) / 20); // 100 => 5
    return (
      <div className="flex items-center gap-1">
        {Array.from({ length: num }).map((_, i) => (
          <Star key={i} className="w-4 h-4 text-yellow-500 fill-yellow-500" />
        ))}
        <span className="ml-1 text-xs text-gray-600">
          {efectividad || "N/A"} efectividad
        </span>
      </div>
    );
  };

  return (
    <div className="mt-6 border-t border-gray-200 pt-4">
      <button
        onClick={handleAnalyze}
        disabled={loading}
        className="px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-medium disabled:opacity-50"
      >
        {loading ? "Analizando..." : "🔍 Analizar anomalía con IA"}
      </button>

      {error && <p className="mt-3 text-red-600">{error}</p>}

      {/* Skeleton / cargando */}
      {loading && !analysis && (
        <div className="mt-4 p-4 rounded-lg bg-white border border-gray-200 animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-3" />
          <div className="h-3 bg-gray-100 rounded w-3/4 mb-2" />
          <div className="h-3 bg-gray-100 rounded w-2/3" />
        </div>
      )}

      {/* Resultado IA */}
      {analysis && !loading && (
        <div className="mt-6 space-y-6">
          {/* Bloque problema detectado */}
          <div className="p-5 rounded-lg bg-white border border-gray-200">
            <div className="flex items-center gap-2">
              <AlertTriangle className="text-orange-500 w-5 h-5" />
              <h2 className="text-lg font-semibold text-red-600">
                Problema Detectado: {analysis.problema_detectado}
              </h2>
            </div>
            <p className="mt-3 text-gray-700">{analysis.descripcion}</p>

            {/* Barra de severidad */}
            <div className="mt-4">
              <div className="flex justify-between text-xs text-gray-600 mb-1">
                <span>Severidad</span>
                <span>{analysis.severidad}/100</span>
              </div>
              <div className="h-2 bg-gray-200 rounded-full w-full overflow-hidden">
                <div
                  className="h-2 bg-gradient-to-r from-yellow-400 via-orange-500 to-red-600"
                  style={{
                    width: `${Math.min(analysis.severidad || 0, 100)}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Bloque de soluciones */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-blue-700">
              💡 Soluciones Recomendadas
            </h3>

            {analysis.soluciones?.map((s, idx) => (
              <div
                key={idx}
                className="p-5 rounded-lg bg-white border border-gray-200 space-y-3"
              >
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <p className="text-sm text-gray-600">
                      Solución {idx + 1}
                    </p>
                    <h4 className="text-blue-600 font-semibold text-base">
                      {s.titulo}
                    </h4>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    {renderStars(s.efectividad)}
                    <div className="flex items-center text-xs text-gray-600 gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{s.tiempo_estimado || "Tiempo N/A"}</span>
                    </div>
                  </div>
                </div>

                <p className="text-gray-700 text-sm">{s.descripcion}</p>

                {s.pasos && s.pasos.length > 0 && (
                  <ol className="list-decimal ml-6 text-gray-700 text-sm space-y-1">
                    {s.pasos.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ol>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AnomalyAnalysis;