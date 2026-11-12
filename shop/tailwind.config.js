export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#17201c',
        paper: '#f7f5f0',
        brand: '#1c4a40',
        brand2: '#12372f',
        sand: '#e9e4da',
        accent: '#c9a96e',
        line: '#e4dfd6',
        muted: '#778078',
      },
      fontFamily: {
        display: ['Cormorant Garamond', 'Georgia', 'serif'],
        sans: ['Manrope', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glass: '0 10px 35px rgba(18, 31, 27, .10), inset 0 1px 0 rgba(255,255,255,.8)',
      },
    },
  },
  plugins: [],
}
