import { useEffect, useRef } from 'react'

/*
 * Plays the pre-rendered sphere loop (/orbs/<theme>.mp4) with transparency on every phone.
 * The video is ordinary H.264, which phones decode in hardware: colour in the top half, alpha
 * as grey in the bottom half ("stacked alpha", made by scripts/render-orb-loop.mjs). A two-triangle
 * WebGL pass puts them back together. No 3D engine, no scene: one texture upload per video frame.
 */
const VERT = `attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`
const FRAG = `precision mediump float;varying vec2 uv;uniform sampler2D t;
void main(){
  float y=(1.-uv.y)*.5;
  vec3 c=texture2D(t,vec2(uv.x,y)).rgb;
  float a=texture2D(t,vec2(uv.x,y+.5)).r;
  gl_FragColor=vec4(min(c,vec3(a)),a); // colour is premultiplied; clamp away compression overshoot
}`

function setup(canvas) {
  const gl = canvas.getContext('webgl', {
    alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power',
  })
  if (!gl) return null
  const sh = (type, src) => {
    const s = gl.createShader(type)
    gl.shaderSource(s, src)
    gl.compileShader(s)
    return s
  }
  const prog = gl.createProgram()
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'p')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  return gl
}

export default function OrbVideo({ themeKey, paused, onPlaying }) {
  const canvasRef = useRef()
  const videoRef = useRef()
  const glRef = useRef()
  const cb = useRef(onPlaying)
  cb.current = onPlaying

  // one GL context for the component's life
  useEffect(() => {
    const canvas = canvasRef.current
    glRef.current = setup(canvas)
    const lost = (e) => {
      e.preventDefault()
      glRef.current = null
      cb.current(false)
    }
    canvas.addEventListener('webglcontextlost', lost)
    return () => {
      canvas.removeEventListener('webglcontextlost', lost)
      glRef.current?.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [])

  // the theme's loop: draw each decoded frame; tell the parent once the first one is on screen
  useEffect(() => {
    const video = videoRef.current
    const gl = glRef.current
    if (!gl) return
    let shown = false
    let handle
    let lastTime = -1
    const draw = () => {
      if (video.readyState >= 2 && video.currentTime !== lastTime) {
        lastTime = video.currentTime
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video)
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
        if (!shown) {
          shown = true
          cb.current(true)
        }
      }
    }
    const rvfc = 'requestVideoFrameCallback' in HTMLVideoElement.prototype
    const tick = () => {
      draw()
      handle = rvfc ? video.requestVideoFrameCallback(tick) : requestAnimationFrame(tick)
    }
    cb.current(false)
    // iOS autoplays only muted inline video, and React does not reliably set `muted` itself
    video.muted = true
    video.setAttribute('muted', '')
    video.setAttribute('playsinline', '')
    video.src = `/orbs/${themeKey}.mp4`
    handle = rvfc ? video.requestVideoFrameCallback(tick) : requestAnimationFrame(tick)
    return () => {
      if (rvfc) video.cancelVideoFrameCallback(handle)
      else cancelAnimationFrame(handle)
    }
  }, [themeKey])

  // play only while the hero is on screen
  useEffect(() => {
    const video = videoRef.current
    if (!glRef.current) return
    if (paused) video.pause()
    else video.play().catch(() => cb.current(false)) // e.g. iPhone Low Power Mode: keep the still picture
  }, [paused, themeKey])

  return (
    <>
      <canvas ref={canvasRef} className="orb-canvas" width="960" height="960" aria-hidden="true" />
      <video ref={videoRef} className="orb-video" poster={`/orbs/${themeKey}.webp`} muted playsInline loop preload="auto" aria-hidden="true" />
    </>
  )
}
