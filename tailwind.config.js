/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class', // Enable dark mode via class strategy
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html", // if using Tailwind classes in HTML
    "./components/**/*.{js,jsx,ts,tsx}", // optional: if using a components folder
  ],
  safelist: [
    // Common colors
    'bg-red-500',
    'bg-purple-500',
    'text-white',
    'bg-primary-500',
    'bg-secondary-800',
    'text-primary-700',
    // Dark mode support
    'dark:bg-gray-800',
    'dark:text-gray-100',
  ],
  theme: {
    extend: {
      transitionProperty: {
        spacing: 'margin, padding',
        opacity: 'opacity',
        transform: 'transform',
        colors: 'color, background-color, border-color, text-decoration-color, fill, stroke',
      },
      colors: {
        primary: {
          50: '#EFF6FF',
          100: '#DBEAFE',
          200: '#BFDBFE',
          300: '#93C5FD',
          400: '#60A5FA',
          500: '#3B82F6',
          600: '#2563EB', // DEFAULT
          700: '#1D4ED8', // dark
          800: '#1E40AF',
          900: '#1E3A8A',
        },
        secondary: {
          50: '#F8FAFC',
          100: '#F1F5F9',
          200: '#E2E8F0',
          300: '#CBD5E1',
          400: '#94A3B8',
          500: '#64748B',
          600: '#475569',
          700: '#334155',
          800: '#1E293B', // DEFAULT
          900: '#0F172A', // dark
        },
        dark: {
          bg: '#111827',
          surface: '#1F2937',
          text: '#F3F4F6',
          border: '#374151',
        },
        navy: {
          50: '#f0f4ff',
          100: '#e0e9fe',
          200: '#cad8f0',
          300: '#aab8d0',
          400: '#7a8db0',
          500: '#5a6d90',
          600: '#3a4a6a',
          700: '#2a3a5a',
          800: '#1a2a4a',
          900: '#0a1128',
        },
        gold: {
          100: '#faf3dc',
          200: '#f5e7b9',
          300: '#efdb96',
          400: '#eacf73',
          500: '#e5c350',
          600: '#d4af37',
          700: '#b8972e',
          800: '#9c7f25',
          900: '#80671c',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out forwards',
        'fade-in-slow': 'fadeIn 0.5s ease-out forwards',
        'spin-slow': 'spin 3s linear infinite',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      boxShadow: {
        'lg-blue': '0 10px 15px -3px rgba(37, 99, 235, 0.3)',
        'dark-lg': '0 10px 15px -3px rgba(0, 0, 0, 0.5)',
        'inner-xl': 'inset 0 4px 6px -1px rgb(0 0 0 / 0.1)',
      },
      spacing: {
        '128': '32rem',
        '144': '36rem',
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '2rem',
      },
      typography: (theme) => ({
        dark: {
          css: {
            color: theme('colors.gray.100'),
            a: { color: theme('colors.primary.400') },
            strong: { color: theme('colors.gray.100') },
            h1: { color: theme('colors.gray.100') },
            h2: { color: theme('colors.gray.100') },
            h3: { color: theme('colors.gray.100') },
            blockquote: { color: theme('colors.gray.100') },
          },
        },
      }),
    },
  },
  plugins: [
    require('@tailwindcss/forms')({
      strategy: 'class',
    }),
    require('@tailwindcss/typography')({
      className: 'prose',
    }),
  ],
};
