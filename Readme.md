# 🚀 Generador de Contenido con IA

Un generador de contenido inteligente que utiliza IA para crear artículos SEO optimizados y posts para redes sociales con reconocimiento de voz y síntesis de habla.

## 📋 Tabla de Contenidos

- [Características](#-características)
- [Tecnologías](#-tecnologías)
- [Requisitos Previos](#-requisitos-previos)
- [Instalación](#-instalación)
- [Configuración](#-configuración)
- [Uso](#-uso)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [API y Endpoints](#-api-y-endpoints)
- [Componentes Principales](#-componentes-principales)
- [Funcionalidades Detalladas](#-funcionalidades-detalladas)
- [Personalización](#-personalización)
- [Solución de Problemas](#-solución-de-problemas)
- [Contribución](#-contribución)
- [Licencia](#-licencia)

## ✨ Características

### 🎯 Generador de Artículos SEO
- **Asistente de IA Interactivo**: Orbe visual con animaciones y efectos de sonido
- **Reconocimiento de Voz**: Interfaz completamente por voz en español
- **Síntesis de Voz**: Respuestas habladas del asistente
- **Generación Inteligente**: Artículos optimizados para SEO en formato HTML
- **Editor Rico**: Editor Quill.js con todas las herramientas de formato
- **Streaming en Tiempo Real**: Contenido generado en vivo

### 📱 Generador de Posts para Redes Sociales
- **Tres Plataformas Simultáneas**: Facebook, Instagram y LinkedIn
- **Prompts Especializados**: Contenido optimizado para cada red social
- **Español Latino**: Contenido adaptado para audiencia latinoamericana
- **Hashtags Inteligentes**: Generación automática de hashtags relevantes
- **Interfaz Intuitiva**: Editores separados con diseño específico por plataforma

### 🎨 Interfaz y Experiencia
- **Diseño Responsive**: Adaptable a todos los dispositivos
- **Animaciones Fluidas**: Efectos visuales profesionales
- **Tema Personalizable**: Colores y estilos configurables
- **Navegación Intuitiva**: Flujo de trabajo optimizado

## 🛠 Tecnologías

### Frontend
- **Next.js 14+** - Framework React con App Router
- **TypeScript** - Tipado estático para JavaScript
- **React 18+** - Biblioteca de interfaz de usuario
- **Tailwind CSS** - Framework de CSS utilitario
- **shadcn/ui** - Componentes de UI reutilizables
- **Lucide React** - Iconos SVG optimizados

### Editor de Texto
- **Quill.js** - Editor de texto rico WYSIWYG
- **React Quill** - Integración de Quill con React

### Inteligencia Artificial
- **AI SDK de Vercel** - SDK para integración con modelos de IA
- **Groq API** - API de inferencia de IA ultrarrápida
- **Modelo llama3-8b-8192** - Modelo de lenguaje optimizado

### APIs Web
- **Web Speech API** - Reconocimiento y síntesis de voz
- **MediaDevices API** - Acceso al micrófono

## 📋 Requisitos Previos

- **Node.js** 18.0 o superior
- **npm** o **yarn** o **pnpm**
- **Cuenta en Groq** para obtener API key
- **Navegador moderno** con soporte para Web Speech API

## 🚀 Instalación

1. **Clonar el repositorio**
```bash
git clone [URL_DEL_REPOSITORIO]
cd generador-contenido-ia
```

2. **Instalar dependencias**
```bash
npm install
# o
yarn install
# o
pnpm install
```

3. **Configurar variables de entorno**
```bash
cp .env.example .env.local
```

4. **Ejecutar en modo desarrollo**
```bash
npm run dev
# o
yarn dev
# o
pnpm dev
```

5. **Abrir en el navegador**
```
http://localhost:3000
```

## ⚙️ Configuración

### Variables de Entorno

Crear un archivo `.env.local` en la raíz del proyecto:

```env
# API Key de Groq (Requerida)
GROQ_API_KEY=tu_api_key_de_groq_aqui
```

### Obtener API Key de Groq

1. Visita [console.groq.com](https://console.groq.com)
2. Crea una cuenta o inicia sesión
3. Ve a la sección "API Keys"
4. Genera una nueva API key
5. Copia la key y pégala en tu archivo `.env.local`

### Configuración del Navegador

Para el reconocimiento de voz, asegúrate de:
- Usar HTTPS en producción
- Permitir acceso al micrófono
- Usar un navegador compatible (Chrome, Edge, Safari)

## 🎯 Uso

### Generador de Artículos SEO

1. **Activar el Asistente**
   - Haz clic en el botón flotante azul con icono de cerebro
   - Aparecerá el orbe interactivo

2. **Interactuar por Voz**
   - El asistente te saludará automáticamente
   - Haz clic en el botón del micrófono (parte inferior del orbe)
   - Habla el tema sobre el que quieres el artículo
   - El orbe cambiará a naranja mientras escucha

3. **Generación de Contenido**
   - La IA procesará tu solicitud
   - El contenido aparecerá en tiempo real en el editor
   - Podrás ver el progreso de la generación

4. **Editar el Contenido**
   - Usa las herramientas del editor Quill
   - Modifica formato, añade elementos, etc.
   - El contenido se guarda automáticamente

### Generador de Posts para Redes Sociales

1. **Navegar a Redes Sociales**
   - Haz clic en "Generar Post Para Redes Sociales"
   - Se abrirá la página con tres editores

2. **Activar el Asistente Especializado**
   - Haz clic en el botón flotante azul
   - El asistente se especializará en redes sociales

3. **Generar Contenido**
   - Habla el tema para los posts
   - La IA generará contenido simultáneamente para:
     - **Facebook**: Contenido conversacional y engaging
     - **Instagram**: Contenido inspiracional con emojis
     - **LinkedIn**: Contenido profesional y de valor

4. **Personalizar por Plataforma**
   - Cada editor tiene su propio contenido optimizado
   - Puedes editar individualmente cada post
   - Los hashtags se generan específicamente para cada red

## 📁 Estructura del Proyecto

```
generador-contenido-ia/
├── app/                          # App Router de Next.js
│   ├── api/
│   │   └── chat/
│   │       └── route.ts         # API endpoint para Groq
│   ├── social-media/
│   │   └── page.tsx            # Página de redes sociales
│   ├── globals.css             # Estilos globales y Quill
│   ├── layout.tsx              # Layout principal
│   └── page.tsx                # Página principal
├── components/                  # Componentes React
│   ├── ui/                     # Componentes shadcn/ui
│   ├── ai-assistant.tsx        # Asistente principal
│   ├── social-media-ai-assistant.tsx # Asistente redes sociales
│   ├── quill-editor.tsx        # Editor Quill principal
│   ├── rich-text-editor.tsx    # Editor alternativo TipTap
│   ├── advanced-rich-text-editor.tsx # Editor React Quill
│   ├── tinymce-editor.tsx      # Editor TinyMCE
│   └── header.tsx              # Header del sitio
├── lib/
│   └── utils.ts                # Utilidades (cn function)
├── hooks/                      # Custom hooks
├── tailwind.config.ts          # Configuración Tailwind
├── next.config.mjs            # Configuración Next.js
├── package.json               # Dependencias del proyecto
└── README.md                  # Este archivo
```

## 🔌 API y Endpoints

### POST /api/chat

**Descripción**: Endpoint principal para comunicación con la IA

**Request Body**:
```json
{
  "messages": [
    {
      "role": "user" | "assistant" | "system",
      "content": "string"
    }
  ]
}
```

**Response**: Stream de texto en formato Server-Sent Events

**Headers**:
- `Content-Type: text/plain; charset=utf-8`
- `Cache-Control: no-cache`

**Ejemplo de uso**:
```javascript
const response = await fetch('/api/chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ messages })
});
```

## 🧩 Componentes Principales

### AIAssistant
**Ubicación**: `components/ai-assistant.tsx`

**Funcionalidades**:
- Interfaz de orbe interactivo
- Reconocimiento de voz
- Síntesis de voz
- Generación de artículos SEO
- Manejo de estados de conversación

**Props**:
```typescript
interface AIAssistantProps {
  onContentUpdate: (content: string) => void;
}
```

### SocialMediaAIAssistant
**Ubicación**: `components/social-media-ai-assistant.tsx`

**Funcionalidades**:
- Generación simultánea para 3 plataformas
- Prompts especializados por red social
- Contenido en español latino
- Hashtags optimizados

**Props**:
```typescript
interface SocialMediaAIAssistantProps {
  onContentUpdate: (platform: string, content: string) => void;
}
```

### RichTextEditor (Quill)
**Ubicación**: `components/quill-editor.tsx`

**Funcionalidades**:
- Editor WYSIWYG completo
- Toolbar personalizada
- Formato HTML limpio
- Estilos profesionales
- Configuración avanzada de Quill

**Props**:
```typescript
interface QuillEditorProps {
  content: string;
  onContentChange: (html: string) => void;
  placeholder?: string;
}
```

## 🎛 Funcionalidades Detalladas

### Sistema de Reconocimiento de Voz

**Configuración**:
- Idioma: Español (es-ES)
- Modo continuo activado
- Resultados finales únicamente
- Manejo de errores robusto

**Estados**:
- **Inactivo**: Botón gris con icono de micrófono
- **Escuchando**: Botón rojo, orbe naranja
- **Procesando**: Animaciones de carga

### Sistema de Síntesis de Voz

**Configuración**:
- Idioma: Español (es-ES)
- Velocidad: 0.9x
- Tono: 1.0
- Volumen: 0.8

**Características**:
- Manejo de errores
- Timeout de seguridad
- Cancelación automática
- Verificación de voces disponibles

### Generación de Contenido IA

**Proceso para Artículos**:
1. **Refinamiento del Prompt**: La IA mejora la solicitud del usuario
2. **Generación del Artículo**: Creación del contenido optimizado
3. **Streaming**: Contenido aparece en tiempo real
4. **Formato HTML**: Salida limpia y profesional

**Proceso para Redes Sociales**:
1. **Prompts Especializados**: Diferentes para cada plataforma
2. **Generación Simultánea**: Los 3 posts se crean al mismo tiempo
3. **Optimización por Plataforma**: Contenido adaptado a cada red
4. **Hashtags Inteligentes**: Generación automática y relevante

### Editor de Texto Rico

**Herramientas Disponibles**:
- Encabezados (H1-H6)
- Formato de texto (negrita, cursiva, subrayado)
- Listas (ordenadas y no ordenadas)
- Alineación de texto
- Colores y fondos
- Enlaces e imágenes
- Bloques de código
- Citas

**Configuración Profesional**:
- Fuente: Georgia (serif profesional)
- Espaciado optimizado
- Colores corporativos
- Formato compacto y legible

## 🎨 Personalización

### Colores del Tema

**Variables CSS** (en `globals.css`):
```css
:root {
  --primary: 222.2 47.4% 11.2%;
  --secondary: 210 40% 96.1%;
  --accent: 210 40% 96.1%;
  /* ... más variables */
}
```

### Configuración del Orbe

**Colores del Orbe** (en `ai-assistant.tsx`):
```javascript
const blueOrbBackground = "radial-gradient(...)";
const orangeOrbBackground = "radial-gradient(...)";
```

### Estilos del Editor

**Personalización Quill** (en `globals.css`):
```css
.ql-editor {
  font-family: "Georgia", "Times New Roman", serif !important;
  font-size: 16px !important;
  line-height: 1.5 !important;
  /* ... más estilos */
}
```

### Prompts de IA

**Modificar Prompts** (en componentes de asistente):
- Cambiar el tono y estilo
- Ajustar la longitud del contenido
- Personalizar hashtags
- Modificar el formato de salida

## 🔧 Solución de Problemas

### Error: "Groq API key is missing"

**Solución**:
1. Verificar que existe el archivo `.env.local`
2. Confirmar que la variable `GROQ_API_KEY` está configurada
3. Reiniciar el servidor de desarrollo
4. Verificar que la API key es válida en console.groq.com

### Error: "No se detecta voz"

**Soluciones**:
1. **Permisos del navegador**: Permitir acceso al micrófono
2. **HTTPS**: Usar conexión segura en producción
3. **Navegador compatible**: Chrome, Edge, Safari
4. **Micrófono**: Verificar que funciona correctamente

### Error: "Speech synthesis no disponible"

**Soluciones**:
1. **Navegador compatible**: Verificar soporte para Web Speech API
2. **Voces del sistema**: Instalar voces en español
3. **Configuración del sistema**: Habilitar síntesis de voz

### Contenido no se genera

**Verificaciones**:
1. **API Key**: Confirmar que es válida y tiene créditos
2. **Conexión**: Verificar conectividad a internet
3. **Consola**: Revisar errores en las herramientas de desarrollador
4. **Modelo**: Confirmar que llama3-8b-8192 está disponible

### Editor no carga

**Soluciones**:
1. **JavaScript**: Verificar que está habilitado
2. **Dependencias**: Reinstalar node_modules
3. **Caché**: Limpiar caché del navegador
4. **Consola**: Revisar errores de carga

## 🤝 Contribución

### Cómo Contribuir

1. **Fork** el repositorio
2. **Crear** una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. **Commit** tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. **Push** a la rama (`git push origin feature/AmazingFeature`)
5. **Abrir** un Pull Request

### Estándares de Código

- **TypeScript**: Usar tipado estricto
- **ESLint**: Seguir las reglas configuradas
- **Prettier**: Formateo automático
- **Commits**: Mensajes descriptivos en español

### Áreas de Mejora (Próximamente)

- [x] Soporte para más idiomas
- [x] Integración con más modelos de IA
- [x] Editor de imágenes integrado
- [x] Exportación a diferentes formatos
- [x] Sistema de plantillas
- [x] Análisis de SEO en tiempo real
- [x] Integración directa con redes sociales
- [x] Sistema de usuarios y guardado

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

---

## 🚀 Próximas Funcionalidades

- **Integración con más APIs de IA** (OpenAI, Claude, etc.)
- **Editor de imágenes con IA** para generar contenido visual
- **Análisis de SEO en tiempo real** con sugerencias
- **Plantillas predefinidas** para diferentes tipos de contenido
- **Exportación avanzada** (PDF, Word, etc.)
- **Sistema de colaboración** para equipos
- **Métricas y analytics** de contenido generado
- **Integración directa** con plataformas de redes sociales

---

## 🔣 Developer   

- 👨‍💻 **Ing. Edward Avalos** - *Full Stack Developer y Desarrollador Principal* - [GitHub](https://github.com/kirusiya/) | [LinkedIn](https://www.linkedin.com/in/edward-avalos-severiche/)
- 📧 **Email**: edward@ajamba.org
- 📱 **WhatsApp Business**: (+591) 61781119 | [Whatsapp](https://wa.me/59161781119)

*For technical support or questions about this implementation, please refer to the troubleshooting section or review the comprehensive code documentation within the project files.*
