import { useState, useEffect, useRef } from 'react';
import { ChevronDown, Check, Loader2 } from 'lucide-react';
import { jiraService } from '@/services/jiraService';

/**
 * Dropdown para cambiar el estado de un issue de Jira
 * Muestra las transiciones disponibles según el workflow del proyecto
 */
export function StatusDropdown({ issue, onStatusChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [transitions, setTransitions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
  const buttonRef = useRef(null);

  // Cargar transiciones cuando se abre el dropdown
  useEffect(() => {
    if (isOpen && transitions.length === 0) {
      fetchTransitions();
    }
  }, [isOpen]);

  async function fetchTransitions() {
    setLoading(true);
    try {
      const response = await jiraService.getTransitions(issue.key);
      setTransitions(response.transitions || []);
    } catch (error) {
      console.error('Error fetching transitions:', error);
    } finally {
      setLoading(false);
    }
  }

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

  async function handleTransition(transition) {
    // No hacer nada si ya está en ese estado
    if (transition.to.id === issue.fields.status.id) {
      return;
    }

    setTransitioning(true);
    try {
      const response = await jiraService.transitionIssue(issue.key, transition.id);

      // Notificar al componente padre
      if (onStatusChange) {
        onStatusChange(response.issue);
      }

      // Cerrar dropdown
      setIsOpen(false);

      // Limpiar transiciones para recargarlas la próxima vez
      setTransitions([]);
    } catch (error) {
      console.error('Error transitioning issue:', error);
      alert('Error al cambiar el estado del issue');
    } finally {
      setTransitioning(false);
    }
  }

  // Mapeo de colores por categoría de estado
  const statusColors = {
    new: 'bg-gray-100 text-gray-700 border-gray-300',
    indeterminate: 'bg-yellow-100 text-yellow-700 border-yellow-300',
    done: 'bg-green-100 text-green-700 border-green-300'
  };

  const currentStatus = issue.fields.status;
  const currentColor = statusColors[currentStatus.statusCategory.key] || 'bg-gray-100 text-gray-700 border-gray-300';

  return (
    <div className="relative">
      {/* Current Status Button */}
      <button
        ref={buttonRef}
        onClick={toggleDropdown}
        disabled={transitioning}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-md border text-sm font-medium ${currentColor} hover:opacity-80 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        {transitioning ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Cambiando...</span>
          </>
        ) : (
          <>
            <span>{currentStatus.name}</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
          </>
        )}
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          className="fixed z-50 w-56 rounded-lg border border-gray-200 bg-white shadow-lg"
          style={{
            top: `${dropdownPosition.top}px`,
            left: `${dropdownPosition.left}px`
          }}
        >
          <div className="p-2">
            <div className="px-2 py-1.5 text-xs font-semibold text-gray-500 uppercase">
              Cambiar a:
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
              </div>
            ) : transitions.length === 0 ? (
              <div className="px-2 py-3 text-sm text-gray-500">
                No hay transiciones disponibles
              </div>
            ) : (
              <div className="space-y-1">
                {transitions.map(transition => {
                  const isCurrentStatus = transition.to.id === currentStatus.id;
                  const color = statusColors[transition.to.statusCategory] || 'bg-gray-100 text-gray-700';

                  return (
                    <button
                      key={transition.id}
                      onClick={() => !isCurrentStatus && handleTransition(transition)}
                      disabled={isCurrentStatus}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm transition-colors ${
                        isCurrentStatus
                          ? 'bg-gray-50 text-gray-400 cursor-not-allowed'
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <span className={`flex items-center gap-2 ${!isCurrentStatus ? color.split(' ')[1] : ''}`}>
                        {transition.to.name}
                      </span>
                      {isCurrentStatus && <Check className="w-4 h-4" />}
                    </button>
                  );
                })}
              </div>
            )}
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
