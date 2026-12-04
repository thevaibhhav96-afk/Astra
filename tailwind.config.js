/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'space-black': '#020710',
        'deep-navy': '#050E1D',
        'surface-elevated': '#09172E',
        'surface-card': 'rgba(9, 23, 46, 0.75)',
        'border-subtle': 'rgba(137, 151, 170, 0.16)',
        'border-active': 'rgba(0, 229, 255, 0.45)',
        'accent-cyan': '#00E5FF',
        'satellite-blue': '#287BFF',
        'info-blue': '#38BDF8',
        'emerald-accent': '#14F195',
        'text-primary': '#F5F8FF',
        'text-muted': '#8997AA',
        'status-success': '#14F195',
        'status-warning': '#F59E0B',
        'status-danger': '#EF4444',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        heading: ['"Space Grotesk"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'glow-cyan': '0 0 20px rgba(0, 217, 255, 0.25)',
        'glow-blue': '0 0 20px rgba(40, 123, 255, 0.25)',
        'card-elevated': '0 4px 20px -2px rgba(3, 8, 18, 0.7)',
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin 30s linear infinite',
      }
    },
  },
  plugins: [],
}
