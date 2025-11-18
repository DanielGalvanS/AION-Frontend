import { Button } from "@/components/ui/button";

/**
 * EmptyState - Professional empty states (like Linear/GitHub)
 * Essential for good UX
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  actionLabel,
  secondaryAction,
  secondaryActionLabel,
  className = ""
}) {
  return (
    <div className={`flex flex-col items-center justify-center py-12 px-4 text-center ${className}`}>
      {Icon && (
        <div className="mb-4 p-3 rounded-full bg-gray-800/50">
          <Icon className="w-8 h-8 text-gray-400" />
        </div>
      )}

      <h3 className="text-lg font-semibold text-white mb-2">
        {title}
      </h3>

      {description && (
        <p className="text-sm text-gray-400 max-w-md mb-6">
          {description}
        </p>
      )}

      {(action || secondaryAction) && (
        <div className="flex items-center gap-3">
          {action && (
            <Button onClick={action} size="sm">
              {actionLabel || "Get started"}
            </Button>
          )}
          {secondaryAction && (
            <Button onClick={secondaryAction} variant="outline" size="sm">
              {secondaryActionLabel || "Learn more"}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * InlineEmptyState - Smaller empty state for lists
 */
export function InlineEmptyState({ icon: Icon, message }) {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      {Icon && <Icon className="w-12 h-12 text-gray-600 mb-3" />}
      <p className="text-sm text-gray-400">{message}</p>
    </div>
  );
}
