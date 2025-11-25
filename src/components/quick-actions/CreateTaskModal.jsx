import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Zap, ExternalLink } from 'lucide-react';
import { tasksService } from '@/services/tasksService';
import { jiraService } from '@/services/jiraService';
import { useJiraSites } from '@/lib/JiraSitesContext';

/**
 * Modal para crear tareas rápidamente desde el dashboard
 * Permite crear tareas locales (AION) o issues de Jira
 *
 * @param {Object} props
 * @param {boolean} props.open - Si el modal está abierto
 * @param {function} props.onOpenChange - Callback para cambiar estado del modal
 * @param {function} props.onTaskCreated - Callback cuando se crea una tarea
 * @param {string} props.defaultTab - Tab inicial ('aion' | 'jira')
 * @param {string} props.defaultIssueType - Tipo de issue preseleccionado ('Task' | 'Bug' | 'Story')
 * @param {string} props.defaultPriority - Prioridad preseleccionada
 */
export function CreateTaskModal({
  open,
  onOpenChange,
  onTaskCreated,
  defaultTab = 'aion',
  defaultIssueType = 'Task',
  defaultPriority = 'Medium'
}) {
  const { selectedSite } = useJiraSites();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState(defaultTab);

  // Form data for AION tasks
  const [aionForm, setAionForm] = useState({
    title: '',
    description: '',
    priority: 'medium',
    status: 'Pending'
  });

  // Form data for Jira issues
  const [jiraForm, setJiraForm] = useState({
    summary: '',
    description: '',
    priority: defaultPriority,
    issueType: defaultIssueType,
    projectKey: ''
  });

  // Reset form cuando cambian los defaults o se abre el modal
  useEffect(() => {
    if (open) {
      setActiveTab(selectedSite ? defaultTab : 'aion');
      setJiraForm(prev => ({
        ...prev,
        issueType: defaultIssueType,
        priority: defaultPriority
      }));
    }
  }, [open, defaultTab, defaultIssueType, defaultPriority, selectedSite]);

  const [jiraProjects, setJiraProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(false);

  // Load Jira projects when tab changes to Jira
  useEffect(() => {
    if (activeTab === 'jira' && selectedSite && jiraProjects.length === 0) {
      loadJiraProjects();
    }
  }, [activeTab, selectedSite]);

  async function loadJiraProjects() {
    setLoadingProjects(true);
    try {
      const response = await jiraService.getProjects();
      setJiraProjects(response.projects || []);
      if (response.projects?.length > 0) {
        setJiraForm(prev => ({ ...prev, projectKey: response.projects[0].key }));
      }
    } catch (error) {
      console.error('Error loading projects:', error);
    } finally {
      setLoadingProjects(false);
    }
  }

  async function handleCreateAionTask() {
    if (!aionForm.title.trim()) return;

    setLoading(true);
    try {
      await tasksService.createTask({
        title: aionForm.title,
        description: aionForm.description,
        priority: aionForm.priority,
        status: aionForm.status
      });

      // Reset form
      setAionForm({ title: '', description: '', priority: 'medium', status: 'Pending' });

      // Notify parent and close
      if (onTaskCreated) onTaskCreated();
      onOpenChange(false);
    } catch (error) {
      console.error('Error creating task:', error);
      alert('Error al crear la tarea');
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateJiraIssue() {
    if (!jiraForm.summary.trim() || !jiraForm.projectKey) return;

    setLoading(true);
    try {
      await jiraService.createIssue({
        projectKey: jiraForm.projectKey,
        summary: jiraForm.summary,
        description: jiraForm.description,
        issueType: jiraForm.issueType,
        priority: jiraForm.priority
      });

      // Reset form
      setJiraForm({
        summary: '',
        description: '',
        priority: 'Medium',
        issueType: 'Task',
        projectKey: jiraProjects[0]?.key || ''
      });

      // Notify parent and close
      if (onTaskCreated) onTaskCreated();
      onOpenChange(false);
    } catch (error) {
      console.error('Error creating Jira issue:', error);
      alert('Error al crear el issue de Jira');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>
            {defaultIssueType === 'Bug' ? 'Report Bug' :
             defaultIssueType === 'Story' ? 'Create Story' :
             'Create New Task'}
          </DialogTitle>
          <DialogDescription>
            {defaultIssueType === 'Bug' ? 'Report a bug in Jira' :
             defaultIssueType === 'Story' ? 'Create a new story in Jira' :
             'Create a task in AION or Jira'}
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="aion">
              <Zap className="w-4 h-4 mr-2" />
              AION Task
            </TabsTrigger>
            <TabsTrigger value="jira" disabled={!selectedSite}>
              <ExternalLink className="w-4 h-4 mr-2" />
              Jira Issue
            </TabsTrigger>
          </TabsList>

          {/* AION Task Tab */}
          <TabsContent value="aion" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="aion-title">Task Title *</Label>
              <Input
                id="aion-title"
                value={aionForm.title}
                onChange={(e) => setAionForm({ ...aionForm, title: e.target.value })}
                placeholder="Enter task title..."
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="aion-description">Description</Label>
              <Textarea
                id="aion-description"
                value={aionForm.description}
                onChange={(e) => setAionForm({ ...aionForm, description: e.target.value })}
                placeholder="Enter task description..."
                rows={3}
                disabled={loading}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="aion-priority">Priority</Label>
                <Select
                  value={aionForm.priority}
                  onValueChange={(value) => setAionForm({ ...aionForm, priority: value })}
                  disabled={loading}
                >
                  <SelectTrigger id="aion-priority">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="aion-status">Status</Label>
                <Select
                  value={aionForm.status}
                  onValueChange={(value) => setAionForm({ ...aionForm, status: value })}
                  disabled={loading}
                >
                  <SelectTrigger id="aion-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="In Progress">In Progress</SelectItem>
                    <SelectItem value="Completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
                Cancel
              </Button>
              <Button onClick={handleCreateAionTask} disabled={loading || !aionForm.title.trim()}>
                {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Create Task
              </Button>
            </div>
          </TabsContent>

          {/* Jira Issue Tab */}
          <TabsContent value="jira" className="space-y-4">
            {loadingProjects ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="jira-project">Project *</Label>
                  <Select
                    value={jiraForm.projectKey}
                    onValueChange={(value) => setJiraForm({ ...jiraForm, projectKey: value })}
                    disabled={loading}
                  >
                    <SelectTrigger id="jira-project">
                      <SelectValue placeholder="Select project..." />
                    </SelectTrigger>
                    <SelectContent>
                      {jiraProjects.map(project => (
                        <SelectItem key={project.id} value={project.key}>
                          {project.name} ({project.key})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="jira-summary">Summary *</Label>
                  <Input
                    id="jira-summary"
                    value={jiraForm.summary}
                    onChange={(e) => setJiraForm({ ...jiraForm, summary: e.target.value })}
                    placeholder="Enter issue summary..."
                    disabled={loading}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="jira-description">Description</Label>
                  <Textarea
                    id="jira-description"
                    value={jiraForm.description}
                    onChange={(e) => setJiraForm({ ...jiraForm, description: e.target.value })}
                    placeholder="Enter issue description..."
                    rows={3}
                    disabled={loading}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="jira-type">Issue Type</Label>
                    <Select
                      value={jiraForm.issueType}
                      onValueChange={(value) => setJiraForm({ ...jiraForm, issueType: value })}
                      disabled={loading}
                    >
                      <SelectTrigger id="jira-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Task">Task</SelectItem>
                        <SelectItem value="Bug">Bug</SelectItem>
                        <SelectItem value="Story">Story</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="jira-priority">Priority</Label>
                    <Select
                      value={jiraForm.priority}
                      onValueChange={(value) => setJiraForm({ ...jiraForm, priority: value })}
                      disabled={loading}
                    >
                      <SelectTrigger id="jira-priority">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Lowest">Lowest</SelectItem>
                        <SelectItem value="Low">Low</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="High">High</SelectItem>
                        <SelectItem value="Highest">Highest</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
                    Cancel
                  </Button>
                  <Button
                    onClick={handleCreateJiraIssue}
                    disabled={loading || !jiraForm.summary.trim() || !jiraForm.projectKey}
                  >
                    {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Create Issue
                  </Button>
                </div>
              </>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
