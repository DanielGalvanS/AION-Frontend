const BACKEND_BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL || "http://localhost:8080";

// Construir el endpoint completo del chat
const CHAT_ENDPOINT = `${BACKEND_BASE_URL}/api/ai/chat`;

export async function sendChatMessage(messages) {
  try {
    const response = await fetch(CHAT_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: messages[messages.length - 1].content
      })
    });
    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`Backend API error (${response.status}): ${errorBody}`);
    }
    const data = await response.json();
    return data.reply;
  } catch (error) {
    console.error("Error in sendChatMessage:", error);
    throw error;
  }
}
