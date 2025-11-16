import React from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Calendar, User, FileText } from "lucide-react";
import AnomalyAnalysis from "@/components/AnomalyAnalysis";
import { getMetricGroup, METRIC_GROUP_LABELS, prettyMetricName, getGroupDotClasses } from "@/lib/metrics";
import { Badge } from "@/components/ui/badge";

const levelStyles = {
  critica: "bg-red-500/15 text-red-300 border border-red-500/40",
  importante: "bg-orange-500/15 text-orange-200 border border-orange-500/40",
  media: "bg-amber-400/15 text-amber-100 border border-amber-400/30",
  operativa: "bg-green-500/15 text-green-200 border border-green-500/40",
};

const LogDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const log = location.state?.log;

  if (!log) {
    return (
      <div className="p-8 text-white bg-[#2F2E41] min-h-screen">
        <p>No se encontró información del log.</p>
        <button
          onClick={() => navigate(-1)}
          className="mt-4 rounded-md border border-gray-600 px-3 h-9 text-white hover:bg-[#4d4566]"
        >
          ← Regresar
        </button>
      </div>
    );
  }

  // Nivel basado en métricas
  const metricGroup = getMetricGroup(log.metric_name);
  const nivelLabel = metricGroup
    ? METRIC_GROUP_LABELS[metricGroup] || "Sin nivel"
    : "Sin nivel";
  const nivelClass = levelStyles[metricGroup] || "bg-gray-500/15 text-gray-200 border border-gray-500/40";

  const info = `
ID del Log: ${log.id ?? "Sin información"}
Métrica: ${prettyMetricName(log.metric_name) || "Sin información"}
Valor: ${log.value ?? "Sin información"}
Evento: ${log.event_type ?? "Sin información"}
Servidor: ${log.server_name ?? "Sin información"}
Cliente: ${log.client_name ?? "Sin información"}
Descripción: ${log.description || "Sin información disponible"}
`.trim();

  return (
    <div className="p-8 space-y-6 bg-[#2F2E41] min-h-screen text-white">

      {/* Botón regresar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="rounded-md border border-gray-600 px-3 h-9 text-white hover:bg-[#4d4566]"
        >
          ← Regresar
        </button>
      </div>

      {/* Encabezado */}
      <div className="rounded-lg border border-gray-700 bg-[#38364E] p-6 space-y-4">
        <h1 className="text-3xl font-bold">LOG-{String(log.id).padStart(2, "0")}</h1>

        <div className="flex flex-wrap items-center gap-6 text-gray-300 text-sm">

          {/* Nivel del Log */}
          <Badge className={`${nivelClass} px-3 py-1 rounded-md font-medium inline-flex items-center gap-2`}>
            <span className={`h-2 w-2 rounded-full ${getGroupDotClasses(metricGroup)}`}></span>
            {nivelLabel}
          </Badge>

          {/* Fecha */}
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-400" />
            {log.fecha}
          </div>

          {/* Responsable */}
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-gray-400" />
            {log.encargado || "Sin asignar"}
          </div>
        </div>
      </div>

      {/* Información Detallada */}
      <div className="rounded-lg border border-gray-700 bg-[#38364E] p-6 space-y-3">
        <div className="flex items-center gap-2 text-gray-300 mb-1">
          <FileText className="w-4 h-4 text-gray-400" />
          <h2 className="text-gray-300 font-semibold">Detalles del Log</h2>
        </div>

        <pre className="bg-[#141421] text-gray-200 p-4 rounded-md border border-gray-700 overflow-x-auto text-sm leading-relaxed whitespace-pre-wrap">
{info}
        </pre>
      </div>

      {/* IA Analyzer */}
      <AnomalyAnalysis logId={log.id} />
    </div>
  );
};

export default LogDetail;
