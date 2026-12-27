import { useId, useRef } from 'react'
import { look } from '../../../content'
import { calm, gsap, useGSAP } from '../../../lib/motion'

const FACE = 'M186 226 C184 150 222 112 281 112 C340 112 378 150 376 226 C376 292 372 328 354 362 C336 396 308 412 281 412 C254 412 226 396 208 362 C190 328 186 292 186 226 Z'
const HAIR =
  'M179 240 L171 222 C162 180 164 130 196 104 C204 78 246 58 286 62 C330 50 380 74 388 118 C402 146 400 190 391 222 L383 240 C383 220 378 204 366 190 C358 178 352 172 344 160 C326 176 296 182 262 172 C252 184 226 190 206 186 C192 204 180 220 179 240 Z'

/**
 * The character. Eyes and face follow the pointer, which makes the head seem to turn.
 * `busy` puts on headphones and a laptop, and keeps the eyes on the screen.
 */
export default function Portrait({ busy = false, className = '' }) {
  const root = useRef(null)
  const id = useId()
  const clip = { face: `${id}f`, hair: `${id}h`, left: `${id}l`, right: `${id}r`, body: `${id}b` }

  useGSAP(
    () => {
      if (calm()) {
        if (busy) gsap.set('.iris', { y: 6 })
        return
      }
      const layer = (selector, props, scale) => {
        const [x, y] = ['x', 'y'].map((axis) => gsap.quickTo(selector, axis, { duration: 0.7, ease: 'power3' }))
        return (dx, dy) => {
          x(dx * scale * (props?.x ?? 1))
          y(dy * scale)
        }
      }
      const layers = [layer('.iris', { x: 1.15 }, 8), layer('.features', null, 11), layer('.hair', null, 5), layer('.ears', null, -4), layer('.head', null, 5)]
      const tilt = gsap.quickTo('.head', 'rotation', { duration: 0.9, ease: 'power3' })
      const aim = (dx, dy) => {
        layers.forEach((move) => move(dx, dy))
        tilt(dx * 2.4)
      }

      // Only fades: Safari before 16 puts the eyelids in the wrong place when they are scaled.
      const blink = () => {
        gsap.timeline({ onComplete: () => gsap.delayedCall(gsap.utils.random(1.8, 5), blink) }).to('.lid', { opacity: 1, duration: 0.05 }).to('.lid', { opacity: 0, duration: 0.09 }, 0.12)
      }
      gsap.delayedCall(1.6, blink)
      if (!busy) {
        gsap.fromTo('.drift', { x: -60 }, { x: 150, duration: 26, ease: 'sine.inOut', yoyo: true, repeat: -1 })
        gsap.fromTo('.slow', { x: 90 }, { x: -120, duration: 34, ease: 'sine.inOut', yoyo: true, repeat: -1 })
      }
      gsap.to('.bust', { y: 5, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1 })

      if (busy) {
        gsap.timeline({ repeat: -1, repeatDelay: 0.8 }).to('.iris', { x: 7, y: 7, duration: 1.1, ease: 'steps(5)' }).to('.iris', { x: -7, duration: 0.25 })
        gsap.to('.head', { rotation: 1.6, y: 4, duration: 0.55, ease: 'sine.inOut', yoyo: true, repeat: -1 })
        return
      }

      let idle = null
      const wander = () => {
        aim(gsap.utils.random(-0.9, 0.9), gsap.utils.random(-0.5, 0.5))
        idle = gsap.delayedCall(gsap.utils.random(1.4, 3), wander)
      }
      aim(-0.8, -0.1)
      idle = gsap.delayedCall(3.2, wander)
      const onMove = (e) => {
        if (e.pointerType !== 'mouse') return
        idle.kill()
        const box = root.current.getBoundingClientRect()
        const dx = (e.clientX - box.left - box.width / 2) / (innerWidth * 0.45)
        const dy = (e.clientY - box.top - box.height * 0.42) / (innerHeight * 0.55)
        aim(gsap.utils.clamp(-1, 1, dx), gsap.utils.clamp(-1, 1, dy))
        idle = gsap.delayedCall(4, wander)
      }
      addEventListener('pointermove', onMove, { passive: true })
      return () => removeEventListener('pointermove', onMove)
    },
    { scope: root },
  )

  const eye = (cx, side) => (
    <g>
      <path d={`M${cx - 25} 255 Q${cx} 222 ${cx + 25} 255 Q${cx} 278 ${cx - 25} 255 Z`} fill="#fff" />
      <g clipPath={`url(#${clip[side]})`}>
        <path d={`M${cx - 28} 232 H${cx + 28} V250 Q${cx} 231 ${cx - 28} 250 Z`} fill="#9fb2bd" opacity=".55" />
        <g className="iris">
          <circle cx={cx} cy="253" r="13" fill="#3b2217" />
          <circle cx={cx} cy="253" r="6.2" fill="#0d0a0a" />
          <circle cx={cx - 4} cy="248" r="3.8" fill="#fff" />
        </g>
      </g>
      <path className="lid" d={`M${cx - 27} 257 Q${cx} 216 ${cx + 27} 257 Q${cx} 282 ${cx - 27} 257 Z`} style={{ opacity: 0 }} />
      <path d={`M${cx - 27} 256 Q${cx} 220 ${cx + 27} 256`} className="line" strokeWidth="5" />
    </g>
  )

  return (
    <svg
      ref={root}
      className={`portrait ${className}`}
      viewBox="0 0 560 640"
      role="img"
      aria-label={busy ? 'Drawing of a person with headphones at a laptop' : 'Drawing of a person in a hoodie, looking around'}
      style={{ '--skin': look.skin, '--hair': look.hair, '--hoodie': look.hoodie }}
    >
      <defs>
        <clipPath id={clip.face}><path d={FACE} /></clipPath>
        <clipPath id={clip.hair}><path d={HAIR} /></clipPath>
        <clipPath id={clip.left}><path d="M212 255 Q237 222 262 255 Q237 278 212 255 Z" /></clipPath>
        <clipPath id={clip.right}><path d="M300 255 Q325 222 350 255 Q325 278 300 255 Z" /></clipPath>
        <clipPath id={clip.body}><path d="M58 598 C70 536 132 508 206 484 C236 512 326 512 356 484 C430 508 492 536 504 598 C430 652 132 652 58 598 Z" /></clipPath>
      </defs>

      {!busy && (
        <g className="behind">
          <circle className="disc" cx="281" cy="268" r="234" />
          <circle cx="388" cy="116" r="22" className="crater" />
          <circle cx="438" cy="196" r="12" className="crater" />
          <circle cx="112" cy="330" r="17" className="crater" />
          <path className="drift" d="M-30 214a22 22 0 0 1 3-44 34 34 0 0 1 63 6 20 20 0 0 1 4 38Z" />
          <path className="drift slow" d="M396 412a26 26 0 0 1 3-52 40 40 0 0 1 75 8 23 23 0 0 1 5 44Z" />
        </g>
      )}
      <g className="bust-in"><g className="bust">
        {/* Hood lying behind the neck */}
        <path d="M156 506 C140 430 186 392 281 392 C376 392 422 430 406 506 C370 540 192 540 156 506 Z" className="hoodie-deep" />
        <path d="M180 500 C172 444 208 416 281 416 C354 416 390 444 382 500 Z" fill="#000" opacity=".22" />
        {/* Neck */}
        <path d="M232 368 H330 V476 C330 512 232 512 232 476 Z" className="skin-shade" />
        {/* Hoodie */}
        <path d="M58 598 C70 536 132 508 206 484 C236 512 326 512 356 484 C430 508 492 536 504 598 C430 652 132 652 58 598 Z" className="hoodie" />
        <g clipPath={`url(#${clip.body})`}>
          <path d="M356 470 C330 560 372 600 356 650 H520 V480 Z" className="hoodie-deep" opacity=".55" />
          <path d="M124 640 C128 606 136 588 150 570" className="fold" />
          <path d="M438 640 C434 606 426 588 412 570" className="fold" />
        </g>
        {/* Front edge of the hood */}
        <path d="M208 478 C200 456 192 446 178 442 C152 466 148 498 166 520 C200 552 246 566 276 592 L286 556 C254 540 222 516 208 478 Z" className="hoodie-light" />
        <path d="M354 478 C362 456 370 446 384 442 C410 466 414 498 396 520 C362 552 316 566 276 592 L270 556 C308 540 340 516 354 478 Z" className="hoodie" />
        <path d="M354 478 C340 516 308 540 270 556" className="fold" strokeWidth="4" />
        <path d="M236 560 C232 582 236 596 232 616" className="cord" />
        <path d="M322 562 C326 582 320 592 325 606" className="cord" />

        <g transform="translate(0 16)">
        <g className="head" style={{ transformOrigin: '281px 420px' }}>
          <g className="ears">
            <path d="M190 232 C168 220 156 238 160 264 C164 292 180 308 196 296 Z" className="skin" />
            <path d="M184 246 C172 244 170 262 176 278" className="crease" />
            <path d="M372 232 C394 220 406 238 402 264 C398 292 382 308 366 296 Z" className="skin-shade" />
            <path d="M378 246 C390 244 392 262 386 278" className="crease" />
          </g>
          <path d={FACE} className="skin" />
          <g clipPath={`url(#${clip.face})`}>
            <path d="M344 100 C358 176 340 214 350 262 C360 318 322 352 300 420 H400 V100 Z" className="skin-shade" />
            <path d="M180 190 C214 200 330 200 384 178 V120 H180 Z" className="skin-shade" opacity=".75" />
            <path d="M196 300 C206 330 224 340 238 330 C232 312 214 300 196 300 Z" fill="#fff" opacity=".1" />
            {look.beard && <path d="M184 270 C194 322 226 336 246 334 C262 326 300 326 316 334 C336 336 368 322 378 270 V430 H184 Z" fill="var(--hair)" opacity=".82" />}
          </g>

          <g className="features">
            <path d="M283 246 C286 276 304 298 302 312 C298 326 274 328 262 316 C272 316 280 306 281 246 Z" className="skin-shade" />
            <path d="M262 314 C268 324 292 326 301 314" className="crease" strokeWidth="4" />
            {eye(237, 'left')}
            {eye(325, 'right')}
            <path d="M205 218 C220 200 244 198 264 207 C264 212 263 215 261 218 C244 211 224 212 208 223 C205 223 204 220 205 218 Z" className="brow" />
            <path d="M357 218 C342 200 318 198 298 207 C298 212 299 215 301 218 C318 211 338 212 354 223 C357 223 358 220 357 218 Z" className="brow" />
            {look.beard && <path d="M244 344 C258 326 304 326 318 344 C300 338 262 338 244 344 Z" fill="var(--hair)" />}
            <path d="M246 350 C264 356 298 356 316 350 C311 373 298 382 281 382 C264 382 251 373 246 350 Z" fill="#6b2421" />
            <path d="M249 352 C265 357 297 357 313 352 C311 359 309 362 305 364 C290 367 272 367 257 364 C253 362 251 359 249 352 Z" fill="#fff" />
            <path d="M260 375 C270 370 292 370 302 375 C296 380 290 382 281 382 C272 382 266 380 260 375 Z" fill="#d6655f" />
            <path d="M241 346 C242 349 244 350 247 350 M315 350 C318 350 320 349 321 346" className="crease" strokeWidth="4" />
            {look.glasses && (
              <g fill="none" stroke="var(--hair)" strokeWidth="7">
                <rect x="205" y="226" width="64" height="54" rx="20" />
                <rect x="293" y="226" width="64" height="54" rx="20" />
                <path d="M269 246 Q281 238 293 246 M205 244 L184 240 M357 244 L378 240" />
              </g>
            )}
          </g>

          <g className="hair">
            <path d={HAIR} fill="var(--hair)" />
            <g clipPath={`url(#${clip.hair})`}>
              <path d="M196 150 C200 112 236 84 286 86 C262 92 226 112 214 158 Z" className="hair-light" />
              <path d="M262 172 C292 160 310 138 318 104 C336 120 340 142 344 160 C326 180 290 184 262 172 Z" className="hair-light" opacity=".6" />
              <path d="M330 78 C356 92 372 118 372 160" className="hair-line" />
              <path d="M232 176 C246 160 252 140 254 122" className="hair-line" />
            </g>
          </g>

          {busy && (
            <g>
              <path d="M168 246 C150 130 200 58 284 56 C366 54 412 126 396 246" fill="none" className="band" />
              <rect x="138" y="222" width="44" height="86" rx="20" className="cup" />
              <rect x="380" y="222" width="44" height="86" rx="20" className="cup" />
            </g>
          )}
        </g>
        </g>
      </g></g>

      {busy && (
        <g className="laptop">
          <path d="M104 470 H456 C468 470 476 478 477 490 L488 640 H72 L83 490 C84 478 92 470 104 470 Z" fill="#41454f" />
          <path d="M456 470 C468 470 476 478 477 490 L488 640 H420 L400 470 Z" fill="#343841" />
          <g transform="translate(232 520) scale(2)">
            <path d="M27 1.500A11.500 11.500 0 0 1 40 21.500 14.500 14.500 0 0 0 27 1.500Z" fill="#f2a62b" />
            <path d="M12 32a8.5 8.5 0 0 1-.6-17A12.5 12.5 0 0 1 35 17.5 7.4 7.4 0 0 1 36 32Z" fill="#fff" />
          </g>
        </g>
      )}
    </svg>
  )
}
