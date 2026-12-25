import {defineConfig} from 'vite'
import config from './vercel.json'
export default defineConfig({build:{assetsInlineLimit:0},preview:{headers:Object.fromEntries(config.headers[0].headers.map(h=>[h.key,h.value]))}})
