import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/**
 * AvatarStack - Stack de avatares con overlap profesional
 *
 * @param {Object} props
 * @param {Array} props.users - Array de usuarios: [{ id, displayName, email, avatarUrl, status }]
 * @param {number} props.max - Máximo de avatares a mostrar (default: 5)
 * @param {string} props.size - Tamaño: 'sm', 'md', 'lg' (default: 'md')
 * @param {boolean} props.showTooltip - Mostrar tooltip con info del usuario (default: true)
 * @param {string} props.className - Clases adicionales
 */
export function AvatarStack({
  users = [],
  max = 5,
  size = "md",
  showTooltip = true,
  className = ""
}) {
  const sizeClasses = {
    sm: "w-6 h-6 text-xs",
    md: "w-8 h-8 text-sm",
    lg: "w-10 h-10 text-base"
  };

  const visibleUsers = users.slice(0, max);
  const remainingCount = users.length - max;

  const getInitials = (user) => {
    if (user.displayName) {
      return user.displayName
        .split(" ")
        .map(n => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
    }
    return user.email?.slice(0, 2).toUpperCase() || "??";
  };

  const getStatusColor = (status) => {
    const colors = {
      available: "bg-green-400",
      busy: "bg-yellow-400",
      unavailable: "bg-red-400",
      offline: "bg-gray-400"
    };
    return colors[status] || "bg-gray-400";
  };

  const AvatarWithTooltip = ({ user, index }) => {
    const avatar = (
      <div className="relative">
        <Avatar className={`${sizeClasses[size]} border-2 border-[var(--panel)] hover:z-10 transition-all duration-200 hover:scale-110`}>
          <AvatarImage src={user.avatarUrl} alt={user.displayName || user.email} />
          <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white font-semibold">
            {getInitials(user)}
          </AvatarFallback>
        </Avatar>
        {user.status && (
          <span className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[var(--panel)] ${getStatusColor(user.status)}`} />
        )}
      </div>
    );

    if (!showTooltip) return avatar;

    return (
      <TooltipProvider key={user.id || index}>
        <Tooltip>
          <TooltipTrigger asChild>
            {avatar}
          </TooltipTrigger>
          <TooltipContent className="bg-[var(--panel)] border-gray-600 text-white">
            <div className="space-y-1">
              <p className="font-semibold">{user.displayName || "Unknown"}</p>
              {user.email && (
                <p className="text-xs text-gray-400">{user.email}</p>
              )}
              {user.role && (
                <p className="text-xs text-gray-400">{user.role}</p>
              )}
              {user.status && (
                <p className="text-xs">
                  <span className={`inline-block w-2 h-2 rounded-full ${getStatusColor(user.status)} mr-1`} />
                  {user.status}
                </p>
              )}
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  };

  if (users.length === 0) {
    return null;
  }

  return (
    <div className={`flex items-center ${className}`}>
      <div className="flex -space-x-2">
        {visibleUsers.map((user, index) => (
          <AvatarWithTooltip key={user.id || index} user={user} index={index} />
        ))}
        {remainingCount > 0 && (
          <div className={`${sizeClasses[size]} rounded-full bg-gray-700 border-2 border-[var(--panel)] flex items-center justify-center text-gray-300 font-semibold hover:z-10 transition-all duration-200 hover:scale-110 cursor-pointer`}>
            +{remainingCount}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * AvatarGroup - Grid de avatares sin overlap (para listas más largas)
 */
export function AvatarGroup({ users = [], columns = 4, size = "md" }) {
  const sizeClasses = {
    sm: "w-6 h-6 text-xs",
    md: "w-8 h-8 text-sm",
    lg: "w-10 h-10 text-base"
  };

  const getInitials = (user) => {
    if (user.displayName) {
      return user.displayName
        .split(" ")
        .map(n => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
    }
    return user.email?.slice(0, 2).toUpperCase() || "??";
  };

  return (
    <div className={`grid grid-cols-${columns} gap-2`}>
      {users.map((user, index) => (
        <TooltipProvider key={user.id || index}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Avatar className={`${sizeClasses[size]} cursor-pointer hover:scale-110 transition-transform`}>
                <AvatarImage src={user.avatarUrl} alt={user.displayName || user.email} />
                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white font-semibold">
                  {getInitials(user)}
                </AvatarFallback>
              </Avatar>
            </TooltipTrigger>
            <TooltipContent className="bg-[var(--panel)] border-gray-600 text-white">
              <p className="font-semibold">{user.displayName || user.email}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ))}
    </div>
  );
}

/**
 * SingleAvatar - Avatar individual con status y tooltip
 */
export function SingleAvatar({ user, size = "md", showStatus = true, showTooltip = true }) {
  const sizeClasses = {
    sm: "w-6 h-6 text-xs",
    md: "w-8 h-8 text-sm",
    lg: "w-12 h-12 text-base",
    xl: "w-16 h-16 text-lg"
  };

  const getInitials = (user) => {
    if (user.displayName) {
      return user.displayName
        .split(" ")
        .map(n => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
    }
    return user.email?.slice(0, 2).toUpperCase() || "??";
  };

  const getStatusColor = (status) => {
    const colors = {
      available: "bg-green-400",
      busy: "bg-yellow-400",
      unavailable: "bg-red-400",
      offline: "bg-gray-400"
    };
    return colors[status] || "bg-gray-400";
  };

  const avatar = (
    <div className="relative inline-block">
      <Avatar className={`${sizeClasses[size]}`}>
        <AvatarImage src={user.avatarUrl} alt={user.displayName || user.email} />
        <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white font-semibold">
          {getInitials(user)}
        </AvatarFallback>
      </Avatar>
      {showStatus && user.status && (
        <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[var(--panel)] ${getStatusColor(user.status)}`} />
      )}
    </div>
  );

  if (!showTooltip) return avatar;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          {avatar}
        </TooltipTrigger>
        <TooltipContent className="bg-[var(--panel)] border-gray-600 text-white">
          <div className="space-y-1">
            <p className="font-semibold">{user.displayName || "Unknown"}</p>
            {user.email && (
              <p className="text-xs text-gray-400">{user.email}</p>
            )}
            {user.role && (
              <p className="text-xs text-gray-400">{user.role}</p>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
