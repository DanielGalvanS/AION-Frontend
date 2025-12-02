"use client"

import React, { useMemo, useState } from "react"
import { PieChart, Pie, Sector, Tooltip, Label } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle } from "lucide-react"

export function SeverityPieSimple({ severityData, total }) {
  const [activeSeverity, setActiveSeverity] = useState(
    severityData[0]?.severity ?? "",
  )

  useEffect(() => {
    if (
      severityData.length > 0 &&
      ! severityData.some((item) => item.severity === activeSeverity)
    ) {
      setActiveSeverity(severityData[0].severity)
    }
  }, [severityData, activeSeverity])

  const activeIndex = useMemo(
    () => severityData.findIndex((item) => item.severity === activeSeverity),
    [activeSeverity, severityData],
  )

  return (
    <Card className="border-gray-200">
      <CardHeader className="pb-3 flex flex-row items-start justify-between gap-2">
        <div>
          <CardTitle className="text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600" />
            Registros por criticidad
          </CardTitle>
          <CardDescription className="text-xs">
            Reparto de registros entre Críticos, Importantes, Medias y Operativas (por métrica)
          </CardDescription>
        </div>

        <div className="ml-auto flex gap-1 flex-wrap justify-end">
          {severityData.map((item) => (
            <button
              key={item.severity}
              type="button"
              onClick={() => setActiveSeverity(item.severity)}
              className={[
                "px-2 py-1 rounded-full text-[10px] border",
                activeSeverity === item.severity
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white text-slate-600 border-slate-200",
              ].join(" ")}
            >
              {item.severity}
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent className="pt-2 pb-3 px-3">
        {!total || !severityData.length ? (
          <p className="text-xs text-gray-500">No hay datos para mostrar</p>
        ) : (
          <div className="w-full h-48 flex items-center justify-center">
            <PieChart width={260} height={180}>
              <Tooltip
                formatter={(value, name) => {
                  const v = Number(value || 0)
                  const pct = total ? ((v / total) * 100).toFixed(1) : "0.0"
                  return [`${v} (${pct}%)`, name]
                }}
              />
              <Pie
                data={severityData}
                dataKey="count"
                nameKey="severity"
                innerRadius={50}
                outerRadius={70}
                strokeWidth={5}
                activeIndex={activeIndex}
                activeShape={(props) => {
                  const outerRadius = props.outerRadius || 0
                  return (
                    <g>
                      <Sector {...props} outerRadius={outerRadius + 6} />
                      <Sector
                        {...props}
                        outerRadius={outerRadius + 14}
                        innerRadius={outerRadius + 8}
                      />
                    </g>
                  )
                }}
              >
                <Label
                  content={({ viewBox }) => {
                    if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                      const active = severityData[activeIndex]
                      if (!active) return null
                      const pct = total
                        ? ((active.count / total) * 100).toFixed(1)
                        : "0.0"

                      return (
                        <text
                          x={viewBox.cx}
                          y={viewBox.cy}
                          textAnchor="middle"
                          dominantBaseline="middle"
                        >
                          <tspan
                            x={viewBox.cx}
                            y={viewBox.cy}
                            className="fill-foreground text-xl font-bold"
                          >
                            {active.count.toLocaleString()}
                          </tspan>
                          <tspan
                            x={viewBox.cx}
                            y={(viewBox.cy || 0) + 16}
                            className="fill-muted-foreground text-[11px]"
                          >
                            {active.severity} • {pct}%
                          </tspan>
                        </text>
                      )
                    }
                    return null
                  }}
                />
              </Pie>
            </PieChart>
          </div>
        )}
      </CardContent>
    </Card>
  )
}