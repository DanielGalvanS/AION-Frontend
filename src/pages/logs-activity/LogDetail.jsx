import React from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Calendar, User, FileText, ArrowLeft, Activity } from "lucide-react";
import { api } from "@/lib/apiClient";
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

  const [showHistory, setShowHistory] = React.useState(false);
  const [selectedAnalysis, setSelectedAnalysis] = React.useState(null);
  const [fullLogData, setFullLogData] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  // Cargar datos completos del log desde el backend
  React.useEffect(() => {
    const fetchLogDetails = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        
        // Intentar primero con el endpoint individual
        try {
          const response = await api.get(`/api/logs/${id}`);
          if (response.data) {
            console.log('✅ Datos del endpoint individual:', response.data);
            setFullLogData(response.data);
            setLoading(false);
            return;
          }
        } catch (err) {
          console.log('⚠️ Endpoint individual no disponible, buscando en lista...');
        }
        
        // Si falla, buscar en la lista completa
        const listResponse = await api.get('/api/logs', {
          params: {
            page: 1,
            limit: 1000,
          }
        });
        
        const logs = Array.isArray(listResponse.data) 
          ? listResponse.data 
          : Array.isArray(listResponse.data?.data) 
          ? listResponse.data.data 
          : [];
        
        console.log('📋 Total de logs en la lista:', logs.length);
        
        // Buscar el log por ID
        const foundLog = logs.find(l => 
          String(l.id) === String(id) || 
          String(l.uuid) === String(id) || 
          String(l._id) === String(id)
        );
        
        if (foundLog) {
          console.log('✅ Log encontrado en lista:', foundLog);
          setFullLogData(foundLog);
        } else {
          console.log('⚠️ Log no encontrado en lista, usando estado de navegación:', log);
          setFullLogData(log);
        }
        
      } catch (error) {
        console.error('❌ Error cargando detalles del log:', error);
        console.log('📦 Usando datos del estado de navegación:', log);
        setFullLogData(log);
      } finally {
        setLoading(false);
      }
    };

    fetchLogDetails();
  }, [id, log]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-white sticky top-0 z-10">
          <div className="container mx-auto px-6 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                <h1 className="text-lg font-semibold">Cargando...</h1>
              </div>
              <Button variant="outline" onClick={() => navigate(-1)}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Regresar
              </Button>
            </div>
          </div>
        </header>
        <div className="container mx-auto px-6 py-6">
          <p className="text-gray-600">Cargando información del log...</p>
        </div>
      </div>
    );
  }

  if (!log && !fullLogData) {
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

  // Usar datos completos del backend o los del estado de navegación
  const logData = fullLogData || log;
  
  // Debug: mostrar en consola qué datos tenemos
  console.log('🔍 Datos finales del log:', logData);
  console.log('🔍 Todas las propiedades:', Object.keys(logData));
  
  const metricGroup = getMetricGroup(logData.metric_name || logData.metric);
  const nivelLabel = METRIC_GROUP_LABELS[metricGroup] || "Sin nivel";
  const nivelClass =
    levelStyles[metricGroup] ||
    "bg-gray-100 text-gray-700 border-gray-200";

  // Función auxiliar para obtener valor o "No disponible"
  const getValue = (value) => {
    if (value === undefined || value === null || value === '') return "No disponible";
    return value;
  };

  // Construir la información del log con todos los campos disponibles
  const infoLines = [
    `ID del Log: ${getValue(logData.id || logData.uuid || logData._id)}`,
    `Métrica: ${prettyMetricName(logData.metric_name || logData.metric) || "No disponible"}`,
  ];

  // Solo agregar campos que tienen valores
  if (logData.value !== undefined && logData.value !== null && logData.value !== '') {
    infoLines.push(`Valor: ${logData.value}`);
  }
  
  if (logData.event_type) {
    infoLines.push(`Evento: ${logData.event_type}`);
  }
  
  if (logData.server_name) {
    infoLines.push(`Servidor: ${logData.server_name}`);
  }
  
  if (logData.client_name) {
    infoLines.push(`Cliente: ${logData.client_name}`);
  }
  
  const timestamp = logData.timestamp || logData.created_date || logData.created_at || logData.date;
  if (timestamp) {
    infoLines.push(`Timestamp: ${timestamp}`);
  }
  
  if (logData.status) {
    infoLines.push(`Estado: ${logData.status}`);
  }
  
  if (logData.anomaly !== undefined && logData.anomaly !== null) {
    infoLines.push(`Anomalía: ${logData.anomaly ? "Sí" : "No"}`);
  }
  
  const description = logData.registro || logData.description || logData.event_type;
  if (description && description !== "No disponible") {
    infoLines.push(`Descripción: ${description}`);
  }

  const info = infoLines.join('\n');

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
                  LOG-{String(logData.id || id).padStart(2, "0")}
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
                <span className="text-sm">{logData.fecha || logData.timestamp || "No disponible"}</span>
              </div>

              <div className="flex items-center gap-2 text-gray-600">
                <User className="w-4 h-4 text-gray-400" />
                <span className="text-sm">{logData.encargado || "Sin asignar"}</span>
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

        {/* IA Analyzer - SOLO para logs NO operacionales */}
        <AnomalyAnalysis 
          logId={logData.id || id} 
          externalAnalysis={selectedAnalysis}
          metricGroup={metricGroup}
          log={logData}
        />
      </div>

      {/* Panel lateral del historial */}
      <AnalysisHistory
        open={showHistory}
        onOpenChange={setShowHistory}
        logId={logData.id || id}
        onSelectHistory={(analysis) => {
          setSelectedAnalysis(analysis);
          setShowHistory(false);
        }}
      />
    </div>
  );
};

export default LogDetail;