import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import {
  Download,
  FileText,
  FileSpreadsheet,
  FileImage,
  FileJson,
  Mail,
  Share2,
  Loader2,
  ChevronDown,
  Check
} from 'lucide-react'

/**
 * Opciones de exportación para reportes
 */
export function ExportOptions({ onExport, isExporting, disabled }) {
  const [showOptions, setShowOptions] = useState(false)
  const [selectedFormat, setSelectedFormat] = useState(null)
  const [exportSettings, setExportSettings] = useState({
    includeCharts: true,
    includeTables: true,
    includeRawData: false,
    highQuality: true
  })

  const formats = [
    {
      id: 'pdf',
      name: 'PDF',
      icon: FileText,
      description: 'Documento portable, ideal para compartir',
      color: 'text-red-500'
    },
    {
      id: 'excel',
      name: 'Excel',
      icon: FileSpreadsheet,
      description: 'Hoja de cálculo con datos editables',
      color: 'text-green-600'
    },
    {
      id: 'png',
      name: 'Imagen PNG',
      icon: FileImage,
      description: 'Captura del reporte como imagen',
      color: 'text-blue-500'
    },
    {
      id: 'json',
      name: 'JSON',
      icon: FileJson,
      description: 'Datos estructurados para desarrollo',
      color: 'text-amber-500'
    }
  ]

  const handleQuickExport = (format) => {
    onExport(format, exportSettings)
  }

  const handleExportWithOptions = () => {
    if (selectedFormat) {
      onExport(selectedFormat, exportSettings)
      setShowOptions(false)
    }
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button disabled={disabled || isExporting}>
            {isExporting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Exportando...
              </>
            ) : (
              <>
                <Download className="w-4 h-4 mr-2" />
                Exportar
                <ChevronDown className="w-4 h-4 ml-2" />
              </>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          {/* Exportación rápida */}
          {formats.map((format) => (
            <DropdownMenuItem
              key={format.id}
              onClick={() => handleQuickExport(format.id)}
              className="flex items-center gap-3"
            >
              <format.icon className={`w-4 h-4 ${format.color}`} />
              <div className="flex-1">
                <div className="font-medium text-sm">{format.name}</div>
                <div className="text-xs text-gray-500">{format.description}</div>
              </div>
            </DropdownMenuItem>
          ))}

          <DropdownMenuSeparator />

          {/* Opciones avanzadas */}
          <DropdownMenuItem
            onClick={() => setShowOptions(true)}
            className="flex items-center gap-3"
          >
            <Share2 className="w-4 h-4 text-purple-500" />
            <div className="flex-1">
              <div className="font-medium text-sm">Más opciones</div>
              <div className="text-xs text-gray-500">Configurar exportación</div>
            </div>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Dialog de opciones avanzadas */}
      <Dialog open={showOptions} onOpenChange={setShowOptions}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Opciones de Exportación</DialogTitle>
            <DialogDescription>
              Configura cómo quieres exportar tu reporte
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Selección de formato */}
            <div>
              <Label className="text-sm font-medium mb-3 block">
                Formato de exportación
              </Label>
              <div className="grid grid-cols-2 gap-2">
                {formats.map((format) => (
                  <div
                    key={format.id}
                    className={`
                      border rounded-lg p-3 cursor-pointer transition-all
                      ${selectedFormat === format.id
                        ? 'border-purple-400 bg-purple-50'
                        : 'hover:border-gray-300'
                      }
                    `}
                    onClick={() => setSelectedFormat(format.id)}
                  >
                    <div className="flex items-center gap-2">
                      <format.icon className={`w-4 h-4 ${format.color}`} />
                      <span className="font-medium text-sm">{format.name}</span>
                      {selectedFormat === format.id && (
                        <Check className="w-4 h-4 text-purple-600 ml-auto" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Opciones de contenido */}
            <div>
              <Label className="text-sm font-medium mb-3 block">
                Contenido a incluir
              </Label>
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="includeCharts"
                    checked={exportSettings.includeCharts}
                    onCheckedChange={(checked) =>
                      setExportSettings({ ...exportSettings, includeCharts: checked })
                    }
                  />
                  <label
                    htmlFor="includeCharts"
                    className="text-sm text-gray-700 cursor-pointer"
                  >
                    Incluir gráficos
                  </label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="includeTables"
                    checked={exportSettings.includeTables}
                    onCheckedChange={(checked) =>
                      setExportSettings({ ...exportSettings, includeTables: checked })
                    }
                  />
                  <label
                    htmlFor="includeTables"
                    className="text-sm text-gray-700 cursor-pointer"
                  >
                    Incluir tablas de datos
                  </label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="includeRawData"
                    checked={exportSettings.includeRawData}
                    onCheckedChange={(checked) =>
                      setExportSettings({ ...exportSettings, includeRawData: checked })
                    }
                  />
                  <label
                    htmlFor="includeRawData"
                    className="text-sm text-gray-700 cursor-pointer"
                  >
                    Incluir datos en bruto (solo Excel/JSON)
                  </label>
                </div>
              </div>
            </div>

            {/* Calidad */}
            {(selectedFormat === 'pdf' || selectedFormat === 'png') && (
              <div>
                <Label className="text-sm font-medium mb-3 block">
                  Calidad
                </Label>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="highQuality"
                    checked={exportSettings.highQuality}
                    onCheckedChange={(checked) =>
                      setExportSettings({ ...exportSettings, highQuality: checked })
                    }
                  />
                  <label
                    htmlFor="highQuality"
                    className="text-sm text-gray-700 cursor-pointer"
                  >
                    Alta resolución (puede tardar más)
                  </label>
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowOptions(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handleExportWithOptions}
              disabled={!selectedFormat}
              className="bg-purple-600 hover:bg-purple-700"
            >
              <Download className="w-4 h-4 mr-2" />
              Exportar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

/**
 * Botón de compartir por email
 */
export function ShareByEmail({ report, onShare }) {
  const [showDialog, setShowDialog] = useState(false)
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [isSending, setIsSending] = useState(false)

  const handleShare = async () => {
    if (!email) return
    setIsSending(true)
    try {
      await onShare({ email, message, reportId: report.id })
      setShowDialog(false)
      setEmail('')
      setMessage('')
    } finally {
      setIsSending(false)
    }
  }

  return (
    <>
      <Button variant="outline" onClick={() => setShowDialog(true)}>
        <Mail className="w-4 h-4 mr-2" />
        Compartir
      </Button>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Compartir Reporte</DialogTitle>
            <DialogDescription>
              Envía el reporte por correo electrónico
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="email">Correo electrónico</Label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="correo@ejemplo.com"
                className="w-full mt-1 px-3 py-2 border rounded-md"
              />
            </div>
            <div>
              <Label htmlFor="message">Mensaje (opcional)</Label>
              <textarea
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Añade un mensaje personalizado..."
                rows={3}
                className="w-full mt-1 px-3 py-2 border rounded-md resize-none"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>
              Cancelar
            </Button>
            <Button onClick={handleShare} disabled={!email || isSending}>
              {isSending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Enviando...
                </>
              ) : (
                <>
                  <Mail className="w-4 h-4 mr-2" />
                  Enviar
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default ExportOptions
