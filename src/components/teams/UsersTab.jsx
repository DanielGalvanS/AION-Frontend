import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter, SheetTrigger } from "@/components/ui/sheet";

const MOCK_USERS = [
  { id: "u1", name: "Ana López", email: "ana@example.com", phone: "+52 55 1234 5678", role: "Administrador", status: "Activo", createdAt: "2025-08-01", servers: 6 },
  { id: "u2", name: "Carlos Pérez", email: "carlos@example.com", phone: "+52 81 2222 3333", role: "Operador", status: "Activo", createdAt: "2025-08-12", servers: 2 },
  { id: "u3", name: "María García", email: "maria@example.com", phone: "+52 33 8888 9999", role: "Supervisor", status: "Inactivo", createdAt: "2025-09-03", servers: 0 },
  { id: "u4", name: "Luis Hernández", email: "luis@example.com", phone: "+52 222 444 5566", role: "Operador", status: "Activo", createdAt: "2025-09-18", servers: 5 },
];

export default function UsersTab() {
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("all");
  const [status, setStatus] = useState("all");
  const [openSheet, setOpenSheet] = useState(false);
  const [activeUser, setActiveUser] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MOCK_USERS.filter((u) => {
      const matchesQuery = q.length === 0 || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      const matchesRole = role === "all" || u.role.toLowerCase() === role;
      const matchesStatus = status === "all" || u.status.toLowerCase() === status;
      return matchesQuery && matchesRole && matchesStatus;
    });
  }, [query, role, status]);

  function openUser(user) {
    setActiveUser(user);
    setOpenSheet(true);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 gap-2">
          <Input placeholder="Buscar por nombre o email" value={query} onChange={(e) => setQuery(e.target.value)} className="bg-[var(--panel)] border-gray-600 text-white placeholder:text-gray-400" />
          <Select value={role} onValueChange={setRole}>
            <SelectTrigger className="min-w-40 bg-[var(--panel)] border-gray-600 text-white"><SelectValue placeholder="Rol" /></SelectTrigger>
            <SelectContent className="bg-[var(--panel)] border-gray-600">
              <SelectItem value="all" className="text-white focus:bg-[var(--panel-hover)]">Todos los roles</SelectItem>
              <SelectItem value="administrador" className="text-white focus:bg-[var(--panel-hover)]">Administrador</SelectItem>
              <SelectItem value="supervisor" className="text-white focus:bg-[var(--panel-hover)]">Supervisor</SelectItem>
              <SelectItem value="operador" className="text-white focus:bg-[var(--panel-hover)]">Operador</SelectItem>
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="min-w-36 bg-[var(--panel)] border-gray-600 text-white"><SelectValue placeholder="Estado" /></SelectTrigger>
            <SelectContent className="bg-[var(--panel)] border-gray-600">
              <SelectItem value="all" className="text-white focus:bg-[var(--panel-hover)]">Todos</SelectItem>
              <SelectItem value="activo" className="text-white focus:bg-[var(--panel-hover)]">Activo</SelectItem>
              <SelectItem value="inactivo" className="text-white focus:bg-[var(--panel-hover)]">Inactivo</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Sheet open={openSheet} onOpenChange={setOpenSheet}>
          <SheetTrigger asChild>
            <Button onClick={() => { setActiveUser(null); }}>Nuevo usuario</Button>
          </SheetTrigger>
          <SheetContent className="bg-[var(--panel)] border-gray-600 text-white">
            <SheetHeader>
              <SheetTitle className="text-white">{activeUser ? "Editar usuario" : "Crear usuario"}</SheetTitle>
            </SheetHeader>
            <div className="p-4 pt-0 space-y-3">
              <Input placeholder="Nombre" defaultValue={activeUser?.name ?? ""} className="bg-[var(--panel)] border-gray-600 text-white placeholder:text-gray-400" />
              <Input placeholder="Email" type="email" defaultValue={activeUser?.email ?? ""} className="bg-[var(--panel)] border-gray-600 text-white placeholder:text-gray-400" />
              <Input placeholder="Teléfono" defaultValue={activeUser?.phone ?? ""} className="bg-[var(--panel)] border-gray-600 text-white placeholder:text-gray-400" />
              <Select defaultValue={(activeUser?.role ?? "operador").toLowerCase()}>
                <SelectTrigger className="w-full bg-[var(--panel)] border-gray-600 text-white"><SelectValue placeholder="Rol" /></SelectTrigger>
                <SelectContent className="bg-[var(--panel)] border-gray-600">
                  <SelectItem value="administrador" className="text-white focus:bg-[var(--panel-hover)]">Administrador</SelectItem>
                  <SelectItem value="supervisor" className="text-white focus:bg-[var(--panel-hover)]">Supervisor</SelectItem>
                  <SelectItem value="operador" className="text-white focus:bg-[var(--panel-hover)]">Operador</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <SheetFooter>
              <div className="flex gap-2">
                {activeUser && (
                  <Button variant="destructive">Desactivar</Button>
                )}
                <Button>Guardar</Button>
              </div>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>

      <div className="rounded-lg border border-gray-600 overflow-hidden bg-[var(--panel)]">
        <Table>
          <TableHeader className="bg-[var(--panel-header)]">
            <TableRow className="border-b border-gray-600 hover:bg-transparent">
              <TableHead className="text-gray-300 font-semibold">Nombre</TableHead>
              <TableHead className="text-gray-300 font-semibold">Email</TableHead>
              <TableHead className="text-gray-300 font-semibold">Teléfono</TableHead>
              <TableHead className="text-gray-300 font-semibold">Rol</TableHead>
              <TableHead className="text-gray-300 font-semibold">Estado</TableHead>
              <TableHead className="text-gray-300 font-semibold">Creado</TableHead>
              <TableHead className="text-gray-300 font-semibold">Servidores</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((u) => (
              <TableRow key={u.id} className="border-b border-gray-700 hover:bg-[var(--panel-hover)] transition-colors">
                <TableCell className="font-medium text-white">{u.name}</TableCell>
                <TableCell className="text-gray-100">{u.email}</TableCell>
                <TableCell className="text-gray-100">{u.phone}</TableCell>
                <TableCell className="text-gray-100">{u.role}</TableCell>
                <TableCell className="text-gray-100">{u.status}</TableCell>
                <TableCell className="text-gray-100">{u.createdAt}</TableCell>
                <TableCell className="text-gray-100">{u.servers}</TableCell>
                <TableCell>
                  <div className="flex gap-2 justify-end">
                    <Button variant="outline" size="sm" className="border-gray-600 text-white bg-[var(--panel)] hover:bg-[var(--ring)]" onClick={() => openUser(u)}>Ver</Button>
                    <Button variant="ghost" size="sm" className="text-white hover:bg-[var(--panel-hover)]" onClick={() => openUser(u)}>Editar</Button>
                    <Button variant="destructive" size="sm">Eliminar</Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}


