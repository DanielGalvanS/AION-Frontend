import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ExternalLink,
  RefreshCw,
  CheckCircle2,
  Circle,
  Clock,
  AlertCircle,
  ChevronRight,
  Loader2
} from 'lucide-react';
import { jiraService } from '@/services/jiraService';
import { useJiraSites } from '@/lib/JiraSitesContext';

/**
 * Widget que muestra los issues abiertos del usuario con acciones rápidas
 */
export function MyIssuesWidget({ projectKey, maxItems = 5 }) {
  const { selectedSite } = useJiraSites();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [transitioningIssue, setTransitioningIssue] = useState(null);

  useEffect(() => {
    if (selectedSite && projectKey) {
      fetchMyIssues();
    } else {
      setLoading(false);
    }
  }, [selectedSite, projectKey]);

  async function fetchMyIssues() {
    setLoading(true);
    setError(null);
    try {
      const response = await jiraService.getMyIssues(projectKey);
      // Filtrar solo issues no completados
      const openIssues = (response.issues || []).filter(
        issue => !['Done', 'Closed', 'Resolved'].includes(issue.fields?.status?.name)
      );
      setIssues(openIssues.slice(0, maxItems));
    } catch (err) {
      console.error('Error fetching issues:', err);
      setError('Error al cargar issues');
    } finally {
      setLoading(false);
    }
  }

  async function handleQuickTransition(issue, targetStatus) {
    setTransitioningIssue(issue.key);
    try {
      // Obtener transiciones disponibles
      const { transitions } = await jiraService.getTransitions(issue.key);

      // Buscar la transición al estado deseado
      const transition = transitions.find(t =>
        t.name.toLowerCase().includes(targetStatus.toLowerCase()) ||
        t.to?.name?.toLowerCase().includes(targetStatus.toLowerCase())
      );

      if (transition) {
        await jiraService.transitionIssue(issue.key, transition.id);
        // Refrescar la lista
        await fetchMyIssues();
      } else {
        alert(`No se puede mover a "${targetStatus}" desde el estado actual`);
      }
    } catch (err) {
      console.error('Error transitioning issue:', err);
      alert('Error al cambiar el estado');
    } finally {
      setTransitioningIssue(null);
    }
  }

  function getStatusColor(statusName) {
    const name = statusName?.toLowerCase() || '';
    if (name.includes('done') || name.includes('closed') || name.includes('resolved')) {
      return 'bg-green-100 text-green-700 border-green-200';
    }
    if (name.includes('progress') || name.includes('review')) {
      return 'bg-blue-100 text-blue-700 border-blue-200';
    }
    if (name.includes('blocked')) {
      return 'bg-red-100 text-red-700 border-red-200';
    }
    return 'bg-gray-100 text-gray-700 border-gray-200';
  }

  function getStatusIcon(statusName) {
    const name = statusName?.toLowerCase() || '';
    if (name.includes('done') || name.includes('closed')) {
      return <CheckCircle2 className="w-3 h-3" />;
    }
    if (name.includes('progress')) {
      return <Clock className="w-3 h-3" />;
    }
    return <Circle className="w-3 h-3" />;
  }

  function getPriorityColor(priorityName) {
    const name = priorityName?.toLowerCase() || '';
    if (name.includes('highest') || name.includes('critical')) return 'text-red-600';
    if (name.includes('high')) return 'text-orange-500';
    if (name.includes('medium')) return 'text-yellow-500';
    if (name.includes('low')) return 'text-blue-500';
    return 'text-gray-400';
  }

  // Si no hay sitio de Jira conectado
  if (!selectedSite) {
    return (
      <Card className="border-gray-200">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-gray-400" />
            Mis Issues
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-500">Conecta Jira para ver tus issues</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={() => window.location.href = '/integrations'}
          >
            Conectar Jira
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Si no hay proyecto seleccionado
  if (!projectKey) {
    return (
      <Card className="border-gray-200">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-gray-400" />
            Mis Issues
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-500">Selecciona un proyecto para ver tus issues</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-gray-200">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-blue-600" />
            Mis Issues Abiertos
            {!loading && issues.length > 0 && (
              <Badge variant="outline" className="text-xs">{issues.length}</Badge>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0"
            onClick={fetchMyIssues}
            disabled={loading}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 flex-1" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-sm text-red-500 flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        ) : issues.length === 0 ? (
          <div className="text-center py-4">
            <CheckCircle2 className="w-8 h-8 text-green-500 mx-auto mb-2" />
            <p className="text-sm text-gray-500">¡No tienes issues pendientes!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {issues.map(issue => {
              const status = issue.fields?.status?.name;
              const priority = issue.fields?.priority?.name;
              const isTransitioning = transitioningIssue === issue.key;
              const isInProgress = status?.toLowerCase().includes('progress');

              return (
                <div
                  key={issue.key}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors group"
                >
                  {/* Priority indicator */}
                  <div className={`w-1 h-8 rounded-full ${getPriorityColor(priority)} bg-current opacity-60`} />

                  {/* Issue key */}
                  <a
                    href={`https://${selectedSite.name}/browse/${issue.key}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-mono text-blue-600 hover:underline flex-shrink-0"
                  >
                    {issue.key}
                  </a>

                  {/* Summary */}
                  <span className="text-sm text-gray-700 truncate flex-1 min-w-0">
                    {issue.fields?.summary}
                  </span>

                  {/* Quick actions */}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {isTransitioning ? (
                      <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                    ) : (
                      <>
                        {!isInProgress && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 px-2 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                            onClick={() => handleQuickTransition(issue, 'progress')}
                            title="Mover a In Progress"
                          >
                            <Clock className="w-3 h-3 mr-1" />
                            Start
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 px-2 text-xs text-green-600 hover:text-green-700 hover:bg-green-50"
                          onClick={() => handleQuickTransition(issue, 'done')}
                          title="Marcar como Done"
                        >
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          Done
                        </Button>
                      </>
                    )}
                  </div>

                  {/* Status badge (visible when not hovering) */}
                  <Badge
                    variant="outline"
                    className={`text-xs flex-shrink-0 group-hover:hidden ${getStatusColor(status)}`}
                  >
                    {getStatusIcon(status)}
                    <span className="ml-1">{status}</span>
                  </Badge>
                </div>
              );
            })}

            {/* Ver todos link */}
            <Button
              variant="ghost"
              size="sm"
              className="w-full text-xs text-gray-500 hover:text-gray-700 mt-2"
              onClick={() => window.location.href = '/my-tasks'}
            >
              Ver todos mis issues
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
