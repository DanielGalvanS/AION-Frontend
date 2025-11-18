import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SeverityBadge } from "@/components/ui/progress-indicator";
import { JiraIssueCard } from "@/components/integrations/jira-components";
import {
  Plus,
  MoreVertical,
  Search,
  Share2,
  Clock,
  CheckCircle2,
  Circle,
  MessageSquare,
  Paperclip,
  ChevronDown,
  Calendar as CalendarIcon,
  ArrowUp,
  AlertTriangle,
  BarChart3,
  Tag,
  Link2,
  Bug,
  BookOpen,
  CheckSquare
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

export default function ComponentsDemo() {
  // Mock Data - My Tasks
  const myTasks = [
    {
      id: 1,
      name: "Help DBStudio get more customers",
      comments: 7,
      attachments: 2,
      assignee: { name: "Phoenix Winters", initials: "PW", color: "bg-orange-500" },
      status: "In Progress",
      statusColor: "bg-emerald-100 text-emerald-700"
    },
    {
      id: 2,
      name: "Plan a trip",
      comments: 10,
      attachments: 3,
      assignee: { name: "Cohen Merritt", initials: "CM", color: "bg-purple-500" },
      status: "Pending",
      statusColor: "bg-purple-100 text-purple-700"
    },
    {
      id: 3,
      name: "Return a package",
      comments: 5,
      attachments: 8,
      assignee: { name: "Lukas Juarez", initials: "LJ", color: "bg-blue-500" },
      status: "Completed",
      statusColor: "bg-blue-100 text-blue-700"
    },
    {
      id: 4,
      name: "Design new landing page",
      comments: 3,
      attachments: 1,
      assignee: { name: "María García", initials: "MG", color: "bg-pink-500" },
      status: "In Progress",
      statusColor: "bg-emerald-100 text-emerald-700"
    },
    {
      id: 5,
      name: "Review API documentation",
      comments: 0,
      attachments: 0,
      assignee: { name: "Carlos Pérez", initials: "CP", color: "bg-indigo-500" },
      status: "Pending",
      statusColor: "bg-purple-100 text-purple-700"
    }
  ];

  // Mock Data - Schedule
  const scheduleEvents = [
    {
      id: 1,
      title: "Kickoff Meeting",
      time: "01:00 PM to 02:00 PM",
      attendees: [
        { name: "Carlos", initials: "C", color: "bg-blue-500" },
        { name: "María", initials: "M", color: "bg-pink-500" }
      ],
      icon: "meeting"
    },
    {
      id: 2,
      title: "Create Wordpress website for event Registration",
      time: "04:00 PM to 05:30 PM",
      attendees: [
        { name: "Ana", initials: "A", color: "bg-purple-500" },
        { name: "Luis", initials: "L", color: "bg-orange-500" }
      ],
      icon: "wordpress"
    },
    {
      id: 3,
      title: "Create User flow for hotel booking",
      time: "05:30 PM to 07:30 PM",
      attendees: [
        { name: "Pedro", initials: "P", color: "bg-green-500" },
        { name: "Sofia", initials: "S", color: "bg-red-500" }
      ],
      icon: "design"
    }
  ];

  // Mock Data - Notes
  const notes = [
    {
      id: 1,
      title: "Landing Page For Website",
      content: "To get started on a landing page, could you provide a bit more detail about its purpose?",
      checked: false
    },
    {
      id: 2,
      title: "Fixing icons with dark backgrounds",
      content: "Use icons that easily recognizable and straightforward. Avoid overly complex designs that might confuse users.",
      checked: false
    },
    {
      id: 3,
      title: "Discussion regarding userflow improvement",
      content: "What's the main goal of the landing page? (e.g., lead generation, product launch, event registration.)",
      checked: true
    }
  ];

  // Mock Data - Incidents
  const incidents = [
    {
      id: "INC-001",
      title: "High memory usage on api-prod-3",
      severity: "critical",
      status: "investigating",
      assignee: "Carlos P.",
      created: new Date(Date.now() - 15 * 60 * 1000),
      service: "API Gateway"
    },
    {
      id: "INC-002",
      title: "Slow database queries in checkout flow",
      severity: "high",
      status: "identified",
      assignee: "María G.",
      created: new Date(Date.now() - 45 * 60 * 1000),
      service: "Database"
    },
    {
      id: "INC-003",
      title: "SSL certificate expiring in 7 days",
      severity: "medium",
      status: "monitoring",
      assignee: "Ana L.",
      created: new Date(Date.now() - 2 * 60 * 60 * 1000),
      service: "Security"
    },
    {
      id: "INC-004",
      title: "Minor UI glitch in user settings",
      severity: "low",
      status: "resolved",
      assignee: "Luis H.",
      created: new Date(Date.now() - 24 * 60 * 60 * 1000),
      service: "Frontend"
    }
  ];

  // Mock Data - Jira Issues (enhanced with valuable data)
  const jiraIssues = [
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
  ];

  const weekDays = ["Mo 15", "Tu 16", "We 17", "Th 19", "Fr 19", "Sa 20", "Su 14"];
  const [selectedDay, setSelectedDay] = useState(2); // We 17

  return (
    <div className="min-h-screen bg-background">
      {/* Clean Header */}
      <header className="border-b border-border bg-white">
        <div className="container mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h1 className="text-lg font-semibold">Component Library</h1>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg">
                <Search className="w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search or type a command"
                  className="bg-transparent border-none outline-none text-sm w-64"
                />
                <kbd className="text-xs text-gray-500">⌘ F</kbd>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-1" />
                New Project
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-6">
        {/* Greeting Section */}
        <div className="mb-6">
          <p className="text-sm text-gray-500 mb-1">Thursday, 20th February</p>
          <h2 className="text-2xl font-bold mb-4">Good Evening! John,</h2>

          {/* Stats Pills */}
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span className="font-medium">12hrs</span>
              <span className="text-gray-500">Time Saved</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span className="font-medium">24</span>
              <span className="text-gray-500">Projects Completed</span>
            </div>
            <div className="flex items-center gap-2">
              <Circle className="w-4 h-4" />
              <span className="font-medium">7</span>
              <span className="text-gray-500">Projects In-progress</span>
            </div>
          </div>
        </div>

        <Tabs defaultValue="tasks" className="space-y-6">
          <TabsList className="bg-transparent border-b border-border w-full justify-start rounded-none p-0">
            <TabsTrigger
              value="tasks"
              className="data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none"
            >
              Mis tareas
            </TabsTrigger>
            <TabsTrigger
              value="incidents"
              className="data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none"
            >
              Incidents
            </TabsTrigger>
            <TabsTrigger
              value="jira"
              className="data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none"
            >
              Jira
            </TabsTrigger>
          </TabsList>

          {/* My Tasks Tab */}
          <TabsContent value="tasks" className="space-y-0">
            <div className="grid grid-cols-3 gap-6">
              {/* Main Content - Tasks Table */}
              <div className="col-span-2">
                <Card className="border-gray-200">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-base font-semibold">My Projects</CardTitle>
                        <Button variant="ghost" size="sm" className="h-6 text-xs">
                          This Week
                          <ChevronDown className="w-3 h-3 ml-1" />
                        </Button>
                      </div>
                      <Button variant="link" size="sm" className="text-xs">
                        See All
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-gray-200 hover:bg-transparent">
                          <TableHead className="text-xs font-medium text-gray-500">Task Name</TableHead>
                          <TableHead className="text-xs font-medium text-gray-500 text-center">Assign</TableHead>
                          <TableHead className="text-xs font-medium text-gray-500 text-center">Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {myTasks.map((task) => (
                          <TableRow key={task.id} className="border-gray-100 hover:bg-gray-50/50">
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <div className="flex items-center gap-2 text-gray-400">
                                  {task.comments > 0 && (
                                    <div className="flex items-center gap-1">
                                      <MessageSquare className="w-3.5 h-3.5" />
                                      <span className="text-xs">{task.comments}</span>
                                    </div>
                                  )}
                                  {task.attachments > 0 && (
                                    <div className="flex items-center gap-1">
                                      <Paperclip className="w-3.5 h-3.5" />
                                      <span className="text-xs">{task.attachments}</span>
                                    </div>
                                  )}
                                </div>
                                <span className="text-sm font-medium">{task.name}</span>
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
                              <Badge className={`${task.statusColor} border-0 font-medium`}>
                                {task.status}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </div>

              {/* Sidebar - Schedule & Notes */}
              <div className="col-span-1 space-y-4">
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
                              ? 'bg-purple-500 text-white'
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
                            {event.icon === 'meeting' && <Circle className="w-3 h-3 text-green-500 fill-green-500" />}
                            {event.icon === 'wordpress' && <Circle className="w-3 h-3 text-blue-500 fill-blue-500" />}
                            {event.icon === 'design' && <Circle className="w-3 h-3 text-red-500 fill-red-500" />}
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
                      <CardTitle className="text-sm font-semibold">Notes</CardTitle>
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
                            className="mt-0.5 rounded border-gray-300"
                            readOnly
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
          </TabsContent>

          {/* Incidents Tab */}
          <TabsContent value="incidents" className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm">
                  <Share2 className="w-4 h-4 mr-2" />
                  Share
                </Button>
              </div>
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Add Task
              </Button>
            </div>

            <Card className="border-gray-200">
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-200 hover:bg-transparent">
                    <TableHead className="text-xs font-medium">ID</TableHead>
                    <TableHead className="text-xs font-medium">Title</TableHead>
                    <TableHead className="text-xs font-medium">Service</TableHead>
                    <TableHead className="text-xs font-medium">Severity</TableHead>
                    <TableHead className="text-xs font-medium">Status</TableHead>
                    <TableHead className="text-xs font-medium">Assignee</TableHead>
                    <TableHead className="text-xs font-medium">Created</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {incidents.map((incident) => (
                    <TableRow key={incident.id} className="border-gray-100 hover:bg-gray-50/50">
                      <TableCell className="font-mono text-xs text-gray-600">{incident.id}</TableCell>
                      <TableCell className="font-medium text-sm">{incident.title}</TableCell>
                      <TableCell className="text-sm text-gray-600">{incident.service}</TableCell>
                      <TableCell>
                        <SeverityBadge severity={incident.severity} />
                      </TableCell>
                      <TableCell>
                        <Badge className={`${
                          incident.status === 'resolved'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-700'
                        } border-0 font-medium text-xs`}>
                          {incident.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">{incident.assignee}</TableCell>
                      <TableCell className="text-xs text-gray-500">
                        {formatDistanceToNow(incident.created, { addSuffix: true, locale: es })}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>View details</DropdownMenuItem>
                            <DropdownMenuItem>Assign to me</DropdownMenuItem>
                            <DropdownMenuItem>Mark as resolved</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          {/* Jira Tab - Simplified & Clean */}
          <TabsContent value="jira" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">Jira Issues</h3>
                <p className="text-sm text-gray-500">Track and manage your Jira tickets</p>
              </div>
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Sync Now
              </Button>
            </div>

            {/* Enhanced Jira Cards with Valuable Data */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {jiraIssues.map((issue) => {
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
              })}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
