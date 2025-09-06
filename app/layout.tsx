import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import Script from "next/script"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Generador de Artículos - SEO",
  description: "Generador de contenido con IA optimizado para SEO",
    generator: 'v0.app'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <head>
        {/* Cargar Quill CSS */}
        <link href="https://cdn.jsdelivr.net/npm/quill@2.0.3/dist/quill.snow.css" rel="stylesheet" />
      </head>
      <body className={inter.className}>
        {children}
        {/* Cargar Quill JS */}
        <Script src="https://cdn.jsdelivr.net/npm/quill@2.0.3/dist/quill.js" strategy="beforeInteractive" />
      </body>
    </html>
  )
}
