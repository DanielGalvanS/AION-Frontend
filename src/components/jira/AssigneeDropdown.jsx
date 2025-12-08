import { useState, useEffect, useRef } from 'react';
import { ChevronDown, Loader2, User, UserX } from 'lucide-react';
import { jiraService } from '@/services/jiraService';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

/**
 * Dropdown para cambiar el assignee de un issue de Jira
 */
export function AssigneeDropdown({ issue, projectKey, onAssigneeChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
  const buttonRef = useRef(null);

  // Cargar usuarios cuando se abre el dropdown
  useEffect(() => {
    if (isOpen && users.length === 0) {
      fetchUsers();
    }
  }, [isOpen]);

  async function fetchUsers() {
    if (!projectKey) return;

    setLoading(true);
    try {
      const response = await jiraService.getAssignableUsers(projectKey);
      setUsers(response.users || []);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  }

  function calculateDropdownPosition() {
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      // Usar position fixed basado en viewport, no en scroll del documento
      setDropdownPosition({
        top: rect.bottom + 8,
        left: rect.left
      });
    }
  }

  function toggleDropdown() {
    if (!isOpen) {
      calculateDropdownPosition();
    }
    setIsOpen(!isOpen);
  }

  async function handleAssign(user) {
    // Si ya está asignado a este usuario, no hacer nada
    if (issue.fields?.assignee?.accountId === user?.accountId) {
      return;
    }

    setAssigning(true);
    try {
      await jiraService.updateIssue(issue.key, {
        assignee: user?.accountId || null // null para desasignar
      });

      // Notificar al componente padre
      if (onAssigneeChange) {
        const updatedIssue = {
          ...issue,
          fields: {
            ...issue.fields,
            assignee: user ? {
              accountId: user.accountId,
              displayName: user.displayName,
              emailAddress: user.emailAddress,
              avatarUrls: user.avatarUrls
            } : null
          }
        };
        onAssigneeChange(updatedIssue);
      }

      // Cerrar dropdown
      setIsOpen(false);
    } catch (error) {
      console.error('Error assigning user:', error);
      alert('Error al asignar el usuario');
    } finally {
      setAssigning(false);
    }
  }

  const currentAssignee = issue.fields?.assignee;

  return (
    <div className="relative">
      {/* Current Assignee Button */}
      <button
        ref={buttonRef}
        onClick={toggleDropdown}
        disabled={assigning}
        className="flex items-center gap-2 px-2 py-1 rounded-md hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {assigning ? (
          <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
        ) : currentAssignee ? (
          <>
            <Avatar className="h-6 w-6 flex-shrink-0">
              <AvatarImage src={currentAssignee.avatarUrls?.['24x24']} />
              <AvatarFallback className="text-xs bg-blue-500 text-white">
                {currentAssignee.displayName?.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm text-gray-700 truncate max-w-[120px]">{currentAssignee.displayName}</span>
            <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
          </>
        ) : (
          <>
            <UserX className="w-5 h-5 text-gray-400 flex-shrink-0" />
            <span className="text-sm text-gray-500">Unassigned</span>
            <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
          </>
        )}
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          className="fixed z-50 w-64 rounded-lg border border-gray-200 bg-white shadow-lg max-h-80 overflow-y-auto"
          style={{
            top: `${dropdownPosition.top}px`,
            left: `${dropdownPosition.left}px`
          }}
        >
          <div className="p-2">
            <div className="px-2 py-1.5 text-xs font-semibold text-gray-500 uppercase">
              Assign to:
            </div>

            {/* Unassign option */}
            <button
              onClick={() => handleAssign(null)}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100">
                <UserX className="w-4 h-4 text-gray-400" />
              </div>
              <span className="text-gray-600">Unassigned</span>
            </button>

            <div className="my-2 border-t border-gray-200" />

            {loading ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
              </div>
            ) : users.length === 0 ? (
              <div className="px-2 py-3 text-sm text-gray-500">
                No users available
              </div>
            ) : (
              <div className="space-y-1">
                {users.map(user => {
                  const isCurrentAssignee = currentAssignee?.accountId === user.accountId;

                  return (
                    <button
                      key={user.accountId}
                      onClick={() => !isCurrentAssignee && handleAssign(user)}
                      disabled={isCurrentAssignee}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                        isCurrentAssignee
                          ? 'bg-blue-50 cursor-not-allowed'
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <Avatar className="h-8 w-8 flex-shrink-0">
                        <AvatarImage src={user.avatarUrls?.['24x24']} />
                        <AvatarFallback className="text-xs bg-blue-500 text-white">
                          {user.displayName?.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 text-left min-w-0">
                        <div className={`font-medium truncate ${isCurrentAssignee ? 'text-blue-700' : 'text-gray-700'}`}>
                          {user.displayName}
                        </div>
                        {user.emailAddress && (
                          <div className="text-xs text-gray-500 truncate">{user.emailAddress}</div>
                        )}
                      </div>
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
