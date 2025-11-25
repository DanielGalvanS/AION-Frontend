import { useState, useRef } from 'react';
import { ChevronDown, Loader2, AlertCircle, ArrowUp, ArrowDown, Minus } from 'lucide-react';
import { jiraService } from '@/services/jiraService';

/**
 * Dropdown para cambiar la prioridad de un issue de Jira
 */
export function PriorityDropdown({ issue, onPriorityChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
  const buttonRef = useRef(null);

  // Prioridades estándar de Jira
  const priorities = [
    { name: 'Highest', icon: AlertCircle, color: 'text-red-600', bgColor: 'bg-red-50', borderColor: 'border-red-200' },
    { name: 'High', icon: ArrowUp, color: 'text-orange-600', bgColor: 'bg-orange-50', borderColor: 'border-orange-200' },
    { name: 'Medium', icon: Minus, color: 'text-yellow-600', bgColor: 'bg-yellow-50', borderColor: 'border-yellow-200' },
    { name: 'Low', icon: ArrowDown, color: 'text-blue-600', bgColor: 'bg-blue-50', borderColor: 'border-blue-200' },
    { name: 'Lowest', icon: ArrowDown, color: 'text-gray-600', bgColor: 'bg-gray-50', borderColor: 'border-gray-200' },
  ];

  function calculateDropdownPosition() {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom + window.scrollY + 8,
        left: rect.left + window.scrollX
      });
    }
  }

  function toggleDropdown() {
    if (!isOpen) {
      calculateDropdownPosition();
    }
    setIsOpen(!isOpen);
  }

  async function handlePriorityChange(priorityName) {
    // Si ya tiene esta prioridad, no hacer nada
    if (issue.fields?.priority?.name === priorityName) {
      return;
    }

    setUpdating(true);
    try {
      await jiraService.updateIssue(issue.key, {
        priority: priorityName
      });

      // Notificar al componente padre
      if (onPriorityChange) {
        const updatedIssue = {
          ...issue,
          fields: {
            ...issue.fields,
            priority: {
              ...issue.fields?.priority,
              name: priorityName
            }
          }
        };
        onPriorityChange(updatedIssue);
      }

      // Cerrar dropdown
      setIsOpen(false);
    } catch (error) {
      console.error('Error updating priority:', error);
      alert('Error al cambiar la prioridad');
    } finally {
      setUpdating(false);
    }
  }

  const currentPriority = issue.fields?.priority?.name || 'Medium';
  const currentPriorityData = priorities.find(p => p.name === currentPriority) || priorities[2]; // Default to Medium
  const PriorityIcon = currentPriorityData.icon;

  return (
    <div className="relative">
      {/* Current Priority Button */}
      <button
        ref={buttonRef}
        onClick={toggleDropdown}
        disabled={updating}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-md border text-sm font-medium ${currentPriorityData.bgColor} ${currentPriorityData.color} ${currentPriorityData.borderColor} hover:opacity-80 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        {updating ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Updating...</span>
          </>
        ) : (
          <>
            <PriorityIcon className="w-4 h-4" />
            <span>{currentPriority}</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
          </>
        )}
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          className="fixed z-50 w-48 rounded-lg border border-gray-200 bg-white shadow-lg"
          style={{
            top: `${dropdownPosition.top}px`,
            left: `${dropdownPosition.left}px`
          }}
        >
          <div className="p-2">
            <div className="px-2 py-1.5 text-xs font-semibold text-gray-500 uppercase">
              Change priority:
            </div>

            <div className="space-y-1">
              {priorities.map(priority => {
                const isCurrentPriority = currentPriority === priority.name;
                const Icon = priority.icon;

                return (
                  <button
                    key={priority.name}
                    onClick={() => !isCurrentPriority && handlePriorityChange(priority.name)}
                    disabled={isCurrentPriority}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                      isCurrentPriority
                        ? `${priority.bgColor} cursor-not-allowed`
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${priority.color}`} />
                    <span className={`font-medium ${isCurrentPriority ? priority.color : 'text-gray-700'}`}>
                      {priority.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Backdrop para cerrar */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}
