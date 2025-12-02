import React from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Calendar, User, FileText, ArrowLeft, Activity } from "lucide-react";
import AnalysisHistory from "@/components/AnalysisHistory";
import AnomalyAnalysis from "@/components/AnomalyAnalysis";
import {
  getMetricGroup,
  METRIC_GROUP_LABELS,
  prettyMetricName,
  getGroupDotClasses,
} from "@/lib/metrics";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { HistoryIcon } from "@/assets/icons/Icons.jsx";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/apiClient";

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
  const logFromState = location.state?.log;

  const [log, setLog] = React.useState(logFromState || null);
  const [loading, setLoading] = React. useState(! logFromState);
  const [error, setError] = React. useState(null);
  const [showHistory, setShowHistory] = React.useState(false);
  const [selectedAnalysis, setSelectedAnalysis] = React.useState(null);

  React.useEffect(() => {
    if (logFromState) {
      setLog(logFromState);
      setLoading(false);
      return;
    }

    if (!id) {
      setError("ID de log no proporcionado");
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const fetchLog = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await api.get(`/api/logs/${id}`, {
          signal: controller.signal,
        });

        const data = response.data;

        const metric = data.metric_name || data.metric || "";
        const group = getMetricGroup(metric);
        
        const mappedLog = {
          id: data. id,
          registro: data.description || data.event_type || "",
          metric_name: metric,
          fecha: (() => {
            const dateValue = data.timestamp || data. created_date || data.created_at || data.date;
            if (!dateValue) return "—";
            const date = new Date(dateValue);
            if (isNaN(date.getTime())) return "—";
            return date.toLocaleString("es-MX", {
              year: "numeric",
              month: "2-digit", 
              day: "2-digit",
              hour: "2-digit",
              minute: "2-digit",
            });
          })(),
          value: data.value,
          event_type: data.event_type,
          server_name: data.server_name,
          client_name: data.client_name,
          description: data.description,
          urgencia: group === "critica"
            ? "Crítica"
            : group === "importante"
            ? "Importante"
            : group === "media"
            ? "Media"
            : group === "operativa"
            ? "Operativa"
            : "Unknown",
          _group: group,
          encargado: data.encargado || null,
        };

        setLog(mappedLog);
      } catch (err) {
        if (err?. name === "CanceledError") return;
        console.error("Error fetching log:", err);
        setError(err?. message || "No se pudo cargar el log");
      } finally {
        setLoading(false);
      }
    };

    fetchLog();

    return () => controller.abort();
  }, [id, logFromState]);

  // Estado de carga
  if (loading) {
    return (
      <div className="min-h-screen bg-background">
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
                  <Skeleton className="h-6 w-24" />
                </div>
              </div>
            </div>
          </div>
        </header>
        <div className="container mx-auto px-6 py-6 space-y-6">
          <Card className="border-gray-200">
            <CardContent className="pt-6">
              <div className="flex flex-wrap items-center gap-6">
                <Skeleton className="h-8 w-24" />
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-5 w-28" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-gray-200">
            <CardHeader>
              <Skeleton className="h-6 w-40" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-40 w-full" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (error || !log) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-white sticky top-0 z-10">
          <div className="container mx-auto px-6 py-3">
            <div className="flex items-center justify-between">
              <Button variant="outline" onClick={() => navigate(-1)}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Regresar
              </Button>
            </div>
          </div>
        </header>
        <div className="container mx-auto px-6 py-6">
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  const metricGroup = getMetricGroup(log.metric_name);
  const nivelLabel = METRIC_GROUP_LABELS[metricGroup] || "Sin nivel";
  const nivelClass =
    levelStyles[metricGroup] ||
    "bg-gray-100 text-gray-700 border-gray-200";

  const info = `
ID del Log: ${log.id}
Métrica: ${prettyMetricName(log.metric_name)}
Valor: ${log.value}
Evento: ${log.event_type}
Servidor: ${log.server_name}
Cliente: ${log.client_name}
Descripción: ${log.description || "Sin información disponible"}
`.trim();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-white sticky top-0 z-10">
        <div className="container mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            
            {/* Botón regresar + título */}
            <div className="flex items-center gap-4">
              <Button variant="outline" size="sm" onClick={() => navigate(-1)}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Regresar
              </Button>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Activity className="w-5 h-5 text-blue-600" />
                </div>
                <h1 className="text-lg font-semibold">
                  LOG-{String(log.id).padStart(2, "0")}
                </h1>
              </div>
            </div>

            <div
              onClick={() => setShowHistory(true)}
              className="cursor-pointer"
            >
              <HistoryIcon
                width={26}
                height={26}
                className="text-blue-600 hover:opacity-75"
              />
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-6 space-y-6">
        {/* Metadata Card */}
        <Card className="border-gray-200">
          <CardContent className="pt-6">
            <div className="flex flex-wrap items-center gap-6">
              <Badge
                variant="outline"
                className={`${nivelClass} border px-3 py-1 font-medium inline-flex items-center gap-2`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${getGroupDotClasses(
                    metricGroup
                  )}`}
                ></span>
                {nivelLabel}
              </Badge>

              <div className="flex items-center gap-2 text-gray-600">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span className="text-sm">{log.fecha}</span>
              </div>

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
        <AnomalyAnalysis 
          logId={log.id} 
          externalAnalysis={selectedAnalysis} 
        />
      </div>

      {/* Panel lateral del historial */}
      <AnalysisHistory
        open={showHistory}
        onOpenChange={setShowHistory}
        logId={log.id}
        onSelectHistory={(analysis) => {
          setSelectedAnalysis(analysis);
          setShowHistory(false);
        }}
      />
    </div>
  );
};

export default LogDetail;
