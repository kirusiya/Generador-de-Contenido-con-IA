"use client"

import { useState } from "react"
import { RichTextEditor } from "@/components/quill-editor"
import { AIAssistant } from "@/components/ai-assistant"
import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import { Share2 } from "lucide-react"
import Link from "next/link"

export default function Home() {
  const [editorContent, setEditorContent] = useState("")

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header />
      <main className="relative mx-auto flex w-full max-w-4xl flex-col items-center gap-8 p-8">
        {/* Botón para generar posts de redes sociales */}
        <Link href="/social-media">
          <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold py-3 px-6 rounded-lg shadow-lg transition-all duration-300 hover:scale-105 flex items-center gap-2">
            <Share2 className="h-5 w-5" />
            Generar Post Para Redes Sociales
          </Button>
        </Link>

        <div className="relative w-full rounded-lg bg-blue-500 p-8 shadow-lg border-4 border-blue-500">
          <RichTextEditor
            content={editorContent}
            onContentChange={setEditorContent}
            placeholder="El contenido generado por la IA aparecerá aquí..."
          />
          <AIAssistant onContentUpdate={setEditorContent} />
        </div>
      </main>
    </div>
  )
}
