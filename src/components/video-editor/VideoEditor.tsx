'use client'

import dynamic from 'next/dynamic'
import { useState } from 'react'
import { MessageList } from './MessageList'
import type { MessageItem } from '@/remotion/types'
import type { Theme } from '@/remotion/types'

// Player must be client-only (uses browser APIs)
const LivePreview = dynamic(() => import('./LivePreview').then(m => ({ default: m.LivePreview })), {
  ssr: false,
  loading: () => (
    <div className="flex-1 flex items-center justify-center bg-zinc-900 text-zinc-500 text-sm">
      Loading preview…
    </div>
  ),
})

const DEFAULT_MESSAGES: MessageItem[] = [
  { from: 'them', text: 'Hey! Did you watch the game last night?' },
  { from: 'me', text: 'Yes!! That last-minute goal was insane 🔥' },
  { from: 'them', text: 'I literally screamed, my neighbors must hate me lol' },
  { from: 'me', text: 'Same honestly 😂 are you watching the next one?' },
  { from: 'them', text: 'Obviously. My place, bring chips?' },
  { from: 'me', text: 'Deal. See you Saturday 🙌' },
]

export function VideoEditor() {
  const [messages, setMessages] = useState<MessageItem[]>(DEFAULT_MESSAGES)
  const [theme, setTheme] = useState<Theme>('telegram')
  const [contactName, setContactName] = useState('Alex')

  return (
    <div className="flex h-screen w-full overflow-hidden bg-zinc-950">
      {/* LEFT — message editor panel */}
      <aside className="w-[420px] shrink-0 flex flex-col border-r border-zinc-800 bg-zinc-900 overflow-hidden">
        <MessageList
          messages={messages}
          theme={theme}
          contactName={contactName}
          onMessagesChange={setMessages}
          onThemeChange={setTheme}
          onContactNameChange={setContactName}
        />
      </aside>

      {/* RIGHT — live Remotion preview */}
      <main className="flex-1 flex flex-col items-center justify-center bg-zinc-950 overflow-hidden">
        <LivePreview messages={messages} theme={theme} contactName={contactName} />
      </main>
    </div>
  )
}
