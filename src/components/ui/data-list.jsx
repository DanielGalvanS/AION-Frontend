/**
 * DataList - Clean list with hover states (like Linear)
 * Better than heavy tables for most use cases
 */
export function DataList({ items, renderItem, emptyState, className = "" }) {
  if (!items || items.length === 0) {
    return emptyState || null;
  }

  return (
    <div className={`divide-y divide-gray-800 ${className}`}>
      {items.map((item, index) => (
        <div
          key={item.id || index}
          className="py-3 px-4 hover:bg-gray-800/30 transition-colors cursor-pointer"
        >
          {renderItem(item, index)}
        </div>
      ))}
    </div>
  );
}

/**
 * ListItem - Clean list item with icon/avatar
 */
export function ListItem({
  icon: Icon,
  title,
  subtitle,
  meta,
  badge,
  actions,
  onClick,
  className = ""
}) {
  return (
    <div
      className={`flex items-center gap-3 ${onClick ? "cursor-pointer" : ""} ${className}`}
      onClick={onClick}
    >
      {/* Icon/Avatar */}
      {Icon && (
        <div className="flex-shrink-0">
          <Icon className="w-5 h-5 text-gray-400" />
        </div>
      )}

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-white truncate">{title}</span>
          {badge}
        </div>
        {subtitle && (
          <p className="text-xs text-gray-500 truncate mt-0.5">{subtitle}</p>
        )}
      </div>

      {/* Meta & Actions */}
      <div className="flex items-center gap-3 flex-shrink-0">
        {meta && <span className="text-xs text-gray-500">{meta}</span>}
        {actions}
      </div>
    </div>
  );
}

/**
 * CompactTable - Minimal table (when you really need a table)
 */
export function CompactTable({ columns, data, onRowClick, className = "" }) {
  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-800">
            {columns.map((col, i) => (
              <th
                key={i}
                className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider"
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-800">
          {data.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              onClick={() => onRowClick?.(row)}
              className={`hover:bg-gray-800/30 transition-colors ${onRowClick ? "cursor-pointer" : ""}`}
            >
              {columns.map((col, colIndex) => (
                <td key={colIndex} className="px-4 py-3 text-sm text-gray-300">
                  {col.render ? col.render(row) : row[col.accessor]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
