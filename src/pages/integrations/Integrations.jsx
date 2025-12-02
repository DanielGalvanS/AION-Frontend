import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Link2,
  Plus,
  Settings,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Calendar,
  Webhook,
  Mail,
  Loader2
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { jiraService } from "@/services/jiraService";
import { api } from "@/lib/apiClient";
import { useAuth } from "@/lib/AuthContext";

// Jira Logo Component
const JiraIcon = ({ className = "w-5 h-5" }) => (
  <svg
    className={className}
    preserveAspectRatio="xMidYMid"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 -30.632388516510233 255.324 285.95638851651023"
  >
    <defs>
      <linearGradient id="jira-gradient-a">
        <stop offset=".18" stopColor="#0052cc"/>
        <stop offset="1" stopColor="#2684ff"/>
      </linearGradient>
      <linearGradient id="jira-gradient-b" x1="98.031%" x2="58.888%" xlinkHref="#jira-gradient-a" y1=".161%" y2="40.766%"/>
      <linearGradient id="jira-gradient-c" x1="100.665%" x2="55.402%" xlinkHref="#jira-gradient-a" y1=".455%" y2="44.727%"/>
    </defs>
    <path d="M244.658 0H121.707a55.502 55.502 0 0 0 55.502 55.502h22.649V77.37c.02 30.625 24.841 55.447 55.466 55.467V10.666C255.324 4.777 250.55 0 244.658 0z" fill="#2684ff"/>
    <path d="M183.822 61.262H60.872c.019 30.625 24.84 55.447 55.466 55.467h22.649v21.938c.039 30.625 24.877 55.43 55.502 55.43V71.93c0-5.891-4.776-10.667-10.667-10.667z" fill="url(#jira-gradient-b)"/>
    <path d="M122.951 122.489H0c0 30.653 24.85 55.502 55.502 55.502h22.72v21.867c.02 30.597 24.798 55.408 55.396 55.466V133.156c0-5.891-4.776-10.667-10.667-10.667z" fill="url(#jira-gradient-c)"/>
  </svg>
);

export default function Integrations() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user: appUser, loading: authLoading } = useAuth();

  // State for Jira connection
  const [jiraStatus, setJiraStatus] = useState({
    connected: false,
    loading: true,
    user: null,
    cloudId: null
  });

  // Check Jira connection on mount - SOLO cuando el usuario esté listo
  useEffect(() => {
    if (!authLoading && appUser) {
      checkJiraConnection();
    }
  }, [authLoading, appUser]);

  // Handle OAuth callback - redirect completo
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);

    if (urlParams.get('jira') === 'success') {
      const sitesCount = urlParams.get('sites') || '1';
      alert(`✅ ${sitesCount} sitio(s) de Jira conectado(s) exitosamente`);
      window.history.replaceState({}, '', '/integrations');

      // NO llamar a checkJiraConnection() aquí
      // El useEffect inicial (línea 57) ya lo hace cuando carga la página
    }

    if (urlParams.get('jira') === 'error') {
      const errorMsg = urlParams.get('message') || 'Error desconocido';
      alert(`❌ Error al conectar Jira: ${errorMsg}`);
      window.history.replaceState({}, '', '/integrations');
    }
  }, [])

  const checkJiraConnection = async () => {
    try {
      setJiraStatus(prev => ({ ...prev, loading: true }));

      // Obtener lista de sitios (no valida tokens)
      const sitesResponse = await api.get('/api/integrations/jira/sites');

      if (sitesResponse.data.sites.length === 0) {
        // No hay sitios
        setJiraStatus({
          connected: false,
          loading: false,
          user: null,
          cloudId: null
        });
        return;
      }

      // Hay sitios, intentar test de conexión
      try {
        const testResponse = await jiraService.testConnection();

        setJiraStatus({
          connected: true,
          loading: false,
          user: testResponse.user,
          cloudId: testResponse.cloudId
        });
      } catch (testError) {
        // Test falló, pero hay sitios (probablemente inválidos)
        console.warn('Sitios encontrados pero con tokens inválidos:', testError);
        setJiraStatus({
          connected: false,
          loading: false,
          user: null,
          cloudId: null,
          error: 'Sitios encontrados pero con tokens inválidos'
        });
      }

    } catch (err) {
      console.error('Error checking Jira:', err);
      setJiraStatus({
        connected: false,
        loading: false,
        user: null,
        cloudId: null
      });
    }
  };

  const handleJiraOAuth = async () => {
    try {
      // Get OAuth URL from backend (apiClient already adds Supabase token)
      const response = await api.get('/api/integrations/jira/connect');

      if (!response.data?.authUrl) {
        throw new Error('No authUrl received from backend');
      }

      // Redirect completo a Atlassian OAuth (NO popup)
      window.location.href = response.data.authUrl;

    } catch (err) {
      console.error('Error connecting to Jira:', err);
      alert('Error al conectar con Jira. Por favor intenta de nuevo.');
    }
  };

  const handleJiraDisconnect = async () => {
    if (!confirm('¿Estás seguro de que quieres desconectar Jira?')) return;

    try {
      // Call disconnect endpoint (DELETE /api/integrations/jira/config)
      await api.delete('/api/integrations/jira/config');

      setJiraStatus({
        connected: false,
        loading: false,
        user: null,
        cloudId: null
      });

      alert('Jira desconectado exitosamente');
    } catch (err) {
      console.error('Error disconnecting Jira:', err);
      alert('Error al desconectar Jira');
    }
  };

  const handleSlackConnect = () => {
    // Abrir enlace de invitación a Slack en nueva pestaña
    window.open('https://join.slack.com/t/devos-org/shared_invite/zt-3ihpn24mv-fMDwM0DS_TcRQcZsnz_DPQ', '_blank');
  };

  // Available Integrations - Dynamic Jira status
  const integrations = [
    {
      id: "jira",
      name: "Jira",
      description: "Rastrea y maneja tus Jira tickets integrados en tu sistema de monitoreo",
      icon: JiraIcon,
      color: "bg-white",
      status: jiraStatus.connected ? "connected" : "disconnected",
      lastSync: jiraStatus.connected ? "Conectado" : null,
      user: jiraStatus.user,
      loading: jiraStatus.loading,
      issueCount: 0,
      href: null, // Removed - no separate page
      configured: jiraStatus.connected
    },
    {
      id: "slack",
      name: "Slack",
      description: "Recibe notificaciones en tiempo real y alertas en tus canales de Slack",
      icon: Webhook,
      color: "bg-purple-500",
      status: "disconnected",
      lastSync: null,
      issueCount: 0,
      href: null,
      configured: false,
      slackInviteUrl: "https://join.slack.com/t/devos-org/shared_invite/zt-3ihpn24mv-fMDwM0DS_TcRQcZsnz_DPQ"
    },
    {
      id: "email",
      name: "Notificaciones por Email",
      description: "Configurar alertas por email para incidentes criticos y actualizaciones",
      icon: Mail,
      color: "bg-emerald-500",
      status: "disconnected",
      lastSync: null,
      issueCount: 0,
      href: null,
      configured: false
    }
  ];

  const connectedCount = integrations.filter(i => i.status === "connected").length;

  return (
    <div className="h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-white flex-shrink-0">
        <div className="container mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Link2 className="w-5 h-5" />
              <h1 className="text-lg font-semibold">Integraciones</h1>
            </div>
            <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Add Integration
            </Button>
          </div>
        </div>
      </header>

      {/* Content - Scrollable */}
      <div className="flex-1 overflow-y-auto" style={{ scrollbarGutter: 'stable' }}>
        <div className="container mx-auto px-6 py-6">
          {/* Info Section */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-1">Aplicaciones y servicios conectados</h3>
            <p className="text-sm text-gray-500">
              Integra tu sistema de monitoreo con herramientas externas para agilizar tu flujo de trabajo
            </p>
          </div>

          {/* Stats Pills */}
          <div className="flex items-center gap-4 text-sm mb-6">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="font-medium">{connectedCount}</span>
              <span className="text-gray-500">Conectado</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-gray-400" />
              <span className="font-medium">{integrations.length - connectedCount}</span>
              <span className="text-gray-500">Disponible</span>
            </div>
          </div>

          {/* Integrations Grid */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {integrations.map((integration) => {
              const Icon = integration.icon;
              const isConnected = integration.status === "connected";
              const isLoading = integration.loading;
              const isJira = integration.id === "jira";
              const isSlack = integration.id === "slack";

              // Skeleton completo para Jira mientras carga
              if (isLoading && isJira) {
                return (
                  <Card
                    key={integration.id}
                    className="border-gray-200 animate-pulse"
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gray-200 rounded-lg" />
                          <div>
                            <div className="h-4 w-24 bg-gray-200 rounded mb-2" />
                            <div className="h-3 w-32 bg-gray-200 rounded" />
                          </div>
                        </div>
                        <div className="h-6 w-20 bg-gray-200 rounded-full" />
                      </div>
                      <div className="h-3 w-full bg-gray-200 rounded mb-2" />
                      <div className="h-3 w-3/4 bg-gray-200 rounded" />
                    </CardHeader>

                    <CardContent className="pt-0 border-t border-gray-100">
                      <div className="flex items-center justify-end gap-2 mt-3">
                        <div className="h-7 flex-1 bg-gray-200 rounded mr-2" />
                        <div className="h-7 w-[88px] bg-gray-200 rounded" />
                      </div>
                    </CardContent>
                  </Card>
                );
              }

              return (
                <Card
                  key={integration.id}
                  className="border-gray-200 hover:shadow-md transition-all group"
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className={`${integration.color} p-2.5 rounded-lg ${integration.color === 'bg-white' ? 'border border-gray-200' : ''}`}>
                          <Icon className={`w-5 h-5 ${integration.color === 'bg-white' ? '' : 'text-white'}`} />
                        </div>
                        <div>
                          <CardTitle className="text-base font-semibold">{integration.name}</CardTitle>
                          {isConnected && integration.user && (
                            <p className="text-xs text-gray-500 mt-0.5">
                              {integration.user.displayName || integration.user.emailAddress}
                            </p>
                          )}
                        </div>
                      </div>
                      {isConnected ? (
                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-emerald-200 bg-emerald-50/50">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-xs font-medium text-emerald-700">Active</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-gray-200 bg-gray-50">
                          <div className="w-3.5 h-3.5 border-2 border-gray-400 rounded-full" />
                          <span className="text-xs font-medium text-gray-600">Inactive</span>
                        </div>
                      )}
                    </div>

                    <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                      {integration.description}
                    </p>
                  </CardHeader>

                  <CardContent className="pt-0 border-t border-gray-100">
                    <div className="flex items-center justify-end gap-2 mt-3">
                      {isConnected ? (
                        <>
                          {isJira ? (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-xs h-7"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigate('/integrations/jira-sites');
                                }}
                              >
                                Manage Sites
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-xs h-7 text-red-600 hover:text-red-700 hover:bg-red-50"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleJiraDisconnect();
                                }}
                              >
                                Desconectado
                              </Button>
                            </>
                          ) : (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-xs h-7"
                              disabled
                            >
                              Proximamente
                            </Button>
                          )}
                        </>
                      ) : (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-xs h-7 flex-1 mr-2"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (isJira) {
                                handleJiraOAuth();
                              } else if (isSlack) {
                                handleSlackConnect();
                              }
                            }}
                            disabled={!isJira && !isSlack}
                          >
                            {(isJira || isSlack) ? 'Conectar' : 'Proximamente'}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-xs h-7"
                            onClick={(e) => {
                              e.stopPropagation();
                            }}
                          >
                            Saber más
                          </Button>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Help Section */}
          <Card className="border-gray-200 mt-6">
            <CardContent className="py-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium mb-1">¿Necesitas ayuda configurando una integración?</p>
                  <p className="text-xs text-gray-500">
                    Revisa nuestra documentacion o contacta a soporte para asistencia al conectar tus herramientas
                  </p>
                </div>
                <Button variant="outline" size="sm">
                  Ver Docs
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}