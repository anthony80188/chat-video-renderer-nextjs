import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { ThemeConfig } from '../themeConfig';
import { MessageTiming } from '../timing';
import { MessageItem } from '../types';

type Props = {
  config: ThemeConfig;
  contactName: string;
  messages: MessageItem[];
  timings: MessageTiming[];
};

export const Header: React.FC<Props> = ({ config, contactName, messages, timings }) => {
  const frame = useCurrentFrame();

  // Determine if any 'them' message is currently in its typing window
  let isTyping = false;
  for (let i = 0; i < messages.length; i++) {
    if (messages[i].from === 'them') {
      const t = timings[i];
      if (frame >= t.typingStart && frame < t.bubbleStart) {
        isTyping = true;
        break;
      }
    }
  }

  const subtitle =
    config.typingIndicator === 'header' && isTyping
      ? 'typing…'
      : config.headerSubtitle
      ? 'last seen recently'
      : '';

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 120,
        background: config.headerBg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: config.headerCenterName ? 'center' : 'flex-start',
        paddingLeft: config.headerCenterName ? 0 : 48,
        paddingRight: 48,
        boxSizing: 'border-box',
        borderBottom: `1px solid ${config.wallpaper ? '#ffffff15' : '#e0e0e0'}`,
        zIndex: 10,
      }}
    >
      {/* Avatar circle */}
      {!config.headerCenterName && (
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: '50%',
            background: config.meBubbleBg,
            marginRight: 24,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontSize: 28,
            fontFamily: config.fontFamily,
            flexShrink: 0,
          }}
        >
          {contactName[0]?.toUpperCase()}
        </div>
      )}

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: config.headerCenterName ? 'center' : 'flex-start',
        }}
      >
        <span
          style={{
            fontSize: 36,
            fontWeight: 600,
            color: config.headerText,
            fontFamily: config.fontFamily,
          }}
        >
          {contactName}
        </span>
        {subtitle && (
          <span
            style={{
              fontSize: 24,
              color: isTyping ? '#4fc3f7' : config.headerSubtitle,
              fontFamily: config.fontFamily,
              marginTop: 4,
            }}
          >
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
};
