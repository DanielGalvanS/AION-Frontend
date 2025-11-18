import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Search,
  Plus,
  RefreshCw,
  Download,
  ArrowUp,
  AlertTriangle,
  BarChart3,
  MessageSquare,
  Paperclip,
  Bug,
  BookOpen,
  CheckSquare,
  Calendar as CalendarIcon,
  Clock,
  Link2,
  Filter,
  ChevronDown,
  X
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

export default function JiraIntegration() {
  // Mock Data - Jira Issues (esto se reemplazará con datos reales de tu API de Jira)
  const [jiraIssues] = useState([
    {
      key: "PROJ-123",
      summary: "Implement OAuth2 authentication flow",
      status: "In Progress",
      priority: "high",
      assignee: { name: "Carlos P.", initials: "CP", color: "bg-blue-500" },
      issueType: "Story",
      updated: new Date(Date.now() - 30 * 60 * 1000),
      storyPoints: 8,
      sprint: "Sprint 12",
      labels: ["backend", "security"],
      subtasks: { completed: 3, total: 5 },
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days
      comments: 12,
      attachments: 3,
      blockers: 1
    },
    {
      key: "PROJ-124",
      summary: "Fix memory leak in API server",
      status: "To Do",
      priority: "highest",
      assignee: { name: "María G.", initials: "MG", color: "bg-pink-500" },
      issueType: "Bug",
      updated: new Date(Date.now() - 2 * 60 * 60 * 1000),
      storyPoints: 5,
      sprint: "Sprint 12",
      labels: ["backend", "urgent", "performance"],
      subtasks: { completed: 0, total: 3 },
      dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), // 1 day - urgent!
      comments: 8,
      attachments: 2,
      blockers: 0
    },
    {
      key: "PROJ-125",
      summary: "Update API documentation",
      status: "Done",
      priority: "low",
      assignee: { name: "Ana L.", initials: "AL", color: "bg-green-500" },
      issueType: "Task",
      updated: new Date(Date.now() - 24 * 60 * 60 * 1000),
      storyPoints: 2,
      sprint: "Sprint 11",
      labels: ["documentation"],
      subtasks: { completed: 4, total: 4 },
      dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // completed
      comments: 5,
      attachments: 1,
      blockers: 0
    },
    {
      key: "PROJ-126",
      summary: "Refactor claims processing pipeline",
      status: "In Progress",
      priority: "medium",
      assignee: { name: "Luis H.", initials: "LH", color: "bg-purple-500" },
      issueType: "Story",
      updated: new Date(Date.now() - 45 * 60 * 1000),
      storyPoints: 13,
      sprint: "Sprint 12",
      labels: ["backend", "refactoring", "claims"],
      subtasks: { completed: 2, total: 8 },
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      comments: 15,
      attachments: 4,
      blockers: 0
    },
    {
      key: "PROJ-127",
      summary: "Add dark mode to dashboard",
      status: "To Do",
      priority: "low",
      assignee: { name: "Sofia R.", initials: "SR", color: "bg-indigo-500" },
      issueType: "Task",
      updated: new Date(Date.now() - 3 * 60 * 60 * 1000),
      storyPoints: 3,
      sprint: "Backlog",
      labels: ["frontend", "ui"],
      subtasks: { completed: 0, total: 2 },
      dueDate: null,
      comments: 3,
      attachments: 0,
      blockers: 0
    },
    {
      key: "PROJ-128",
      summary: "Critical: Database connection pool exhausted",
      status: "In Progress",
      priority: "highest",
      assignee: { name: "Pedro M.", initials: "PM", color: "bg-orange-500" },
      issueType: "Bug",
      updated: new Date(Date.now() - 10 * 60 * 1000),
      storyPoints: 8,
      sprint: "Sprint 12",
      labels: ["backend", "critical", "database"],
      subtasks: { completed: 1, total: 4 },
      dueDate: new Date(Date.now() + 4 * 60 * 60 * 1000), // 4 hours - very urgent!
      comments: 20,
      attachments: 5,
      blockers: 2
    }
  ]);

  // Filter and Search State
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [sprintFilter, setSprintFilter] = useState("All");

  // Apply filters and search
  const filteredIssues = useMemo(() => {
    return jiraIssues.filter(issue => {
      // Search filter
      const matchesSearch = searchQuery === "" ||
        issue.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
        issue.key.toLowerCase().includes(searchQuery.toLowerCase());

      // Status filter
      const matchesStatus = statusFilter === "All" || issue.status === statusFilter;

      // Priority filter
      const matchesPriority = priorityFilter === "All" || issue.priority === priorityFilter;

      // Type filter
      const matchesType = typeFilter === "All" || issue.issueType === typeFilter;

      // Sprint filter
      const matchesSprint = sprintFilter === "All" || issue.sprint === sprintFilter;

      return matchesSearch && matchesStatus && matchesPriority && matchesType && matchesSprint;
    });
  }, [jiraIssues, searchQuery, statusFilter, priorityFilter, typeFilter, sprintFilter]);

  // Active filter count
  const activeFilterCount = [statusFilter, priorityFilter, typeFilter, sprintFilter].filter(f => f !== "All").length;

  // Clear all filters
  const clearAllFilters = () => {
    setSearchQuery("");
    setStatusFilter("All");
    setPriorityFilter("All");
    setTypeFilter("All");
    setSprintFilter("All");
  };

  return (
    <div className="h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-white flex-shrink-0">
        <div className="container mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Link2 className="w-5 h-5" />
                <h1 className="text-lg font-semibold">Jira Integration</h1>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg">
                <Search className="w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search issues..."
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
              {/* Filter Dropdowns */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Filter className="w-4 h-4 mr-2" />
                    Status
                    {statusFilter !== "All" && (
                      <Badge className="ml-2 bg-blue-500 text-white px-1.5 py-0 text-xs">1</Badge>
                    )}
                    <ChevronDown className="w-3 h-3 ml-1" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setStatusFilter("All")}>
                    <span className={statusFilter === "All" ? "font-semibold" : ""}>All</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter("To Do")}>
                    <span className={statusFilter === "To Do" ? "font-semibold" : ""}>To Do</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter("In Progress")}>
                    <span className={statusFilter === "In Progress" ? "font-semibold" : ""}>In Progress</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter("Done")}>
                    <span className={statusFilter === "Done" ? "font-semibold" : ""}>Done</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    Priority
                    {priorityFilter !== "All" && (
                      <Badge className="ml-2 bg-blue-500 text-white px-1.5 py-0 text-xs">1</Badge>
                    )}
                    <ChevronDown className="w-3 h-3 ml-1" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setPriorityFilter("All")}>
                    <span className={priorityFilter === "All" ? "font-semibold" : ""}>All</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setPriorityFilter("highest")}>
                    <span className={priorityFilter === "highest" ? "font-semibold" : ""}>Highest</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setPriorityFilter("high")}>
                    <span className={priorityFilter === "high" ? "font-semibold" : ""}>High</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setPriorityFilter("medium")}>
                    <span className={priorityFilter === "medium" ? "font-semibold" : ""}>Medium</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setPriorityFilter("low")}>
                    <span className={priorityFilter === "low" ? "font-semibold" : ""}>Low</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    Type
                    {typeFilter !== "All" && (
                      <Badge className="ml-2 bg-blue-500 text-white px-1.5 py-0 text-xs">1</Badge>
                    )}
                    <ChevronDown className="w-3 h-3 ml-1" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setTypeFilter("All")}>
                    <span className={typeFilter === "All" ? "font-semibold" : ""}>All</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setTypeFilter("Bug")}>
                    <span className={typeFilter === "Bug" ? "font-semibold" : ""}>Bug</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setTypeFilter("Story")}>
                    <span className={typeFilter === "Story" ? "font-semibold" : ""}>Story</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setTypeFilter("Task")}>
                    <span className={typeFilter === "Task" ? "font-semibold" : ""}>Task</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    Sprint
                    {sprintFilter !== "All" && (
                      <Badge className="ml-2 bg-blue-500 text-white px-1.5 py-0 text-xs">1</Badge>
                    )}
                    <ChevronDown className="w-3 h-3 ml-1" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setSprintFilter("All")}>
                    <span className={sprintFilter === "All" ? "font-semibold" : ""}>All</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSprintFilter("Sprint 12")}>
                    <span className={sprintFilter === "Sprint 12" ? "font-semibold" : ""}>Sprint 12</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSprintFilter("Sprint 11")}>
                    <span className={sprintFilter === "Sprint 11" ? "font-semibold" : ""}>Sprint 11</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSprintFilter("Backlog")}>
                    <span className={sprintFilter === "Backlog" ? "font-semibold" : ""}>Backlog</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {activeFilterCount > 0 && (
                <Button variant="ghost" size="sm" onClick={clearAllFilters}>
                  Clear Filters ({activeFilterCount})
                </Button>
              )}

              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
              <Button variant="outline" size="sm" onClick={() => window.location.reload()}>
                <RefreshCw className="w-4 h-4" />
              </Button>
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Sync Now
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Content - Scrollable */}
      <div className="flex-1 overflow-y-auto" style={{ scrollbarGutter: 'stable' }}>
        <div className="container mx-auto px-6 py-6">
          {/* Info Section */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-1">Jira Issues</h3>
            <p className="text-sm text-gray-500">Track and manage your Jira tickets integrated with your monitoring system</p>
          </div>

          {/* Stats Pills */}
          <div className="flex items-center gap-4 text-sm mb-6">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-blue-500" />
              <span className="font-medium">{filteredIssues.filter(i => i.status === "In Progress").length}</span>
              <span className="text-gray-500">In Progress</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-gray-400" />
              <span className="font-medium">{filteredIssues.filter(i => i.status === "To Do").length}</span>
              <span className="text-gray-500">To Do</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="font-medium">{filteredIssues.filter(i => i.status === "Done").length}</span>
              <span className="text-gray-500">Done</span>
            </div>
            <div className="flex items-center gap-2 ml-4">
              <span className="text-gray-400">Showing</span>
              <span className="font-medium">{filteredIssues.length}</span>
              <span className="text-gray-400">of {jiraIssues.length} issues</span>
            </div>
          </div>

          {/* Jira Cards Grid */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredIssues.length === 0 ? (
              <div className="col-span-3 text-center py-12">
                <p className="text-gray-500 text-sm">No issues found matching your filters</p>
                {activeFilterCount > 0 && (
                  <Button variant="link" size="sm" onClick={clearAllFilters} className="mt-2">
                    Clear all filters
                  </Button>
                )}
              </div>
            ) : (
              filteredIssues.map((issue) => {
              const isOverdue = issue.dueDate && new Date(issue.dueDate) < new Date() && issue.status !== 'Done';
              const isDueSoon = issue.dueDate && new Date(issue.dueDate) < new Date(Date.now() + 2 * 24 * 60 * 60 * 1000) && issue.status !== 'Done';
              const subtaskProgress = (issue.subtasks.completed / issue.subtasks.total) * 100;

              return (
                <Card key={issue.key} className="border-gray-200 hover:shadow-md transition-shadow cursor-pointer group">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-gray-500">{issue.key}</span>
                        {issue.priority === 'highest' && (
                          <ArrowUp className="w-3 h-3 text-red-500" />
                        )}
                        {issue.blockers > 0 && (
                          <div className="flex items-center gap-0.5 text-red-500">
                            <AlertTriangle className="w-3 h-3" />
                            <span className="text-xs">{issue.blockers}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <Badge className={`${
                          issue.status === 'Done'
                            ? 'bg-emerald-100 text-emerald-700'
                            : issue.status === 'In Progress'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-gray-100 text-gray-700'
                        } border-0 text-xs font-medium px-2 py-0.5`}>
                          {issue.status}
                        </Badge>
                        <div className="flex-shrink-0">
                          {issue.issueType === 'Bug' ? (
                            <Bug className="w-4 h-4 text-red-500" />
                          ) : issue.issueType === 'Story' ? (
                            <BookOpen className="w-4 h-4 text-blue-500" />
                          ) : (
                            <CheckSquare className="w-4 h-4 text-gray-500" />
                          )}
                        </div>
                      </div>
                    </div>

                    <h4 className="text-sm font-medium line-clamp-2 leading-tight mb-3">
                      {issue.summary}
                    </h4>

                    {/* Labels */}
                    <div className="flex flex-wrap gap-1 mb-3">
                      {issue.labels.map((label) => (
                        <Badge
                          key={label}
                          variant="outline"
                          className="text-xs px-2 py-0 bg-gray-50 text-gray-600 border-gray-200"
                        >
                          {label}
                        </Badge>
                      ))}
                    </div>

                    {/* Subtasks Progress */}
                    {issue.subtasks.total > 0 && (
                      <div className="space-y-1 mb-3">
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <span>Subtasks</span>
                          <span className="font-medium">{issue.subtasks.completed}/{issue.subtasks.total}</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-1.5">
                          <div
                            className={`h-1.5 rounded-full transition-all ${
                              subtaskProgress === 100
                                ? 'bg-emerald-500'
                                : subtaskProgress > 50
                                ? 'bg-blue-500'
                                : 'bg-amber-500'
                            }`}
                            style={{ width: `${subtaskProgress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Due Date & Sprint */}
                    <div className="flex items-center justify-between text-xs mb-3">
                      <div className="flex items-center gap-1 text-gray-500">
                        <CalendarIcon className="w-3 h-3" />
                        <span className="text-xs text-gray-600 font-medium">{issue.sprint}</span>
                      </div>
                      {issue.dueDate && (
                        <div className={`flex items-center gap-1 ${
                          isOverdue
                            ? 'text-red-600 font-medium'
                            : isDueSoon
                            ? 'text-amber-600 font-medium'
                            : 'text-gray-500'
                        }`}>
                          <Clock className="w-3 h-3" />
                          <span className="text-xs">
                            {isOverdue
                              ? 'Overdue'
                              : formatDistanceToNow(issue.dueDate, { addSuffix: false, locale: es })}
                          </span>
                        </div>
                      )}
                    </div>
                  </CardHeader>

                  <CardContent className="pt-0 border-t border-gray-100">
                    <div className="flex items-center justify-between mt-3">
                      {/* Assignee */}
                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6 border border-gray-200">
                          <AvatarFallback className={`${issue.assignee.color} text-white text-xs font-semibold`}>
                            {issue.assignee.initials}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-xs text-gray-600">{issue.assignee.name}</span>
                      </div>

                      {/* Metadata Icons */}
                      <div className="flex items-center gap-3 text-gray-400">
                        {issue.storyPoints && (
                          <div className="flex items-center gap-1">
                            <BarChart3 className="w-3.5 h-3.5" />
                            <span className="text-xs font-medium">{issue.storyPoints}</span>
                          </div>
                        )}
                        {issue.comments > 0 && (
                          <div className="flex items-center gap-1">
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span className="text-xs">{issue.comments}</span>
                          </div>
                        )}
                        {issue.attachments > 0 && (
                          <div className="flex items-center gap-1">
                            <Paperclip className="w-3.5 h-3.5" />
                            <span className="text-xs">{issue.attachments}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
