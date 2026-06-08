'use client'

import { Player, PlayerRef } from '@remotion/player'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChatComposition } from '@/remotion/ChatComposition'
import { computeTimings, totalFrames } from '@/remotion/timing'
import type { ChatProps } from '@/remotion/types'

interface Props {
  messages: ChatProps['messages']
  theme: ChatProps['theme']
  contactName: string
}

export function LivePreview({ messages, theme, contactName }: Props) {
  const playerRef = useRef<PlayerRef>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [playing, setPlaying] = useState(false)
  const [frame, setFrame] = useState(0)
  const [scale, setScale] = useState(0.2)

  const durationInFrames = useMemo(() => {
    const timings = computeTimings(messages, theme)
    return Math.max(totalFrames(timings), 30)
  }, [messages, theme])

  const inputProps: ChatProps = useMemo(
    () => ({ messages, theme, contactName }),
    [messages, theme, contactName]
  )

  // Compute scale from actual container size
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const compute = () => {
      const w = el.clientWidth
      const h = el.clientHeight
      const s = Math.min(w / 1080, h / 1920)
      setScale(s)
    }
    compute()
    const ro = new ResizeObserver(compute)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Restart from frame 0 when messages/theme change
  useEffect(() => {
    playerRef.current?.pause()
    playerRef.current?.seekTo(0)
    setPlaying(false)
    setFrame(0)
  }, [messages, theme, contactName])

  // Sync playing state from player events
  useEffect(() => {
    const p = playerRef.current
    if (!p) return
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    const onEnded = () => setPlaying(false)
    const onFrame = (e: { detail: { frame: number } }) => setFrame(e.detail.frame)
    p.addEventListener('play', onPlay)
    p.addEventListener('pause', onPause)
    p.addEventListener('ended', onEnded)
    p.addEventListener('frameupdate', onFrame)
    return () => {
      p.removeEventListener('play', onPlay)
      p.removeEventListener('pause', onPause)
      p.removeEventListener('ended', onEnded)
      p.removeEventListener('frameupdate', onFrame)
    }
  }, [])

  const togglePlay = useCallback(() => {
    const p = playerRef.current
    if (!p) return
    if (playing) {
      p.pause()
    } else {
      if (frame >= durationInFrames - 1) p.seekTo(0)
      p.play()
    }
  }, [playing, frame, durationInFrames])

  const restart = useCallback(() => {
    playerRef.current?.seekTo(0)
    playerRef.current?.play()
  }, [])

  const progress = durationInFrames > 0 ? frame / (durationInFrames - 1) : 0
  const currentSec = (frame / 30).toFixed(1)
  const totalSec = (durationInFrames / 30).toFixed(1)

  return (
    <div className="flex flex-col items-center w-full h-full px-4 py-4 gap-3">
      {/* Top label */}
      <div className="text-xs text-zinc-500 uppercase tracking-widest font-medium shrink-0">
        Live Preview · {theme === 'imessage' ? 'iMessage' : 'Telegram'} · 1080×1920
      </div>

      {/* Player container — fills all remaining space */}
      <div
        ref={containerRef}
        className="flex-1 flex items-center justify-center w-full overflow-hidden"
        style={{ minHeight: 0 }}
      >
        {/* Fixed 1080×1920 div scaled by JS-computed value */}
        <div
          style={{
            width: 1080,
            height: 1920,
            transform: `scale(${scale})`,
            transformOrigin: 'center center',
            flexShrink: 0,
            borderRadius: 16,
            overflow: 'hidden',
            boxShadow: '0 0 40px rgba(0,0,0,0.6)',
          }}
        >
          <Player
            ref={playerRef}
            component={ChatComposition}
            durationInFrames={durationInFrames}
            compositionWidth={1080}
            compositionHeight={1920}
            fps={30}
            inputProps={inputProps}
            style={{ width: 1080, height: 1920 }}
            acknowledgeRemotionLicense
          />
        </div>
      </div>

      {/* Controls */}
      <div className="shrink-0 w-full max-w-xs flex flex-col items-center gap-2">
        {/* Progress bar */}
        <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-500 rounded-full transition-none"
            style={{ width: `${progress * 100}%` }}
          />
        </div>

        {/* Time */}
        <div className="text-xs text-zinc-500 tabular-nums">
          {currentSec}s / {totalSec}s
        </div>

        {/* Buttons */}
        <div className="flex gap-3 items-center">
          <button
            onClick={restart}
            title="Restart"
            className="w-9 h-9 rounded-full bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center text-zinc-300 transition-colors text-base"
          >
            ↺
          </button>
          <button
            onClick={togglePlay}
            title={playing ? 'Pause' : 'Play'}
            className="w-12 h-12 rounded-full bg-blue-600 hover:bg-blue-500 flex items-center justify-center text-white text-xl transition-colors shadow-lg"
          >
            {playing ? '⏸' : '▶'}
          </button>
        </div>
      </div>
    </div>
  )
}
