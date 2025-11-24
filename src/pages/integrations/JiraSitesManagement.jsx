import { useState, useEffect } from 'react'
import { useJiraSites } from '@/lib/JiraSitesContext'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Globe,
  Plus,
  Star,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  RefreshCw,
  Trash2,
  TestTube,
  ArrowLeft
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { jiraSitesService } from '@/services/jiraSitesService'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'

export default function JiraSitesManagement() {
  const navigate = useNavigate()
  const { sites, loading, fetchSites, connectNewSite, disconnectSite, setDefaultSite } = useJiraSites()

  const [testingStates, setTestingStates] = useState({})
  const [deleteDialog, setDeleteDialog] = useState({ open: false, site: null })
  const [connectingNew, setConnectingNew] = useState(false)
  const [isSettingDefault, setIsSettingDefault] = useState(false)

  useEffect(() => {
    fetchSites()
  }, [])

  // Handle OAuth callback - redirect completo
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search)

    if (urlParams.get('jira') === 'success') {
      const sitesCount = urlParams.get('sites') || '1'
      alert(`✅ ${sitesCount} sitio(s) de Jira conectado(s) exitosamente`)
      window.history.replaceState({}, '', '/integrations/jira-sites')

      // Esperar un momento antes de recargar sitios para evitar race condition
      setTimeout(() => {
        fetchSites()
      }, 1000)
    }

    if (urlParams.get('jira') === 'error') {
      const errorMsg = urlParams.get('message') || 'Error desconocido'
      alert(`❌ Error al conectar Jira: ${errorMsg}`)
      window.history.replaceState({}, '', '/integrations/jira-sites')
    }
  }, [])

  const handleConnectNewSite = async () => {
    try {
      setConnectingNew(true)
      await connectNewSite()
    } catch (error) {
      console.error('Error connecting site:', error)
      alert('Error al conectar sitio: ' + error.message)
    } finally {
      setConnectingNew(false)
    }
  }

  const handleTestConnection = async (siteId, siteName) => {
    try {
      setTestingStates(prev => ({ ...prev, [siteId]: 'loading' }))
      const result = await jiraSitesService.testSiteConnection(siteId)

      if (result.connected) {
        setTestingStates(prev => ({ ...prev, [siteId]: 'success' }))
        setTimeout(() => {
          setTestingStates(prev => ({ ...prev, [siteId]: null }))
        }, 3000)
      } else {
        setTestingStates(prev => ({ ...prev, [siteId]: 'error' }))
      }
    } catch (error) {
      console.error('Error testing connection:', error)
      setTestingStates(prev => ({ ...prev, [siteId]: 'error' }))
    }
  }

  const handleSetDefault = async (siteId, siteName) => {
    // Prevenir múltiples clics simultáneos
    if (isSettingDefault) return

    try {
      setIsSettingDefault(true)
      await setDefaultSite(siteId)
    } catch (error) {
      console.error('Error setting default site:', error)
      alert('Error al marcar como predeterminado')
    } finally {
      setIsSettingDefault(false)
    }
  }

  const handleDisconnect = async () => {
    const { site } = deleteDialog
    if (!site) return

    try {
      await disconnectSite(site.id)
      setDeleteDialog({ open: false, site: null })
    } catch (error) {
      console.error('Error disconnecting site:', error)
      alert('Error al desconectar sitio: ' + error.message)
    }
  }

  const getTestIcon = (testState) => {
    if (testState === 'loading') return <Loader2 className="w-4 h-4 animate-spin" />
    if (testState === 'success') return <CheckCircle2 className="w-4 h-4 text-green-600" />
    if (testState === 'error') return <XCircle className="w-4 h-4 text-red-600" />
    return <TestTube className="w-4 h-4" />
  }

  if (loading && sites.length === 0) {
    return (
      <div className="h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          <p className="text-sm text-gray-600">Cargando sitios de Jira...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-white flex-shrink-0">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/integrations')}
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-gray-600" />
                <h1 className="text-lg font-semibold text-gray-900">Sitios de Jira</h1>
              </div>
              <Badge variant="secondary" className="text-xs">
                {sites.length}
              </Badge>
            </div>
            <Button
              size="sm"
              onClick={handleConnectNewSite}
              disabled={connectingNew}
              className="gap-2 bg-blue-600 hover:bg-blue-700"
            >
              {connectingNew ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Conectando...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Conectar Sitio
                </>
              )}
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="container mx-auto px-6 py-8">

          {/* Empty State */}
          {sites.length === 0 && (
            <Card className="border-dashed border-2 border-gray-300">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <div className="w-16 h-16 bg-blue-50 rounded-xl flex items-center justify-center mb-4">
                  <Globe className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  No hay sitios de Jira conectados
                </h3>
                <p className="text-sm text-gray-600 text-center mb-6 max-w-md">
                  Conecta tu primera organización de Atlassian para comenzar a sincronizar
                  proyectos y tareas con AION
                </p>
                <Button
                  onClick={handleConnectNewSite}
                  disabled={connectingNew}
                  className="gap-2 bg-blue-600 hover:bg-blue-700"
                >
                  {connectingNew ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Conectando...
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      Conectar Primer Sitio
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Sites List */}
          {sites.length > 0 && (
            <div className="space-y-3">
              {sites.map((site) => {
                const testState = testingStates[site.id]
                const isActive = site.status === 'active'

                return (
                  <Card key={site.id} className="border-gray-200 hover:shadow-md transition-shadow">
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between">
                        {/* Left: Site Info */}
                        <div className="flex items-start gap-4 flex-1 min-w-0">
                          <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                            <Globe className="w-5 h-5 text-blue-600" />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold text-gray-900 truncate">
                                {site.name}
                              </h3>
                            </div>

                            <p className="text-sm text-gray-600 truncate mb-2">
                              {site.url}
                            </p>

                            <div className="flex items-center gap-3">
                              {isActive ? (
                                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-emerald-200 bg-emerald-50/50">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                  <span className="text-xs font-medium text-emerald-700">Conectado</span>
                                </div>
                              ) : (
                                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-red-200 bg-red-50">
                                  <AlertCircle className="w-3.5 h-3.5 text-red-600" />
                                  <span className="text-xs font-medium text-red-700">Desconectado</span>
                                </div>
                              )}

                              {site.cloudId && (
                                <span className="text-xs text-gray-500">
                                  ID: {site.cloudId.slice(0, 8)}...
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Right: Actions */}
                        <div className="flex items-center gap-2 ml-4">
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleSetDefault(site.id, site.name)}
                                  disabled={isSettingDefault}
                                  className="h-8 w-8 p-0"
                                >
                                  <Star
                                    className={`w-4 h-4 transition-colors ${
                                      site.isDefault
                                        ? 'text-amber-500 fill-amber-500'
                                        : 'text-gray-400 hover:text-amber-400'
                                    }`}
                                  />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>{site.isDefault ? 'Sitio predeterminado' : 'Marcar como predeterminado'}</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>

                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleTestConnection(site.id, site.name)}
                                  disabled={testState === 'loading'}
                                  className="h-8 w-8 p-0"
                                >
                                  {getTestIcon(testState)}
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Probar conexión</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>

                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setDeleteDialog({ open: true, site })}
                                  className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Desconectar sitio</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                      </div>

                      {/* Error Message - Solo mostrar si el sitio está realmente desconectado */}
                      {site.errorMessage && site.status === 'inactive' && (
                        <div className="mt-3 text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2 rounded-lg flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                          <span>{site.errorMessage}</span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}

          {/* Info Card */}
          {sites.length > 0 && (
            <Card className="mt-6 bg-blue-50 border-blue-200">
              <CardContent className="py-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <AlertCircle className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-blue-900 mb-1">
                      Múltiples Sitios
                    </p>
                    <p className="text-sm text-blue-800">
                      Puedes conectar múltiples organizaciones de Atlassian y cambiar entre ellas
                      fácilmente desde la página de "Mis Tareas". El sitio marcado como predeterminado
                      se seleccionará automáticamente al iniciar sesión.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ open, site: null })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-lg font-semibold">
              ¿Desconectar sitio de Jira?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-gray-600">
              Estás a punto de desconectar <strong className="text-gray-900">{deleteDialog.site?.name}</strong>.
              Ya no podrás acceder a los proyectos y tareas de este sitio desde AION.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {deleteDialog.site?.isDefault && (
            <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-amber-900 mb-1">
                  Sitio predeterminado
                </p>
                <p className="text-sm text-amber-800">
                  Este es tu sitio predeterminado. Si lo desconectas, otro sitio
                  será marcado como predeterminado automáticamente.
                </p>
              </div>
            </div>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDisconnect}
              className="bg-red-600 hover:bg-red-700"
            >
              Desconectar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
