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
  Mail
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Integrations() {
  const navigate = useNavigate();

  // Mock Data - Available Integrations
  const integrations = [
    {
      id: "jira",
      name: "Jira",
      description: "Track and manage your Jira tickets integrated with your monitoring system",
      icon: Link2,
      color: "bg-blue-500",
      status: "connected",
      lastSync: "2 hours ago",
      issueCount: 6,
      href: "/integrations/jira",
      configured: true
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

              return (
                <Card
                  key={integration.id}
                  className="border-gray-200 hover:shadow-md transition-all cursor-pointer group"
                  onClick={() => integration.href && navigate(integration.href)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className={`${integration.color} p-2.5 rounded-lg`}>
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <CardTitle className="text-base font-semibold">{integration.name}</CardTitle>
                          {isConnected && integration.lastSync && (
                            <p className="text-xs text-gray-500 mt-0.5">
                              Last sync: {integration.lastSync}
                            </p>
                          )}
                        </div>
                      </div>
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
                    </div>

                    <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                      {integration.description}
                    </p>

                    {/* Stats Row */}
                    {isConnected && integration.issueCount > 0 && (
                      <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
                        <div className="flex items-center gap-1">
                          <span className="font-medium text-gray-900">{integration.issueCount}</span>
                          <span>active items</span>
                        </div>
                      </div>
                    )}
                  </CardHeader>

                  <CardContent className="pt-0 border-t border-gray-100">
                    <div className="flex items-center justify-between mt-3">
                      {isConnected ? (
                        <>
                          {integration.href ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-xs h-7"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(integration.href);
                              }}
                            >
                              View Details
                              <ExternalLink className="w-3 h-3 ml-1.5" />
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
                            }}
                            disabled={!integration.href}
                          >
                            {integration.href ? 'Connect' : 'Coming Soon'}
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
