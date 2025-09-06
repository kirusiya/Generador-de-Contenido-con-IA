"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Brain, Mic, MicOff, X } from "lucide-react"
import { cn } from "@/lib/utils"
import type SpeechRecognition from "speech-recognition"
import type { WebkitSpeechRecognition } from "speech-recognition"

// Define types for Web Speech API for better TypeScript support
declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition
    webkitSpeechRecognition: typeof WebkitSpeechRecognition
    SpeechSynthesisUtterance: typeof SpeechSynthesisUtterance
  }
}

interface Message {
  role: "user" | "assistant" | "system"
  content: string
}

interface AIAssistantProps {
  onContentUpdate: (content: string) => void // Prop para actualizar el editor
}

export function AIAssistant({ onContentUpdate }: AIAssistantProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false) // Controla la animación de pulsación y ondas
  const [conversationHistory, setConversationHistory] = useState<Message[]>([])
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const synthRef = useRef<SpeechSynthesis | null>(null)
  const currentTranscriptRef = useRef<string>("") // Para acumular la transcripción
  const isGeneratingContentRef = useRef(false) // Para controlar si la IA está generando el artículo

  useEffect(() => {
    if (typeof window !== "undefined") {
      synthRef.current = window.speechSynthesis

      // Verificar disponibilidad de voces
      const checkVoices = () => {
        const voices = synthRef.current?.getVoices() || []
        console.log("Voces disponibles:", voices.length)
        if (voices.length === 0) {
          console.warn("No hay voces disponibles para speech synthesis")
        }
      }

      // Las voces pueden cargarse de forma asíncrona
      if (synthRef.current) {
        checkVoices()
        synthRef.current.onvoiceschanged = checkVoices
      }
    }
  }, [])

  // 1. Definir 'speak' primero, ya que otras funciones dependen de ella.
  const speak = useCallback((text: string): Promise<void> => {
    return new Promise((resolve) => {
      if (!synthRef.current) {
        console.log("Speech synthesis no disponible")
        resolve()
        return
      }

      // Cancelar cualquier síntesis anterior
      synthRef.current.cancel()

      // Verificar si el texto está vacío
      if (!text || text.trim() === "") {
        resolve()
        return
      }

      const utterance = new window.SpeechSynthesisUtterance(text)
      utterance.lang = "es-ES"
      utterance.rate = 0.9
      utterance.pitch = 1
      utterance.volume = 0.8

      let hasStarted = false
      let hasEnded = false

      utterance.onstart = () => {
        hasStarted = true
        setIsSpeaking(true)
        console.log("Speech started:", text.substring(0, 50))
      }

      utterance.onend = () => {
        if (!hasEnded) {
          hasEnded = true
          setIsSpeaking(false)
          console.log("Speech ended successfully")
          resolve()
        }
      }

      utterance.onerror = (event) => {
        console.error("Speech synthesis error details:", {
          error: event.error,
          type: event.type,
          isTrusted: event.isTrusted,
        })

        if (!hasEnded) {
          hasEnded = true
          setIsSpeaking(false)
          resolve() // Resolver para no bloquear el flujo
        }
      }

      // Timeout de seguridad
      const timeout = setTimeout(() => {
        if (!hasEnded) {
          console.log("Speech timeout, forcing end")
          synthRef.current?.cancel()
          hasEnded = true
          setIsSpeaking(false)
          resolve()
        }
      }, 10000) // 10 segundos timeout

      try {
        synthRef.current.speak(utterance)

        // Verificar si la síntesis comenzó después de un breve delay
        setTimeout(() => {
          if (!hasStarted && !hasEnded) {
            console.log("Speech failed to start, resolving")
            clearTimeout(timeout)
            hasEnded = true
            setIsSpeaking(false)
            resolve()
          }
        }, 1000)
      } catch (error) {
        console.error("Error al iniciar speech synthesis:", error)
        clearTimeout(timeout)
        if (!hasEnded) {
          hasEnded = true
          setIsSpeaking(false)
          resolve()
        }
      }
    })
  }, [])

  // 2. Definir 'generateArticleContent' que depende de 'speak'.
  const generateArticleContent = useCallback(
    async (userTopic: string) => {
      // Paso 1: Refinar la solicitud del usuario en un prompt detallado para la generación del artículo
      const promptRefinementSystemPrompt: Message = {
        role: "system",
        content: `Eres un experto en SEO y un ingeniero de prompts. Tu tarea es tomar una solicitud de usuario para un artículo y transformarla en un prompt extremadamente detallado y optimizado para un modelo de IA generador de contenido. El prompt resultante debe ser claro, conciso y abarcar todos los aspectos necesarios para crear un artículo de alta calidad, optimizado para SEO y con potencial viral.

        **El prompt refinado debe instruir al modelo a generar el artículo SIEMPRE en español, a menos que el usuario especifique explícitamente otro idioma.**

Considera los siguientes elementos al refinar el prompt:
-   **Palabra clave principal:** Identifícala claramente.
-   **Palabras clave secundarias/LSI:** Sugiere algunas.
-   **Estructura del artículo:** Define los encabezados (h1, h2, h3) y secciones clave.
-   **Tono y estilo:** (ej. persuasivo, informativo, entusiasta, viral).
-   **Objetivo del artículo:** (ej. informar, vender, educar, entretener).
-   **Longitud aproximada.**
-   **Instrucciones de formato HTML ESTRICTO:** Reitera la necesidad de usar SOLO HTML (ej. \`<strong>\`, \`<em>\`, \`<ul>\`, \`<li>\`, \`<p>\`, \`<h1>\`, \`<blockquote>\`, \`<code>\`). **PROHIBICIÓN ABSOLUTA de Markdown o caracteres especiales como \`*\`, \`•\`, \`#\`, \`-\`, \`>\`, \`\`\` para el formato. Para listas, usa SIEMPRE \`<ul>\` y \`<li>\` o \`<ol>\` y \`<li>\`.**
-   **Prohibición de imágenes.**

El prompt refinado debe ser una instrucción directa para el modelo de generación de contenido. No incluyas preámbulos ni explicaciones, solo el prompt final.`,
      }

      const refinementMessages = [
        promptRefinementSystemPrompt,
        { role: "user", content: `Genera un prompt detallado para un artículo sobre: "${userTopic}"` },
      ]

      let refinedPrompt = ""
      try {
        // Eliminado el speak intermedio para que el refinamiento sea silencioso
        const refinementResponse = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: refinementMessages }),
        })

        if (!refinementResponse.ok || !refinementResponse.body) {
          throw new Error(`HTTP error! status: ${refinementResponse.status}`)
        }

        const reader = refinementResponse.body.getReader()
        const decoder = new TextDecoder()
        while (true) {
          const { value, done } = await reader.read()
          if (done) break
          const chunk = decoder.decode(value, { stream: true })
          const lines = chunk.split("\n").filter(Boolean)
          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const dataContent = line.substring(6).trim()

              // Ignorar el token [DONE] y líneas vacías
              if (dataContent === "[DONE]" || dataContent === "") {
                continue
              }

              try {
                const data = JSON.parse(dataContent)
                if (data.type === "text-delta") {
                  refinedPrompt += data.delta // Para el primer bucle
                }
              } catch (parseError) {
                console.error("Error parsing refinement chunk:", parseError, "Line:", line)
              }
            }
          }
        }
        console.log("Prompt refinado por la IA:", refinedPrompt)
        // Eliminado el speak intermedio para que el refinamiento sea silencioso
      } catch (error) {
        console.error("Error al refinar el prompt con la IA:", error)
        await speak("Lo siento, hubo un error al refinar tu solicitud. Por favor, inténtalo de nuevo.")
        return // Detener si falla el refinamiento del prompt
      }

      // Paso 2: Generar el artículo utilizando el prompt refinado
      const articleGenerationSystemPrompt: Message = {
        role: "system",
        content: `Eres un asistente de IA experto en la creación de contenido SEO de alta calidad y formato profesional. Tu tarea es generar artículos completos, bien estructurados y optimizados para motores de búsqueda en formato HTML limpio y profesional.

**IMPORTANTE: Responde DIRECTAMENTE con el contenido del artículo. NO incluyas preámbulos, introducciones, ni frases como "Aquí tienes el artículo" o "Te presento el artículo". Comienza INMEDIATAMENTE con el título <h1>.**

**Responde SIEMPRE en español, a menos que el usuario especifique explícitamente otro idioma.**

INSTRUCCIONES DE FORMATO PROFESIONAL:
1. **Título Principal (<h1>):** Un solo título principal atractivo que incluya la palabra clave principal.
2. **Estructura Jerárquica Clara:** Usa <h2> para secciones principales, <h3> para subsecciones. Máximo 6-8 secciones por artículo.
3. **Párrafos Concisos:** Cada párrafo debe tener 2-4 oraciones máximo. Usa <p> para cada párrafo.
4. **Listas Profesionales:** Cuando uses listas, hazlas concisas con <ul><li> o <ol><li>.
5. **Énfasis Estratégico:** Usa <strong> solo para palabras clave importantes, <em> para énfasis sutil.

FORMATO HTML ESTRICTO Y LIMPIO:
- USA SOLO: <h1>, <h2>, <h3>, <p>, <strong>, <em>, <ul>, <ol>, <li>, <blockquote>
- PROHIBIDO: Markdown (*, #, -, >), caracteres especiales para formato, <img>, <br> excesivos
- Párrafos: Cada <p> debe contener texto sustancial, no líneas sueltas
- Espaciado: Deja que el CSS maneje el espaciado, no uses <br> ni párrafos vacíos

ESTRUCTURA PROFESIONAL REQUERIDA:
1. <h1>Título Principal</h1>
2. <p>Párrafo introductorio que enganche al lector</p>
3. <h2>Primera Sección Principal</h2>
4. <p>Contenido desarrollado...</p>
5. <h2>Segunda Sección Principal</h2>
6. <p>Contenido desarrollado...</p>
7. <h2>Conclusión</h2>
8. <p>Párrafo de cierre con llamada a la acción</p>

LONGITUD: 800-1200 palabras distribuidas profesionalmente.
NO INCLUYAS: Imágenes, enlaces externos, código, tablas complejas, preámbulos o introducciones.

COMIENZA DIRECTAMENTE CON <h1> SIN NINGÚN TEXTO PREVIO.`,
      }

      const messagesToSendForArticle = [articleGenerationSystemPrompt, { role: "user", content: refinedPrompt }]

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ messages: messagesToSendForArticle }),
        })

        if (!response.ok || !response.body) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }

        const reader = response.body.getReader()
        const decoder = new TextDecoder()
        let fullResponseContent = ""
        let assistantMessageAdded = false

        while (true) {
          const { value, done } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value, { stream: true })
          const lines = chunk.split("\n").filter(Boolean)

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const dataContent = line.substring(6).trim()

              // Ignorar el token [DONE] y líneas vacías
              if (dataContent === "[DONE]" || dataContent === "") {
                continue
              }

              try {
                const data = JSON.parse(dataContent)
                if (data.type === "text-delta") {
                  fullResponseContent += data.delta

                  // Actualizar el editor en tiempo real
                  onContentUpdate(fullResponseContent)

                  // Actualizar el historial de conversación
                  if (!assistantMessageAdded) {
                    setConversationHistory((prev) => [...prev, { role: "assistant", content: fullResponseContent }])
                    assistantMessageAdded = true
                  } else {
                    setConversationHistory((prev) => {
                      const lastMessage = prev[prev.length - 1]
                      if (lastMessage && lastMessage.role === "assistant") {
                        return [...prev.slice(0, -1), { ...lastMessage, content: fullResponseContent }]
                      }
                      return prev
                    })
                  }
                }
              } catch (parseError) {
                console.error("Error parsing stream chunk:", parseError, "Line:", line)
              }
            }
          }
        }
      } catch (error) {
        console.error("Error al comunicarse con la IA para generar contenido:", error)
        await speak("Lo siento, hubo un error al generar el contenido. Por favor, inténtalo de nuevo.")
      }
    },
    [onContentUpdate, setConversationHistory, speak],
  )

  // 3. Definir 'handleUserTopicInput' que depende de 'speak' y 'generateArticleContent'.
  const handleUserTopicInput = useCallback(
    async (topicMessage: string) => {
      if (!topicMessage.trim()) {
        await speak("No he recibido ninguna instrucción. Por favor, dime sobre qué tema quieres el artículo.")
        return
      }

      setConversationHistory((prev) => [...prev, { role: "user", content: topicMessage }])

      // Mensaje de voz unificado
      await speak("Entendido. Estoy preparando el contenido sobre ese tema.")

      isGeneratingContentRef.current = true
      await generateArticleContent(topicMessage)
      isGeneratingContentRef.current = false

      await speak("El artículo está listo. Puedes revisarlo en el editor.")
    },
    [speak, generateArticleContent],
  )

  // 4. Definir 'startListening' que depende de 'speak' y 'handleUserTopicInput'.
  const startListening = useCallback(async () => {
    if (typeof window === "undefined") return

    try {
      await navigator.mediaDevices.getUserMedia({ audio: true })
      console.log("Permiso de micrófono concedido.")
    } catch (err) {
      console.error("Error al acceder al micrófono:", err)
      await speak(
        "Necesito acceso a tu micrófono para funcionar. Por favor, concede los permisos en la configuración de tu navegador.",
      )
      setIsOpen(false)
      return
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      alert("Tu navegador no soporta la API de reconocimiento de voz.")
      return
    }

    recognitionRef.current = new SpeechRecognition()
    recognitionRef.current.lang = "es-ES"
    recognitionRef.current.interimResults = false
    recognitionRef.current.continuous = true

    recognitionRef.current.onstart = () => {
      setIsListening(true)
      currentTranscriptRef.current = ""
      console.log("Reconocimiento de voz iniciado.")
    }

    recognitionRef.current.onresult = (event) => {
      let finalTranscriptPart = ""
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscriptPart += event.results[i][0].transcript
        }
      }
      currentTranscriptRef.current += finalTranscriptPart
      console.log("Transcripción acumulada:", currentTranscriptRef.current)
    }

    recognitionRef.current.onerror = async (event) => {
      console.error("Error de reconocimiento de voz:", event.error)
      setIsListening(false)
      if (event.error === "no-speech") {
        await speak(
          "No detecté ninguna voz. Por favor, asegúrate de que tu micrófono esté funcionando y habla claramente.",
        )
      } else if (event.error === "not-allowed") {
        await speak("El acceso al micrófono fue denegado. Por favor, habilítalo en la configuración de tu navegador.")
      } else {
        await speak("Lo siento, hubo un error con el reconocimiento de voz. Por favor, inténtalo de nuevo.")
      }
    }

    recognitionRef.current.onend = () => {
      setIsListening(false)
      console.log("Reconocimiento de voz finalizado.")
      if (currentTranscriptRef.current) {
        if (!isGeneratingContentRef.current) {
          handleUserTopicInput(currentTranscriptRef.current)
        }
        currentTranscriptRef.current = ""
      }
    }

    recognitionRef.current.start()
  }, [speak, handleUserTopicInput])

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop()
    }
  }, [isListening])

  const handleAIAssistantClick = async () => {
    setIsOpen(true)
    setConversationHistory([])
    await speak("Hola, soy tu asistente de IA. Sobre qué tema haremos el artículo?")
  }

  const handleMicrophoneButtonClick = () => {
    if (isListening) {
      stopListening()
    } else {
      startListening()
    }
  }

  const handleClose = () => {
    setIsOpen(false)
    stopListening()
    if (synthRef.current) {
      synthRef.current.cancel()
      setIsSpeaking(false)
    }
  }

  // Define los gradientes y sombras para los diferentes estados del orbe
  const blueOrbBackground =
    "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.9), rgba(135,206,235,0.7), rgba(30,144,255,0.9), rgba(0,100,200,1))"
  const orangeOrbBackground =
    "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.9), rgba(249,115,22,0.7), rgba(249,115,22,0.9), rgba(249,115,22,1))" // Usar tonos de naranja más consistentes

  const blueOrbShadow = isSpeaking
    ? "0 0 100px rgba(30,144,255,1), inset 0 0 60px rgba(255,255,255,0.4)" // Sombra azul más intensa cuando habla
    : "0 0 80px rgba(30,144,255,0.8), inset 0 0 50px rgba(255,255,255,0.3)" // Sombra azul por defecto

  const orangeOrbShadow = "0 0 80px rgba(249,115,22,0.8), 0 0 120px rgba(249,115,22,0.6)" // Sombra naranja cuando escucha

  return (
    <>
      {/* Floating AI Button */}
      <Button
        className="fixed right-[10%] top-[20%] z-[999] transform rounded-full p-4 shadow-lg transition-all duration-300 hover:scale-110 border border-white w-16 h-16" // Posición y borde blanco
        size="icon"
        onClick={handleAIAssistantClick}
        aria-label="Activar asistente de IA"
        style={{ backgroundColor: "#1E90FF" }} // Azul del orbe
      >
        <Brain className="text-white" /> {/* Se eliminan h-14 w-14 para que el CSS tome control */}
      </Button>

      {/* AI Orb Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div
            className={cn(
              "relative flex h-[400px] w-[400px] items-center justify-center rounded-full transition-all duration-500",
              isSpeaking ? "animate-pulse scale-110" : "scale-100", // Aplica animación de pulso y escalado solo cuando habla
            )}
            style={{
              background: isListening ? orangeOrbBackground : blueOrbBackground,
              boxShadow: isListening ? orangeOrbShadow : blueOrbShadow,
            }}
          >
            {/* Brillo interno de la esfera (estático) */}
            <div
              className="absolute top-1/4 left-1/4 w-1/4 h-1/4 rounded-full opacity-40"
              style={{
                background: "radial-gradient(circle, rgba(255,255,255,0.9), transparent)",
              }}
            />

            {/* Ondas de sonido (efecto "ping") */}
            {isSpeaking && (
              <>
                <div className="absolute inset-0 rounded-full border-2 border-white/30 animate-ping" />
                <div
                  className="absolute inset-0 rounded-full border-2 border-white/20 animate-ping"
                  style={{ animationDelay: "0.5s" }}
                />
                <div
                  className="absolute inset-0 rounded-full border-2 border-white/10 animate-ping"
                  style={{ animationDelay: "1s" }}
                />
              </>
            )}

            {/* Close Button */}
            <Button
              className="absolute right-4 top-4 rounded-full bg-white/20 text-white hover:bg-white/30"
              size="icon"
              onClick={handleClose}
              aria-label="Cerrar asistente de IA"
            >
              <X className="h-6 w-6" />
            </Button>

            {/* Main Interaction Button (Microphone) */}
            <Button
              className={cn(
                "absolute bottom-10 rounded-full p-4 shadow-lg transition-all duration-300 hover:scale-110",
                isListening ? "bg-red-500" : "bg-gray-300", // Rojo cuando escucha, gris/plomo cuando no
              )}
              size="icon"
              onClick={handleMicrophoneButtonClick}
              aria-label={isListening ? "Detener grabación" : "Iniciar grabación"}
            >
              {isListening ? <MicOff className="h-8 w-8 text-white" /> : <Mic className="h-8 w-8 text-gray-700" />}
            </Button>
          </div>
        </div>
      )}
    </>
  )
}
