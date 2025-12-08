import { useState, useMemo, useEffect } from "react";
import { tasksService } from "@/services/tasksService";
import { usersService } from "@/services/usersService";
import { jiraService } from "@/services/jiraService";
import { useAuth } from "@/lib/AuthContext";
import { useJiraSites } from "@/lib/JiraSitesContext";
import { JiraSiteSelector } from "@/components/jira/JiraSiteSelector";
import { TaskStatusDisplay } from "@/components/jira/TaskStatusDisplay";
import { AssigneeDropdown } from "@/components/jira/AssigneeDropdown";
import { PriorityDropdown } from "@/components/jira/PriorityDropdown";
import { QuickComment } from "@/components/jira/QuickComment";
import {
  mapJiraIssueToFrontend,
  buildKanbanColumnsFromJiraStatuses,
  groupIssuesByStatus,
  mapFrontendStatusToJira,
  mapJiraStatusToFrontend,
  getStatusColor as getJiraStatusColor,
} from "@/lib/jiraHelpers";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Search,
  Clock,
  CheckCircle2,
  Circle,
  MessageSquare,
  Paperclip,
  ChevronDown,
  MoreVertical,
  Plus,
  CheckSquare,
  ListTodo,
  LayoutList,
  LayoutGrid,
  Filter,
  X,
  Edit,
  Trash,
  Palette,
  GripVertical,
  Move,
  ExternalLink,
  Copy
} from "lucide-react";

export default function MyTasks() {
  const { user } = useAuth();
  const { sites, selectedSite, connectNewSite } = useJiraSites();
  const [viewMode, setViewMode] = useState("table"); // "table" or "kanban"
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Jira Integration State
  const [jiraConnected, setJiraConnected] = useState(false);
  const [jiraProjects, setJiraProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [jiraStatuses, setJiraStatuses] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(false);

  // Available team members for assignment - will be populated from tasks
  const [availableUsers, setAvailableUsers] = useState([]);

  // Mock Jira tickets
  const jiraTickets = [
    { key: "PROJ-123", summary: "Implement OAuth2 authentication flow" },
    { key: "PROJ-124", summary: "Fix memory leak in API server" },
    { key: "PROJ-125", summary: "Update API documentation" },
    { key: "PROJ-126", summary: "Refactor claims processing pipeline" },
    { key: "PROJ-127", summary: "Add dark mode to dashboard" }
  ];

  // Tasks from backend
  const [myTasks, setMyTasks] = useState([]);

  // Search and Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Drag and Drop State
  const [draggedTask, setDraggedTask] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);
  const [draggedColumn, setDraggedColumn] = useState(null);
  const [dragOverColumnIndex, setDraggedColumnIndex] = useState(null);
  const [dropTargetTaskId, setDropTargetTaskId] = useState(null);

  // Kanban Columns Configuration
  const [columns, setColumns] = useState([
    { id: "pending", name: "Pendiente", color: "amber", status: "Pending" },
    { id: "in-progress", name: "En progreso", color: "emerald", status: "In Progress" },
    { id: "completed", name: "Completado", color: "blue", status: "Completed" }
  ]);

  // Dialog States
  const [editColumnDialog, setEditColumnDialog] = useState(false);
  const [deleteColumnDialog, setDeleteColumnDialog] = useState(false);
  const [colorPickerDialog, setColorPickerDialog] = useState(false);
  const [addColumnDialog, setAddColumnDialog] = useState(false);
  const [selectedColumn, setSelectedColumn] = useState(null);
  const [editingColumnName, setEditingColumnName] = useState("");
  const [newColumnColor, setNewColumnColor] = useState("gray");

  // Task Dialog States
  const [addTaskDialog, setAddTaskDialog] = useState(false);
  const [editTaskDialog, setEditTaskDialog] = useState(false);
  const [deleteTaskDialog, setDeleteTaskDialog] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [taskForm, setTaskForm] = useState({
    name: "",
    status: "Pending",
    assignee: { name: "Carlos Pérez", initials: "CP", color: "bg-blue-500" },
    commentsList: [],
    attachmentsList: []
  });
  const [newComment, setNewComment] = useState("");
  const [showAssigneeDropdown, setShowAssigneeDropdown] = useState(false);
  const [assigneeSearch, setAssigneeSearch] = useState("");
  const [selectedAssigneeIndex, setSelectedAssigneeIndex] = useState(0);
  const [assigneeUserStartedTyping, setAssigneeUserStartedTyping] = useState(false);
  const [showMentionDropdown, setShowMentionDropdown] = useState(false);
  const [mentionSearch, setMentionSearch] = useState("");
  const [cursorPosition, setCursorPosition] = useState(0);
  const [selectedMentionIndex, setSelectedMentionIndex] = useState(0);

  // Available colors for columns
  const columnColors = [
    { name: "amber", label: "Amber", class: "bg-amber-500" },
    { name: "emerald", label: "Green", class: "bg-emerald-500" },
    { name: "blue", label: "Blue", class: "bg-blue-500" },
    { name: "purple", label: "Purple", class: "bg-purple-500" },
    { name: "pink", label: "Pink", class: "bg-pink-500" },
    { name: "red", label: "Red", class: "bg-red-500" },
    { name: "orange", label: "Orange", class: "bg-orange-500" },
    { name: "teal", label: "Teal", class: "bg-teal-500" },
    { name: "indigo", label: "Indigo", class: "bg-indigo-500" },
  ];

  // Helper: Map backend status to frontend display status
  const backendToFrontendStatus = (backendStatus) => {
    const map = {
      'pending': 'Pending',
      'in_progress': 'In Progress',
      'completed': 'Completed',
      'cancelled': 'Completed'
    };
    return map[backendStatus] || 'Pending';
  };

  // Helper: Map frontend status to backend status
  const frontendToBackendStatus = (frontendStatus) => {
    const map = {
      'Pending': 'pending',
      'In Progress': 'in_progress',
      'Completed': 'completed'
    };
    return map[frontendStatus] || 'pending';
  };

  // Helper: Get status color
  const getStatusColor = (status) => {
    const colorMap = {
      "Pending": "bg-amber-100 text-amber-700 border-amber-200",
      "In Progress": "bg-emerald-100 text-emerald-700 border-emerald-200",
      "Completed": "bg-blue-100 text-blue-700 border-blue-200"
    };
    return colorMap[status] || "bg-gray-100 text-gray-700 border-gray-200";
  };

  // Helper: Map backend task to frontend format
  const mapBackendTaskToFrontend = (backendTask) => {
    const frontendStatus = backendToFrontendStatus(backendTask.status);
    return {
      id: backendTask.id,
      name: backendTask.title,
      status: frontendStatus,
      statusColor: getStatusColor(frontendStatus),
      assignee: backendTask.assignee ? {
        id: backendTask.assignee.id, // Save user ID
        name: backendTask.assignee.display_name,
        initials: backendTask.assignee.display_name
          .split(' ')
          .map(n => n[0])
          .join('')
          .toUpperCase()
          .slice(0, 2),
        color: "bg-blue-500"
      } : null,
      // Use mock arrays with length from backend counters for display
      commentsList: Array(backendTask.comments_count || 0).fill(null),
      attachmentsList: Array(backendTask.attachments_count || 0).fill(null)
    };
  };

  // Fetch tasks from backend
  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await tasksService.getAll();
      const tasks = (response.tasks || []).map(mapBackendTaskToFrontend);
      setMyTasks(tasks);
    } catch (err) {
      console.error('Error fetching tasks:', err);
      setError('Error al cargar las tareas');
    } finally {
      setLoading(false);
    }
  };

  // Fetch users from backend
  const fetchUsers = async () => {
    try {
      const response = await usersService.getAll();
      const users = (response.users || []).map(user => ({
        id: user.id,
        name: user.display_name,
        email: user.email,
        initials: user.display_name
          .split(' ')
          .map(n => n[0])
          .join('')
          .toUpperCase()
          .slice(0, 2),
        color: "bg-blue-500", // Podrías asignar colores diferentes basados en algún criterio
        avatar_url: user.avatar_url,
        role: user.role
      }));
      setAvailableUsers(users);
    } catch (err) {
      console.error('Error fetching users:', err);
      // No mostrar error crítico, solo log
    }
  };

  // Check Jira connection status
  const checkJiraConnection = async () => {
    try {
      await jiraService.testConnection();
      setJiraConnected(true);
      return true;
    } catch (err) {
      console.log('Jira not connected');
      setJiraConnected(false);
      return false;
    }
  };

  // Fetch Jira projects
  const fetchJiraProjects = async () => {
    try {
      console.log('📦 Fetching Jira projects...');
      setLoadingProjects(true);
      const response = await jiraService.getProjects();
      console.log('✅ Projects response:', response);

      // Backend returns {projects: [...], source: 'user-oauth'} or just [...]
      const projectsList = response?.projects || response || [];
      console.log('📋 Extracted projects list:', projectsList);
      setJiraProjects(projectsList);

      // Auto-select first project if none selected
      if (projectsList && projectsList.length > 0 && !selectedProject) {
        console.log('🎯 Auto-selecting first project:', projectsList[0]);
        setSelectedProject(projectsList[0]);
      } else if (!projectsList || projectsList.length === 0) {
        console.warn('⚠︝ No Jira projects found');
      }
    } catch (err) {
      console.error('❌ Error fetching Jira projects:', err);
      setJiraProjects([]);
    } finally {
      setLoadingProjects(false);
      console.log('✅ fetchJiraProjects completed');
    }
  };

  // Fetch Jira issues for selected project
  const fetchJiraIssues = async (projectKey) => {
    if (!projectKey) {
      console.warn('⚠︝ fetchJiraIssues called without projectKey');
      return;
    }

    try {
      console.log('📋 Fetching Jira issues for project:', projectKey);
      setLoading(true);
      setError(null);

      // Fetch metadata to get statuses
      console.log('📊 Fetching metadata...');
      const metadata = await jiraService.getMetadata(projectKey);
      console.log('✅ Metadata loaded:', metadata);
      setJiraStatuses(metadata.statuses || []);

      // Build dynamic columns from Jira statuses
      if (metadata.statuses && metadata.statuses.length > 0) {
        const dynamicColumns = buildKanbanColumnsFromJiraStatuses(metadata.statuses);
        console.log('📝 Dynamic columns built:', dynamicColumns);
        setColumns(dynamicColumns);
      }

      // Fetch issues
      console.log('🎫 Fetching issues...');
      const issuesResponse = await jiraService.getIssues({
        projectKey,
        maxResults: 100
      });
      console.log('✅ Issues loaded:', issuesResponse);

      const issues = (issuesResponse.issues || []).map(mapJiraIssueToFrontend);
      console.log('🔄 Mapped issues:', issues);
      setMyTasks(issues);

      // Fetch assignable users for this project
      console.log('👥 Fetching assignable users...');
      const usersResponse = await jiraService.getAssignableUsers(projectKey);
      console.log('📥 Users response:', usersResponse);

      // Backend might return {users: [...]} or just [...]
      const usersList = usersResponse?.users || usersResponse || [];
      console.log('👥 Extracted users list:', usersList);

      const formattedUsers = (Array.isArray(usersList) ? usersList : []).map(user => ({
        id: user.accountId,
        name: user.displayName,
        email: user.emailAddress,
        initials: user.displayName
          .split(' ')
          .map(n => n[0])
          .join('')
          .toUpperCase()
          .slice(0, 2),
        color: "bg-blue-500",
        avatar_url: user.avatarUrls?.['48x48']
      }));
      console.log('✅ Users loaded:', formattedUsers);
      setAvailableUsers(formattedUsers);
    } catch (err) {
      console.error('❌ Error fetching Jira issues:', err);
      setError('Error al cargar issues de Jira');
    } finally {
      setLoading(false);
      console.log('✅ fetchJiraIssues completed');
    }
  };

  // Handle project selection change
  const handleProjectChange = (project) => {
    setSelectedProject(project);
    if (project) {
      fetchJiraIssues(project.key);
    }
  };

  // Load tasks/projects on mount
  useEffect(() => {
    const initializeData = async () => {
      console.log('🔄 Initializing MyTasks...');
      const isJiraConnected = await checkJiraConnection();
      console.log('🔝 Jira connected?', isJiraConnected);

      if (isJiraConnected) {
        // Jira mode: load projects
        console.log('📦 Loading Jira projects...');
        await fetchJiraProjects();
      } else {
        // Fallback to internal tasks
        console.log('📋 Loading internal tasks...');
        fetchTasks();
        fetchUsers();
      }
    };

    initializeData();
  }, []);

  // Load issues when project changes
  useEffect(() => {
    if (jiraConnected && selectedProject?.key) {
      fetchJiraIssues(selectedProject.key);
    }
  }, [jiraConnected, selectedProject?.key]); // Use selectedProject.key instead of whole object

  // Reload projects when selected site changes
  useEffect(() => {
    if (jiraConnected && selectedSite) {
      console.log('🔄 Site changed, reloading projects for:', selectedSite.name);
      setSelectedProject(null); // Clear selected project
      fetchJiraProjects(); // Reload projects for the new site
    }
  }, [selectedSite?.id]); // Trigger when site ID changes

  // Column Management Functions
  const handleEditColumn = (column) => {
    setSelectedColumn(column);
    setEditingColumnName(column.name);
    setEditColumnDialog(true);
  };

  const handleSaveColumnName = () => {
    setColumns(columns.map(col =>
      col.id === selectedColumn.id ? { ...col, name: editingColumnName } : col
    ));
    setEditColumnDialog(false);
  };

  const handleChangeColumnColor = (column) => {
    setSelectedColumn(column);
    setColorPickerDialog(true);
  };

  const handleSaveColumnColor = (color) => {
    setColumns(columns.map(col =>
      col.id === selectedColumn.id ? { ...col, color: color } : col
    ));
    setColorPickerDialog(false);
  };

  const handleDeleteColumn = (column) => {
    setSelectedColumn(column);
    setDeleteColumnDialog(true);
  };

  const confirmDeleteColumn = () => {
    setColumns(columns.filter(col => col.id !== selectedColumn.id));
    setDeleteColumnDialog(false);
  };

  const handleAddColumn = () => {
    const newId = `column-${Date.now()}`;
    const newColumn = {
      id: newId,
      name: editingColumnName || "New Column",
      color: newColumnColor,
      status: editingColumnName || "New Column"
    };
    setColumns([...columns, newColumn]);
    setAddColumnDialog(false);
    setEditingColumnName("");
    setNewColumnColor("gray");
  };

  // Task Management Functions
  const handleAddTask = () => {
    // Assign to current user by default
    const currentUserAssignee = availableUsers.find(u => u.id === user?.id) || availableUsers[0] || null;

    setTaskForm({
      name: "",
      status: "Pending",
      assignee: currentUserAssignee,
      commentsList: [],
      attachmentsList: []
    });
    setAddTaskDialog(true);
  };

  const handleSaveNewTask = async () => {
    if (!taskForm.name.trim()) return;

    try {
      if (jiraConnected && selectedProject) {
        // Jira mode: Create Jira issue
        const issueData = {
          projectKey: selectedProject.key,
          summary: taskForm.name,
          issueType: 'Task', // Default to Task type
          priority: 'Medium',
        };

        // Add assignee if selected
        if (taskForm.assignee && taskForm.assignee.id) {
          issueData.assignee = taskForm.assignee.id;
        }

        const createdIssue = await jiraService.createIssue(issueData);
        const frontendTask = mapJiraIssueToFrontend(createdIssue);

        setMyTasks([...myTasks, frontendTask]);
        setAddTaskDialog(false);

        // Refresh to get full data
        fetchJiraIssues(selectedProject.key);
      } else {
        // Internal tasks mode
        const backendStatus = frontendToBackendStatus(taskForm.status);
        const newTaskData = {
          title: taskForm.name,
          status: backendStatus,
          priority: 'medium',
        };

        if (taskForm.assignee && taskForm.assignee.id) {
          newTaskData.assigned_to = taskForm.assignee.id;
        }

        const createdTask = await tasksService.create(newTaskData);
        const frontendTask = mapBackendTaskToFrontend(createdTask);

        setMyTasks([...myTasks, frontendTask]);
        setAddTaskDialog(false);
      }

      // Reset form with current user as assignee
      const currentUserAssignee = availableUsers.find(u => u.id === user?.id) || availableUsers[0] || null;
      setTaskForm({
        name: "",
        status: "Pending",
        assignee: currentUserAssignee,
        commentsList: [],
        attachmentsList: []
      });
    } catch (err) {
      console.error('Error creating task:', err);
      alert('Error al crear la tarea');
    }
  };

  const handleEditTask = async (task) => {
    setSelectedTask(task);
    setTaskForm({
      name: task.name,
      status: task.status,
      assignee: task.assignee || { name: "Sin asignar", initials: "?", color: "bg-gray-400" },
      commentsList: [],
      attachmentsList: []
    });
    setNewComment("");
    setAssigneeSearch(task.assignee ? task.assignee.name : ""); // Inicializar con el nombre del usuario asignado
    setEditTaskDialog(true);

    // Load comments and attachments from backend
    // Solo para tareas AION (no Jira)
    if (!task.isJiraIssue) {
      try {
        const [commentsData, attachmentsData] = await Promise.all([
          tasksService.getComments(task.id),
          tasksService.getAttachments(task.id)
        ]);

        setTaskForm(prev => ({
          ...prev,
          commentsList: commentsData.comments || [],
          attachmentsList: attachmentsData.attachments || []
        }));
      } catch (err) {
        console.error('Error loading task details:', err);
      }
    } else {
      // Para issues de Jira, inicializar vacío por ahora
      // TODO: Implementar carga de comentarios de Jira cuando esté disponible
      setTaskForm(prev => ({
        ...prev,
        commentsList: [],
        attachmentsList: []
      }));
    }
  };

  const handleSaveEditTask = async () => {
    if (!taskForm.name.trim()) return;

    try {
      if (jiraConnected && selectedProject && selectedTask.key) {
        // Jira mode: Update Jira issue
        const updateData = {
          summary: taskForm.name,
        };

        // Add assignee if selected
        if (taskForm.assignee && taskForm.assignee.id) {
          updateData.assignee = taskForm.assignee.id;
        }

        const updatedIssue = await jiraService.updateIssue(selectedTask.key, updateData);
        const frontendTask = mapJiraIssueToFrontend(updatedIssue);

        setMyTasks(myTasks.map(task =>
          task.id === selectedTask.id ? frontendTask : task
        ));
        setEditTaskDialog(false);
        setSelectedTask(null);

        // Refresh to ensure data is in sync
        fetchJiraIssues(selectedProject.key);
      } else {
        // Internal tasks mode
        const backendStatus = frontendToBackendStatus(taskForm.status);
        const updateData = {
          title: taskForm.name,
          status: backendStatus,
        };

        if (taskForm.assignee && taskForm.assignee.id) {
          updateData.assigned_to = taskForm.assignee.id;
        }

        const updatedTask = await tasksService.update(selectedTask.id, updateData);
        const frontendTask = mapBackendTaskToFrontend(updatedTask);

        setMyTasks(myTasks.map(task =>
          task.id === selectedTask.id ? frontendTask : task
        ));
        setEditTaskDialog(false);
        setSelectedTask(null);
      }
    } catch (err) {
      console.error('Error updating task:', err);
      alert('Error al actualizar la tarea');
    }
  };

  const handleCommentChange = (e) => {
    const value = e.target.value;
    const cursorPos = e.target.selectionStart;

    setNewComment(value);
    setCursorPosition(cursorPos);

    // Detectar si estamos escribiendo una mención
    const textBeforeCursor = value.substring(0, cursorPos);
    const atIndex = textBeforeCursor.lastIndexOf('@');
    const hashIndex = textBeforeCursor.lastIndexOf('#');

    // Verificar mención de usuario (@)
    if (atIndex > -1 && atIndex > hashIndex) {
      const afterAt = textBeforeCursor.substring(atIndex + 1);
      if (!afterAt.includes(' ') && afterAt.length >= 0) {
        setMentionSearch(afterAt.toLowerCase());
        setShowMentionDropdown(true);
        setSelectedMentionIndex(0); // Reset a la primera opción
      } else {
        setShowMentionDropdown(false);
      }
    }
    // Verificar mención de ticket Jira (#)
    else if (hashIndex > -1 && hashIndex > atIndex) {
      const afterHash = textBeforeCursor.substring(hashIndex + 1);
      if (!afterHash.includes(' ') && afterHash.length >= 0) {
        setMentionSearch(afterHash.toUpperCase());
        setShowMentionDropdown(true);
        setSelectedMentionIndex(0); // Reset a la primera opción
      } else {
        setShowMentionDropdown(false);
      }
    } else {
      setShowMentionDropdown(false);
    }
  };

  const insertMention = (mention, type) => {
    const textBeforeCursor = newComment.substring(0, cursorPosition);
    const textAfterCursor = newComment.substring(cursorPosition);

    const symbol = type === 'user' ? '@' : '#';
    const lastSymbolIndex = textBeforeCursor.lastIndexOf(symbol);

    const beforeMention = newComment.substring(0, lastSymbolIndex);
    const mentionText = type === 'user' ? `@${mention.name}` : `#${mention.key}`;
    const newText = beforeMention + mentionText + ' ' + textAfterCursor;

    setNewComment(newText);
    setShowMentionDropdown(false);
    setMentionSearch("");
    setSelectedMentionIndex(0);
  };

  const handleCommentKeyDown = (e, filteredOptions, isMentionMode) => {
    // Si hay dropdown abierto, manejar navegación de menciones
    if (showMentionDropdown) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedMentionIndex((prev) =>
          prev < filteredOptions.length - 1 ? prev + 1 : 0
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedMentionIndex((prev) =>
          prev > 0 ? prev - 1 : filteredOptions.length - 1
        );
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const selected = filteredOptions[selectedMentionIndex];
        if (selected) {
          insertMention(selected, isMentionMode ? 'user' : 'jira');
        }
      } else if (e.key === 'Escape') {
        setShowMentionDropdown(false);
        setSelectedMentionIndex(0);
      }
    } else {
      // Si NO hay dropdown, Enter envía el comentario
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleAddComment();
      }
      // Shift+Enter agrega nueva línea (comportamiento por defecto)
    }
  };

  const handleAssigneeSearchChange = (e) => {
    const value = e.target.value;
    setAssigneeSearch(value);
    setAssigneeUserStartedTyping(true);
    setShowAssigneeDropdown(true);
    setSelectedAssigneeIndex(0);
  };

  const handleAssigneeFocus = (e) => {
    // Mostrar dropdown al hacer focus
    setShowAssigneeDropdown(true);
    setSelectedAssigneeIndex(0);
    setAssigneeUserStartedTyping(false); // Reset typing flag to show all users
    // Seleccionar todo el texto para facilitar el reemplazo
    e.target.select();
  };

  const handleAssigneeKeyDown = (e, filteredUsers) => {
    if (!showAssigneeDropdown) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedAssigneeIndex((prev) =>
        prev < filteredUsers.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedAssigneeIndex((prev) =>
        prev > 0 ? prev - 1 : filteredUsers.length - 1
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const selected = filteredUsers[selectedAssigneeIndex];
      if (selected) {
        setTaskForm({ ...taskForm, assignee: selected });
        setAssigneeSearch(selected.name);
        setShowAssigneeDropdown(false);
        setSelectedAssigneeIndex(0);
        setAssigneeUserStartedTyping(false);
      }
    } else if (e.key === 'Escape') {
      setShowAssigneeDropdown(false);
      setAssigneeSearch(taskForm.assignee.name); // Restaurar el nombre del asignado actual
      setSelectedAssigneeIndex(0);
      setAssigneeUserStartedTyping(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim() || !selectedTask) return;

    // Optimistic update: mostrar comentario inmediatamente
    const tempComment = {
      id: `temp-${Date.now()}`,
      content: newComment,
      author: {
        display_name: user?.user_metadata?.full_name || user?.email || 'Tú'
      },
      created_at: new Date().toISOString(),
      _isTemp: true // Marca para identificarlo
    };

    // Agregar a la UI inmediatamente
    setTaskForm(prev => ({
      ...prev,
      commentsList: [...prev.commentsList, tempComment]
    }));

    const commentText = newComment;
    setNewComment("");
    setShowMentionDropdown(false);

    // Enviar al backend en segundo plano
    try {
      if (jiraConnected && selectedProject && selectedTask.key) {
        // Jira mode: Add comment to Jira issue
        const createdComment = await jiraService.addComment(selectedTask.key, commentText);

        // Reemplazar comentario temporal con el real
        setTaskForm(prev => ({
          ...prev,
          commentsList: prev.commentsList.map(c =>
            c.id === tempComment.id ? createdComment : c
          )
        }));
      } else {
        // Internal tasks mode
        const commentData = {
          content: commentText
        };

        const createdComment = await tasksService.createComment(selectedTask.id, commentData);

        // Reemplazar comentario temporal con el real
        setTaskForm(prev => ({
          ...prev,
          commentsList: prev.commentsList.map(c =>
            c.id === tempComment.id ? createdComment : c
          )
        }));
      }
    } catch (err) {
      console.error('Error creating comment:', err);
      // Remover comentario temporal si falla
      setTaskForm(prev => ({
        ...prev,
        commentsList: prev.commentsList.filter(c => c.id !== tempComment.id)
      }));
      alert('Error al crear el comentario');
    }
  };

  const handleAddCommentAttachment = (e, commentId) => {
    const file = e.target.files[0];
    if (!file) return;

    const attachment = {
      id: Date.now(),
      name: file.name,
      size: `${(file.size / 1024).toFixed(1)} KB`,
      type: file.type
    };

    // Si commentId es null, estamos agregando al nuevo comentario
    // En producción, esto se manejaría diferente
    console.log("Attachment for comment:", attachment);
  };

  const handleAddAttachment = async (e) => {
    const file = e.target.files[0];
    if (!file || !selectedTask) return;

    // Solo para tareas AION (Jira no soporta attachments por ahora)
    if (selectedTask.isJiraIssue) {
      alert('La carga de archivos no está disponible para issues de Jira');
      return;
    }

    try {
      const uploadedFile = await tasksService.uploadAttachment(selectedTask.id, file);

      setTaskForm({
        ...taskForm,
        attachmentsList: [...taskForm.attachmentsList, uploadedFile]
      });
    } catch (err) {
      console.error('Error uploading attachment:', err);
      alert('Error al subir el archivo');
    }
  };

  const handleRemoveAttachment = async (attachmentId) => {
    if (!selectedTask) return;

    // Solo para tareas AION (Jira no soporta attachments por ahora)
    if (selectedTask.isJiraIssue) {
      alert('La eliminación de archivos no está disponible para issues de Jira');
      return;
    }

    try {
      await tasksService.deleteAttachment(selectedTask.id, attachmentId);
      setTaskForm({
        ...taskForm,
        attachmentsList: taskForm.attachmentsList.filter(att => att.id !== attachmentId)
      });
    } catch (err) {
      console.error('Error deleting attachment:', err);
      alert('Error al eliminar el archivo');
    }
  };

  // Función para resaltar menciones en comentarios
  const highlightMentions = (text) => {
    if (!text) return text;

    const parts = [];
    let lastIndex = 0;

    // Regex para encontrar posibles @menciones y #tickets
    const mentionRegex = /(@[^\s@]+(?:\s+[^\s@]+)*?)(?=\s|$|[.,!?;:])|#([A-Z]+-\d+)/g;
    let match;

    while ((match = mentionRegex.exec(text)) !== null) {
      const fullMatch = match[0];
      const isMention = fullMatch.startsWith('@');
      const isTicket = fullMatch.startsWith('#');

      // Si es una mención, verificar que el usuario exista en availableUsers
      if (isMention) {
        const mentionedName = fullMatch.substring(1); // Quitar el @
        const userExists = availableUsers.some(user =>
          user.name.toLowerCase() === mentionedName.toLowerCase() ||
          user.email?.toLowerCase() === mentionedName.toLowerCase()
        );

        // Solo resaltar si el usuario existe
        if (!userExists) {
          continue; // Saltar esta mención, no resaltarla
        }
      }

      // Agregar texto antes de la mención
      if (match.index > lastIndex) {
        parts.push(
          <span key={`text-${lastIndex}`}>{text.substring(lastIndex, match.index)}</span>
        );
      }

      // Agregar la mención resaltada
      parts.push(
        <span
          key={`mention-${match.index}`}
          className={`font-semibold ${
            isMention
              ? 'text-blue-600 bg-blue-50'
              : 'text-purple-600 bg-purple-50'
          } px-1 rounded`}
        >
          {fullMatch}
        </span>
      );

      lastIndex = match.index + fullMatch.length;
    }

    // Agregar texto restante
    if (lastIndex < text.length) {
      parts.push(<span key={`text-${lastIndex}`}>{text.substring(lastIndex)}</span>);
    }

    return parts.length > 0 ? parts : text;
  };

  const handleDeleteTask = (task) => {
    setSelectedTask(task);
    setDeleteTaskDialog(true);
  };

  const handleConfirmDeleteTask = async () => {
    try {
      if (selectedTask.isJiraIssue) {
        // TODO: Implementar eliminación de issues de Jira cuando esté disponible
        alert('La eliminación de issues de Jira no está implementada aún');
        setDeleteTaskDialog(false);
        return;
      }

      await tasksService.delete(selectedTask.id);
      setMyTasks(myTasks.filter(task => task.id !== selectedTask.id));
      setDeleteTaskDialog(false);
      setSelectedTask(null);
    } catch (err) {
      console.error('Error deleting task:', err);
      alert('Error al eliminar la tarea');
    }
  };

  // Column Drag and Drop
  const handleColumnDragStart = (e, column, index) => {
    e.stopPropagation(); // Prevent any parent drag events
    setDraggedColumn(column);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", column.id);
    document.body.style.cursor = "grabbing";
    setTimeout(() => {
      const card = e.target.closest('.kanban-column-card');
      if (card) card.style.opacity = "0.5";
    }, 0);
  };

  const handleColumnDragOver = (e) => {
    if (!draggedColumn) return; // Only handle if dragging a column
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleColumnDragEnter = (e, targetColumn, targetIndex) => {
    if (!draggedColumn) return; // Only handle if dragging a column
    e.preventDefault();
    if (draggedColumn.id === targetColumn.id) return;

    setDraggedColumnIndex(targetIndex);

    // Reorder columns in real-time
    const dragIndex = columns.findIndex(col => col.id === draggedColumn.id);
    if (dragIndex === targetIndex) return;

    const newColumns = [...columns];
    newColumns.splice(dragIndex, 1);
    newColumns.splice(targetIndex, 0, draggedColumn);

    setColumns(newColumns);
  };

  const handleColumnDrop = (e, targetColumn) => {
    if (!draggedColumn) return; // Only handle if dragging a column
    e.preventDefault();
    setDraggedColumn(null);
    setDraggedColumnIndex(null);
  };

  const handleColumnDragEnd = (e) => {
    const card = e.target.closest('.kanban-column-card');
    if (card) card.style.opacity = "1";
    document.body.style.cursor = "default";
    setTimeout(() => {
      document.body.style.cursor = "";
    }, 0);
    setDraggedColumn(null);
    setDraggedColumnIndex(null);
  };

  // Helper function to move and reorder tasks
  const moveTask = async (taskId, newStatus, targetTaskId = null, insertAfter = false) => {
    // Optimistic update - update UI immediately
    setMyTasks(prevTasks => {
      const tasksCopy = [...prevTasks];
      const draggedTaskIndex = tasksCopy.findIndex(t => t.id === taskId);
      const draggedTaskObj = tasksCopy[draggedTaskIndex];

      // Update status (including fields.status for Jira tasks)
      const updatedTask = {
        ...draggedTaskObj,
        status: newStatus,
        statusColor: getStatusColor(newStatus),
        // Update fields.status for Jira tasks to keep StatusDropdown working
        ...(draggedTaskObj.isJiraIssue && draggedTaskObj.fields ? {
          fields: {
            ...draggedTaskObj.fields,
            status: {
              ...draggedTaskObj.fields.status,
              name: newStatus
            }
          }
        } : {})
      };

      // Remove from original position
      tasksCopy.splice(draggedTaskIndex, 1);

      // Find insertion position AFTER removing the dragged task
      if (targetTaskId) {
        const targetIndex = tasksCopy.findIndex(t => t.id === targetTaskId);
        if (targetIndex !== -1) {
          // Insert before or after the target task
          const insertIndex = insertAfter ? targetIndex + 1 : targetIndex;
          tasksCopy.splice(insertIndex, 0, updatedTask);
        } else {
          // If target not found, add at the end
          tasksCopy.push(updatedTask);
        }
      } else {
        // No target specified, add at the end of tasks with same status
        const sameStatusTasks = tasksCopy.filter(t => t.status === newStatus);
        if (sameStatusTasks.length > 0) {
          // Find the index of the last task with the same status
          const lastSameStatusIndex = tasksCopy.findIndex(t => t.id === sameStatusTasks[sameStatusTasks.length - 1].id);
          tasksCopy.splice(lastSameStatusIndex + 1, 0, updatedTask);
        } else {
          // No tasks with same status, add at the end
          tasksCopy.push(updatedTask);
        }
      }

      return tasksCopy;
    });

    // Update backend
    try {
      if (jiraConnected && selectedProject) {
        // Jira mode: Update issue status via transitions
        const task = myTasks.find(t => t.id === taskId);

        if (task && task.key) {
          // Find the target status from jiraStatuses
          const targetStatus = jiraStatuses.find(s => {
            const mappedStatus = mapJiraStatusToFrontend(s.name);
            return mappedStatus === newStatus;
          });

          if (targetStatus) {
            // Get available transitions for this issue
            const transitionsResponse = await jiraService.getTransitions(task.key);
            const transitions = transitionsResponse.transitions || [];

            // Find the transition that leads to the target status
            const transition = transitions.find(t => t.to.id === targetStatus.id);

            if (transition) {
              // Execute the transition
              await jiraService.transitionIssue(task.key, transition.id);

              // No need to refetch - trust the optimistic update
              // The UI already shows the correct state and Jira is updated
            } else {
              console.warn(`No transition available to status: ${targetStatus.name}`);
              // Revert the optimistic update
              if (jiraConnected && selectedProject) {
                fetchJiraIssues(selectedProject.key);
              }
            }
          }
        }
      } else {
        // Internal tasks mode
        const backendStatus = frontendToBackendStatus(newStatus);
        await tasksService.update(taskId, { status: backendStatus });
      }
    } catch (err) {
      console.error('Error updating task status:', err);
      // Revert on error - refetch tasks
      if (jiraConnected && selectedProject) {
        fetchJiraIssues(selectedProject.key);
      } else {
        fetchTasks();
      }
    }
  };

  // Drag and Drop Handlers
  const handleDragStart = (e, task) => {
    e.stopPropagation(); // Prevent column drag
    setDraggedTask(task);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/html", e.target);
    // Maintain cursor as grabbing
    document.body.style.cursor = "grabbing";
    // Add slight opacity to dragged element
    setTimeout(() => {
      e.target.style.opacity = "0.5";
      e.target.style.transform = "rotate(3deg) scale(1.05)";
    }, 0);
  };

  const handleDragEnd = (e) => {
    e.stopPropagation(); // Prevent column drag end
    e.target.style.opacity = "1";
    e.target.style.transform = "";
    document.body.style.cursor = "default";
    setTimeout(() => {
      document.body.style.cursor = "";
    }, 0);
    setDraggedTask(null);
    setDragOverColumn(null);
    setDropTargetTaskId(null);
  };

  const handleTaskDragOver = (e, task) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = "move";

    if (draggedTask && draggedTask.id !== task.id) {
      // Determine if mouse is in top half or bottom half of the card
      const rect = e.currentTarget.getBoundingClientRect();
      const mouseY = e.clientY;
      const cardMiddle = rect.top + rect.height / 2;
      const isTopHalf = mouseY < cardMiddle;

      // Store both the task ID and whether to insert before or after
      setDropTargetTaskId(task.id + (isTopHalf ? ':before' : ':after'));
    }
    return false;
  };

  const handleTaskColumnDragEnter = (e, status) => {
    e.preventDefault();
    if (draggedTask) {
      setDragOverColumn(status);
    }
  };

  const handleTaskDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e, newStatus) => {
    e.preventDefault();
    e.stopPropagation();

    if (draggedTask) {
      // Move task with target position
      moveTask(draggedTask.id, newStatus, dropTargetTaskId);
      setDraggedTask(null);
      setDragOverColumn(null);
      setDropTargetTaskId(null);
    }
    return false;
  };

  const handleTaskDrop = (e, targetTask, newStatus) => {
    e.preventDefault();
    e.stopPropagation();

    if (draggedTask && draggedTask.id !== targetTask.id) {
      // Parse the dropTargetTaskId to check if it's before or after
      const [targetId, position] = dropTargetTaskId ? dropTargetTaskId.split(':') : [targetTask.id.toString(), 'before'];
      const insertAfter = position === 'after';

      moveTask(draggedTask.id, newStatus, targetTask.id, insertAfter);
    }

    // Always clear the drag state when dropping on a task
    setDraggedTask(null);
    setDragOverColumn(null);
    setDropTargetTaskId(null);
    return false;
  };

  // Apply filters and search
  const filteredTasks = useMemo(() => {
    return myTasks.filter(task => {
      // Search filter
      const matchesSearch = searchQuery === "" ||
        task.name.toLowerCase().includes(searchQuery.toLowerCase());

      // Status filter
      const matchesStatus = statusFilter === "All" || task.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [myTasks, searchQuery, statusFilter]);

  // Group tasks by status for Kanban view (using filtered tasks) - Dynamic based on columns
  const tasksByStatus = useMemo(() => {
    const grouped = {};
    columns.forEach(column => {
      // Support both local columns (column.status) and Jira columns (column.frontendStatus)
      const statusKey = column.status || column.frontendStatus || column.name;
      grouped[statusKey] = filteredTasks.filter(t => t.status === statusKey);
    });
    return grouped;
  }, [columns, filteredTasks]);

  // Clear all filters
  const clearAllFilters = () => {
    setSearchQuery("");
    setStatusFilter("All");
  };

  // Mock Data - Schedule
  const scheduleEvents = [
    {
      id: 1,
      title: "Reunión de equipo - Sprint Planning",
      time: "01:00 PM - 02:00 PM",
      attendees: [
        { name: "Carlos", initials: "C", color: "bg-blue-500" },
        { name: "María", initials: "M", color: "bg-pink-500" }
      ],
      icon: "meeting"
    },
    {
      id: 2,
      title: "Revisión de incidentes críticos",
      time: "04:00 PM - 05:30 PM",
      attendees: [
        { name: "Ana", initials: "A", color: "bg-purple-500" },
        { name: "Luis", initials: "L", color: "bg-orange-500" }
      ],
      icon: "review"
    }
  ];

  // Mock Data - Notes
  const [notes, setNotes] = useState([
    {
      id: 1,
      title: "Revisar logs de producción",
      content: "Verificar patrones anormales en el servidor api-prod-3 durante las últimas 24h",
      checked: false
    },
    {
      id: 2,
      title: "Optimizar queries de dashboard",
      content: "Las queries del dashboard están tardando más de 3s. Revisar índices en la BD.",
      checked: false
    },
    {
      id: 3,
      title: "Actualizar credenciales SSL",
      content: "Certificado SSL expira en 7 días. Coordinar con DevOps para renovación.",
      checked: true
    }
  ]);

  const weekDays = ["L 15", "M 16", "X 17", "J 18", "V 19", "S 20", "D 21"];
  const [selectedDay, setSelectedDay] = useState(2); // Miércoles

  // Stats (using all tasks, not filtered)
  const stats = {
    timeSaved: "12hrs",
    completed: myTasks.filter(t => t.status === "Completed").length,
    inProgress: myTasks.filter(t => t.status === "In Progress").length,
    total: myTasks.length,
    showing: filteredTasks.length
  };

  // Helper function to get column color classes
  const getColorClasses = (color) => {
    const colorMap = {
      amber: {
        bg: "bg-amber-50",
        border: "border-amber-100",
        ring: "ring-amber-300",
        borderL: "border-l-amber-400",
        badgeBg: "bg-amber-50",
        badgeText: "text-amber-700",
        badgeBorder: "border-amber-200",
        buttonBg: "bg-amber-500",
        buttonHover: "hover:bg-amber-600",
        icon: "text-amber-500",
      },
      emerald: {
        bg: "bg-emerald-50",
        border: "border-emerald-100",
        ring: "ring-emerald-300",
        borderL: "border-l-emerald-400",
        badgeBg: "bg-emerald-50",
        badgeText: "text-emerald-700",
        badgeBorder: "border-emerald-200",
        buttonBg: "bg-emerald-500",
        buttonHover: "hover:bg-emerald-600",
        icon: "text-emerald-500",
      },
      blue: {
        bg: "bg-blue-50",
        border: "border-blue-100",
        ring: "ring-blue-300",
        borderL: "border-l-blue-400",
        badgeBg: "bg-blue-50",
        badgeText: "text-blue-700",
        badgeBorder: "border-blue-200",
        buttonBg: "bg-blue-500",
        buttonHover: "hover:bg-blue-600",
        icon: "text-blue-500",
      },
      purple: {
        bg: "bg-purple-50",
        border: "border-purple-100",
        ring: "ring-purple-300",
        borderL: "border-l-purple-400",
        badgeBg: "bg-purple-50",
        badgeText: "text-purple-700",
        badgeBorder: "border-purple-200",
        buttonBg: "bg-purple-500",
        buttonHover: "hover:bg-purple-600",
        icon: "text-purple-500",
      },
      pink: {
        bg: "bg-pink-50",
        border: "border-pink-100",
        ring: "ring-pink-300",
        borderL: "border-l-pink-400",
        badgeBg: "bg-pink-50",
        badgeText: "text-pink-700",
        badgeBorder: "border-pink-200",
        buttonBg: "bg-pink-500",
        buttonHover: "hover:bg-pink-600",
        icon: "text-pink-500",
      },
      red: {
        bg: "bg-red-50",
        border: "border-red-100",
        ring: "ring-red-300",
        borderL: "border-l-red-400",
        badgeBg: "bg-red-50",
        badgeText: "text-red-700",
        badgeBorder: "border-red-200",
        buttonBg: "bg-red-500",
        buttonHover: "hover:bg-red-600",
        icon: "text-red-500",
      },
      orange: {
        bg: "bg-orange-50",
        border: "border-orange-100",
        ring: "ring-orange-300",
        borderL: "border-l-orange-400",
        badgeBg: "bg-orange-50",
        badgeText: "text-orange-700",
        badgeBorder: "border-orange-200",
        buttonBg: "bg-orange-500",
        buttonHover: "hover:bg-orange-600",
        icon: "text-orange-500",
      },
      teal: {
        bg: "bg-teal-50",
        border: "border-teal-100",
        ring: "ring-teal-300",
        borderL: "border-l-teal-400",
        badgeBg: "bg-teal-50",
        badgeText: "text-teal-700",
        badgeBorder: "border-teal-200",
        buttonBg: "bg-teal-500",
        buttonHover: "hover:bg-teal-600",
        icon: "text-teal-500",
      },
      indigo: {
        bg: "bg-indigo-50",
        border: "border-indigo-100",
        ring: "ring-indigo-300",
        borderL: "border-l-indigo-400",
        badgeBg: "bg-indigo-50",
        badgeText: "text-indigo-700",
        badgeBorder: "border-indigo-200",
        buttonBg: "bg-indigo-500",
        buttonHover: "hover:bg-indigo-600",
        icon: "text-indigo-500",
      },
      gray: {
        bg: "bg-gray-50",
        border: "border-gray-100",
        ring: "ring-gray-300",
        borderL: "border-l-gray-400",
        badgeBg: "bg-gray-50",
        badgeText: "text-gray-700",
        badgeBorder: "border-gray-200",
        buttonBg: "bg-gray-500",
        buttonHover: "hover:bg-gray-600",
        icon: "text-gray-500",
      },
    };
    return colorMap[color] || colorMap.gray;
  };

  // Show loading state
  if (loading) {
    return (
      <div className="h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando tareas...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">{error}</h3>
          <Button onClick={fetchTasks}>Reintentar</Button>
        </div>
      </div>
    );
  }

  return (
    <TooltipProvider>
    <div className="h-screen bg-background flex flex-col overflow-hidden">
      {/* Header */}
      <header className="border-b border-border bg-white flex-shrink-0">
        <div className="container mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <ListTodo className="w-5 h-5" />
                <h1 className="text-lg font-semibold">Mis tareas</h1>
              </div>

              {/* Site Selector - Show if there are Jira sites */}
              {jiraConnected && sites.length > 0 && (
                <JiraSiteSelector
                  showAddButton={false}
                  onAddSite={connectNewSite}
                />
              )}

              {/* Project Selector - Only show if Jira is connected */}
              {jiraConnected && jiraProjects.length > 0 && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="gap-2">
                      {loadingProjects ? (
                        <>
                          <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin" />
                          Cargando...
                        </>
                      ) : selectedProject ? (
                        <>
                          {selectedProject.avatarUrls?.['16x16'] && (
                            <img
                              src={selectedProject.avatarUrls['16x16']}
                              alt=""
                              className="w-4 h-4 rounded"
                            />
                          )}
                          <span className="font-semibold">{selectedProject.key}</span>
                          <span className="text-gray-500">·</span>
                          <span>{selectedProject.name}</span>
                          <ChevronDown className="w-3 h-3 ml-1" />
                        </>
                      ) : (
                        <>
                          Seleccionar proyecto
                          <ChevronDown className="w-3 h-3 ml-1" />
                        </>
                      )}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-64">
                    <DropdownMenuLabel>Proyectos de Jira</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {jiraProjects.map((project) => (
                      <DropdownMenuItem
                        key={project.id}
                        onClick={() => handleProjectChange(project)}
                        className="cursor-pointer"
                      >
                        <div className="flex items-center gap-2 w-full">
                          {project.avatarUrls?.['16x16'] && (
                            <img
                              src={project.avatarUrls['16x16']}
                              alt=""
                              className="w-4 h-4 rounded"
                            />
                          )}
                          <span className="font-semibold">{project.key}</span>
                          <span className="text-gray-500 text-xs flex-1">
                            {project.name}
                          </span>
                          {selectedProject?.id === project.id && (
                            <CheckCircle2 className="w-4 h-4 text-blue-600" />
                          )}
                        </div>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
              <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg">
                <Search className="w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar tareas..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent border-none outline-none text-sm w-64"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery("")} className="hover:bg-gray-200 rounded p-0.5">
                    <X className="w-3 h-3 text-gray-500" />
                  </button>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {/* Status Filter */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Filter className="w-4 h-4 mr-2" />
                    {statusFilter === "All" ? "Status" : statusFilter}
                    {statusFilter !== "All" && (
                      <Badge className="ml-2 bg-blue-500 text-white px-1.5 py-0 text-xs">1</Badge>
                    )}
                    <ChevronDown className="w-3 h-3 ml-1" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setStatusFilter("All")}>
                    <span className={statusFilter === "All" ? "font-semibold" : ""}>Todos</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter("Pending")}>
                    <span className={statusFilter === "Pending" ? "font-semibold" : ""}>Pendiente</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter("In Progress")}>
                    <span className={statusFilter === "In Progress" ? "font-semibold" : ""}>En progreso</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter("Completed")}>
                    <span className={statusFilter === "Completed" ? "font-semibold" : ""}>Completado</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {statusFilter !== "All" && (
                <Button variant="ghost" size="sm" onClick={clearAllFilters}>
                  Borrar Filtro
                </Button>
              )}

              {/* View Toggle */}
              <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
                <Button
                  variant="ghost"
                  size="sm"
                  className={`h-7 px-3 ${viewMode === "table" ? "bg-white shadow-sm" : "hover:bg-gray-200"}`}
                  onClick={() => setViewMode("table")}
                >
                  <LayoutList className="w-4 h-4 mr-1.5" />
                  Tabla
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className={`h-7 px-3 ${viewMode === "kanban" ? "bg-white shadow-sm" : "hover:bg-gray-200"}`}
                  onClick={() => setViewMode("kanban")}
                >
                  <LayoutGrid className="w-4 h-4 mr-1.5" />
                  Kanban
                </Button>
              </div>

              {/* Add Task Button */}
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={handleAddTask}>
                <Plus className="w-4 h-4 mr-2" />
                Agregar Tarea
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Content - Scrollable */}
      <div className="flex-1 overflow-y-auto" style={{ scrollbarGutter: 'stable' }}>
        <div className="container mx-auto px-6 py-6">
          {/* Greeting Section */}
          <div className="mb-6">
            <p className="text-sm text-gray-500 mb-1">
              {new Date().toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
            <h2 className="text-2xl font-bold mb-4">Buen dia!</h2>

            {/* Stats Pills */}
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-500" />
                <span className="font-medium">{stats.timeSaved}</span>
                <span className="text-gray-500">Tiempo ahorrado</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span className="font-medium">{stats.completed}</span>
                <span className="text-gray-500">Completados</span>
              </div>
              <div className="flex items-center gap-2">
                <Circle className="w-4 h-4 text-amber-500" />
                <span className="font-medium">{stats.inProgress}</span>
                <span className="text-gray-500">En progreso</span>
              </div>
            </div>
          </div>

          {/* Conditional View: Table or Kanban */}
          {viewMode === "kanban" ? (
            /* Kanban View */
            <div className="grid gap-6" style={{ gridTemplateColumns: `repeat(${columns.length + 1}, minmax(300px, 1fr))` }}>
              {/* Dynamic Columns */}
              {columns.map((column, index) => {
                const colorClasses = getColorClasses(column.color);
                const statusKey = column.status || column.frontendStatus || column.name;
                const columnTasks = tasksByStatus[statusKey] || [];

                return (
                  <Card
                    key={column.id}
                    className={`border-gray-200 transition-all duration-300 pt-0 kanban-column-card ${
                      draggedColumn?.id === column.id ? 'opacity-50 scale-95' : ''
                    }`}
                    onDragOver={handleColumnDragOver}
                    onDragEnter={(e) => handleColumnDragEnter(e, column, index)}
                    onDrop={(e) => handleColumnDrop(e, column)}
                  >
                    <CardHeader className={`p-3 border-b ${colorClasses.border}`}>
                      <CardTitle className="text-sm font-semibold flex items-center justify-between m-0">
                        <div className="flex items-center gap-2">
                          <div
                            className="column-drag-handle"
                            draggable={true}
                            onDragStart={(e) => handleColumnDragStart(e, column, index)}
                            onDragEnd={handleColumnDragEnd}
                          >
                            <GripVertical className="w-4 h-4 text-gray-400 cursor-grab active:cursor-grabbing" />
                          </div>
                          <Circle className={`w-4 h-4 ${colorClasses.icon}`} />
                          <span>{column.name}</span>
                          <Badge variant="outline" className="bg-white text-xs">{columnTasks.length}</Badge>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Column Options</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleEditColumn(column)}>
                              <Edit className="w-4 h-4 mr-2" />
                              Renombrar
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleChangeColumnColor(column)}>
                              <Palette className="w-4 h-4 mr-2" />
                              Cambiar color
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleDeleteColumn(column)} className="text-red-600">
                              <Trash className="w-4 h-4 mr-2" />
                              Borrar
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </CardTitle>
                    </CardHeader>
                    <CardContent
                      className="pt-4 min-h-[200px] kanban-column"
                      onDragOver={(e) => {
                        if (draggedColumn) {
                          // Don't interfere with column dragging
                          return;
                        }
                        if (draggedTask) {
                          e.preventDefault();
                          e.dataTransfer.dropEffect = "move";
                        }
                      }}
                      onDragEnter={(e) => {
                        if (draggedColumn) {
                          // Don't interfere with column dragging
                          return;
                        }
                        if (draggedTask) {
                          handleTaskColumnDragEnter(e, statusKey);
                        }
                      }}
                      onDrop={(e) => {
                        if (draggedColumn) {
                          // Don't interfere with column dragging
                          return;
                        }
                        if (draggedTask) {
                          handleDrop(e, statusKey);
                        }
                      }}
                    >
                      <div className="space-y-3">
                        {columnTasks.map((task, taskIndex) => {
                          return (
                          <div
                            key={task.key || task.id}
                            className="animate-in fade-in slide-in-from-top-1 duration-300"
                            style={{ animationFillMode: 'backwards', animationDelay: `${taskIndex * 50}ms` }}
                          >
                            <Card
                              className={`border-l-4 ${colorClasses.borderL} bg-white hover:shadow-xl transition-shadow duration-300 cursor-grab active:cursor-grabbing ${
                                dropTargetTaskId === task.id ? 'ring-2 ring-blue-400 shadow-xl' : ''
                              }`}
                              draggable={true}
                              onDragStart={(e) => handleDragStart(e, task)}
                              onDragEnd={handleDragEnd}
                              onDragOver={(e) => handleTaskDragOver(e, task)}
                              onDragLeave={handleTaskDragLeave}
                              onDrop={(e) => handleTaskDrop(e, task, statusKey)}
                            >
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between mb-3">
                              <p
                                className={`text-sm font-semibold flex-1 pr-2 cursor-pointer hover:underline ${
                                  statusKey === "Completed" ? "text-gray-500 line-through" : "text-gray-900"
                                }`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEditTask(task);
                                }}
                              >
                                {task.name}
                              </p>
                              <Badge variant="outline" className={`${colorClasses.badgeBg} ${colorClasses.badgeText} ${colorClasses.badgeBorder} text-xs`}>
                                {statusKey === "Completed" && <CheckCircle2 className="w-3 h-3 mr-1" />}
                                {statusKey}
                              </Badge>
                            </div>

                            {/* Quick Priority - Show for Jira issues */}
                            {task.isJiraIssue && task.fields?.priority && (
                              <div className="mb-3">
                                <PriorityDropdown
                                  issue={task}
                                  onPriorityChange={(updatedIssue) => {
                                    setMyTasks(myTasks.map(t =>
                                      t.id === updatedIssue.id ? {
                                        ...t,
                                        priority: updatedIssue.fields.priority.name.toLowerCase(),
                                        fields: updatedIssue.fields
                                      } : t
                                    ));
                                  }}
                                />
                              </div>
                            )}

                            <div className="flex items-center justify-between mb-3">
                              <div className={`flex items-center gap-3 text-xs ${
                                statusKey === "Completed" ? "text-gray-400" : "text-gray-500"
                              }`}>
                                {task.commentsList && task.commentsList.length > 0 && (
                                  <div className="flex items-center gap-1">
                                    <MessageSquare className="w-3.5 h-3.5" />
                                    <span>{task.commentsList.length}</span>
                                  </div>
                                )}
                                {task.attachmentsList && task.attachmentsList.length > 0 && (
                                  <div className="flex items-center gap-1">
                                    <Paperclip className="w-3.5 h-3.5" />
                                    <span>{task.attachmentsList.length}</span>
                                  </div>
                                )}
                              </div>
                              {/* Quick Assign - Use AssigneeDropdown for Jira issues */}
                              {task.isJiraIssue && selectedProject ? (
                                <AssigneeDropdown
                                  issue={task}
                                  projectKey={selectedProject.key}
                                  onAssigneeChange={(updatedIssue) => {
                                    // Update task in state with new assignee
                                    setMyTasks(myTasks.map(t =>
                                      t.id === updatedIssue.id ? {
                                        ...t,
                                        assignee: updatedIssue.fields.assignee ? {
                                          id: updatedIssue.fields.assignee.accountId,
                                          name: updatedIssue.fields.assignee.displayName,
                                          email: updatedIssue.fields.assignee.emailAddress,
                                          initials: updatedIssue.fields.assignee.displayName?.substring(0, 2).toUpperCase(),
                                          color: "bg-blue-500",
                                          avatar_url: updatedIssue.fields.assignee.avatarUrls?.['48x48'],
                                        } : null,
                                        fields: updatedIssue.fields
                                      } : t
                                    ));
                                  }}
                                />
                              ) : (
                                <>
                                  {/* For local tasks, show read-only avatar */}
                                  {task.assignee && (
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <Avatar className={`h-7 w-7 border-2 border-white shadow-sm cursor-pointer ${
                                          statusKey === "Completed" ? "opacity-70" : ""
                                        }`}>
                                          <AvatarFallback className={`${task.assignee.color} text-white text-xs font-semibold`}>
                                            {task.assignee.initials}
                                          </AvatarFallback>
                                        </Avatar>
                                      </TooltipTrigger>
                                      <TooltipContent>
                                        <p>{task.assignee.name}</p>
                                      </TooltipContent>
                                    </Tooltip>
                                  )}
                                  {!task.assignee && (
                                    <Avatar className="h-7 w-7 border-2 border-white shadow-sm">
                                      <AvatarFallback className="bg-gray-400 text-white text-xs font-semibold">
                                        ?
                                      </AvatarFallback>
                                    </Avatar>
                                  )}
                                </>
                              )}
                            </div>
                            {/* Dynamic action buttons based on column */}
                            {statusKey === "Pending" && (
                              <Button
                                size="sm"
                                className={`w-full h-8 text-xs ${colorClasses.buttonBg} ${colorClasses.buttonHover} text-white`}
                                onClick={(e) => { e.stopPropagation(); moveTask(task.id, "In Progress"); }}
                              >
                                Iniciar Tarea
                              </Button>
                            )}
                            {statusKey === "In Progress" && (
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="flex-1 h-8 text-xs border-gray-300 hover:bg-gray-50"
                                  onClick={(e) => { e.stopPropagation(); moveTask(task.id, "Pending"); }}
                                >
                                  Atras
                                </Button>
                                <Button
                                  size="sm"
                                  className={`flex-1 h-8 text-xs ${colorClasses.buttonBg} ${colorClasses.buttonHover} text-white`}
                                  onClick={(e) => { e.stopPropagation(); moveTask(task.id, "Completed"); }}
                                >
                                  Completar
                                </Button>
                              </div>
                            )}
                            {statusKey === "Completed" && (
                              <Button
                                size="sm"
                                variant="outline"
                                className={`w-full h-8 text-xs border-${column.color}-300 text-${column.color}-600 hover:bg-${column.color}-50`}
                                onClick={(e) => { e.stopPropagation(); moveTask(task.id, "In Progress"); }}
                              >
                                Reabrir Tarea
                              </Button>
                            )}

                            {/* Quick Comment - Show for Jira issues */}
                            {task.isJiraIssue && (
                              <div className="mt-3 pt-3 border-t border-gray-100">
                                <QuickComment
                                  issue={task}
                                  onCommentAdded={() => {
                                    // Optionally refetch the issue to get updated comment count
                                    // For now, just show a success message
                                    console.log('Comment added successfully');
                                  }}
                                />
                              </div>
                            )}
                          </CardContent>
                        </Card>
                          </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}

              {/* Add Column Button */}
              <div className="flex items-start pt-3">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-10 w-10 rounded-lg border-2 border-dashed border-gray-300 bg-gray-50/50 hover:bg-gray-100/50 hover:border-gray-400 transition-all p-0"
                  onClick={() => setAddColumnDialog(true)}
                >
                  <Plus className="w-5 h-5 text-gray-400" />
                </Button>
              </div>
            </div>
          ) : (
            /* Table View */
            <div className="grid grid-cols-3 gap-6">
              {/* Main Content - Tasks Table */}
              <div className="col-span-2">
              <Card className="border-gray-200">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-base font-semibold">Mis tareas</CardTitle>
                      {stats.showing !== stats.total && (
                        <span className="text-xs text-gray-500">
                          Mostrando {stats.showing} de {stats.total}
                        </span>
                      )}
                    </div>
                    <Button variant="link" size="sm" className="text-xs text-blue-600">
                      Ver todo
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  {filteredTasks.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-gray-500 text-sm">No hay tareas encontradas para tus filtros</p>
                      {(searchQuery || statusFilter !== "All") && (
                        <Button variant="link" size="sm" onClick={clearAllFilters} className="mt-2">
                          Limpiar filtros
                        </Button>
                      )}
                    </div>
                  ) : (
                  <Table>
                    <TableHeader>
                      <TableRow className="border-gray-200 hover:bg-transparent">
                        <TableHead className="text-xs font-medium text-gray-600">Nombre de Tarea</TableHead>
                        <TableHead className="text-xs font-medium text-gray-600 text-center">Responsable</TableHead>
                        <TableHead className="text-xs font-medium text-gray-600 text-center">Estatus</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredTasks.map((task) => (
                        <TableRow key={task.key || task.id} className="border-gray-100 hover:bg-gray-50/50">
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="flex items-center gap-2 text-gray-400">
                                {task.commentsList && task.commentsList.length > 0 && (
                                  <div className="flex items-center gap-1">
                                    <MessageSquare className="w-3.5 h-3.5" />
                                    <span className="text-xs">{task.commentsList.length}</span>
                                  </div>
                                )}
                                {task.attachmentsList && task.attachmentsList.length > 0 && (
                                  <div className="flex items-center gap-1">
                                    <Paperclip className="w-3.5 h-3.5" />
                                    <span className="text-xs">{task.attachmentsList.length}</span>
                                  </div>
                                )}
                              </div>
                              <span
                                className="text-sm font-medium cursor-pointer hover:underline"
                                onClick={() => handleEditTask(task)}
                              >
                                {task.name}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="flex items-center justify-center">
                              {/* Quick Assign - Use AssigneeDropdown for Jira issues */}
                              {task.isJiraIssue && selectedProject ? (
                                <AssigneeDropdown
                                  issue={task}
                                  projectKey={selectedProject.key}
                                  onAssigneeChange={(updatedIssue) => {
                                    setMyTasks(myTasks.map(t =>
                                      t.id === updatedIssue.id ? {
                                        ...t,
                                        assignee: updatedIssue.fields.assignee ? {
                                          id: updatedIssue.fields.assignee.accountId,
                                          name: updatedIssue.fields.assignee.displayName,
                                          email: updatedIssue.fields.assignee.emailAddress,
                                          initials: updatedIssue.fields.assignee.displayName?.substring(0, 2).toUpperCase(),
                                          color: "bg-blue-500",
                                          avatar_url: updatedIssue.fields.assignee.avatarUrls?.['48x48'],
                                        } : null,
                                        fields: updatedIssue.fields
                                      } : t
                                    ));
                                  }}
                                />
                              ) : (
                                <Avatar className="h-7 w-7">
                                  <AvatarFallback className={`${task.assignee ? task.assignee.color : 'bg-gray-400'} text-white text-xs font-semibold`}>
                                    {task.assignee ? task.assignee.initials : '?'}
                                  </AvatarFallback>
                                </Avatar>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="flex items-center justify-center">
                              {/* Quick Priority - Use PriorityDropdown for Jira issues */}
                              {task.isJiraIssue && task.fields?.priority ? (
                                <PriorityDropdown
                                  issue={task}
                                  onPriorityChange={(updatedIssue) => {
                                    setMyTasks(myTasks.map(t =>
                                      t.id === updatedIssue.id ? {
                                        ...t,
                                        priority: updatedIssue.fields.priority.name.toLowerCase(),
                                        fields: updatedIssue.fields
                                      } : t
                                    ));
                                  }}
                                />
                              ) : (
                                <span className="text-xs text-gray-500 capitalize">{task.priority || '-'}</span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <TaskStatusDisplay
                              task={task}
                              onStatusChange={(updatedTask) => {
                                setMyTasks(myTasks.map(t =>
                                  t.id === updatedTask.id ? updatedTask : t
                                ));
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleEditTask(task)}>
                                  <Edit className="w-4 h-4 mr-2" />
                                  Editar tarea
                                </DropdownMenuItem>

                                {/* Jira Actions - Only for Jira issues */}
                                {task.isJiraIssue && task.key && (
                                  <>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuLabel className="text-xs font-semibold text-gray-500">
                                      Jira Actions
                                    </DropdownMenuLabel>
                                    <DropdownMenuItem
                                      onClick={() => {
                                        // Construct Jira URL
                                        const baseUrl = selectedSite?.url || 'https://your-domain.atlassian.net';
                                        const jiraUrl = `${baseUrl}/browse/${task.key}`;
                                        window.open(jiraUrl, '_blank');
                                      }}
                                    >
                                      <ExternalLink className="w-4 h-4 mr-2" />
                                      Open in Jira
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onClick={() => {
                                        navigator.clipboard.writeText(task.key);
                                        // Optional: show a toast notification
                                        console.log(`Copied: ${task.key}`);
                                      }}
                                    >
                                      <Copy className="w-4 h-4 mr-2" />
                                      Copy Issue Key
                                    </DropdownMenuItem>
                                  </>
                                )}

                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => handleDeleteTask(task)} className="text-red-600">
                                  <Trash className="w-4 h-4 mr-2" />
                                  Borrar tarea
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Sidebar - Schedule & Notes */}
            <div className="col-span-1 space-y-4">
              {/* Schedule Widget */}
              <Card className="border-gray-200">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-semibold">Agenda</CardTitle>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem>Ver calendario</DropdownMenuItem>
                        <DropdownMenuItem>Agregar evento</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Week Days */}
                  <div className="grid grid-cols-7 gap-1">
                    {weekDays.map((day, i) => (
                      <button
                        key={i}
                        onClick={() => setSelectedDay(i)}
                        className={`text-center py-2 px-1 rounded-lg text-xs font-medium transition-colors ${
                          selectedDay === i
                            ? 'bg-blue-600 text-white'
                            : 'hover:bg-gray-100 text-gray-700'
                        }`}
                      >
                        <div className="text-[10px] opacity-70 mb-0.5">{day.split(' ')[0]}</div>
                        <div>{day.split(' ')[1]}</div>
                      </button>
                    ))}
                  </div>

                  {/* Events */}
                  <div className="space-y-2">
                    {scheduleEvents.map((event) => (
                      <div key={event.id} className="flex items-start gap-2 p-2 rounded-lg hover:bg-gray-50">
                        <div className="flex-shrink-0 mt-1">
                          {event.icon === 'meeting' && <Circle className="w-3 h-3 text-emerald-500 fill-emerald-500" />}
                          {event.icon === 'review' && <Circle className="w-3 h-3 text-blue-500 fill-blue-500" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-gray-900 line-clamp-2">{event.title}</p>
                          <p className="text-[10px] text-gray-500 mt-0.5">{event.time}</p>
                          <div className="flex items-center gap-1 mt-1">
                            {event.attendees.map((attendee, i) => (
                              <Avatar key={i} className="h-5 w-5 border border-white">
                                <AvatarFallback className={`${attendee.color} text-white text-[10px] font-semibold`}>
                                  {attendee.initials}
                                </AvatarFallback>
                              </Avatar>
                            ))}
                          </div>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                              <MoreVertical className="w-3 h-3" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent>
                            <DropdownMenuItem>Edit</DropdownMenuItem>
                            <DropdownMenuItem>Delete</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Notes Widget */}
              <Card className="border-gray-200">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-semibold">Notas</CardTitle>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem>Agregar nota</DropdownMenuItem>
                        <DropdownMenuItem>Limpiar todo</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {notes.map((note) => (
                    <div key={note.id} className="space-y-1">
                      <div className="flex items-start gap-2">
                        <input
                          type="checkbox"
                          checked={note.checked}
                          onChange={(e) => {
                            setNotes(notes.map(n =>
                              n.id === note.id ? { ...n, checked: e.target.checked } : n
                            ));
                          }}
                          className="mt-0.5 rounded border-gray-300"
                        />
                        <div className="flex-1">
                          <p className={`text-xs font-medium ${note.checked ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                            {note.title}
                          </p>
                          <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-2">{note.content}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
          )}
        </div>
      </div>
    </div>

    {/* Edit Column Dialog */}
    <Dialog open={editColumnDialog} onOpenChange={setEditColumnDialog}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar nombre de columna</DialogTitle>
          <DialogDescription>Cambia el nombre de esta columna</DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <Label htmlFor="column-name">Nombre de Columna</Label>
          <Input
            id="column-name"
            value={editingColumnName}
            onChange={(e) => setEditingColumnName(e.target.value)}
            className="mt-2"
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setEditColumnDialog(false)}>Cancel</Button>
          <Button onClick={handleSaveColumnName}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    {/* Color Picker Dialog */}
    <Dialog open={colorPickerDialog} onOpenChange={setColorPickerDialog}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cambiar el color de la columna</DialogTitle>
          <DialogDescription>Selecciona un color para esta columna</DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <div className="grid grid-cols-3 gap-3">
            {columnColors.map((color) => (
              <button
                key={color.name}
                onClick={() => handleSaveColumnColor(color.name)}
                className={`${color.class} h-16 rounded-lg hover:scale-105 transition-transform flex items-center justify-center text-white font-semibold shadow-md`}
              >
                {color.label}
              </button>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>

    {/* Delete Column Dialog */}
    <Dialog open={deleteColumnDialog} onOpenChange={setDeleteColumnDialog}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Borrar columna</DialogTitle>
          <DialogDescription>
            ¿Estas seguro que deseas borrar "{selectedColumn?.name}"? Todas las tareas en esta columna tendran que moverse.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setDeleteColumnDialog(false)}>Cancel</Button>
          <Button variant="destructive" onClick={confirmDeleteColumn}>Delete</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    {/* Add Column Dialog */}
    <Dialog open={addColumnDialog} onOpenChange={setAddColumnDialog}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Agrega nueva columna</DialogTitle>
          <DialogDescription>Crea una nueva columna para tu tablero</DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
          <div>
            <Label htmlFor="new-column-name">Nombre de columna</Label>
            <Input
              id="new-column-name"
              value={editingColumnName}
              onChange={(e) => setEditingColumnName(e.target.value)}
              placeholder="e.g., Review, Testing"
              className="mt-2"
            />
          </div>
          <div>
            <Label>Color de columna</Label>
            <div className="grid grid-cols-3 gap-3 mt-2">
              {columnColors.map((color) => (
                <button
                  key={color.name}
                  onClick={() => setNewColumnColor(color.name)}
                  className={`${color.class} h-16 rounded-lg hover:scale-105 transition-transform flex items-center justify-center text-white font-semibold shadow-md ${
                    newColumnColor === color.name ? 'ring-4 ring-offset-2 ring-gray-400' : ''
                  }`}
                >
                  {color.label}
                </button>
              ))}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => {
            setAddColumnDialog(false);
            setEditingColumnName("");
            setNewColumnColor("gray");
          }}>Cancel</Button>
          <Button onClick={handleAddColumn}>Agregar Columna</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    {/* Add Task Dialog */}
    <Dialog open={addTaskDialog} onOpenChange={setAddTaskDialog}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Agregar nueva tarea</DialogTitle>
          <DialogDescription>Crea una nueva tarea para tu flujo de trabajo</DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
          <div>
            <Label htmlFor="task-name">Nombre de Tarea</Label>
            <Input
              id="task-name"
              value={taskForm.name}
              onChange={(e) => setTaskForm({ ...taskForm, name: e.target.value })}
              placeholder="Ingresa el nombre de la tarea..."
              className="mt-2"
            />
          </div>
          <div>
            <Label htmlFor="task-status">Estatus</Label>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="w-full mt-2 justify-between">
                  {taskForm.status}
                  <ChevronDown className="w-4 h-4 ml-2" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-full">
                <DropdownMenuItem onClick={() => setTaskForm({ ...taskForm, status: "Pending" })}>
                  Pendiente
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTaskForm({ ...taskForm, status: "In Progress" })}>
                  En progreso
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTaskForm({ ...taskForm, status: "Completed" })}>
                  Completado
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setAddTaskDialog(false)}>Cancel</Button>
          <Button onClick={handleSaveNewTask}>Agregar Tarea</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    {/* Edit Task Dialog */}
    <Dialog open={editTaskDialog} onOpenChange={setEditTaskDialog}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Detalles de la tarea</DialogTitle>
          <DialogDescription>Ver y editar informacion de las tareas</DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-5">
          {/* Task Name */}
          <div>
            <Label htmlFor="edit-task-name" className="text-sm font-semibold">Task Name</Label>
            <Input
              id="edit-task-name"
              value={taskForm.name}
              onChange={(e) => setTaskForm({ ...taskForm, name: e.target.value })}
              placeholder="Ingresa el nombre de la tarea..."
              className="mt-2"
            />
          </div>

          {/* Status */}
          <div>
            <Label htmlFor="edit-task-status" className="text-sm font-semibold">Status</Label>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="w-full mt-2 justify-between">
                  {taskForm.status}
                  <ChevronDown className="w-4 h-4 ml-2" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-full">
                <DropdownMenuItem onClick={() => setTaskForm({ ...taskForm, status: "Pending" })}>
                  Pending
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTaskForm({ ...taskForm, status: "In Progress" })}>
                  In Progress
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTaskForm({ ...taskForm, status: "Completed" })}>
                  Completed
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Assignee Info */}
          <div>
            <Label className="text-sm font-semibold">Assigned To</Label>
            <div className="relative mt-2">
              <div className="flex items-center gap-2">
                <Avatar className="h-6 w-6 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none z-10">
                  <AvatarFallback className={`${taskForm.assignee.color} text-white text-[10px] font-semibold`}>
                    {taskForm.assignee.initials}
                  </AvatarFallback>
                </Avatar>
                <Input
                  placeholder="Unassigned"
                  value={assigneeSearch}
                  onChange={handleAssigneeSearchChange}
                  onKeyDown={(e) => {
                    const filteredUsers = assigneeUserStartedTyping && assigneeSearch.trim()
                      ? availableUsers.filter(user =>
                          user.name.toLowerCase().includes(assigneeSearch.toLowerCase()) &&
                          user.name !== taskForm.assignee.name
                        )
                      : availableUsers.filter(user => user.name !== taskForm.assignee.name);
                    handleAssigneeKeyDown(e, filteredUsers);
                  }}
                  onFocus={handleAssigneeFocus}
                  onBlur={() => setTimeout(() => setShowAssigneeDropdown(false), 200)}
                  className="pl-10 text-sm"
                />
              </div>

              {/* Dropdown */}
              {showAssigneeDropdown && (
                <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                  {(assigneeUserStartedTyping && assigneeSearch.trim()
                    ? availableUsers.filter(user =>
                        user.name.toLowerCase().includes(assigneeSearch.toLowerCase()) &&
                        user.name !== taskForm.assignee.name
                      )
                    : availableUsers.filter(user => user.name !== taskForm.assignee.name)
                  ).map((user, index) => (
                    <div
                      key={user.name}
                      className={`px-3 py-2.5 cursor-pointer flex items-center gap-2.5 ${
                        index === selectedAssigneeIndex ? 'bg-blue-50 border-l-2 border-blue-500' : 'hover:bg-gray-50'
                      }`}
                      onClick={() => {
                        setTaskForm({ ...taskForm, assignee: user });
                        setAssigneeSearch(user.name);
                        setShowAssigneeDropdown(false);
                        setSelectedAssigneeIndex(0);
                        setAssigneeUserStartedTyping(false);
                      }}
                    >
                      <Avatar className="h-6 w-6">
                        <AvatarFallback className={`${user.color} text-white text-[10px] font-semibold`}>
                          {user.initials}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm">{user.name}</span>
                    </div>
                  ))}
                  {assigneeUserStartedTyping && assigneeSearch.trim() &&
                   availableUsers.filter(user =>
                     user.name.toLowerCase().includes(assigneeSearch.toLowerCase()) &&
                     user.name !== taskForm.assignee.name
                   ).length === 0 && (
                    <div className="px-3 py-2.5 text-sm text-gray-500 text-center">
                      No users found
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Comments Section */}
          <div>
            <Label className="text-sm font-semibold">Comments ({taskForm.commentsList.length})</Label>
            <div className="mt-2 space-y-3">
              {taskForm.commentsList.length > 0 ? (
                <div className="max-h-48 overflow-y-auto space-y-2 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  {taskForm.commentsList.map((comment) => {
                    // Handle backend comment structure
                    const authorName = comment.author?.display_name || comment.author || 'Usuario';
                    const commentText = comment.content || comment.text || '';
                    const commentTime = comment.created_at
                      ? new Date(comment.created_at).toLocaleString('es-ES', {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })
                      : comment.time || '';

                    return (
                      <div key={comment.id} className="bg-white p-3 rounded-lg border border-gray-200">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-semibold text-gray-900">{authorName}</span>
                          <span className="text-xs text-gray-500">{commentTime}</span>
                        </div>
                        <div className="text-sm text-gray-700">{highlightMentions(commentText)}</div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-gray-500 italic p-3 bg-gray-50 rounded-lg border border-gray-200">No comments yet</p>
              )}
              <div className="relative">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    {(() => {
                      const isMentionMode = newComment.substring(0, cursorPosition).lastIndexOf('@') > newComment.substring(0, cursorPosition).lastIndexOf('#');
                      const filteredOptions = isMentionMode
                        ? availableUsers.filter(user => user.name.toLowerCase().includes(mentionSearch))
                        : jiraTickets.filter(ticket => ticket.key.includes(mentionSearch) || ticket.summary.toLowerCase().includes(mentionSearch.toLowerCase()));

                      return (
                        <>
                          <Input
                            placeholder="Añade un comentario... (usa @ para menciones, # para Jira tickets)"
                            value={newComment}
                            onChange={handleCommentChange}
                            onKeyDown={(e) => handleCommentKeyDown(e, filteredOptions, isMentionMode)}
                          />
                          {/* Dropdown de menciones */}
                          {showMentionDropdown && (
                            <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                              {isMentionMode ? (
                                // Mostrar usuarios
                                <>
                                  <div className="px-3 py-2 text-xs font-semibold text-gray-500 border-b">Mention user</div>
                                  {filteredOptions.map((user, index) => (
                                    <div
                                      key={user.name}
                                      className={`px-3 py-2 cursor-pointer flex items-center gap-2 ${
                                        index === selectedMentionIndex ? 'bg-blue-50 border-l-2 border-blue-500' : 'hover:bg-gray-50'
                                      }`}
                                      onClick={() => insertMention(user, 'user')}
                                    >
                                      <Avatar className="h-6 w-6">
                                        <AvatarFallback className={`${user.color} text-white text-xs font-semibold`}>
                                          {user.initials}
                                        </AvatarFallback>
                                      </Avatar>
                                      <span className="text-sm">{user.name}</span>
                                    </div>
                                  ))}
                                </>
                              ) : (
                                // Mostrar tickets de Jira
                                <>
                                  <div className="px-3 py-2 text-xs font-semibold text-gray-500 border-b">Jira tickets</div>
                                  {filteredOptions.map((ticket, index) => (
                                    <div
                                      key={ticket.key}
                                      className={`px-3 py-2 cursor-pointer ${
                                        index === selectedMentionIndex ? 'bg-purple-50 border-l-2 border-purple-500' : 'hover:bg-gray-50'
                                      }`}
                                      onClick={() => insertMention(ticket, 'jira')}
                                    >
                                      <div className="flex items-center gap-2">
                                        <span className="text-sm font-semibold text-purple-600">{ticket.key}</span>
                                      </div>
                                      <p className="text-xs text-gray-600 truncate">{ticket.summary}</p>
                                    </div>
                                  ))}
                                </>
                              )}
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </div>
                  <label htmlFor="comment-attachment" className="cursor-pointer">
                    <Button type="button" variant="outline" size="sm" onClick={() => document.getElementById('comment-attachment').click()}>
                      <Paperclip className="w-4 h-4" />
                    </Button>
                  </label>
                  <input
                    type="file"
                    id="comment-attachment"
                    className="hidden"
                    onChange={handleAddCommentAttachment}
                  />
                  <Button onClick={handleAddComment} size="sm">
                    <MessageSquare className="w-4 h-4" />
                  </Button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Tip: Usa @ para menciones, # para Jira tickets
                </p>
              </div>
            </div>
          </div>

          {/* Attachments Section */}
          <div>
            <Label className="text-sm font-semibold">Adjuntos ({taskForm.attachmentsList.length})</Label>
            <div className="mt-2 space-y-3">
              {taskForm.attachmentsList.length > 0 && (
                <div className="space-y-2 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  {taskForm.attachmentsList.map((attachment) => {
                    // Handle backend attachment structure
                    const fileName = attachment.original_name || attachment.name || 'archivo';
                    const fileSize = attachment.size_bytes
                      ? `${(attachment.size_bytes / 1024 / 1024).toFixed(2)} MB`
                      : attachment.size || '';

                    return (
                      <div key={attachment.id} className="flex items-center justify-between bg-white p-2 rounded-lg border border-gray-200">
                        <div className="flex items-center gap-2">
                          <Paperclip className="w-4 h-4 text-gray-400" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">{fileName}</p>
                            <p className="text-xs text-gray-500">{fileSize}</p>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0"
                          onClick={() => handleRemoveAttachment(attachment.id)}
                        >
                          <X className="w-3.5 h-3.5 text-red-500" />
                        </Button>
                      </div>
                    );
                  })}
                </div>
              )}
              <div>
                <input
                  type="file"
                  id="file-upload"
                  className="hidden"
                  onChange={handleAddAttachment}
                />
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => document.getElementById('file-upload').click()}
                >
                  <Paperclip className="w-4 h-4 mr-2" />
                  Agregar adjunto
                </Button>
              </div>
            </div>
          </div>
        </div>
        <DialogFooter className="flex items-center justify-between">
          <Button
            variant="destructive"
            onClick={() => {
              setEditTaskDialog(false);
              handleDeleteTask(selectedTask);
            }}
            className="mr-auto"
          >
            <Trash className="w-4 h-4 mr-2" />
            Borrar tarea
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setEditTaskDialog(false)}>Cancelar</Button>
            <Button onClick={handleSaveEditTask}>Guardar cambios</Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    {/* Delete Task Dialog */}
    <Dialog open={deleteTaskDialog} onOpenChange={setDeleteTaskDialog}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Borrar tarea</DialogTitle>
          <DialogDescription>
            ¿Estas seguro de querer borrar "{selectedTask?.name}"? Esta accion no se puede deshacer.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setDeleteTaskDialog(false)}>Cancel</Button>
          <Button variant="destructive" onClick={handleConfirmDeleteTask}>Delete</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    </TooltipProvider>
  );
}
