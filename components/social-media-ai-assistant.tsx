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

interface SocialMediaAIAssistantProps {
  onContentUpdate: (platform: string, content: string) => void
}

export function SocialMediaAIAssistant({ onContentUpdate }: SocialMediaAIAssistantProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [conversationHistory, setConversationHistory] = useState<Message[]>([])
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const synthRef = useRef<SpeechSynthesis | null>(null)
  const currentTranscriptRef = useRef<string>("")
  const isGeneratingContentRef = useRef(false)

  useEffect(() => {
    if (typeof window !== "undefined") {
      synthRef.current = window.speechSynthesis

      const checkVoices = () => {
        const voices = synthRef.current?.getVoices() || []
        console.log("Voces disponibles:", voices.length)
        if (voices.length === 0) {
          console.warn("No hay voces disponibles para speech synthesis")
        }
      }

      if (synthRef.current) {
        checkVoices()
        synthRef.current.onvoiceschanged = checkVoices
      }
    }
  }, [])

  const speak = useCallback((text: string): Promise<void> => {
    return new Promise((resolve) => {
      if (!synthRef.current) {
        console.log("Speech synthesis no disponible")
        resolve()
        return
      }

      synthRef.current.cancel()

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
          resolve()
        }
      }

      const timeout = setTimeout(() => {
        if (!hasEnded) {
          console.log("Speech timeout, forcing end")
          synthRef.current?.cancel()
          hasEnded = true
          setIsSpeaking(false)
          resolve()
        }
      }, 10000)

      try {
        synthRef.current.speak(utterance)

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

  const generateSocialMediaContent = useCallback(
    async (userTopic: string) => {
      // Prompts específicos para cada red social - SOLO CONTENIDO, SIN COMENTARIOS
      const facebookPrompt = `Eres un experto en creación de contenido viral para Facebook. Crea ÚNICAMENTE el contenido del post en español latino, sin comentarios, explicaciones o introducciones.

FORMATO REQUERIDO:
- Título atractivo y polémico (obligatorio)
- Contenido del post (la IA decide libremente la extensión óptima para Facebook)
- Hashtags (mínimo 10 relevantes, virales y orientados a aumentar el alcance)

CARACTERÍSTICAS:
- Español latino natural
- Tono profesional pero conversacional y cercano
- Uso estratégico de emojis en lugares clave (sin límite; decide según impacto)
- Orientado a generar debate y discusión: incluye preguntas abiertas y una llamada a la acción clara para comentar, compartir y seguir la página
- Presenta ángulos u opiniones contrastantes para fomentar interacción respetuosa
- Evita clichés y relleno; gancho fuerte al inicio y cierre con CTA
- Ajusta estilo y vocabulario al tema y público objetivo
- Evita enlaces externos salvo que se solicite para no reducir el alcance
-   **Instrucciones de formato HTML ESTRICTO:** Reitera la necesidad de usar SOLO HTML (ej. \`<strong>\`, \`<em>\`, \`<ul>\`, \`<li>\`, \`<p>\`, \`<h1>\`, \`<blockquote>\`, \`<code>\`). **PROHIBICIÓN ABSOLUTA de Markdown o caracteres especiales como \`*\`, \`•\`, \`#\`, \`-\`, \`>\`, \`\`\` para el formato. Para listas, usa SIEMPRE \`<ul>\` y \`<li>\` o \`<ol>\` y \`<li>\`.**
-   **Prohibición de imágenes.**

INDICACIONES DE HASHTAGS:
- Al menos 10 hashtags mezclando tendencia + nicho (y geolocalización si aplica)
- Orientados a viralizar (#TemaPrincipal #Subtema #Opinión #Debate #Comunidad #Tendencia #Actualidad #Emprendimiento/#Industria #Aprendizaje #Tips #Latam, etc.)
- Escríbelos en una sola línea, separados por espacios, sin acentos ni caracteres especiales cuando sea posible

NOTA:
- Si no se proporciona tema, elige uno relevante dentro del nicho y crea el post.

TEMA: ${userTopic}

Responde SOLO con el contenido del post, sin comentarios de la IA.`

      const instagramPrompt = `Eres un experto en creación de contenido viral para Instagram. Crea ÚNICAMENTE el contenido del post en español latino, sin comentarios, explicaciones o introducciones.

FORMATO REQUERIDO:
- Título atractivo e inspirador (opcional)
- Contenido del post (la IA decide libremente la extensión óptima para Instagram)
- Hashtags (mínimo 10 y máximo 20 relevantes, virales y orientados a aumentar el alcance)

CARACTERÍSTICAS:
- Español latino natural
- Tono inspiracional y motivacional, cercano y auténtico
- Uso estratégico de emojis en lugares clave (sin límite; decide según impacto visual y emocional)
- Contenido diseñado para que la audiencia quiera guardar, compartir y comentar
- Incluye llamada a la acción clara (CTA) que fomente interacción: guardar, comentar o compartir
- Gancho fuerte en la primera línea para captar atención
- Ajusta estilo al público objetivo y tendencia actual en Instagram
- Evita enlaces externos salvo que se solicite, para no reducir alcance
-   **Instrucciones de formato HTML ESTRICTO:** Reitera la necesidad de usar SOLO HTML (ej. \`<strong>\`, \`<em>\`, \`<ul>\`, \`<li>\`, \`<p>\`, \`<h1>\`, \`<blockquote>\`, \`<code>\`). **PROHIBICIÓN ABSOLUTA de Markdown o caracteres especiales como \`*\`, \`•\`, \`#\`, \`-\`, \`>\`, \`\`\` para el formato. Para listas, usa SIEMPRE \`<ul>\` y \`<li>\` o \`<ol>\` y \`<li>\`.**
-   **Prohibición de imágenes.**

INDICACIONES DE HASHTAGS:
- Entre 10 y 20 hashtags mezclando tendencia + nicho + viralidad
- Orientados a visibilidad (#Inspiracion #Motivacion #Superacion #Exito #Frases #Reflexion #Positividad #Vida #Emprendimiento #Latam #Tendencia #Growth #Mindset #Accion #Metas, etc.)
- Escríbelos en una sola línea, separados por espacios, sin acentos ni caracteres especiales cuando sea posible

NOTA:
- Si no se proporciona tema, elige uno inspirador y relevante dentro del nicho y crea el post.

TEMA: ${userTopic}

Responde SOLO con el contenido del post, sin comentarios de la IA.`

      const linkedinPrompt = `Eres un experto en creación de contenido de alto impacto para LinkedIn. Crea ÚNICAMENTE el contenido del post en español latino, sin comentarios, explicaciones o introducciones.

FORMATO REQUERIDO:
- Título profesional y llamativo (opcional)
- Contenido del post (la IA decide libremente la extensión óptima para LinkedIn)
- Hashtags (mínimo 10 y máximo 20 relevantes, profesionales y estratégicos)

CARACTERÍSTICAS:
- Español latino natural
- Tono profesional, con autoridad y valor agregado
- Uso estratégico de emojis sobrios o profesionales (sin límite, decide según impacto)
- Contenido diseñado para demostrar expertise, liderazgo de pensamiento y credibilidad
- Incluye llamada a la acción clara (CTA) que invite a reflexionar, comentar o conectar
- Apertura con gancho fuerte para captar atención en los primeros 3 renglones
- Ajusta estilo al público objetivo de LinkedIn: líderes, profesionales y emprendedores
- Evita clichés, relleno y enlaces externos salvo que se solicite
-   **Instrucciones de formato HTML ESTRICTO:** Reitera la necesidad de usar SOLO HTML (ej. \`<strong>\`, \`<em>\`, \`<ul>\`, \`<li>\`, \`<p>\`, \`<h1>\`, \`<blockquote>\`, \`<code>\`). **PROHIBICIÓN ABSOLUTA de Markdown o caracteres especiales como \`*\`, \`•\`, \`#\`, \`-\`, \`>\`, \`\`\` para el formato. Para listas, usa SIEMPRE \`<ul>\` y \`<li>\` o \`<ol>\` y \`<li>\`.**
-   **Prohibición de imágenes.**

INDICACIONES DE HASHTAGS:
- Entre 10 y 20 hashtags mezclando profesional + nicho + tendencia
- Orientados a posicionar el perfil y generar autoridad (#Liderazgo #Innovacion #Estrategia #Negocios #TransformacionDigital #Networking #Talento #Gestion #ExitoProfesional #Latam, etc.)
- Escríbelos en una sola línea, separados por espacios, sin acentos ni caracteres especiales cuando sea posible

NOTA:
- Si no se proporciona tema, elige uno profesional y relevante dentro del nicho y crea el post.

TEMA: ${userTopic}

Responde SOLO con el contenido del post, sin comentarios de la IA.`

      const platforms = [
        { name: "facebook", prompt: facebookPrompt },
        { name: "instagram", prompt: instagramPrompt },
        { name: "linkedin", prompt: linkedinPrompt },
      ]

      // Generar contenido para cada plataforma
      for (const platform of platforms) {
        try {
          const response = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              messages: [{ role: "user", content: platform.prompt }],
            }),
          })

          if (!response.ok || !response.body) {
            throw new Error(`HTTP error! status: ${response.status}`)
          }

          const reader = response.body.getReader()
          const decoder = new TextDecoder()
          let fullResponseContent = ""

          while (true) {
            const { value, done } = await reader.read()
            if (done) break

            const chunk = decoder.decode(value, { stream: true })
            const lines = chunk.split("\n").filter(Boolean)

            for (const line of lines) {
              if (line.startsWith("data: ")) {
                const dataContent = line.substring(6).trim()

                if (dataContent === "[DONE]" || dataContent === "") {
                  continue
                }

                try {
                  const data = JSON.parse(dataContent)
                  if (data.type === "text-delta") {
                    fullResponseContent += data.delta
                    onContentUpdate(platform.name, fullResponseContent)
                  }
                } catch (parseError) {
                  console.error("Error parsing stream chunk:", parseError, "Line:", line)
                }
              }
            }
          }
        } catch (error) {
          console.error(`Error generando contenido para ${platform.name}:`, error)
        }
      }
    },
    [onContentUpdate],
  )

  const handleUserTopicInput = useCallback(
    async (topicMessage: string) => {
      if (!topicMessage.trim()) {
        await speak("No he recibido ninguna instrucción. Por favor, dime sobre qué tema quieres crear los posts.")
        return
      }

      setConversationHistory((prev) => [...prev, { role: "user", content: topicMessage }])

      await speak("Perfecto. Estoy creando posts optimizados para Facebook, Instagram y LinkedIn sobre ese tema.")

      isGeneratingContentRef.current = true
      await generateSocialMediaContent(topicMessage)
      isGeneratingContentRef.current = false

      await speak("Los posts para las tres redes sociales están listos. Puedes revisarlos en cada editor.")
    },
    [speak, generateSocialMediaContent],
  )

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
    await speak(
      "Hola, soy tu asistente especializado en redes sociales. ¿Sobre qué tema quieres crear posts para Facebook, Instagram y LinkedIn?",
    )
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

  const blueOrbBackground =
    "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.9), rgba(135,206,235,0.7), rgba(30,144,255,0.9), rgba(0,100,200,1))"
  const orangeOrbBackground =
    "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.9), rgba(249,115,22,0.7), rgba(249,115,22,0.9), rgba(249,115,22,1))"

  const blueOrbShadow = isSpeaking
    ? "0 0 100px rgba(30,144,255,1), inset 0 0 60px rgba(255,255,255,0.4)"
    : "0 0 80px rgba(30,144,255,0.8), inset 0 0 50px rgba(255,255,255,0.3)"

  const orangeOrbShadow = "0 0 80px rgba(249,115,22,0.8), 0 0 120px rgba(249,115,22,0.6)"

  return (
    <>
      {/* Floating AI Button */}
      <Button
        className="fixed right-[5%] top-[20%] z-[999] transform rounded-full p-4 shadow-lg transition-all duration-300 hover:scale-110 border border-white w-16 h-16"
        size="icon"
        onClick={handleAIAssistantClick}
        aria-label="Activar asistente de IA para redes sociales"
        style={{ backgroundColor: "#1E90FF" }}
      >
        <Brain className="text-white" />
      </Button>

      {/* AI Orb Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div
            className={cn(
              "relative flex h-[400px] w-[400px] items-center justify-center rounded-full transition-all duration-500",
              isSpeaking ? "animate-pulse scale-110" : "scale-100",
            )}
            style={{
              background: isListening ? orangeOrbBackground : blueOrbBackground,
              boxShadow: isListening ? orangeOrbShadow : blueOrbShadow,
            }}
          >
            <div
              className="absolute top-1/4 left-1/4 w-1/4 h-1/4 rounded-full opacity-40"
              style={{
                background: "radial-gradient(circle, rgba(255,255,255,0.9), transparent)",
              }}
            />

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

            <Button
              className="absolute right-4 top-4 rounded-full bg-white/20 text-white hover:bg-white/30"
              size="icon"
              onClick={handleClose}
              aria-label="Cerrar asistente de IA"
            >
              <X className="h-6 w-6" />
            </Button>

            <Button
              className={cn(
                "absolute bottom-10 rounded-full p-4 shadow-lg transition-all duration-300 hover:scale-110",
                isListening ? "bg-red-500" : "bg-gray-300",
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
