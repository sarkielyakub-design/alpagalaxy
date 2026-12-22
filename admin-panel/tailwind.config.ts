import type { Config } from 'tailwindcss';
const config: Config = { content: ['./app/**/*.{ts,tsx}','./components/**/*.{ts,tsx}'], theme: { extend: { colors: { gold: '#D4AF37', gold2: '#F0D36A', ink: '#090909', panel: '#111111', panel2: '#171717', line: '#292929' } } }, plugins: [] };
export default config;
