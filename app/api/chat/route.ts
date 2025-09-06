import { groq } from "@ai-sdk/groq"
import { streamText } from "ai"

export const maxDuration = 30

export async function POST(req: Request) {
  try {
    // Verificar que la API key esté disponible
    if (!process.env.GROQ_API_KEY) {
      throw new Error("GROQ_API_KEY no está configurada en las variables de entorno")
    }

    const { messages } = await req.json()

    // Call the language model con la API key explícita
    const result = streamText({
      model: groq("openai/gpt-oss-120b", {
        apiKey: process.env.GROQ_API_KEY,
      }),
      messages: messages,
    })

    // Respond with the stream
    return result.toUIMessageStreamResponse()
  } catch (error) {
    console.error("Error en la API de Groq:", error)
    return new Response(
      JSON.stringify({
        error:
          "Error al procesar la solicitud con Groq. Asegúrate de que tu GROQ_API_KEY esté configurada correctamente y sea válida.",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    )
  }
}
