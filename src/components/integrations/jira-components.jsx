import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  CheckCircle2,
  Circle,
  ArrowUp,
  ArrowDown,
  Minus,
  ExternalLink,
  GitBranch,
  MessageSquare,
  Paperclip,
  User
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

/**
 * JiraIssueCard - Professional Jira issue card
 * Like the cards you see in Jira/Linear
 */
export function JiraIssueCard({ issue, onClick, compact = false }) {
  const {
    key,
    summary,
    status,
    priority,
    assignee,
    issueType,
    updated,
    comments = 0,
    attachments = 0
  } = issue;

  const getPriorityIcon = () => {
    const icons = {
      highest: <ArrowUp className="w-3 h-3 text-red-500" />,
      high: <ArrowUp className="w-3 h-3 text-orange-500" />,
      medium: <Minus className="w-3 h-3 text-amber-500" />,
      low: <ArrowDown className="w-3 h-3 text-blue-500" />,
      lowest: <ArrowDown className="w-3 h-3 text-gray-500" />
    };
    return icons[priority?.toLowerCase()] || icons.medium;
  };

  const getStatusColor = () => {
    const statusLower = status?.toLowerCase();
    if (statusLower?.includes('done') || statusLower?.includes('closed')) return "success";
    if (statusLower?.includes('progress')) return "info";
    return "default";
  };

  const getIssueTypeIcon = () => {
    const type = issueType?.toLowerCase();
    if (type?.includes('bug')) return "🐛";
    if (type?.includes('story')) return "📖";
    if (type?.includes('task')) return "✓";
    if (type?.includes('epic')) return "⚡";
    return "📋";
  };

  if (compact) {
    return (
      <div
        onClick={onClick}
        className="flex items-center gap-3 py-2 px-3 hover:bg-gray-800/30 rounded-lg transition-colors cursor-pointer group"
      >
        <span className="text-lg">{getIssueTypeIcon()}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-gray-500">{key}</span>
            <span className="text-sm text-white truncate">{summary}</span>
          </div>
        </div>
        <JiraStatusBadge status={status} size="sm" />
        {getPriorityIcon()}
      </div>
    );
  }

  return (
    <Card
      onClick={onClick}
      className="bg-[var(--panel)] border-gray-700 hover:border-gray-600 transition-all cursor-pointer group"
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span className="text-lg flex-shrink-0">{getIssueTypeIcon()}</span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono text-gray-500">{key}</span>
                <JiraStatusBadge status={status} size="sm" />
              </div>
              <h4 className="text-sm font-medium text-white group-hover:text-blue-400 transition-colors line-clamp-2">
                {summary}
              </h4>
            </div>
          </div>
          {getPriorityIcon()}
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-3">
            {assignee && (
              <div className="flex items-center gap-1">
                <User className="w-3 h-3" />
                <span>{assignee}</span>
              </div>
            )}
            {comments > 0 && (
              <div className="flex items-center gap-1">
                <MessageSquare className="w-3 h-3" />
                <span>{comments}</span>
              </div>
            )}
            {attachments > 0 && (
              <div className="flex items-center gap-1">
                <Paperclip className="w-3 h-3" />
                <span>{attachments}</span>
              </div>
            )}
          </div>
          {updated && (
            <time>
              {formatDistanceToNow(new Date(updated), { addSuffix: true, locale: es })}
            </time>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * JiraStatusBadge - Clean Jira status badge
 */
export function JiraStatusBadge({ status, size = "md" }) {
  const getStatusStyle = () => {
    const statusLower = status?.toLowerCase() || "";

    if (statusLower.includes('done') || statusLower.includes('closed') || statusLower.includes('resolved')) {
      return {
        bg: "bg-emerald-500/10",
        text: "text-emerald-500",
        border: "border-emerald-500/20",
        icon: CheckCircle2
      };
    }

    if (statusLower.includes('progress') || statusLower.includes('review')) {
      return {
        bg: "bg-blue-500/10",
        text: "text-blue-500",
        border: "border-blue-500/20",
        icon: GitBranch
      };
    }

    return {
      bg: "bg-gray-500/10",
      text: "text-gray-400",
      border: "border-gray-500/20",
      icon: Circle
    };
  };

  const style = getStatusStyle();
  const Icon = style.icon;

  const sizeClasses = {
    sm: "text-xs px-2 py-0.5",
    md: "text-xs px-2.5 py-1"
  };

  return (
    <span className={`inline-flex items-center gap-1 rounded-md border font-medium ${style.bg} ${style.text} ${style.border} ${sizeClasses[size]}`}>
      <Icon className="w-3 h-3" />
      {status}
    </span>
  );
}

/**
 * JiraIssueList - Clean list of Jira issues
 */
export function JiraIssueList({ issues, onIssueClick, compact = false, emptyMessage = "No issues found" }) {
  if (!issues || issues.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 text-sm">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className={compact ? "space-y-1" : "grid gap-3"}>
      {issues.map((issue) => (
        <JiraIssueCard
          key={issue.key}
          issue={issue}
          onClick={() => onIssueClick?.(issue)}
          compact={compact}
        />
      ))}
    </div>
  );
}

/**
 * JiraSyncStatus - Sync status indicator
 */
export function JiraSyncStatus({ lastSync, syncing = false, error = null }) {
  if (syncing) {
    return (
      <div className="flex items-center gap-2 text-xs text-blue-500">
        <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
        <span>Syncing with Jira...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center gap-2 text-xs text-red-500">
        <Circle className="w-2 h-2 fill-current" />
        <span>Sync failed: {error}</span>
      </div>
    );
  }

  if (lastSync) {
    return (
      <div className="flex items-center gap-2 text-xs text-gray-500">
        <CheckCircle2 className="w-3 h-3 text-emerald-500" />
        <span>
          Synced {formatDistanceToNow(new Date(lastSync), { addSuffix: true, locale: es })}
        </span>
      </div>
    );
  }

  return null;
}

/**
 * JiraIssuesWidget - Widget for sidebar/dashboard
 */
export function JiraIssuesWidget({ issues, title = "Jira Issues", loading = false, onViewAll }) {
  return (
    <div className="bg-[var(--panel)] border border-gray-700 rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-white">{title}</h3>
        {onViewAll && (
          <Button variant="ghost" size="sm" onClick={onViewAll}>
            <ExternalLink className="w-3 h-3" />
          </Button>
        )}
      </div>

      {loading ? (
        <JiraIssuesSkeleton count={3} />
      ) : (
        <JiraIssueList issues={issues} compact />
      )}
    </div>
  );
}

/**
 * JiraIssuesSkeleton - Loading state
 */
export function JiraIssuesSkeleton({ count = 3 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="animate-pulse space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-gray-800 rounded" />
            <div className="h-3 bg-gray-800 rounded w-16" />
            <div className="h-3 bg-gray-800 rounded flex-1" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * JiraProjectBadge - Show Jira project
 */
export function JiraProjectBadge({ projectKey, projectName }) {
  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-500/10 border border-blue-500/20 rounded-md">
      <div className="w-5 h-5 bg-blue-500 rounded flex items-center justify-center text-white text-xs font-bold">
        {projectKey?.charAt(0) || "J"}
      </div>
      <span className="text-sm font-medium text-blue-400">{projectName || projectKey}</span>
    </div>
  );
}

/**
 * JiraIssueMetrics - Quick metrics about Jira issues
 */
export function JiraIssueMetrics({ metrics }) {
  const { total = 0, open = 0, inProgress = 0, done = 0 } = metrics;

  return (
    <div className="grid grid-cols-4 gap-3">
      <div className="text-center">
        <div className="text-2xl font-bold text-white">{total}</div>
        <div className="text-xs text-gray-500">Total</div>
      </div>
      <div className="text-center">
        <div className="text-2xl font-bold text-gray-400">{open}</div>
        <div className="text-xs text-gray-500">Open</div>
      </div>
      <div className="text-center">
        <div className="text-2xl font-bold text-blue-500">{inProgress}</div>
        <div className="text-xs text-gray-500">In Progress</div>
      </div>
      <div className="text-center">
        <div className="text-2xl font-bold text-emerald-500">{done}</div>
        <div className="text-xs text-gray-500">Done</div>
      </div>
    </div>
  );
}
