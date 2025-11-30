import { chatService } from '@/services/api/chatService'

let floatingConversationId = null

const ensureConversation = async () => {
  if (floatingConversationId) {
    return floatingConversationId
  }

  const conversation = await chatService.upsertConversation()
  floatingConversationId = conversation.id
  return floatingConversationId
}

export async function sendChatMessage(messages) {
  try {
    if (!messages || messages.length === 0) {
      throw new Error('No hay mensajes para enviar')
    }

    const lastMessage = messages[messages.length - 1]
    const conversationId = await ensureConversation()
    const response = await chatService.sendMessage({
      conversationId,
      message: lastMessage.content
    })

    return response.content
  } catch (error) {
    console.error('Error in sendChatMessage:', error)
    throw error
  }
}

export function resetFloatingChatConversation() {
  floatingConversationId = null
}
