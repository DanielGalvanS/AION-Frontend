import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

/**
 * ActivityFeed - Clean activity timeline (like GitHub/Linear)
 */
export function ActivityFeed({ activities, className = "" }) {
  return (
    <div className={`space-y-4 ${className}`}>
      {activities.map((activity, index) => (
        <ActivityItem key={activity.id || index} activity={activity} />
      ))}
    </div>
  );
}

/**
 * ActivityItem - Single activity in feed
 */
export function ActivityItem({ activity }) {
  const { type, user, action, target, timestamp, icon: Icon, metadata } = activity;

  const getTypeColor = () => {
    const colors = {
      created: "text-emerald-500",
      updated: "text-blue-500",
      deleted: "text-red-500",
      resolved: "text-emerald-500",
      assigned: "text-purple-500",
      commented: "text-gray-400"
    };
    return colors[type] || "text-gray-400";
  };

  const formatTime = (date) => {
    try {
      return formatDistanceToNow(new Date(date), {
        addSuffix: true,
        locale: es
      });
    } catch {
      return "hace un momento";
    }
  };

  return (
    <div className="flex gap-3 group">
      {/* Icon/Avatar */}
      <div className="flex-shrink-0">
        {Icon ? (
          <div className={`p-2 rounded-lg bg-gray-800/50 ${getTypeColor()}`}>
            <Icon className="w-4 h-4" />
          </div>
        ) : (
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-semibold">
            {user?.charAt(0).toUpperCase()}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm text-gray-300">
            <span className="font-medium text-white">{user}</span>
            {" "}
            <span className="text-gray-400">{action}</span>
            {" "}
            {target && <span className="font-medium text-white">{target}</span>}
          </p>
          <time className="text-xs text-gray-500 flex-shrink-0">
            {formatTime(timestamp)}
          </time>
        </div>

        {/* Metadata */}
        {metadata && (
          <div className="mt-1 text-xs text-gray-500">
            {metadata}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * ActivityFeedSkeleton - Loading state
 */
export function ActivityFeedSkeleton({ count = 3 }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex gap-3 animate-pulse">
          <div className="w-8 h-8 rounded-lg bg-gray-800" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-gray-800 rounded w-3/4" />
            <div className="h-3 bg-gray-800 rounded w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}
