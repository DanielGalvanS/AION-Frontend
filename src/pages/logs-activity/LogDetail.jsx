import React from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

const LogDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const log = location.state?.log;

  return (
    <div className="p-8 space-y-6 bg-[#2F2E41] min-h-screen text-white">
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="rounded-md border border-gray-600 px-3 h-9 text-white hover:bg-[#4d4566]"
        >
          ← Regresar
        </button>
        <h1 className="text-lg font-semibold">Detalle del Log {id}</h1>
        <div />
      </div>

      <div className="rounded-lg border border-gray-600 bg-[#38364E] p-6">
        {log ? (
          <div className="space-y-3">
            <div>
              <span className="text-gray-400">ID:</span> <span className="font-medium">{log.id}</span>
            </div>
            <div>
              <span className="text-gray-400">Registro:</span> <span className="font-medium text-gray-100">{log.registro}</span>
            </div>
            <div>
              <span className="text-gray-400">Fecha:</span> <span className="font-medium">{log.fecha}</span>
            </div>
            <div>
              <span className="text-gray-400">Urgencia:</span> <span className="font-medium">{log.urgencia}</span>
            </div>
            <div>
              <span className="text-gray-400">Encargado:</span> <span className="font-medium">{log.encargado || "Sin Asignar"}</span>
            </div>
          </div>
        ) : (
          <div className="text-gray-300">No se encontraron datos del log. Intenta regresar a la lista.</div>
        )}
      </div>
    </div>
  );
};

export default LogDetail;


