/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./Layout.jsx",
    "./arquivos/**/*.{js,jsx}",
    "./componetes/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#10b981',
        secondary: '#06b6d4',
      }
    },
  },
  plugins: [],
}
}