import { useState, useEffect } from 'react'
import { useJiraSites } from '@/lib/JiraSitesContext'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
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

  useEffect(() => {
    fetchSites()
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
    try {
      await setDefaultSite(siteId)
      // fetchSites is called automatically in the context
    } catch (error) {
      console.error('Error setting default site:', error)
      alert('Error al marcar como predeterminado')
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
        <div className="container mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/integrations')}
                className="gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Volver
              </Button>
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-blue-600" />
                <h1 className="text-lg font-semibold">Gestión de Sitios de Jira</h1>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={fetchSites}
                disabled={loading}
                className="gap-2"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                Actualizar
              </Button>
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
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="container mx-auto px-6 py-6">
          {/* Stats */}
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Sitios Conectados</h2>
                <p className="text-sm text-gray-600 mt-1">
                  Gestiona tus organizaciones de Atlassian conectadas
                </p>
              </div>
              <Badge variant="secondary" className="text-lg px-4 py-2">
                {sites.length} {sites.length === 1 ? 'sitio' : 'sitios'}
              </Badge>
            </div>
          </div>

          {/* Empty State */}
          {sites.length === 0 && (
            <Card className="border-dashed border-2">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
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
                  className="gap-2"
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

          {/* Sites Grid */}
          {sites.length > 0 && (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {sites.map((site) => {
                const testState = testingStates[site.id]

                return (
                  <Card key={site.id} className="relative hover:shadow-lg transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                            site.status === 'active' ? 'bg-green-100' : 'bg-red-100'
                          }`}>
                            <Globe className={`w-5 h-5 ${
                              site.status === 'active' ? 'text-green-600' : 'text-red-600'
                            }`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <CardTitle className="text-base truncate">
                              {site.name}
                            </CardTitle>
                            {site.isDefault && (
                              <Badge variant="secondary" className="mt-1 gap-1">
                                <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                                Predeterminado
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-4">
                      {/* URL */}
                      <div>
                        <p className="text-xs text-gray-500 mb-1">URL del sitio</p>
                        <p className="text-sm text-gray-900 truncate font-mono bg-gray-50 px-2 py-1 rounded">
                          {site.url}
                        </p>
                      </div>

                      {/* Meta Info */}
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-gray-500">Conectado</span>
                          <span className="text-gray-900">
                            {site.connectedAt
                              ? formatDistanceToNow(new Date(site.connectedAt), {
                                  addSuffix: true,
                                  locale: es
                                })
                              : 'Desconocido'}
                          </span>
                        </div>
                        {site.lastSync && (
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-gray-500">Última sync</span>
                            <span className="text-gray-900">
                              {formatDistanceToNow(new Date(site.lastSync), {
                                addSuffix: true,
                                locale: es
                              })}
                            </span>
                          </div>
                        )}
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-gray-500">Estado</span>
                          <Badge
                            variant={site.status === 'active' ? 'success' : 'destructive'}
                            className="text-xs"
                          >
                            {site.status === 'active' ? 'Activo' : 'Error'}
                          </Badge>
                        </div>
                      </div>

                      {/* Error Message */}
                      {site.errorMessage && (
                        <div className="text-xs text-red-600 bg-red-50 px-2 py-1 rounded">
                          {site.errorMessage}
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex flex-col gap-2 pt-2 border-t">
                        {!site.isDefault && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleSetDefault(site.id, site.name)}
                            className="w-full gap-2"
                          >
                            <Star className="w-4 h-4" />
                            Marcar como predeterminado
                          </Button>
                        )}

                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleTestConnection(site.id, site.name)}
                            disabled={testState === 'loading'}
                            className="flex-1 gap-2"
                          >
                            {getTestIcon(testState)}
                            {testState === 'loading' ? 'Probando...' :
                             testState === 'success' ? 'Exitoso' :
                             testState === 'error' ? 'Error' : 'Probar'}
                          </Button>

                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => setDeleteDialog({ open: true, site })}
                            className="flex-1 gap-2"
                          >
                            <Trash2 className="w-4 h-4" />
                            Desconectar
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}

          {/* Info Card */}
          {sites.length > 0 && (
            <Card className="mt-6 bg-blue-50 border-blue-200">
              <CardHeader>
                <CardTitle className="text-sm text-blue-900">
                  💡 Consejo: Múltiples Sitios
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-blue-800">
                  Puedes conectar múltiples organizaciones de Atlassian y cambiar entre ellas
                  fácilmente desde la página de "Mis Tareas". El sitio marcado como predeterminado
                  se seleccionará automáticamente al iniciar sesión.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ open, site: null })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Desconectar sitio de Jira?</AlertDialogTitle>
            <AlertDialogDescription>
              Estás a punto de desconectar <strong>{deleteDialog.site?.name}</strong>.
              Ya no podrás acceder a los proyectos y tareas de este sitio desde AION.
              {deleteDialog.site?.isDefault && (
                <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <p className="text-sm text-amber-900">
                    ⚠️ Este es tu sitio predeterminado. Si lo desconectas, otro sitio
                    será marcado como predeterminado automáticamente.
                  </p>
                </div>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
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
