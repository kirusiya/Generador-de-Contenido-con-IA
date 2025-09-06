"use client"

import dynamic from "next/dynamic" // Importar dynamic de next/dynamic
import { useEffect, useState } from "react"
import "react-quill/dist/quill.snow.css" // Importa los estilos de Quill

// Importación dinámica de ReactQuill para asegurar que solo se cargue en el cliente
const ReactQuill = dynamic(() => import("react-quill"), {
  ssr: false, // Esto es crucial para evitar el error findDOMNode
  loading: () => <div className="min-h-[400px] flex items-center justify-center">Cargando editor...</div>,
})

interface AdvancedRichTextEditorProps {
  content: string
  onContentChange: (html: string) => void
  placeholder?: string
}

export function AdvancedRichTextEditor({ content, onContentChange, placeholder }: AdvancedRichTextEditorProps) {
  const [editorHtml, setEditorHtml] = useState(content)

  useEffect(() => {
    // Actualiza el estado interno de Quill solo si el contenido externo cambia y es diferente
    // Esto previene bucles infinitos y asegura que el editor refleje el contenido de la IA
    if (editorHtml !== content) {
      setEditorHtml(content)
    }
  }, [content]) // Dependencia solo en la prop 'content'

  const modules = {
    toolbar: [
      [{ header: [1, 2, 3, 4, 5, 6, false] }],
      ["bold", "italic", "underline", "strike", "blockquote", "code-block"], // Añadido 'code-block'
      [{ list: "ordered" }, { list: "bullet" }],
      [{ indent: "-1" }, { indent: "+1" }],
      ["link", "image"], // Puedes añadir 'video' si lo necesitas
      ["clean"], // Eliminar formato
    ],
  }

  const formats = [
    "header",
    "bold",
    "italic",
    "underline",
    "strike",
    "blockquote",
    "list",
    "bullet",
    "indent",
    "link",
    "image",
    "code-block", // Añadido 'code-block'
  ]

  const handleChange = (html: string) => {
    setEditorHtml(html)
    onContentChange(html)
  }

  return (
    <div className="w-full">
      {/* Renderiza ReactQuill solo si está disponible (después de la carga dinámica) */}
      {ReactQuill && (
        <ReactQuill
          theme="snow"
          value={editorHtml}
          onChange={handleChange}
          modules={modules}
          formats={formats}
          placeholder={placeholder}
          className="min-h-[400px] rounded-md border border-gray-300 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500"
        />
      )}
    </div>
  )
}
