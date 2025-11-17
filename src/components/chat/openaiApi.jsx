const BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL;
const ENDPOINT = 'api/ai/chat'
const BACKEND_ENDPOINT = new URL(ENDPOINT, BASE_URL);

export async function sendChatMessage(messages) {
  try {
    const response = await fetch(BACKEND_ENDPOINT, {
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
