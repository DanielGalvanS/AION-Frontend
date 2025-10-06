import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter, SheetTrigger } from "@/components/ui/sheet";

const MOCK_SERVERS = [
  { id: "s1", name: "api-prod-1", env: "prod", ownerId: "u2" },
  { id: "s2", name: "api-prod-2", env: "prod", ownerId: "u4" },
  { id: "s3", name: "jobs-stg-1", env: "stg", ownerId: null },
  { id: "s4", name: "web-dev-1", env: "dev", ownerId: "u1" },
];

const MOCK_USERS = [
  { id: "u1", name: "Ana López" },
  { id: "u2", name: "Carlos Pérez" },
  { id: "u3", name: "María García" },
  { id: "u4", name: "Luis Hernández" },
];

export default function ServersTab() {
  const [query, setQuery] = useState("");
  const [env, setEnv] = useState("all");
  const [selected, setSelected] = useState({});
  const [openAssign, setOpenAssign] = useState(false);
  const [assignee, setAssignee] = useState("u1");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MOCK_SERVERS.filter((s) => {
      const matchesQuery = q.length === 0 || s.name.toLowerCase().includes(q);
      const matchesEnv = env === "all" || s.env === env;
      return matchesQuery && matchesEnv;
    });
  }, [query, env]);

  const selectedIds = useMemo(() => Object.keys(selected).filter((k) => selected[k]), [selected]);

  function toggle(id) {
    setSelected((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 gap-2">
          <Input placeholder="Buscar servidor" value={query} onChange={(e) => setQuery(e.target.value)} className="bg-[#3d3556] border-gray-600 text-white placeholder:text-gray-400" />
          <Select value={env} onValueChange={setEnv}>
            <SelectTrigger className="min-w-32 bg-[#3d3556] border-gray-600 text-white"><SelectValue placeholder="Entorno" /></SelectTrigger>
            <SelectContent className="bg-[#3d3556] border-gray-600">
              <SelectItem value="all" className="text-white focus:bg-[#4d4566]">Todos</SelectItem>
              <SelectItem value="prod" className="text-white focus:bg-[#4d4566]">Prod</SelectItem>
              <SelectItem value="stg" className="text-white focus:bg-[#4d4566]">Stg</SelectItem>
              <SelectItem value="dev" className="text-white focus:bg-[#4d4566]">Dev</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Sheet open={openAssign} onOpenChange={setOpenAssign}>
          <SheetTrigger asChild>
            <Button variant="default" disabled={selectedIds.length === 0}>Asignar responsables ({selectedIds.length})</Button>
          </SheetTrigger>
          <SheetContent className="bg-[var(--panel)] border-gray-600 text-white">
            <SheetHeader>
              <SheetTitle className="text-white">Asignación múltiple</SheetTitle>
            </SheetHeader>
            <div className="p-4 pt-0 space-y-3">
              <p className="text-sm">Selecciona el responsable para {selectedIds.length} servidores.</p>
              <Select value={assignee} onValueChange={setAssignee}>
                <SelectTrigger className="w-full bg-[#3d3556] border-gray-600 text-white"><SelectValue placeholder="Responsable" /></SelectTrigger>
                <SelectContent className="bg-[#3d3556] border-gray-600">
                  {MOCK_USERS.map((u) => (
                    <SelectItem key={u.id} value={u.id} className="text-white focus:bg-[#4d4566]">{u.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <SheetFooter>
              <Button>Asignar</Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>

      <div className="rounded-lg border border-gray-600 overflow-hidden bg-[var(--panel)]">
        <Table>
          <TableHeader className="bg-[var(--panel-header)]">
            <TableRow className="border-b border-gray-600 hover:bg-transparent">
              <TableHead className="text-gray-300 font-semibold"></TableHead>
              <TableHead className="text-gray-300 font-semibold">Servidor</TableHead>
              <TableHead className="text-gray-300 font-semibold">Entorno</TableHead>
              <TableHead className="text-gray-300 font-semibold">Responsable</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((s) => {
              const owner = MOCK_USERS.find((u) => u.id === s.ownerId)?.name ?? "Sin asignar";
              return (
                <TableRow key={s.id} className="border-b border-gray-700 hover:bg-[var(--panel-hover)] transition-colors">
                  <TableCell>
                  <input type="checkbox" checked={!!selected[s.id]} onChange={() => toggle(s.id)} className="accent-[var(--primary)]" />
                  </TableCell>
                  <TableCell className="font-medium text-white">{s.name}</TableCell>
                <TableCell className="text-gray-100">{s.env.toUpperCase()}</TableCell>
                <TableCell className="text-gray-100">{owner}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}


