import type { Config } from "tailwindcss"
// Eliminar: import defaultConfig from "shadcn/ui/tailwind.config"

const config: Config = {
  // Asegúrate de que Tailwind CSS escanee todos los archivos donde usas clases.
  // Esto es crucial para que las animaciones personalizadas y otras clases funcionen.
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    // Si tienes archivos en otras carpetas como 'src', añádelos aquí también:
    // "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  // Eliminar: ...defaultConfig,
  theme: {
    // Eliminar: ...defaultConfig.theme,
    extend: {
      // Eliminar: ...defaultConfig.theme.extend,
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        // La animación "pulse-scale" personalizada se ha eliminado
        // ya que ahora usamos las clases "animate-pulse" y "scale-110" directamente de Tailwind.
      },
      animation: {
        // La animación "pulse-scale" personalizada se ha eliminado.
        // "ping" es una animación predefinida de Tailwind CSS, no necesitamos redefinirla aquí
        // si ya está incluida por `tailwindcss-animate`.
      },
    },
  },
  plugins: [require("@tailwindcss/typography"), require("tailwindcss-animate")], // Eliminar ...defaultConfig.plugins
}

export default config
