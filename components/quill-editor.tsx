"use client"

import { useEffect, useRef, useState } from "react"

interface QuillEditorProps {
  content: string
  onContentChange: (html: string) => void
  placeholder?: string
}

export function RichTextEditor({ content, onContentChange, placeholder }: QuillEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null)
  const quillRef = useRef<any>(null)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    let Quill: any

    const initializeQuill = async () => {
      if (typeof window !== "undefined" && !quillRef.current) {
        // Cargar Quill dinámicamente
        const QuillModule = await import("quill")
        Quill = QuillModule.default

        if (editorRef.current) {
          // Configuración completa basada en la documentación oficial de Quill
          const quillConfig = {
            theme: "snow", // Tema Snow para una interfaz completa
            placeholder: placeholder || "El contenido generado por la IA aparecerá aquí...",
            readOnly: false,
            debug: "warn", // Nivel de debug
            formats: [
              // Inline formats
              "background",
              "bold",
              "color",
              "font",
              "code",
              "italic",
              "link",
              "size",
              "strike",
              "script",
              "underline",
              // Block formats
              "blockquote",
              "header",
              "indent",
              "list",
              "align",
              "direction",
              "code-block",
              // Embeds
              "formula",
              "image",
              "video",
            ],
            modules: {
              // Configuración de la barra de herramientas
              toolbar: {
                container: [
                  // Grupo 1: Encabezados y fuentes
                  [{ header: [1, 2, 3, 4, 5, 6, false] }],
                  [{ font: [] }],
                  [{ size: ["small", false, "large", "huge"] }],

                  // Grupo 2: Estilos de texto básicos
                  ["bold", "italic", "underline", "strike"],

                  // Grupo 3: Colores
                  [{ color: [] }, { background: [] }],

                  // Grupo 4: Scripts
                  [{ script: "sub" }, { script: "super" }],

                  // Grupo 5: Alineación y dirección
                  [{ align: [] }],
                  [{ direction: "rtl" }],

                  // Grupo 6: Indentación
                  [{ indent: "-1" }, { indent: "+1" }],

                  // Grupo 7: Listas
                  [{ list: "ordered" }, { list: "bullet" }],

                  // Grupo 8: Bloques especiales
                  ["blockquote", "code-block"],

                  // Grupo 9: Medios y enlaces
                  ["link", "image", "video"],

                  // Grupo 10: Utilidades
                  ["clean"], // Limpiar formato
                ],
                handlers: {
                  // Manejadores personalizados si es necesario
                  image: function () {
                    const range = this.quill.getSelection()
                    const value = prompt("¿Cuál es la URL de la imagen?")
                    if (value) {
                      this.quill.insertEmbed(range.index, "image", value, "user")
                    }
                  },
                },
              },
              // Configuración del portapapeles
              clipboard: {
                matchVisual: false, // Mantener formato original al pegar
              },
              // Configuración del historial (deshacer/rehacer)
              history: {
                delay: 2000, // Tiempo de espera antes de guardar en historial
                maxStack: 500, // Máximo de acciones en el historial
                userOnly: true, // Solo cambios del usuario
              },
              // Configuración del teclado
              keyboard: {
                bindings: {
                  // Atajos de teclado personalizados
                  bold: {
                    key: "B",
                    ctrlKey: true,
                    handler: function (range: any, context: any) {
                      this.quill.format("bold", !context.format.bold)
                    },
                  },
                  italic: {
                    key: "I",
                    ctrlKey: true,
                    handler: function (range: any, context: any) {
                      this.quill.format("italic", !context.format.italic)
                    },
                  },
                },
              },
            },
            // Configuración de límites
            bounds: editorRef.current,
            // Configuración de scroll
            scrollingContainer: editorRef.current,
          }

          // Inicializar Quill con la configuración completa
          quillRef.current = new Quill(editorRef.current, quillConfig)

          // Establecer contenido inicial si existe
          if (content) {
            quillRef.current.root.innerHTML = content
          }

          // Escuchar cambios en el contenido
          quillRef.current.on("text-change", (delta: any, oldDelta: any, source: string) => {
            if (source === "user") {
              const html = quillRef.current.root.innerHTML
              onContentChange(html)
            }
          })

          // Escuchar cambios en la selección
          quillRef.current.on("selection-change", (range: any, oldRange: any, source: string) => {
            if (range) {
              // El editor tiene foco
            } else {
              // El editor perdió el foco
            }
          })

          // Configurar el fondo blanco del editor
          quillRef.current.root.style.backgroundColor = "white"
          quillRef.current.root.style.color = "black"
          quillRef.current.root.style.fontSize = "14px"
          quillRef.current.root.style.fontFamily = "Arial, sans-serif"
          quillRef.current.root.style.lineHeight = "1.6"
          quillRef.current.root.style.padding = "12px 15px"

          setIsLoaded(true)
        }
      }
    }

    initializeQuill()

    // Cleanup
    return () => {
      if (quillRef.current) {
        quillRef.current.off("text-change")
        quillRef.current.off("selection-change")
        quillRef.current = null
      }
    }
  }, [placeholder])

  // Actualizar contenido cuando cambie externamente (desde la IA)
  useEffect(() => {
    if (quillRef.current && isLoaded) {
      const currentContent = quillRef.current.root.innerHTML
      if (currentContent !== content && content !== "") {
        const currentSelection = quillRef.current.getSelection()
        quillRef.current.root.innerHTML = content
        // Restaurar selección si existía
        if (currentSelection) {
          try {
            quillRef.current.setSelection(currentSelection)
          } catch (e) {
            // Ignorar errores de selección
          }
        }
      }
    }
  }, [content, isLoaded])

  return (
    <div className="w-full relative">
      <div
        ref={editorRef}
        className="min-h-[500px] rounded-md border border-blue-500 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-500 bg-white"
        style={{
          height: "500px",
          backgroundColor: "white",
        }}
      />
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-90 rounded-md">
          <div className="text-gray-600 font-medium">Cargando editor...</div>
        </div>
      )}
    </div>
  )
}
