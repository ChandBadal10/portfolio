import gsap from 'gsap'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { MotionPathPlugin } from 'gsap/MotionPathPlugin'
import '@fontsource-variable/anek-latin/wdth.css'
import './styles/base.css'
import './styles/hero.css'
import './styles/work.css'
import './styles/land.css'
import './styles/close.css'

gsap.registerPlugin(DrawSVGPlugin, MotionPathPlugin)

export { default } from './App'
