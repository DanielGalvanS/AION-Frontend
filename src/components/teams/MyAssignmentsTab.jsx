import { useMemo, useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";

const MOCK_MY_ASSIGNMENTS = [
  { id: "s1", name: "api-prod-1", env: "prod", incidents: 3 },
  { id: "s3", name: "jobs-stg-1", env: "stg", incidents: 0 },
  { id: "s5", name: "web-prod-3", env: "prod", incidents: 1 },
];

export default function MyAssignmentsTab() {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MOCK_MY_ASSIGNMENTS.filter((s) => q.length === 0 || s.name.toLowerCase().includes(q));
  }, [query]);

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Input placeholder="Buscar en mis asignaciones" value={query} onChange={(e) => setQuery(e.target.value)} className="bg-[#3d3556] border-gray-600 text-white placeholder:text-gray-400" />
      </div>

      <div className="text-sm text-gray-300">Presencia: En línea</div>

      <div className="rounded-lg border border-gray-600 overflow-hidden bg-[var(--panel)]">
        <Table>
          <TableHeader className="bg-[var(--panel-header)]">
            <TableRow className="border-b border-gray-600 hover:bg-transparent">
              <TableHead className="text-gray-300 font-semibold">Servidor</TableHead>
              <TableHead className="text-gray-300 font-semibold">Entorno</TableHead>
              <TableHead className="text-gray-300 font-semibold">Incidentes abiertos</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((s) => (
              <TableRow key={s.id} className="border-b border-gray-700 hover:bg-[var(--panel-hover)] transition-colors">
                <TableCell className="font-medium text-white">{s.name}</TableCell>
                <TableCell className="text-gray-100">{s.env.toUpperCase()}</TableCell>
                <TableCell className="text-gray-100">{s.incidents}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}


