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
  Github,
  ExternalLink,
  Calendar,
  Webhook,
  Mail,
  Loader2
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { jiraService } from "@/services/jiraService";
import { api } from "@/lib/apiClient";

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

  // State for Jira connection
  const [jiraStatus, setJiraStatus] = useState({
    connected: false,
    loading: true,
    user: null,
    cloudId: null
  });

  // Check Jira connection on mount
  useEffect(() => {
    checkJiraConnection();
  }, []);

  // Note: OAuth callback is now handled via popup + postMessage
  // No need to detect URL params anymore

  const checkJiraConnection = async () => {
    try {
      console.log('🔄 Checking Jira connection...');
      setJiraStatus(prev => ({ ...prev, loading: true }));
      const response = await jiraService.testConnection();

      console.log('✅ Jira connected!', response);
      setJiraStatus({
        connected: true,
        loading: false,
        user: response.user,
        cloudId: response.cloudId
      });
    } catch (err) {
      console.error('❌ Jira not connected:', err);
      console.error('Error details:', {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status
      });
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
      console.log('🚀 Starting Jira OAuth with popup...');

      // Get OAuth URL from backend (apiClient already adds Supabase token)
      const response = await api.get('/api/integrations/jira/connect');

      if (!response.data?.authUrl) {
        throw new Error('No authUrl received from backend');
      }

      // Open popup for OAuth
      const width = 600;
      const height = 700;
      const left = window.screenX + (window.outerWidth - width) / 2;
      const top = window.screenY + (window.outerHeight - height) / 2;

      const popup = window.open(
        response.data.authUrl,
        'Jira OAuth',
        `width=${width},height=${height},left=${left},top=${top},toolbar=no,menubar=no,location=no,status=no`
      );

      if (!popup) {
        alert('Por favor permite los popups para conectar con Jira');
        return;
      }

      // Listen for message from popup
      const handleMessage = (event) => {
        // Verify origin for security
        const backendUrl = import.meta.env.VITE_BACKEND_BASE_URL || 'http://localhost:8080';
        if (event.origin !== backendUrl && event.origin !== window.location.origin) {
          return;
        }

        console.log('📨 Message from popup:', event.data);

        if (event.data.type === 'jira-oauth-success') {
          console.log('✅ OAuth Success via popup!');
          window.removeEventListener('message', handleMessage);
          popup.close();

          // Refresh connection status
          checkJiraConnection();
        } else if (event.data.type === 'jira-oauth-error') {
          console.error('❌ OAuth Error via popup');
          window.removeEventListener('message', handleMessage);
          popup.close();
          alert('Error al conectar con Jira. Por favor intenta de nuevo.');
        }
      };

      window.addEventListener('message', handleMessage);

      // Check if popup was closed manually
      const checkPopupClosed = setInterval(() => {
        if (popup.closed) {
          clearInterval(checkPopupClosed);
          window.removeEventListener('message', handleMessage);
          console.log('🔴 Popup closed manually');
        }
      }, 500);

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

  // Available Integrations - Dynamic Jira status
  const integrations = [
    {
      id: "jira",
      name: "Jira",
      description: "Track and manage your Jira tickets integrated with your monitoring system",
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
      id: "github",
      name: "GitHub",
      description: "Monitor repository activity, pull requests, and issues",
      icon: Github,
      color: "bg-gray-800",
      status: "disconnected",
      lastSync: null,
      issueCount: 0,
      href: "/integrations/github",
      configured: false
    },
    {
      id: "slack",
      name: "Slack",
      description: "Receive real-time notifications and alerts in your Slack channels",
      icon: Webhook,
      color: "bg-purple-500",
      status: "disconnected",
      lastSync: null,
      issueCount: 0,
      href: null,
      configured: false
    },
    {
      id: "calendar",
      name: "Google Calendar",
      description: "Sync schedules and create events from monitoring alerts",
      icon: Calendar,
      color: "bg-red-500",
      status: "disconnected",
      lastSync: null,
      issueCount: 0,
      href: null,
      configured: false
    },
    {
      id: "email",
      name: "Email Notifications",
      description: "Configure email alerts for critical incidents and updates",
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
              <h1 className="text-lg font-semibold">Integrations</h1>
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
            <h3 className="text-lg font-semibold mb-1">Connected Apps & Services</h3>
            <p className="text-sm text-gray-500">
              Integrate your monitoring system with external tools to streamline your workflow
            </p>
          </div>

          {/* Stats Pills */}
          <div className="flex items-center gap-4 text-sm mb-6">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="font-medium">{connectedCount}</span>
              <span className="text-gray-500">Connected</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-gray-400" />
              <span className="font-medium">{integrations.length - connectedCount}</span>
              <span className="text-gray-500">Available</span>
            </div>
          </div>

          {/* Integrations Grid */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {integrations.map((integration) => {
              const Icon = integration.icon;
              const isConnected = integration.status === "connected";
              const isLoading = integration.loading;
              const isJira = integration.id === "jira";

              return (
                <Card
                  key={integration.id}
                  className="border-gray-200 hover:shadow-md transition-all group"
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className={`${integration.color} p-2.5 rounded-lg ${integration.color === 'bg-white' ? 'border border-gray-200' : ''}`}>
                          {isLoading && isJira ? (
                            <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
                          ) : (
                            <Icon className={`w-5 h-5 ${integration.color === 'bg-white' ? '' : 'text-white'}`} />
                          )}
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
                      {!isLoading && (
                        <Badge
                          className={`${
                            isConnected
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-gray-100 text-gray-700'
                          } border-0 text-xs font-medium px-2 py-0.5`}
                        >
                          {isConnected ? (
                            <div className="flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              Connected
                            </div>
                          ) : (
                            <div className="flex items-center gap-1">
                              <AlertCircle className="w-3 h-3" />
                              Not Connected
                            </div>
                          )}
                        </Badge>
                      )}
                    </div>

                    <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                      {integration.description}
                    </p>
                  </CardHeader>

                  <CardContent className="pt-0 border-t border-gray-100">
                    <div className="flex items-center justify-between mt-3">
                      {isLoading && isJira ? (
                        <div className="text-xs text-gray-500">Verificando conexión...</div>
                      ) : isConnected ? (
                        <>
                          {isJira ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-xs h-7 text-red-600 hover:text-red-700 hover:bg-red-50"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleJiraDisconnect();
                              }}
                            >
                              Disconnect
                            </Button>
                          ) : (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-xs h-7"
                              disabled
                            >
                              Coming Soon
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-xs h-7"
                            onClick={(e) => {
                              e.stopPropagation();
                            }}
                          >
                            <Settings className="w-3.5 h-3.5" />
                          </Button>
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
                              }
                            }}
                            disabled={!isJira}
                          >
                            {isJira ? 'Connect' : 'Coming Soon'}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-xs h-7"
                            onClick={(e) => {
                              e.stopPropagation();
                            }}
                          >
                            Learn More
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
                  <p className="text-sm font-medium mb-1">Need help setting up an integration?</p>
                  <p className="text-xs text-gray-500">
                    Check our documentation or contact support for assistance with connecting your tools
                  </p>
                </div>
                <Button variant="outline" size="sm">
                  View Docs
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
