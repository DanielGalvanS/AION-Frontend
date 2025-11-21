import { useJiraSites } from '@/lib/JiraSitesContext'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, Globe, Loader2 } from "lucide-react"

/**
 * Dropdown selector de sitios de Jira
 * Permite al usuario cambiar entre múltiples sitios de Atlassian conectados
 */
export function JiraSiteSelector({ showAddButton = false, onAddSite }) {
  const { sites, selectedSite, loading, selectSite } = useJiraSites()

  if (loading) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg bg-white">
        <Loader2 className="w-4 h-4 animate-spin text-gray-500" />
        <span className="text-sm text-gray-500">Cargando sitios...</span>
      </div>
    )
  }

  if (sites.length === 0) {
    return (
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg bg-gray-50">
          <Globe className="w-4 h-4 text-gray-400" />
          <span className="text-sm text-gray-600">No hay sitios conectados</span>
        </div>
        {showAddButton && onAddSite && (
          <Button
            size="sm"
            variant="outline"
            onClick={onAddSite}
            className="gap-2"
          >
            <Plus className="w-4 h-4" />
            Conectar Jira
          </Button>
        )}
      </div>
    )
  }

  // Si solo hay 1 sitio, no mostrar dropdown
  if (sites.length === 1) {
    const site = sites[0]
    return (
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2 px-3 py-2 border border-gray-200 rounded-lg bg-white">
          <Globe className="w-4 h-4 text-blue-600" />
          <span className="text-sm font-medium text-gray-900">{site.name}</span>
          {site.isDefault && (
            <Badge variant="secondary" className="text-xs">Default</Badge>
          )}
        </div>
        {showAddButton && onAddSite && (
          <Button
            size="sm"
            variant="outline"
            onClick={onAddSite}
            className="gap-2"
          >
            <Plus className="w-4 h-4" />
            Agregar
          </Button>
        )}
      </div>
    )
  }

  // Múltiples sitios: mostrar dropdown
  return (
    <div className="flex items-center gap-2">
      <Select
        value={selectedSite?.id}
        onValueChange={(value) => selectSite(value)}
      >
        <SelectTrigger className="w-[280px] bg-white">
          <SelectValue placeholder="Selecciona un sitio de Jira">
            {selectedSite && (
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-blue-600" />
                <span>{selectedSite.name}</span>
                {selectedSite.isDefault && (
                  <Badge variant="secondary" className="text-xs ml-1">Default</Badge>
                )}
              </div>
            )}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {sites.map((site) => (
            <SelectItem key={site.id} value={site.id}>
              <div className="flex items-center gap-2">
                <span>{site.name}</span>
                {site.isDefault && (
                  <Badge variant="secondary" className="text-xs">Default</Badge>
                )}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {showAddButton && onAddSite && (
        <Button
          size="sm"
          variant="outline"
          onClick={onAddSite}
          className="gap-2"
        >
          <Plus className="w-4 h-4" />
          Agregar
        </Button>
      )}
    </div>
  )
}
