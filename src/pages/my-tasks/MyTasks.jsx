import { useState, useMemo } from "react";
import { useNotifications } from "@/lib/notifications-context";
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
  Download,
  FileText,
  File,
  Image as ImageIcon,
  FileCode,
  FileSpreadsheet,
  Eye,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

export default function MyTasks() {
  const { addNotification } = useNotifications();
  const [viewMode, setViewMode] = useState("table"); // "table" or "kanban"

  // Available team members for assignment
  const availableUsers = [
    { name: "Carlos Pérez", initials: "CP", color: "bg-blue-500" },
    { name: "María García", initials: "MG", color: "bg-pink-500" },
    { name: "Ana López", initials: "AL", color: "bg-purple-500" },
    { name: "Luis Hernández", initials: "LH", color: "bg-green-500" },
    { name: "Sofia Rodríguez", initials: "SR", color: "bg-orange-500" },
    { name: "Pedro Martínez", initials: "PM", color: "bg-indigo-500" }
  ];

  // Mock Jira tickets
  const jiraTickets = [
    { key: "PROJ-123", summary: "Implement OAuth2 authentication flow" },
    { key: "PROJ-124", summary: "Fix memory leak in API server" },
    { key: "PROJ-125", summary: "Update API documentation" },
    { key: "PROJ-126", summary: "Refactor claims processing pipeline" },
    { key: "PROJ-127", summary: "Add dark mode to dashboard" }
  ];

  // Mock Data - My Tasks (esto se reemplazará con datos reales de tu API)
  const [myTasks, setMyTasks] = useState([
    {
      id: 1,
      name: "Revisar logs críticos del servidor API",
      assignee: { name: "Carlos Pérez", initials: "CP", color: "bg-blue-500" },
      status: "In Progress",
      statusColor: "bg-emerald-100 text-emerald-700 border-emerald-200",
      dueDate: new Date(2025, 0, 20).toISOString(), // 20 de enero 2025
      commentsList: [
        { id: 1, author: "María García", text: "Encontré varios errores críticos en los logs. @Carlos podrías revisarlos?", time: "2 hours ago" },
        { id: 2, author: "Carlos Pérez", text: "Revisando ahora mismo. Creo que está relacionado con #PROJ-123", time: "1 hour ago" }
      ],
      attachmentsList: [
        { id: 1, name: "error-logs.txt", size: "2.4 MB", type: "text/plain", url: "data:text/plain;base64,RXJyb3IgbG9ncyBleGFtcGxl", uploadedAt: "2024-01-15T10:30:00Z" },
        { id: 2, name: "screenshot.png", size: "1.2 MB", type: "image/png", url: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", uploadedAt: "2024-01-15T11:00:00Z" }
      ]
    },
    {
      id: 2,
      name: "Configurar alertas para base de datos",
      assignee: { name: "María García", initials: "MG", color: "bg-pink-500" },
      status: "Pending",
      statusColor: "bg-amber-100 text-amber-700 border-amber-200",
      dueDate: new Date(2025, 0, 22).toISOString(), // 22 de enero 2025
      commentsList: [
        { id: 1, author: "Ana López", text: "¿Qué métricas necesitamos monitorear? @María García esto es similar a #PROJ-124", time: "3 hours ago" }
      ],
      attachmentsList: [
        { id: 1, name: "config.json", size: "45 KB", type: "application/json", url: "data:application/json;base64,eyJjb25maWciOiAidGVzdCJ9", uploadedAt: "2024-01-14T09:15:00Z" }
      ]
    },
    {
      id: 3,
      name: "Actualizar documentación de métricas",
      assignee: { name: "Ana López", initials: "AL", color: "bg-purple-500" },
      status: "Completed",
      statusColor: "bg-blue-100 text-blue-700 border-blue-200",
      dueDate: new Date(2025, 0, 18).toISOString(), // 18 de enero 2025
      commentsList: [],
      attachmentsList: []
    }
  ]);

  // Search and Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [assigneeFilter, setAssigneeFilter] = useState("All");
  const [showFilters, setShowFilters] = useState(false);

  // Drag and Drop State
  const [draggedTask, setDraggedTask] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);
  const [draggedColumn, setDraggedColumn] = useState(null);
  const [dragOverColumnIndex, setDraggedColumnIndex] = useState(null);
  const [dropTargetTaskId, setDropTargetTaskId] = useState(null);

  // Kanban Columns Configuration
  const [columns, setColumns] = useState([
    { id: "pending", name: "Pending", color: "amber", status: "Pending" },
    { id: "in-progress", name: "In Progress", color: "emerald", status: "In Progress" },
    { id: "completed", name: "Completed", color: "blue", status: "Completed" }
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
    dueDate: "",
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
  const [previewImage, setPreviewImage] = useState(null);
  const [showImagePreview, setShowImagePreview] = useState(false);

  // Notifications State
  const [notifications, setNotifications] = useState([]);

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
    setTaskForm({
      name: "",
      status: "Pending",
      assignee: { name: "Carlos Pérez", initials: "CP", color: "bg-blue-500" },
      dueDate: "",
      commentsList: [],
      attachmentsList: []
    });
    setAddTaskDialog(true);
  };

  const handleSaveNewTask = () => {
    if (!taskForm.name.trim()) return;

    const statusColorMap = {
      "Pending": "bg-amber-100 text-amber-700 border-amber-200",
      "In Progress": "bg-emerald-100 text-emerald-700 border-emerald-200",
      "Completed": "bg-blue-100 text-blue-700 border-blue-200"
    };

    const newTask = {
      id: Date.now(),
      name: taskForm.name,
      status: taskForm.status,
      statusColor: statusColorMap[taskForm.status],
      assignee: taskForm.assignee,
      dueDate: taskForm.dueDate || null,
      commentsList: [],
      attachmentsList: []
    };

    setMyTasks([...myTasks, newTask]);
    setAddTaskDialog(false);
    setTaskForm({
      name: "",
      status: "Pending",
      assignee: { name: "Carlos Pérez", initials: "CP", color: "bg-blue-500" },
      commentsList: [],
      attachmentsList: []
    });
  };

  const handleEditTask = (task) => {
    setSelectedTask(task);
    setTaskForm({
      name: task.name,
      status: task.status,
      assignee: task.assignee,
      dueDate: task.dueDate || "",
      commentsList: task.commentsList || [],
      attachmentsList: task.attachmentsList || []
    });
    setNewComment("");
    setAssigneeSearch(task.assignee.name); // Inicializar con el nombre del usuario asignado
    setEditTaskDialog(true);
  };

  const handleSaveEditTask = () => {
    if (!taskForm.name.trim()) return;

    const statusColorMap = {
      "Pending": "bg-amber-100 text-amber-700 border-amber-200",
      "In Progress": "bg-emerald-100 text-emerald-700 border-emerald-200",
      "Completed": "bg-blue-100 text-blue-700 border-blue-200"
    };

    // Verificar si el asignado cambió
    if (selectedTask.assignee.name !== taskForm.assignee.name) {
      addNotification({
        titulo: "Nueva tarea asignada",
        descripcion: `Se te ha asignado la tarea "${taskForm.name}"`,
        tipo: "Ticket"
      });
    }

    setMyTasks(myTasks.map(task =>
      task.id === selectedTask.id
        ? {
            ...task,
            name: taskForm.name,
            status: taskForm.status,
            statusColor: statusColorMap[taskForm.status],
            assignee: taskForm.assignee,
            dueDate: taskForm.dueDate || null,
            commentsList: taskForm.commentsList,
            attachmentsList: taskForm.attachmentsList
          }
        : task
    ));
    setEditTaskDialog(false);
    setSelectedTask(null);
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
    if (!showMentionDropdown) return;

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

  const handleAddComment = () => {
    if (!newComment.trim()) return;

    const comment = {
      id: Date.now(),
      author: "Current User", // En producción, esto vendría del usuario autenticado
      text: newComment,
      time: "Just now",
      attachments: [] // Adjuntos del comentario
    };

    // Detectar menciones en el comentario
    const mentionRegex = /@([A-Za-zÀ-ÿ\s]+?)(?=\s|$)/g;
    const mentions = [];
    let match;
    while ((match = mentionRegex.exec(newComment)) !== null) {
      const mentionedName = match[1].trim();
      mentions.push(mentionedName);
    }

    // Crear notificaciones para los usuarios mencionados
    mentions.forEach(mentionedName => {
      addNotification({
        titulo: "Te mencionaron en un comentario",
        descripcion: `${comment.author} te mencionó en "${selectedTask?.name}"`,
        tipo: "Ticket"
      });
    });

    setTaskForm({
      ...taskForm,
      commentsList: [...taskForm.commentsList, comment]
    });
    setNewComment("");
    setShowMentionDropdown(false);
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

  const handleAddAttachment = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    files.forEach((file) => {
      const reader = new FileReader();

      reader.onload = (event) => {
        const attachment = {
          id: Date.now() + Math.random(), // Asegurar IDs únicos para múltiples archivos
          name: file.name,
          size: file.size < 1024 * 1024
            ? `${(file.size / 1024).toFixed(1)} KB`
            : `${(file.size / 1024 / 1024).toFixed(2)} MB`,
          type: file.type,
          url: event.target.result, // Data URL para previsualización y descarga
          uploadedAt: new Date().toISOString()
        };

        setTaskForm((prev) => ({
          ...prev,
          attachmentsList: [...prev.attachmentsList, attachment]
        }));
      };

      reader.readAsDataURL(file);
    });

    // Reset input para permitir subir el mismo archivo otra vez
    e.target.value = '';
  };

  const handleRemoveAttachment = (attachmentId) => {
    setTaskForm({
      ...taskForm,
      attachmentsList: taskForm.attachmentsList.filter(att => att.id !== attachmentId)
    });
  };

  const handleDownloadAttachment = (attachment) => {
    const link = document.createElement('a');
    link.href = attachment.url;
    link.download = attachment.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePreviewImage = (attachment) => {
    setPreviewImage(attachment);
    setShowImagePreview(true);
  };

  const getFileIcon = (fileType) => {
    if (fileType.startsWith('image/')) {
      return <ImageIcon className="w-4 h-4 text-blue-500" />;
    } else if (fileType.includes('pdf')) {
      return <FileText className="w-4 h-4 text-red-500" />;
    } else if (fileType.includes('json') || fileType.includes('javascript') || fileType.includes('html') || fileType.includes('css')) {
      return <FileCode className="w-4 h-4 text-green-500" />;
    } else if (fileType.includes('sheet') || fileType.includes('excel') || fileType.includes('csv')) {
      return <FileSpreadsheet className="w-4 h-4 text-emerald-500" />;
    } else if (fileType.includes('text')) {
      return <FileText className="w-4 h-4 text-gray-500" />;
    } else {
      return <File className="w-4 h-4 text-gray-500" />;
    }
  };

  // Función para resaltar menciones en comentarios
  const highlightMentions = (text) => {
    const parts = [];
    let lastIndex = 0;

    // Regex para encontrar @menciones y #tickets
    const mentionRegex = /(@[A-Za-zÀ-ÿ\s]+?)(?=\s|$)|(#PROJ-\d+)/g;
    let match;

    while ((match = mentionRegex.exec(text)) !== null) {
      // Agregar texto antes de la mención
      if (match.index > lastIndex) {
        parts.push(
          <span key={`text-${lastIndex}`}>{text.substring(lastIndex, match.index)}</span>
        );
      }

      // Agregar la mención resaltada
      const mention = match[0];
      const isMention = mention.startsWith('@');
      parts.push(
        <span
          key={`mention-${match.index}`}
          className={`font-semibold ${isMention ? 'text-blue-600 bg-blue-50' : 'text-purple-600 bg-purple-50'} px-1 rounded`}
        >
          {mention}
        </span>
      );

      lastIndex = match.index + mention.length;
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

  const handleConfirmDeleteTask = () => {
    setMyTasks(myTasks.filter(task => task.id !== selectedTask.id));
    setDeleteTaskDialog(false);
    setSelectedTask(null);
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
  const moveTask = (taskId, newStatus, targetTaskId = null, insertAfter = false) => {
    setMyTasks(prevTasks => {
      const tasksCopy = [...prevTasks];
      const draggedTaskIndex = tasksCopy.findIndex(t => t.id === taskId);
      const draggedTaskObj = tasksCopy[draggedTaskIndex];

      // Update status
      const updatedTask = {
        ...draggedTaskObj,
        status: newStatus,
        statusColor:
          newStatus === "In Progress"
            ? "bg-emerald-100 text-emerald-700 border-emerald-200"
            : newStatus === "Pending"
            ? "bg-amber-100 text-amber-700 border-amber-200"
            : "bg-blue-100 text-blue-700 border-blue-200"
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

      // Assignee filter
      const matchesAssignee = assigneeFilter === "All" || task.assignee.name === assigneeFilter;

      return matchesSearch && matchesStatus && matchesAssignee;
    });
  }, [myTasks, searchQuery, statusFilter, assigneeFilter]);

  // Group tasks by status for Kanban view (using filtered tasks) - Dynamic based on columns
  const tasksByStatus = useMemo(() => {
    const grouped = {};
    columns.forEach(column => {
      grouped[column.status] = filteredTasks.filter(t => t.status === column.status);
    });
    return grouped;
  }, [columns, filteredTasks]);

  // Clear all filters
  const clearAllFilters = () => {
    setSearchQuery("");
    setStatusFilter("All");
    setAssigneeFilter("All");
  };

  // Contador de filtros activos
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (statusFilter !== "All") count++;
    if (assigneeFilter !== "All") count++;
    return count;
  }, [statusFilter, assigneeFilter]);

  // Due date helper functions
  const getDueDateStatus = (dueDate) => {
    if (!dueDate) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);

    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return { status: 'overdue', text: 'Vencida', color: 'text-red-600 bg-red-50' };
    if (diffDays === 0) return { status: 'today', text: 'Hoy', color: 'text-orange-600 bg-orange-50' };
    if (diffDays === 1) return { status: 'tomorrow', text: 'Mañana', color: 'text-amber-600 bg-amber-50' };
    if (diffDays <= 3) return { status: 'soon', text: `${diffDays} días`, color: 'text-yellow-600 bg-yellow-50' };
    return { status: 'normal', text: new Date(dueDate).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' }), color: 'text-gray-600 bg-gray-50' };
  };

  const getUpcomingTasks = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return filteredTasks
      .filter(task => task.dueDate)
      .map(task => ({
        ...task,
        dueDateObj: new Date(task.dueDate)
      }))
      .filter(task => task.dueDateObj >= today)
      .sort((a, b) => a.dueDateObj - b.dueDateObj)
      .slice(0, 5);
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

  return (
    <TooltipProvider>
    <div className="h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-white flex-shrink-0">
        <div className="container mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <ListTodo className="w-5 h-5" />
                <h1 className="text-lg font-semibold">Mis tareas</h1>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg">
                <Search className="w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search tasks..."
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
              {/* Filters Button */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
                className={activeFiltersCount > 0 ? "border-blue-500" : ""}
              >
                <Filter className="w-4 h-4 mr-2" />
                Filters
                {activeFiltersCount > 0 && (
                  <Badge className="ml-2 bg-blue-500 text-white px-1.5 py-0 text-xs">{activeFiltersCount}</Badge>
                )}
              </Button>

              {activeFiltersCount > 0 && (
                <Button variant="ghost" size="sm" onClick={clearAllFilters}>
                  Clear All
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
                  Table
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
                Add Task
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Content - Scrollable */}
      <div className="flex-1 overflow-y-auto" style={{ scrollbarGutter: 'stable' }}>
        <div className="container mx-auto px-6 py-6">
          {/* Filters Panel */}
          {showFilters && (
            <Card className="mb-6 border-blue-200">
              <CardContent className="pt-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Status Filter */}
                  <div>
                    <Label className="text-xs font-semibold text-gray-600 mb-2 block">Status</Label>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm" className="w-full justify-between">
                          {statusFilter === "All" ? "All Statuses" : statusFilter}
                          <ChevronDown className="w-3 h-3 ml-2" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="w-full">
                        <DropdownMenuItem onClick={() => setStatusFilter("All")}>
                          <span className={statusFilter === "All" ? "font-semibold" : ""}>All Statuses</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => setStatusFilter("Pending")}>
                          <Circle className="w-3 h-3 mr-2 text-amber-500" />
                          <span className={statusFilter === "Pending" ? "font-semibold" : ""}>Pending</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setStatusFilter("In Progress")}>
                          <Circle className="w-3 h-3 mr-2 text-emerald-500" />
                          <span className={statusFilter === "In Progress" ? "font-semibold" : ""}>In Progress</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setStatusFilter("Completed")}>
                          <CheckCircle2 className="w-3 h-3 mr-2 text-blue-500" />
                          <span className={statusFilter === "Completed" ? "font-semibold" : ""}>Completed</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  {/* Assignee Filter */}
                  <div>
                    <Label className="text-xs font-semibold text-gray-600 mb-2 block">Assigned To</Label>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm" className="w-full justify-between">
                          {assigneeFilter === "All" ? "All Users" : assigneeFilter}
                          <ChevronDown className="w-3 h-3 ml-2" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="w-full">
                        <DropdownMenuItem onClick={() => setAssigneeFilter("All")}>
                          <span className={assigneeFilter === "All" ? "font-semibold" : ""}>All Users</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {availableUsers.map((user) => (
                          <DropdownMenuItem key={user.name} onClick={() => setAssigneeFilter(user.name)}>
                            <Avatar className="h-4 w-4 mr-2">
                              <AvatarFallback className={`${user.color} text-white text-[8px] font-semibold`}>
                                {user.initials}
                              </AvatarFallback>
                            </Avatar>
                            <span className={assigneeFilter === user.name ? "font-semibold" : ""}>{user.name}</span>
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex items-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={clearAllFilters}
                    >
                      Reset Filters
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowFilters(false)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Active Filters Display */}
                {activeFiltersCount > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <p className="text-xs text-gray-500 mb-2">Active Filters:</p>
                    <div className="flex flex-wrap gap-2">
                      {statusFilter !== "All" && (
                        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                          Status: {statusFilter}
                          <button onClick={() => setStatusFilter("All")} className="ml-1.5">
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </Badge>
                      )}
                      {assigneeFilter !== "All" && (
                        <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                          Assignee: {assigneeFilter}
                          <button onClick={() => setAssigneeFilter("All")} className="ml-1.5">
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </Badge>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Greeting Section */}
          <div className="mb-6">
            <p className="text-sm text-gray-500 mb-1">
              {new Date().toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
            <h2 className="text-2xl font-bold mb-4">Good day!</h2>

            {/* Stats Pills */}
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-500" />
                <span className="font-medium">{stats.timeSaved}</span>
                <span className="text-gray-500">Time Saved</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span className="font-medium">{stats.completed}</span>
                <span className="text-gray-500">Completed</span>
              </div>
              <div className="flex items-center gap-2">
                <Circle className="w-4 h-4 text-amber-500" />
                <span className="font-medium">{stats.inProgress}</span>
                <span className="text-gray-500">In Progress</span>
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
                const columnTasks = tasksByStatus[column.status] || [];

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
                              Rename
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleChangeColumnColor(column)}>
                              <Palette className="w-4 h-4 mr-2" />
                              Change Color
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleDeleteColumn(column)} className="text-red-600">
                              <Trash className="w-4 h-4 mr-2" />
                              Delete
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
                          handleTaskColumnDragEnter(e, column.status);
                        }
                      }}
                      onDrop={(e) => {
                        if (draggedColumn) {
                          // Don't interfere with column dragging
                          return;
                        }
                        if (draggedTask) {
                          handleDrop(e, column.status);
                        }
                      }}
                    >
                      <div className="space-y-3">
                        {columnTasks.map((task, taskIndex) => {
                          return (
                          <div
                            key={task.id}
                            className="animate-in fade-in slide-in-from-top-1 duration-300"
                            style={{ animationFillMode: 'backwards', animationDelay: `${taskIndex * 50}ms` }}
                          >
                            <Card
                              className={`border-l-4 ${colorClasses.borderL} bg-white hover:shadow-lg transition-all duration-300 cursor-grab active:cursor-grabbing hover:scale-[1.02] ${
                                dropTargetTaskId === task.id ? 'ring-2 ring-blue-400 scale-[1.02]' : ''
                              }`}
                              draggable={true}
                              onDragStart={(e) => handleDragStart(e, task)}
                              onDragEnd={handleDragEnd}
                              onDragOver={(e) => handleTaskDragOver(e, task)}
                              onDragLeave={handleTaskDragLeave}
                              onDrop={(e) => handleTaskDrop(e, task, column.status)}
                            >
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between mb-3">
                              <p
                                className={`text-sm font-semibold flex-1 pr-2 cursor-pointer hover:underline ${
                                  column.status === "Completed" ? "text-gray-500 line-through" : "text-gray-900"
                                }`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEditTask(task);
                                }}
                              >
                                {task.name}
                              </p>
                              <Badge variant="outline" className={`${colorClasses.badgeBg} ${colorClasses.badgeText} ${colorClasses.badgeBorder} text-xs`}>
                                {column.status === "Completed" && <CheckCircle2 className="w-3 h-3 mr-1" />}
                                {column.status}
                              </Badge>
                            </div>
                            {/* Due Date Badge */}
                            {task.dueDate && (
                              <div className="mb-2">
                                {(() => {
                                  const dueDateInfo = getDueDateStatus(task.dueDate);
                                  return (
                                    <Badge variant="outline" className={`${dueDateInfo.color} border text-[10px] px-1.5 py-0.5`}>
                                      <Clock className="w-2.5 h-2.5 mr-1" />
                                      {dueDateInfo.text}
                                    </Badge>
                                  );
                                })()}
                              </div>
                            )}

                            <div className="flex items-center justify-between mb-3">
                              <div className={`flex items-center gap-3 text-xs ${
                                column.status === "Completed" ? "text-gray-400" : "text-gray-500"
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
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Avatar className={`h-7 w-7 border-2 border-white shadow-sm cursor-pointer ${
                                    column.status === "Completed" ? "opacity-70" : ""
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
                            </div>
                            {/* Dynamic action buttons based on column */}
                            {column.status === "Pending" && (
                              <Button
                                size="sm"
                                className={`w-full h-8 text-xs ${colorClasses.buttonBg} ${colorClasses.buttonHover} text-white`}
                                onClick={(e) => { e.stopPropagation(); moveTask(task.id, "In Progress"); }}
                              >
                                Start Task
                              </Button>
                            )}
                            {column.status === "In Progress" && (
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="flex-1 h-8 text-xs border-gray-300 hover:bg-gray-50"
                                  onClick={(e) => { e.stopPropagation(); moveTask(task.id, "Pending"); }}
                                >
                                  Back
                                </Button>
                                <Button
                                  size="sm"
                                  className={`flex-1 h-8 text-xs ${colorClasses.buttonBg} ${colorClasses.buttonHover} text-white`}
                                  onClick={(e) => { e.stopPropagation(); moveTask(task.id, "Completed"); }}
                                >
                                  Complete
                                </Button>
                              </div>
                            )}
                            {column.status === "Completed" && (
                              <Button
                                size="sm"
                                variant="outline"
                                className={`w-full h-8 text-xs border-${column.color}-300 text-${column.color}-600 hover:bg-${column.color}-50`}
                                onClick={(e) => { e.stopPropagation(); moveTask(task.id, "In Progress"); }}
                              >
                                Reopen Task
                              </Button>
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
                          Showing {stats.showing} of {stats.total}
                        </span>
                      )}
                    </div>
                    <Button variant="link" size="sm" className="text-xs text-blue-600">
                      See All
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  {filteredTasks.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-gray-500 text-sm">No tasks found matching your filters</p>
                      {(searchQuery || statusFilter !== "All" || assigneeFilter !== "All") && (
                        <Button variant="link" size="sm" onClick={clearAllFilters} className="mt-2">
                          Clear filters
                        </Button>
                      )}
                    </div>
                  ) : (
                  <Table>
                    <TableHeader>
                      <TableRow className="border-gray-200 hover:bg-transparent">
                        <TableHead className="text-xs font-medium text-gray-600">Task Name</TableHead>
                        <TableHead className="text-xs font-medium text-gray-600 text-center">Assignee</TableHead>
                        <TableHead className="text-xs font-medium text-gray-600 text-center">Due Date</TableHead>
                        <TableHead className="text-xs font-medium text-gray-600 text-center">Status</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredTasks.map((task) => (
                        <TableRow key={task.id} className="border-gray-100 hover:bg-gray-50/50">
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
                              <Avatar className="h-7 w-7">
                                <AvatarFallback className={`${task.assignee.color} text-white text-xs font-semibold`}>
                                  {task.assignee.initials}
                                </AvatarFallback>
                              </Avatar>
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            {task.dueDate ? (
                              (() => {
                                const dueDateInfo = getDueDateStatus(task.dueDate);
                                return (
                                  <Badge variant="outline" className={`${dueDateInfo.color} border font-medium text-xs px-2 py-1`}>
                                    <Clock className="w-3 h-3 mr-1" />
                                    {dueDateInfo.text}
                                  </Badge>
                                );
                              })()
                            ) : (
                              <span className="text-xs text-gray-400">-</span>
                            )}
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant="outline" className={`${task.statusColor} border font-medium`}>
                              {task.status}
                            </Badge>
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
                                  Edit task
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={() => handleDeleteTask(task)} className="text-red-600">
                                  <Trash className="w-4 h-4 mr-2" />
                                  Delete task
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
              {/* Upcoming Deadlines Widget */}
              <Card className="border-gray-200">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-semibold flex items-center gap-2">
                      <Clock className="w-4 h-4 text-orange-500" />
                      Próximos Vencimientos
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  {(() => {
                    const upcomingTasks = getUpcomingTasks();
                    if (upcomingTasks.length === 0) {
                      return (
                        <p className="text-xs text-gray-500 text-center py-4">
                          No hay tareas con fecha de vencimiento próxima
                        </p>
                      );
                    }
                    return upcomingTasks.map((task) => {
                      const dueDateInfo = getDueDateStatus(task.dueDate);
                      return (
                        <div
                          key={task.id}
                          onClick={() => handleEditTask(task)}
                          className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer transition-colors"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-medium text-gray-900 truncate mb-1">
                                {task.name}
                              </p>
                              <div className="flex items-center gap-2">
                                <Avatar className="h-4 w-4">
                                  <AvatarFallback className={`${task.assignee.color} text-white text-[8px]`}>
                                    {task.assignee.initials}
                                  </AvatarFallback>
                                </Avatar>
                                <Badge variant="outline" className={`${dueDateInfo.color} border text-[9px] px-1 py-0`}>
                                  {dueDateInfo.text}
                                </Badge>
                              </div>
                            </div>
                            <Badge variant="outline" className={`${task.statusColor} border text-[9px] px-1.5 py-0 flex-shrink-0`}>
                              {task.status}
                            </Badge>
                          </div>
                        </div>
                      );
                    });
                  })()}
                </CardContent>
              </Card>

              {/* Schedule Widget */}
              <Card className="border-gray-200">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-semibold">Schedule</CardTitle>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem>View Calendar</DropdownMenuItem>
                        <DropdownMenuItem>Add Event</DropdownMenuItem>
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
                    <CardTitle className="text-sm font-semibold">Quick Notes</CardTitle>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem>Add Note</DropdownMenuItem>
                        <DropdownMenuItem>Clear All</DropdownMenuItem>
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
          <DialogTitle>Edit Column Name</DialogTitle>
          <DialogDescription>Change the name of this column</DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <Label htmlFor="column-name">Column Name</Label>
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
          <DialogTitle>Change Column Color</DialogTitle>
          <DialogDescription>Select a color for this column</DialogDescription>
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
          <DialogTitle>Delete Column</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete "{selectedColumn?.name}"? All tasks in this column will need to be moved.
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
          <DialogTitle>Add New Column</DialogTitle>
          <DialogDescription>Create a new column for your Kanban board</DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
          <div>
            <Label htmlFor="new-column-name">Column Name</Label>
            <Input
              id="new-column-name"
              value={editingColumnName}
              onChange={(e) => setEditingColumnName(e.target.value)}
              placeholder="e.g., Review, Testing"
              className="mt-2"
            />
          </div>
          <div>
            <Label>Column Color</Label>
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
          <Button onClick={handleAddColumn}>Add Column</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    {/* Add Task Dialog */}
    <Dialog open={addTaskDialog} onOpenChange={setAddTaskDialog}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Task</DialogTitle>
          <DialogDescription>Create a new task for your workflow</DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
          <div>
            <Label htmlFor="task-name">Task Name</Label>
            <Input
              id="task-name"
              value={taskForm.name}
              onChange={(e) => setTaskForm({ ...taskForm, name: e.target.value })}
              placeholder="Enter task name..."
              className="mt-2"
            />
          </div>
          <div>
            <Label htmlFor="task-status">Status</Label>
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
          <div>
            <Label htmlFor="task-due-date">Due Date (Optional)</Label>
            <Input
              id="task-due-date"
              type="date"
              value={taskForm.dueDate ? new Date(taskForm.dueDate).toISOString().split('T')[0] : ''}
              onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value ? new Date(e.target.value).toISOString() : '' })}
              className="mt-2"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setAddTaskDialog(false)}>Cancel</Button>
          <Button onClick={handleSaveNewTask}>Add Task</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    {/* Edit Task Dialog */}
    <Dialog open={editTaskDialog} onOpenChange={setEditTaskDialog}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Task Details</DialogTitle>
          <DialogDescription>View and edit task information</DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-5">
          {/* Task Name */}
          <div>
            <Label htmlFor="edit-task-name" className="text-sm font-semibold">Task Name</Label>
            <Input
              id="edit-task-name"
              value={taskForm.name}
              onChange={(e) => setTaskForm({ ...taskForm, name: e.target.value })}
              placeholder="Enter task name..."
              className="mt-2"
            />
          </div>

          {/* Status and Due Date Row */}
          <div className="grid grid-cols-2 gap-4">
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

            {/* Due Date */}
            <div>
              <Label htmlFor="edit-task-due-date" className="text-sm font-semibold">Due Date</Label>
              <Input
                id="edit-task-due-date"
                type="date"
                value={taskForm.dueDate ? new Date(taskForm.dueDate).toISOString().split('T')[0] : ''}
                onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value ? new Date(e.target.value).toISOString() : '' })}
                className="mt-2"
              />
            </div>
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
                  {taskForm.commentsList.map((comment) => (
                    <div key={comment.id} className="bg-white p-3 rounded-lg border border-gray-200">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold text-gray-900">{comment.author}</span>
                        <span className="text-xs text-gray-500">{comment.time}</span>
                      </div>
                      <p className="text-sm text-gray-700">{highlightMentions(comment.text)}</p>
                    </div>
                  ))}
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
                            placeholder="Add a comment... (use @ for mentions, # for Jira tickets)"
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
                  Tip: Use @ to mention users, # to reference Jira tickets
                </p>
              </div>
            </div>
          </div>

          {/* Attachments Section */}
          <div>
            <Label className="text-sm font-semibold">Attachments ({taskForm.attachmentsList.length})</Label>
            <div className="mt-2 space-y-3">
              {taskForm.attachmentsList.length > 0 && (
                <div className="space-y-2 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  {taskForm.attachmentsList.map((attachment) => (
                    <div key={attachment.id} className="flex items-center justify-between bg-white p-2.5 rounded-lg border border-gray-200 hover:shadow-sm transition-shadow">
                      <div className="flex items-center gap-2.5 flex-1 min-w-0">
                        {getFileIcon(attachment.type)}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{attachment.name}</p>
                          <p className="text-xs text-gray-500">{attachment.size}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 ml-2">
                        {attachment.type.startsWith('image/') && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0"
                            onClick={() => handlePreviewImage(attachment)}
                            title="Preview image"
                          >
                            <Eye className="w-3.5 h-3.5 text-blue-600" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0"
                          onClick={() => handleDownloadAttachment(attachment)}
                          title="Download file"
                        >
                          <Download className="w-3.5 h-3.5 text-green-600" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0"
                          onClick={() => handleRemoveAttachment(attachment.id)}
                          title="Remove file"
                        >
                          <X className="w-3.5 h-3.5 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div>
                <input
                  type="file"
                  id="file-upload"
                  className="hidden"
                  multiple
                  onChange={handleAddAttachment}
                />
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => document.getElementById('file-upload').click()}
                >
                  <Paperclip className="w-4 h-4 mr-2" />
                  Add Attachment(s)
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
            Delete Task
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setEditTaskDialog(false)}>Cancel</Button>
            <Button onClick={handleSaveEditTask}>Save Changes</Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    {/* Delete Task Dialog */}
    <Dialog open={deleteTaskDialog} onOpenChange={setDeleteTaskDialog}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Task</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete "{selectedTask?.name}"? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setDeleteTaskDialog(false)}>Cancel</Button>
          <Button variant="destructive" onClick={handleConfirmDeleteTask}>Delete</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    {/* Image Preview Dialog */}
    <Dialog open={showImagePreview} onOpenChange={setShowImagePreview}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>{previewImage?.name}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleDownloadAttachment(previewImage)}
            >
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
          </DialogTitle>
        </DialogHeader>
        <div className="flex items-center justify-center bg-gray-50 rounded-lg p-4">
          {previewImage?.url && (
            <img
              src={previewImage.url}
              alt={previewImage.name}
              className="max-w-full max-h-[70vh] object-contain rounded-lg"
            />
          )}
        </div>
        <DialogFooter>
          <div className="flex items-center justify-between w-full">
            <p className="text-xs text-gray-500">{previewImage?.size}</p>
            <Button variant="outline" onClick={() => setShowImagePreview(false)}>Close</Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    </TooltipProvider>
  );
}
