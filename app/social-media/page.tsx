"use client"

import { useState } from "react"
import { RichTextEditor } from "@/components/quill-editor"
import { SocialMediaAIAssistant } from "@/components/social-media-ai-assistant"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Facebook, Instagram, Linkedin } from "lucide-react"
import Link from "next/link"

export default function SocialMediaPage() {
  const [facebookContent, setFacebookContent] = useState("")
  const [instagramContent, setInstagramContent] = useState("")
  const [linkedinContent, setLinkedinContent] = useState("")

  const handleContentUpdate = (platform: string, content: string) => {
    switch (platform) {
      case "facebook":
        setFacebookContent(content)
        break
      case "instagram":
        setInstagramContent(content)
        break
      case "linkedin":
        setLinkedinContent(content)
        break
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      {/* Header */}
      <header className="sticky top-0 z-10 w-full bg-white py-4 shadow-md">
        <div className="mx-auto max-w-7xl px-8 flex items-center justify-between">
          <Link href="/">
            <Button variant="ghost" className="flex items-center gap-2 text-blue-600 hover:text-blue-700">
              <ArrowLeft className="h-5 w-5" />
              Volver a Artículos
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-blue-600">Generador de Posts - Redes Sociales</h1>
          <div className="w-32"></div> {/* Spacer para centrar el título */}
        </div>
      </header>

      <main className="relative mx-auto flex w-full max-w-7xl flex-col items-center gap-6 p-6">
        {/* Grid de 3 editores con padding reducido */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full">
          {/* Editor Facebook */}
          <div className="relative w-full rounded-lg bg-blue-600 p-3 shadow-lg border-2 border-blue-600">
            <div className="flex items-center justify-center gap-3 mb-4 bg-white rounded-lg py-2">
              <Facebook className="h-5 w-5 text-blue-600" />
              <h2 className="text-lg font-bold text-blue-600">Facebook</h2>
            </div>
            <RichTextEditor
              content={facebookContent}
              onContentChange={(content) => setFacebookContent(content)}
              placeholder="El post de Facebook aparecerá aquí..."
            />
          </div>

          {/* Editor Instagram */}
          <div className="relative w-full rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 p-3 shadow-lg border-2 border-purple-500">
            <div className="flex items-center justify-center gap-3 mb-4 bg-white rounded-lg py-2">
              <Instagram className="h-5 w-5 text-purple-600" />
              <h2 className="text-lg font-bold text-purple-600">Instagram</h2>
            </div>
            <RichTextEditor
              content={instagramContent}
              onContentChange={(content) => setInstagramContent(content)}
              placeholder="El post de Instagram aparecerá aquí..."
            />
          </div>

          {/* Editor LinkedIn */}
          <div className="relative w-full rounded-lg bg-blue-700 p-3 shadow-lg border-2 border-blue-700">
            <div className="flex items-center justify-center gap-3 mb-4 bg-white rounded-lg py-2">
              <Linkedin className="h-5 w-5 text-blue-700" />
              <h2 className="text-lg font-bold text-blue-700">LinkedIn</h2>
            </div>
            <RichTextEditor
              content={linkedinContent}
              onContentChange={(content) => setLinkedinContent(content)}
              placeholder="El post de LinkedIn aparecerá aquí..."
            />
          </div>
        </div>

        {/* AI Assistant para redes sociales */}
        <SocialMediaAIAssistant onContentUpdate={handleContentUpdate} />
      </main>
    </div>
  )
}
