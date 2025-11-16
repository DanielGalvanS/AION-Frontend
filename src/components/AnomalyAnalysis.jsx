import React, { useState } from "react";
import { AlertTriangle, Star, Clock } from "lucide-react";

const AnomalyAnalysis = ({ logId }) => {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState("");

  const handleAnalyze = async () => {
    setLoading(true);
    setError("");
    setAnalysis(null);

    try {
      const res = await fetch("http://localhost:8080/api/anomalies/analyze-one", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ logId }),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || "Error en el análisis");
      }

      setAnalysis(data);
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
          <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
        ))}
        <span className="ml-1 text-xs text-gray-300">
          {efectividad || "N/A"} efectividad
        </span>
      </div>
    );
  };

  return (
    <div className="mt-6 border-t border-gray-700 pt-4">
      <button
        onClick={handleAnalyze}
        disabled={loading}
        className="px-4 py-2 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white font-medium disabled:opacity-50"
      >
        {loading ? "Analizando..." : "🔍 Analizar anomalía con IA"}
      </button>

      {error && <p className="mt-3 text-red-400">{error}</p>}

      {/* Skeleton / cargando */}
      {loading && !analysis && (
        <div className="mt-4 p-4 rounded-lg bg-[#38364E] border border-gray-700 animate-pulse">
          <div className="h-4 bg-gray-600 rounded w-1/2 mb-3" />
          <div className="h-3 bg-gray-700 rounded w-3/4 mb-2" />
          <div className="h-3 bg-gray-700 rounded w-2/3" />
        </div>
      )}

      {/* Resultado IA */}
      {analysis && !loading && (
        <div className="mt-6 space-y-6">

          {/* Bloque problema detectado */}
          <div className="p-5 rounded-lg bg-[#3b3456] border border-gray-700">
            <div className="flex items-center gap-2">
              <AlertTriangle className="text-orange-400 w-5 h-5" />
              <h2 className="text-lg font-semibold text-red-300">
                Problema Detectado: {analysis.problema_detectado}
              </h2>
            </div>
            <p className="mt-3 text-gray-200">{analysis.descripcion}</p>

            {/* Barra de severidad */}
            <div className="mt-4">
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>Severidad</span>
                <span>{analysis.severidad}/100</span>
              </div>
              <div className="h-2 bg-gray-700 rounded-full w-full overflow-hidden">
                <div
                  className="h-2 bg-gradient-to-r from-yellow-400 via-orange-500 to-red-600"
                  style={{ width: `${Math.min(analysis.severidad || 0, 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Bloque de soluciones */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-indigo-400">
              💡 Soluciones Recomendadas
            </h3>

            {analysis.soluciones?.map((s, idx) => (
              <div
                key={idx}
                className="p-5 rounded-lg bg-[#2F2E41] border border-gray-700 space-y-3"
              >
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <p className="text-sm text-gray-400">
                      Solución {idx + 1}
                    </p>
                    <h4 className="text-indigo-200 font-semibold text-base">
                      {s.titulo}
                    </h4>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    {renderStars(s.efectividad)}
                    <div className="flex items-center text-xs text-gray-400 gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{s.tiempo_estimado || "Tiempo N/A"}</span>
                    </div>
                  </div>
                </div>

                <p className="text-gray-200 text-sm">{s.descripcion}</p>

                {s.pasos && s.pasos.length > 0 && (
                  <ol className="list-decimal ml-6 text-gray-300 text-sm space-y-1">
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
