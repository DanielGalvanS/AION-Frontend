import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Search,
  Plus,
  RefreshCw,
  Download,
  Github,
  GitPullRequest,
  GitCommit,
  GitBranch,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  Clock,
  Star,
  Eye
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

export default function GitHubIntegration() {
  // Mock Data - GitHub Items (Pull Requests, Issues, etc.)
  const [githubItems] = useState([
    {
      type: "pull_request",
      number: 142,
      title: "Add user authentication with JWT",
      repo: "aion-frontend",
      status: "open",
      author: { name: "Carlos P.", initials: "CP", color: "bg-blue-500" },
      updated: new Date(Date.now() - 45 * 60 * 1000),
      comments: 8,
      reviews: { approved: 2, pending: 1 },
      additions: 342,
      deletions: 128,
      labels: ["feature", "security"],
      branch: "feature/jwt-auth",
      draft: false
    },
    {
      type: "issue",
      number: 89,
      title: "Memory leak in WebSocket connections",
      repo: "aion-backend",
      status: "open",
      priority: "high",
      author: { name: "María G.", initials: "MG", color: "bg-pink-500" },
      updated: new Date(Date.now() - 2 * 60 * 60 * 1000),
      comments: 12,
      labels: ["bug", "critical", "backend"],
      assignees: [
        { name: "Pedro M.", initials: "PM", color: "bg-orange-500" }
      ]
    },
    {
      type: "pull_request",
      number: 138,
      title: "Update dependencies to latest versions",
      repo: "aion-frontend",
      status: "merged",
      author: { name: "Ana L.", initials: "AL", color: "bg-purple-500" },
      updated: new Date(Date.now() - 24 * 60 * 60 * 1000),
      comments: 3,
      reviews: { approved: 3, pending: 0 },
      additions: 54,
      deletions: 89,
      labels: ["dependencies"],
      branch: "chore/update-deps",
      draft: false,
      mergedAt: new Date(Date.now() - 24 * 60 * 60 * 1000)
    },
    {
      type: "issue",
      number: 91,
      title: "Add dark mode support",
      repo: "aion-frontend",
      status: "open",
      priority: "medium",
      author: { name: "Luis H.", initials: "LH", color: "bg-indigo-500" },
      updated: new Date(Date.now() - 4 * 60 * 60 * 1000),
      comments: 5,
      labels: ["enhancement", "ui"],
      assignees: []
    },
    {
      type: "pull_request",
      number: 143,
      title: "Fix API rate limiting implementation",
      repo: "aion-backend",
      status: "open",
      author: { name: "Sofia R.", initials: "SR", color: "bg-green-500" },
      updated: new Date(Date.now() - 30 * 60 * 1000),
      comments: 4,
      reviews: { approved: 1, pending: 2 },
      additions: 87,
      deletions: 45,
      labels: ["bug", "api"],
      branch: "fix/rate-limiting",
      draft: true
    },
    {
      type: "issue",
      number: 85,
      title: "Documentation for API endpoints is outdated",
      repo: "aion-backend",
      status: "closed",
      priority: "low",
      author: { name: "Carlos P.", initials: "CP", color: "bg-blue-500" },
      updated: new Date(Date.now() - 48 * 60 * 60 * 1000),
      comments: 2,
      labels: ["documentation"],
      assignees: [
        { name: "Ana L.", initials: "AL", color: "bg-purple-500" }
      ],
      closedAt: new Date(Date.now() - 48 * 60 * 60 * 1000)
    }
  ]);

  // Stats
  const stats = {
    openPRs: githubItems.filter(i => i.type === "pull_request" && i.status === "open").length,
    openIssues: githubItems.filter(i => i.type === "issue" && i.status === "open").length,
    merged: githubItems.filter(i => i.type === "pull_request" && i.status === "merged").length
  };

  return (
    <div className="h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-white flex-shrink-0">
        <div className="container mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Github className="w-5 h-5" />
                <h1 className="text-lg font-semibold">GitHub Integration</h1>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg">
                <Search className="w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search pull requests and issues..."
                  className="bg-transparent border-none outline-none text-sm w-64"
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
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
            <h3 className="text-lg font-semibold mb-1">Repository Activity</h3>
            <p className="text-sm text-gray-500">
              Monitor pull requests, issues, and commits from your GitHub repositories
            </p>
          </div>

          {/* Stats Pills */}
          <div className="flex items-center gap-4 text-sm mb-6">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              <span className="font-medium">{stats.openPRs}</span>
              <span className="text-gray-500">Open PRs</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-red-500" />
              <span className="font-medium">{stats.openIssues}</span>
              <span className="text-gray-500">Open Issues</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-purple-500" />
              <span className="font-medium">{stats.merged}</span>
              <span className="text-gray-500">Merged</span>
            </div>
          </div>

          {/* GitHub Items Grid */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {githubItems.map((item) => {
              const isPR = item.type === "pull_request";
              const isOpen = item.status === "open";
              const isMerged = item.status === "merged";
              const isClosed = item.status === "closed";

              return (
                <Card key={`${item.type}-${item.number}`} className="border-gray-200 hover:shadow-md transition-shadow cursor-pointer group">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        {isPR ? (
                          <GitPullRequest className={`w-4 h-4 ${
                            isMerged ? 'text-purple-600' : isOpen ? 'text-green-600' : 'text-red-600'
                          }`} />
                        ) : (
                          <AlertCircle className={`w-4 h-4 ${
                            isOpen ? 'text-green-600' : 'text-gray-400'
                          }`} />
                        )}
                        <span className="text-xs font-mono text-gray-500">
                          #{item.number}
                        </span>
                        {isPR && item.draft && (
                          <Badge variant="outline" className="text-xs px-1.5 py-0 bg-gray-50 text-gray-600 border-gray-300">
                            Draft
                          </Badge>
                        )}
                      </div>
                      <Badge className={`${
                        isMerged
                          ? 'bg-purple-100 text-purple-700'
                          : isOpen
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-700'
                      } border-0 text-xs font-medium px-2 py-0.5`}>
                        {isMerged ? 'Merged' : isOpen ? 'Open' : 'Closed'}
                      </Badge>
                    </div>

                    <h4 className="text-sm font-medium line-clamp-2 leading-tight mb-2">
                      {item.title}
                    </h4>

                    {/* Repository Badge */}
                    <div className="flex items-center gap-2 mb-3">
                      <Badge variant="outline" className="text-xs px-2 py-0 bg-blue-50 text-blue-700 border-blue-200">
                        <Github className="w-3 h-3 mr-1" />
                        {item.repo}
                      </Badge>
                      {isPR && item.branch && (
                        <Badge variant="outline" className="text-xs px-2 py-0 bg-gray-50 text-gray-600 border-gray-200">
                          <GitBranch className="w-3 h-3 mr-1" />
                          {item.branch}
                        </Badge>
                      )}
                    </div>

                    {/* Labels */}
                    <div className="flex flex-wrap gap-1 mb-3">
                      {item.labels.map((label) => (
                        <Badge
                          key={label}
                          variant="outline"
                          className="text-xs px-2 py-0 bg-gray-50 text-gray-600 border-gray-200"
                        >
                          {label}
                        </Badge>
                      ))}
                    </div>

                    {/* PR Stats (additions/deletions) */}
                    {isPR && item.additions !== undefined && (
                      <div className="flex items-center gap-3 text-xs mb-3">
                        <div className="flex items-center gap-1 text-green-600">
                          <span className="font-medium">+{item.additions}</span>
                        </div>
                        <div className="flex items-center gap-1 text-red-600">
                          <span className="font-medium">-{item.deletions}</span>
                        </div>
                      </div>
                    )}

                    {/* Reviews Status (for PRs) */}
                    {isPR && item.reviews && (
                      <div className="flex items-center gap-3 text-xs mb-3">
                        <div className="flex items-center gap-1 text-green-600">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{item.reviews.approved} approved</span>
                        </div>
                        {item.reviews.pending > 0 && (
                          <div className="flex items-center gap-1 text-amber-600">
                            <Clock className="w-3 h-3" />
                            <span>{item.reviews.pending} pending</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Updated Time */}
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <Clock className="w-3 h-3" />
                      <span>Updated {formatDistanceToNow(item.updated, { addSuffix: true, locale: es })}</span>
                    </div>
                  </CardHeader>

                  <CardContent className="pt-0 border-t border-gray-100">
                    <div className="flex items-center justify-between mt-3">
                      {/* Author */}
                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6 border border-gray-200">
                          <AvatarFallback className={`${item.author.color} text-white text-xs font-semibold`}>
                            {item.author.initials}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-xs text-gray-600">{item.author.name}</span>
                      </div>

                      {/* Metadata Icons */}
                      <div className="flex items-center gap-3 text-gray-400">
                        {item.comments > 0 && (
                          <div className="flex items-center gap-1">
                            <MessageSquare className="w-3.5 h-3.5" />
                            <span className="text-xs">{item.comments}</span>
                          </div>
                        )}
                        {!isPR && item.assignees && item.assignees.length > 0 && (
                          <div className="flex items-center -space-x-1">
                            {item.assignees.slice(0, 2).map((assignee, i) => (
                              <Avatar key={i} className="h-5 w-5 border-2 border-white">
                                <AvatarFallback className={`${assignee.color} text-white text-[10px] font-semibold`}>
                                  {assignee.initials}
                                </AvatarFallback>
                              </Avatar>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Repository Stats Section */}
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <Card className="border-gray-200">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Total Stars</p>
                    <p className="text-2xl font-bold">1,247</p>
                  </div>
                  <Star className="w-8 h-8 text-yellow-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-gray-200">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Watchers</p>
                    <p className="text-2xl font-bold">342</p>
                  </div>
                  <Eye className="w-8 h-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-gray-200">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Commits (30d)</p>
                    <p className="text-2xl font-bold">156</p>
                  </div>
                  <GitCommit className="w-8 h-8 text-purple-500" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
