import { useState, useEffect, useMemo } from "react";
import { tasksService } from "@/services/tasksService";
import { TaskDetail } from "@/components/tasks/TaskDetail";
import { useAuth } from "@/lib/AuthContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  TASK_STATUS,
  TASK_PRIORITY,
  STATUS_LABELS,
  STATUS_COLORS,
  PRIORITY_LABELS,
  PRIORITY_COLORS,
} from "@/constants/tasks";
import {
  Search,
  Plus,
  Loader2,
  AlertCircle,
  LayoutList,
  LayoutGrid,
  Filter,
  MessageSquare,
  Paperclip,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export default function MyTasks() {
  const { user } = useAuth();

  // State
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [assigneeFilter, setAssigneeFilter] = useState("all");
  const [showFilters, setShowFilters] = useState(false);

  // View Mode
  const [viewMode, setViewMode] = useState("table"); // "table" or "kanban"

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTasks, setTotalTasks] = useState(0);
  const itemsPerPage = 20;

  // Task Detail Dialog
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [showTaskDetail, setShowTaskDetail] = useState(false);

  // Create/Edit Task Dialog
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    status: TASK_STATUS.PENDING,
    priority: TASK_PRIORITY.MEDIUM,
    assigned_to: "",
    team_id: null,
    due_date: "",
  });

  // Load tasks
  useEffect(() => {
    fetchTasks();
  }, [currentPage, statusFilter, priorityFilter, assigneeFilter, searchQuery]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = {
        page: currentPage,
        limit: itemsPerPage,
      };

      if (statusFilter !== "all") {
        params.status = statusFilter;
      }

      if (priorityFilter !== "all") {
        params.priority = priorityFilter;
      }

      if (assigneeFilter === "me" && user?.id) {
        params.assigned_to = user.id;
      } else if (assigneeFilter !== "all") {
        params.assigned_to = assigneeFilter;
      }

      if (searchQuery) {
        params.search = searchQuery;
      }

      const response = await tasksService.getAll(params);

      setTasks(response.tasks || []);
      setTotalPages(response.pagination?.pages || 1);
      setTotalTasks(response.pagination?.total || 0);
    } catch (err) {
      console.error("Error fetching tasks:", err);
      setError("Error al cargar las tareas");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();

    try {
      const newTask = await tasksService.create(taskForm);
      setTasks((prev) => [newTask, ...prev]);
      setShowTaskForm(false);
      resetTaskForm();
    } catch (err) {
      console.error("Error creating task:", err);
      alert("Error al crear la tarea");
    }
  };

  const handleUpdateTask = async (taskId, updates) => {
    try {
      const updatedTask = await tasksService.update(taskId, updates);

      setTasks((prev) =>
        prev.map((task) => (task.id === taskId ? updatedTask : task))
      );
    } catch (err) {
      console.error("Error updating task:", err);
      alert("Error al actualizar la tarea");
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!confirm("¿Estás seguro de eliminar esta tarea?")) return;

    try {
      await tasksService.delete(taskId);
      setTasks((prev) => prev.filter((task) => task.id !== taskId));
    } catch (err) {
      console.error("Error deleting task:", err);
      alert("Error al eliminar la tarea");
    }
  };

  const openTaskDetail = (taskId) => {
    setSelectedTaskId(taskId);
    setShowTaskDetail(true);
  };

  const closeTaskDetail = () => {
    setSelectedTaskId(null);
    setShowTaskDetail(false);
    // Refresh tasks to get updated counts
    fetchTasks();
  };

  const openTaskForm = (task = null) => {
    if (task) {
      setEditingTask(task);
      setTaskForm({
        title: task.title,
        description: task.description || "",
        status: task.status,
        priority: task.priority,
        assigned_to: task.assigned_to || "",
        team_id: task.team_id || null,
        due_date: task.due_date ? task.due_date.split("T")[0] : "",
      });
    } else {
      resetTaskForm();
    }
    setShowTaskForm(true);
  };

  const closeTaskForm = () => {
    setShowTaskForm(false);
    setEditingTask(null);
    resetTaskForm();
  };

  const resetTaskForm = () => {
    setTaskForm({
      title: "",
      description: "",
      status: TASK_STATUS.PENDING,
      priority: TASK_PRIORITY.MEDIUM,
      assigned_to: "",
      team_id: null,
      due_date: "",
    });
  };

  const getInitials = (name) => {
    if (!name) return "?";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  // Filtered and sorted tasks
  const displayTasks = useMemo(() => {
    return tasks;
  }, [tasks]);

  // Kanban columns
  const kanbanColumns = [
    { id: TASK_STATUS.PENDING, label: STATUS_LABELS[TASK_STATUS.PENDING] },
    {
      id: TASK_STATUS.IN_PROGRESS,
      label: STATUS_LABELS[TASK_STATUS.IN_PROGRESS],
    },
    { id: TASK_STATUS.COMPLETED, label: STATUS_LABELS[TASK_STATUS.COMPLETED] },
    { id: TASK_STATUS.CANCELLED, label: STATUS_LABELS[TASK_STATUS.CANCELLED] },
  ];

  const getTasksByStatus = (status) => {
    return displayTasks.filter((task) => task.status === status);
  };

  if (loading && tasks.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Cargando tareas...</p>
        </div>
      </div>
    );
  }

  if (error && tasks.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-gray-600">{error}</p>
          <Button onClick={fetchTasks} className="mt-4">
            Reintentar
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-white sticky top-0 z-10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Mis Tareas</h1>
              <p className="text-sm text-gray-600 mt-1">
                {totalTasks} {totalTasks === 1 ? "tarea" : "tareas"} en total
              </p>
            </div>
            <div className="flex items-center gap-2">
              {/* View Mode Toggle */}
              <div className="flex items-center gap-1 border border-gray-200 rounded-lg p-1">
                <Button
                  variant={viewMode === "table" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("table")}
                >
                  <LayoutList className="w-4 h-4" />
                </Button>
                <Button
                  variant={viewMode === "kanban" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("kanban")}
                >
                  <LayoutGrid className="w-4 h-4" />
                </Button>
              </div>

              <Button onClick={() => openTaskForm()}>
                <Plus className="w-4 h-4 mr-2" />
                Nueva Tarea
              </Button>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex items-center gap-3">
            <div className="flex-1 flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg border border-gray-200">
              <Search className="w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar tareas..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="bg-transparent border-none outline-none text-sm flex-1"
              />
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="w-4 h-4 mr-2" />
              Filtros
            </Button>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="grid grid-cols-3 gap-4">
                {/* Status Filter */}
                <div>
                  <Label className="text-xs text-gray-600 mb-2">Estado</Label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos</SelectItem>
                      {Object.entries(STATUS_LABELS).map(([key, label]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Priority Filter */}
                <div>
                  <Label className="text-xs text-gray-600 mb-2">
                    Prioridad
                  </Label>
                  <Select
                    value={priorityFilter}
                    onValueChange={setPriorityFilter}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas</SelectItem>
                      {Object.entries(PRIORITY_LABELS).map(([key, label]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Assignee Filter */}
                <div>
                  <Label className="text-xs text-gray-600 mb-2">Asignado</Label>
                  <Select
                    value={assigneeFilter}
                    onValueChange={setAssigneeFilter}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todos</SelectItem>
                      <SelectItem value="me">Mis tareas</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Content */}
      <div className="container mx-auto px-6 py-6">
        {viewMode === "table" ? (
          /* Table View */
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tarea</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Prioridad</TableHead>
                    <TableHead>Asignado</TableHead>
                    <TableHead>Vencimiento</TableHead>
                    <TableHead>Actividad</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {displayTasks.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="text-center py-12 text-gray-500"
                      >
                        No se encontraron tareas
                      </TableCell>
                    </TableRow>
                  ) : (
                    displayTasks.map((task) => (
                      <TableRow
                        key={task.id}
                        className="cursor-pointer hover:bg-gray-50"
                        onClick={() => openTaskDetail(task.id)}
                      >
                        <TableCell>
                          <div>
                            <p className="font-medium text-gray-900">
                              {task.title}
                            </p>
                            {task.description && (
                              <p className="text-sm text-gray-500 truncate max-w-md">
                                {task.description}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={STATUS_COLORS[task.status]}>
                            {STATUS_LABELS[task.status]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={PRIORITY_COLORS[task.priority]}>
                            {PRIORITY_LABELS[task.priority]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {task.assignee ? (
                            <div className="flex items-center gap-2">
                              <Avatar className="w-6 h-6">
                                <AvatarFallback className="bg-blue-500 text-white text-xs">
                                  {getInitials(task.assignee.display_name)}
                                </AvatarFallback>
                              </Avatar>
                              <span className="text-sm">
                                {task.assignee.display_name}
                              </span>
                            </div>
                          ) : (
                            <span className="text-sm text-gray-400">
                              Sin asignar
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          {task.due_date ? (
                            <div className="flex items-center gap-1 text-sm text-gray-600">
                              <CalendarIcon className="w-4 h-4" />
                              {format(new Date(task.due_date), "dd/MM/yyyy", {
                                locale: es,
                              })}
                            </div>
                          ) : (
                            <span className="text-sm text-gray-400">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            {task.comments_count > 0 && (
                              <div className="flex items-center gap-1 text-sm text-gray-600">
                                <MessageSquare className="w-4 h-4" />
                                {task.comments_count}
                              </div>
                            )}
                            {task.attachments_count > 0 && (
                              <div className="flex items-center gap-1 text-sm text-gray-600">
                                <Paperclip className="w-4 h-4" />
                                {task.attachments_count}
                              </div>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="border-t border-gray-200 px-6 py-4 flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  Página {currentPage} de {totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalPages, p + 1))
                    }
                    disabled={currentPage === totalPages}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </Card>
        ) : (
          /* Kanban View */
          <div className="grid grid-cols-4 gap-4">
            {kanbanColumns.map((column) => {
              const columnTasks = getTasksByStatus(column.id);

              return (
                <Card key={column.id} className="p-4">
                  <div className="mb-4">
                    <h3 className="font-semibold text-gray-900 mb-1">
                      {column.label}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {columnTasks.length}{" "}
                      {columnTasks.length === 1 ? "tarea" : "tareas"}
                    </p>
                  </div>

                  <div className="space-y-3">
                    {columnTasks.map((task) => (
                      <Card
                        key={task.id}
                        className="p-3 cursor-pointer hover:shadow-md transition-shadow"
                        onClick={() => openTaskDetail(task.id)}
                      >
                        <p className="font-medium text-sm text-gray-900 mb-2">
                          {task.title}
                        </p>

                        <div className="flex items-center justify-between">
                          <Badge className={PRIORITY_COLORS[task.priority]}>
                            {PRIORITY_LABELS[task.priority]}
                          </Badge>

                          {task.assignee && (
                            <Avatar className="w-6 h-6">
                              <AvatarFallback className="bg-blue-500 text-white text-xs">
                                {getInitials(task.assignee.display_name)}
                              </AvatarFallback>
                            </Avatar>
                          )}
                        </div>

                        {(task.comments_count > 0 ||
                          task.attachments_count > 0) && (
                          <div className="flex items-center gap-3 mt-2 pt-2 border-t border-gray-100">
                            {task.comments_count > 0 && (
                              <div className="flex items-center gap-1 text-xs text-gray-600">
                                <MessageSquare className="w-3 h-3" />
                                {task.comments_count}
                              </div>
                            )}
                            {task.attachments_count > 0 && (
                              <div className="flex items-center gap-1 text-xs text-gray-600">
                                <Paperclip className="w-3 h-3" />
                                {task.attachments_count}
                              </div>
                            )}
                          </div>
                        )}
                      </Card>
                    ))}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Task Detail Dialog */}
      <Dialog open={showTaskDetail} onOpenChange={setShowTaskDetail}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden p-0">
          {selectedTaskId && (
            <TaskDetail
              taskId={selectedTaskId}
              currentUser={user}
              onClose={closeTaskDetail}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Create/Edit Task Dialog */}
      <Dialog open={showTaskForm} onOpenChange={setShowTaskForm}>
        <DialogContent className="max-w-2xl">
          <form onSubmit={handleCreateTask}>
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-bold mb-4">
                  {editingTask ? "Editar Tarea" : "Nueva Tarea"}
                </h2>
              </div>

              <div>
                <Label htmlFor="title">Título *</Label>
                <Input
                  id="title"
                  value={taskForm.title}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, title: e.target.value })
                  }
                  required
                />
              </div>

              <div>
                <Label htmlFor="description">Descripción</Label>
                <textarea
                  id="description"
                  value={taskForm.description}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, description: e.target.value })
                  }
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="status">Estado</Label>
                  <Select
                    value={taskForm.status}
                    onValueChange={(value) =>
                      setTaskForm({ ...taskForm, status: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(STATUS_LABELS).map(([key, label]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="priority">Prioridad</Label>
                  <Select
                    value={taskForm.priority}
                    onValueChange={(value) =>
                      setTaskForm({ ...taskForm, priority: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(PRIORITY_LABELS).map(([key, label]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="due_date">Fecha de Vencimiento</Label>
                <Input
                  id="due_date"
                  type="date"
                  value={taskForm.due_date}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, due_date: e.target.value })
                  }
                />
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button type="button" variant="outline" onClick={closeTaskForm}>
                  Cancelar
                </Button>
                <Button type="submit">
                  {editingTask ? "Guardar Cambios" : "Crear Tarea"}
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
