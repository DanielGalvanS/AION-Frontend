import { React, useEffect, useState } from "react";
import { useEmail } from "@/lib/email-context";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const COLORS = {
  page: "#333245",
  panel: "#38364E",
  chartBg: "#41405A",
  ticks: "#D1CFDF",
  accent: "#635BFF",
}

export default function Config() {
    const { storedEmail } = useEmail()

    return(
      <div className="min-h-screen w-full p-6 text-white" style={{ backgroundColor: COLORS.page }}>
        <h1 className="text-2xl font-bold mb-4">Configuracion</h1>
        <div class="rounded-lg border border-gray-600 overflow-hidden bg-[#38364E]">
        <Table>
          <TableHeader className="bg-[#444269] sticky top-0 z-10">
          <TableRow className="border-b border-gray-600 hover:bg-transparent">
            <TableHead className="text-gray-300 font-semibold uppercase text-xs tracking-wide">Canales de comunicacion</TableHead>
            <TableHead className="text-gray-300 font-semibold uppercase text-xs tracking-wide">Estado</TableHead>
            <TableHead className="text-gray-300 font-semibold uppercase text-xs tracking-wide">Contacto</TableHead>
          </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow className="hover:bg-transparent">
              <TableCell>
                Email
              </TableCell>
              <TableCell>
                Activo
              </TableCell>
              <TableCell>
                {storedEmail}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
        </div>
      </div>
    )
}
