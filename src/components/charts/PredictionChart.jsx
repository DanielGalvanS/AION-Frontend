import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  ReferenceArea,
  CartesianGrid,
} from "recharts"

const COLORS = {
  chartBg: "#41405A",
  ticks: "#D1CFDF",
}

// Datos de ejemplo
const sampleData = [
  { time: "08:00", historico: 20, prediccion: null, anomalia: null },
  { time: "09:00", historico: 25, prediccion: null, anomalia: null },
  { time: "10:00", historico: 30, prediccion: null, anomalia: null },
  { time: "11:00", historico: 28, prediccion: 30, anomalia: null },
  { time: "12:00", historico: null, prediccion: 40, anomalia: null },
  { time: "13:00", historico: null, prediccion: 55, anomalia: 55 },
  { time: "14:00", historico: null, prediccion: 50, anomalia: 45 },
  { time: "15:00", historico: null, prediccion: null, anomalia: 35 },
]

export default function PredictionChart({ data = sampleData }) {
  return (
    <div className="h-[380px] bg-[#41405A] p-4 rounded-lg">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#ffffff22" />
          <XAxis 
            dataKey="time" 
            tick={{ fill: COLORS.ticks, fontSize: 12 }} 
            stroke={COLORS.ticks} 
          />
          <YAxis 
            tick={{ fill: COLORS.ticks, fontSize: 12 }} 
            stroke={COLORS.ticks} 
            domain={[0, 100]} 
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#2B2A3D",
              color: "white",
              borderRadius: "8px",
              border: "none",
            }}
          />

          {/* Zona de riesgo futura */}
          <ReferenceArea
            x1="12:00"
            x2="15:00"
            y1={50}
            y2={100}
            fill="#FF5D4D"
            fillOpacity={0.12}
            ifOverflow="extendDomain"
          />

          {/* Línea AHORA */}
          <ReferenceLine
            x="11:00"
            stroke="#79D3FF"
            strokeWidth={2}
            strokeDasharray="6 6"
            label={{ 
              value: "AHORA", 
              position: "top", 
              fill: "#79D3FF",
              fontSize: 12,
              fontWeight: "bold"
            }}
          />

          {/* Histórico - Línea azul sólida */}
          <Line
            type="monotone"
            dataKey="historico"
            stroke="#59B2FF"
            strokeWidth={3}
            dot={{ r: 4, fill: "#59B2FF", strokeWidth: 0 }}
            connectNulls={false}
          />

          {/* Predicción normal - Línea amarilla punteada */}
          <Line
            type="monotone"
            dataKey="prediccion"
            stroke="#FFC455"
            strokeWidth={3}
            strokeDasharray="8 4"
            dot={{ r: 4, fill: "#FFC455", strokeWidth: 0 }}
            connectNulls={false}
          />

          {/* Anomalías - Línea roja gruesa */}
          <Line
            type="monotone"
            dataKey="anomalia"
            stroke="#FF5D4D"
            strokeWidth={4}
            dot={{ r: 5, stroke: "#fff", strokeWidth: 2, fill: "#FF5D4D" }}
            connectNulls={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}