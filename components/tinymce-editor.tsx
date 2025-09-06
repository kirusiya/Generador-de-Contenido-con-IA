"use client"

import dynamic from "next/dynamic"
import { useEffect, useState, useRef } from "react"
import type { Editor as TinyMCEEditorComponent } from "@tinymce/tinymce-react"

// Importación dinámica de TinyMCE para asegurar que solo se cargue en el cliente
const TinyMCEEditor = dynamic(() => import("@tinymce/tinymce-react").then((mod) => mod.Editor), {
  ssr: false, // Crucial para evitar errores de SSR
  loading: () => (
    <div className="min-h-[400px] flex items-center justify-center border border-blue-500 rounded-md">
      {" "}
      {/* Borde azul */}
      Cargando editor...
    </div>
  ),
})

interface TinyMCEEditorProps {
  content: string
  onContentChange: (html: string) => void
  placeholder?: string
}

export function RichTextEditor({ content, onContentChange, placeholder }: TinyMCEEditorProps) {
  const editorRef = useRef<TinyMCEEditorComponent | null>(null)
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    // Actualiza el contenido del editor solo si es diferente y el editor está listo
    if (isReady && editorRef.current && editorRef.current.editor && editorRef.current.editor.getContent() !== content) {
      editorRef.current.editor.setContent(content)
    }
  }, [content, isReady])

  const handleEditorChange = (html: string, editor: any) => {
    onContentChange(html)
  }

  const handleInit = (evt: any, editor: any) => {
    editorRef.current = { editor } as any // Asignar la instancia del editor
    setIsReady(true)
    if (content) {
      editor.setContent(content) // Asegurarse de que el contenido inicial se cargue
    }
  }

  return (
    <div className="w-full">
      <TinyMCEEditor
        onInit={handleInit}
        apiKey="edaa7ehew0liw4id4titnv62q48pu6tgy83li42dzfz1oo36" // ¡Tu API Key de TinyMCE!
        initialValue={content} // Usar initialValue para la carga inicial
        onEditorChange={handleEditorChange}
        init={{
          height: 500,
          menubar: "file edit view insert format tools table help", // Menú completo
          plugins: [
            "advlist autolink lists link image charmap print preview anchor",
            "searchreplace visualblocks code fullscreen",
            "insertdatetime media table paste code help wordcount",
          ],
          toolbar:
            "undo redo | formatselect | " + // formatselect para el menú de formatos (H1-H6, P, etc.)
            "bold italic underline strikethrough | forecolor backcolor | " + // Colores de texto y fondo
            "alignleft aligncenter alignright alignjustify | " +
            "bullist numlist outdent indent | " +
            "removeformat | help | link image code", // 'code' para ver/editar HTML
          content_style: "body { font-family:Helvetica,Arial,sans-serif; font-size:14px; background-color: white; }",
          skin: "naked",
          placeholder: placeholder,
          readonly: false, // Asegura que no sea de solo lectura
        }}
      />
    </div>
  )
}
