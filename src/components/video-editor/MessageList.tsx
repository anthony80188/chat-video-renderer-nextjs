'use client'

import { useState } from 'react'
import type { MessageItem, Theme } from '@/remotion/types'

interface Props {
  messages: MessageItem[]
  theme: Theme
  contactName: string
  onMessagesChange: (msgs: MessageItem[]) => void
  onThemeChange: (t: Theme) => void
  onContactNameChange: (n: string) => void
}

export function MessageList({
  messages,
  theme,
  contactName,
  onMessagesChange,
  onThemeChange,
  onContactNameChange,
}: Props) {
  const [draft, setDraft] = useState('')
  const [draftFrom, setDraftFrom] = useState<'me' | 'them'>('me')

  const addMessage = () => {
    const text = draft.trim()
    if (!text) return
    onMessagesChange([...messages, { from: draftFrom, text }])
    setDraft('')
  }

  const removeMessage = (i: number) => {
    onMessagesChange(messages.filter((_, idx) => idx !== i))
  }

  const moveMessage = (i: number, dir: -1 | 1) => {
    const next = [...messages]
    const j = i + dir
    if (j < 0 || j >= next.length) return
    ;[next[i], next[j]] = [next[j], next[i]]
    onMessagesChange(next)
  }

  const updateMessage = (i: number, text: string) => {
    const next = [...messages]
    next[i] = { ...next[i], text }
    onMessagesChange(next)
  }

  const toggleFrom = (i: number) => {
    const next = [...messages]
    next[i] = { ...next[i], from: next[i].from === 'me' ? 'them' : 'me' }
    onMessagesChange(next)
  }

  return (
    <div className="flex flex-col h-full text-sm text-zinc-100">
      {/* Header */}
      <div className="px-4 py-3 border-b border-zinc-800 shrink-0">
        <h1 className="text-base font-semibold text-white mb-3">Chat Video Editor</h1>

        {/* Theme toggle */}
        <div className="flex gap-2 mb-3">
          {(['telegram', 'imessage'] as Theme[]).map(t => (
            <button
              key={t}
              onClick={() => onThemeChange(t)}
              className={`flex-1 py-1.5 rounded-md text-xs font-medium transition-colors ${
                theme === t
                  ? 'bg-blue-600 text-white'
                  : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
              }`}
            >
              {t === 'imessage' ? '🍎 iMessage' : '✈️ Telegram'}
            </button>
          ))}
        </div>

        {/* Contact name */}
        <input
          value={contactName}
          onChange={e => onContactNameChange(e.target.value)}
          placeholder="Contact name…"
          className="w-full bg-zinc-800 border border-zinc-700 rounded-md px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-blue-500"
        />
      </div>

      {/* Message list */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
        {messages.length === 0 && (
          <p className="text-zinc-500 text-xs text-center py-8">No messages yet. Add one below.</p>
        )}
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex items-start gap-2 rounded-lg p-2 border ${
              msg.from === 'me'
                ? 'border-blue-800/40 bg-blue-950/30'
                : 'border-zinc-700/40 bg-zinc-800/40'
            }`}
          >
            {/* From badge */}
            <button
              title="Toggle sender"
              onClick={() => toggleFrom(i)}
              className={`shrink-0 mt-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider cursor-pointer transition-colors ${
                msg.from === 'me'
                  ? 'bg-blue-600 text-white hover:bg-blue-500'
                  : 'bg-zinc-600 text-white hover:bg-zinc-500'
              }`}
            >
              {msg.from}
            </button>

            {/* Text */}
            <textarea
              value={msg.text}
              onChange={e => updateMessage(i, e.target.value)}
              rows={2}
              className="flex-1 bg-transparent text-xs text-zinc-100 resize-none focus:outline-none leading-relaxed"
            />

            {/* Actions */}
            <div className="shrink-0 flex flex-col gap-0.5">
              <button
                onClick={() => moveMessage(i, -1)}
                disabled={i === 0}
                className="p-0.5 text-zinc-500 hover:text-zinc-200 disabled:opacity-20"
                title="Move up"
              >
                ↑
              </button>
              <button
                onClick={() => moveMessage(i, 1)}
                disabled={i === messages.length - 1}
                className="p-0.5 text-zinc-500 hover:text-zinc-200 disabled:opacity-20"
                title="Move down"
              >
                ↓
              </button>
              <button
                onClick={() => removeMessage(i)}
                className="p-0.5 text-red-500 hover:text-red-400"
                title="Delete"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add message */}
      <div className="px-3 py-3 border-t border-zinc-800 shrink-0 space-y-2">
        <div className="flex gap-2">
          {(['me', 'them'] as const).map(f => (
            <button
              key={f}
              onClick={() => setDraftFrom(f)}
              className={`flex-1 py-1 rounded text-xs font-medium transition-colors ${
                draftFrom === f
                  ? 'bg-blue-600 text-white'
                  : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
              }`}
            >
              {f === 'me' ? 'Me →' : '← Them'}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            value={draft}
            onChange={e => setDraft(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), addMessage())}
            placeholder="Type a message…"
            className="flex-1 bg-zinc-800 border border-zinc-700 rounded-md px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-blue-500"
          />
          <button
            onClick={addMessage}
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-md text-xs font-medium transition-colors"
          >
            Add
          </button>
        </div>
      </div>
    </div>
  )
}
