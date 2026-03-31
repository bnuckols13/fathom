/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        abyssal:      '#07090f',
        pelagic:      '#0d1117',
        hadal:        '#131c2e',
        current:      '#1e2d45',
        upwelling:    '#2a3f5f',
        thermocline:  '#4a6b8a',
        drift:        '#7ba7bc',
        bio:          '#3dd6a3',
        phosphor:     '#e8c97a',
        sonar:        '#6fb3e0',
        'rose-depth': '#c47a85',
        foam:         '#eee8df',
        tide:         '#c5bdb4',
        shore:        '#8a9ba8',
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        body:    ['Cormorant', 'Georgia', 'serif'],
        ui:      ['"Libre Franklin"', 'system-ui', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'monospace'],
      }
    }
  },
  plugins: []
}
