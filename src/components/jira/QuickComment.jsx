import { useState } from 'react';
import { MessageSquare, Send, Loader2, X } from 'lucide-react';
import { jiraService } from '@/services/jiraService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

/**
 * Componente para agregar comentarios rápidos a issues de Jira
 */
export function QuickComment({ issue, onCommentAdded }) {
  const [isOpen, setIsOpen] = useState(false);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    if (!comment.trim()) return;

    setSubmitting(true);
    try {
      await jiraService.addComment(issue.key, comment.trim());

      // Notificar al componente padre
      if (onCommentAdded) {
        onCommentAdded();
      }

      // Limpiar y cerrar
      setComment('');
      setIsOpen(false);
    } catch (error) {
      console.error('Error adding comment:', error);
      alert('Error al agregar el comentario');
    } finally {
      setSubmitting(false);
    }
  }

  function handleCancel() {
    setComment('');
    setIsOpen(false);
  }

  if (!isOpen) {
    return (
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(true)}
        className="h-7 px-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100"
      >
        <MessageSquare className="w-4 h-4 mr-1" />
        <span className="text-xs">Add comment</span>
      </Button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2 w-full">
      <Input
        type="text"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Add a quick comment..."
        disabled={submitting}
        className="h-8 text-sm"
        autoFocus
      />
      <Button
        type="submit"
        size="sm"
        disabled={!comment.trim() || submitting}
        className="h-8 px-3"
      >
        {submitting ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Send className="w-4 h-4" />
        )}
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={handleCancel}
        disabled={submitting}
        className="h-8 px-2"
      >
        <X className="w-4 h-4" />
      </Button>
    </form>
  );
}
