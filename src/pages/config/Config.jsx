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
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Settings, Mail, Search, Bell } from "lucide-react";

export default function Config() {
    const { storedEmail } = useEmail()

    return(
      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="border-b border-border bg-white sticky top-0 z-10">
          <div className="container mx-auto px-6 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  <h1 className="text-lg font-semibold">Configuración</h1>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg">
                  <Search className="w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search settings..."
                    className="bg-transparent border-none outline-none text-sm w-64"
                  />
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-6 py-6">
          <Card className="border-gray-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5" />
                Canales de Comunicación
              </CardTitle>
              <CardDescription>
                Gestiona tus canales de notificación y comunicación
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-gray-200 overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="border-gray-200 hover:bg-transparent bg-gray-50">
                      <TableHead className="text-gray-700 font-semibold text-xs">Canal</TableHead>
                      <TableHead className="text-gray-700 font-semibold text-xs">Estado</TableHead>
                      <TableHead className="text-gray-700 font-semibold text-xs">Contacto</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow className="border-gray-100 hover:bg-gray-50/50 transition-colors">
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                            <Mail className="w-5 h-5 text-blue-600" />
                          </div>
                          <span className="text-gray-900">Email</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-emerald-100 text-emerald-700 border-emerald-200">
                          Activo
                        </Badge>
                      </TableCell>
                      <TableCell className="text-gray-600">
                        {storedEmail}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
}
