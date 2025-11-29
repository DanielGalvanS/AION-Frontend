import React, { useEffect, useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { api } from "@/lib/apiClient";
import { Clock } from "lucide-react";

const AnalysisHistory = ({ open, onOpenChange, logId, onSelectHistory }) => {
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    if (!open) return;

    const load = async () => {
      try {
        setLoading(true);
        const { data } = await api.get(`/api/analysis/history/${logId}`);
        setHistory(data.history || []);
      } catch (err) {
        console.error("Error cargando historial:", err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [open, logId]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-96 p-5">
        <SheetHeader>
          <SheetTitle className="text-lg font-semibold text-gray-800">
            Historial de Análisis
          </SheetTitle>
        </SheetHeader>

        <div className="mt-4 space-y-4">
          {loading && <p>Cargando historial...</p>}

          {!loading && history.length === 0 && (
            <p className="text-gray-500 text-sm">Aún no hay análisis guardados.</p>
          )}

          {!loading &&
            history.map((item) => {
              const summary = item.result_summary || "Análisis sin resumen";
              const date = new Date(item.created_at).toLocaleString();

              return (
                <div
                  key={item.id}
                  onClick={() => {
                    onSelectHistory(item.details.fullResult);
                    onOpenChange(false);
                  }}
                  className="cursor-pointer border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition"
                >
                  <p className="font-semibold text-gray-800">{summary}</p>

                  <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                    <Clock className="w-3 h-3" />
                    <span>{date}</span>
                  </div>

                  <p className="text-xs text-gray-600 mt-1">
                    {item.user_name}
                  </p>
                </div>
              );
            })}
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default AnalysisHistory;
