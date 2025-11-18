import React from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Calendar, User, FileText, ArrowLeft, Activity } from "lucide-react";
import AnomalyAnalysis from "@/components/AnomalyAnalysis";
import { getMetricGroup, METRIC_GROUP_LABELS, prettyMetricName, getGroupDotClasses } from "@/lib/metrics";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const levelStyles = {
  critica: "bg-red-100 text-red-700 border-red-200",
  importante: "bg-orange-100 text-orange-700 border-orange-200",
  media: "bg-amber-100 text-amber-700 border-amber-200",
  operativa: "bg-emerald-100 text-emerald-700 border-emerald-200",
};

const LogDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const log = location.state?.log;

  if (!log) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-white sticky top-0 z-10">
          <div className="container mx-auto px-6 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                <h1 className="text-lg font-semibold">Log no encontrado</h1>
              </div>
              <Button variant="outline" onClick={() => navigate(-1)}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Regresar
              </Button>
            </div>
          </div>
        </header>
        <div className="container mx-auto px-6 py-6">
          <p className="text-gray-600">No se encontró información del log.</p>
        </div>
      </div>
    );
  }

  // Nivel basado en métricas
  const metricGroup = getMetricGroup(log.metric_name);
  const nivelLabel = metricGroup
    ? METRIC_GROUP_LABELS[metricGroup] || "Sin nivel"
    : "Sin nivel";
  const nivelClass = levelStyles[metricGroup] || "bg-gray-100 text-gray-700 border-gray-200";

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
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-white sticky top-0 z-10">
        <div className="container mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Regresar
              </Button>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Activity className="w-5 h-5 text-blue-600" />
                </div>
                <h1 className="text-lg font-semibold">LOG-{String(log.id).padStart(2, "0")}</h1>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-6 space-y-6">
        {/* Metadata Card */}
        <Card className="border-gray-200">
          <CardContent className="pt-6">
            <div className="flex flex-wrap items-center gap-6">
              {/* Nivel del Log */}
              <Badge variant="outline" className={`${nivelClass} border px-3 py-1 font-medium inline-flex items-center gap-2`}>
                <span className={`h-2 w-2 rounded-full ${getGroupDotClasses(metricGroup)}`}></span>
                {nivelLabel}
              </Badge>

              {/* Fecha */}
              <div className="flex items-center gap-2 text-gray-600">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span className="text-sm">{log.fecha}</span>
              </div>

              {/* Responsable */}
              <div className="flex items-center gap-2 text-gray-600">
                <User className="w-4 h-4 text-gray-400" />
                <span className="text-sm">{log.encargado || "Sin asignar"}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Información Detallada */}
        <Card className="border-gray-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <FileText className="w-4 h-4" />
              Detalles del Log
            </CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-gray-50 text-gray-900 p-4 rounded-lg border border-gray-200 overflow-x-auto text-sm leading-relaxed whitespace-pre-wrap font-mono">
{info}
            </pre>
          </CardContent>
        </Card>

        {/* IA Analyzer */}
        <AnomalyAnalysis logId={log.id} />
      </div>
    </div>
  );
};

export default LogDetail;
