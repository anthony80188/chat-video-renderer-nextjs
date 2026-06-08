export type ThemeConfig = {
  // background
  bg: string;
  wallpaper: boolean;

  // header
  headerBg: string;
  headerText: string;
  headerSubtitle: string;
  headerCenterName: boolean;

  // bubbles
  meBubbleBg: string;
  meBubbleText: string;
  themBubbleBg: string;
  themBubbleText: string;
  bubbleRadius: number;
  bubbleTail: boolean;

  // meta
  showTimestamp: boolean;
  showCheckmarks: boolean;
  showDelivered: boolean;

  // typing
  typingIndicator: 'bubble' | 'header';

  // font
  fontFamily: string;
  fontSize: number;
};

export const THEME_CONFIGS: Record<'imessage' | 'telegram', ThemeConfig> = {
  imessage: {
    bg: '#ffffff',
    wallpaper: false,
    headerBg: '#f2f2f7',
    headerText: '#000000',
    headerSubtitle: '#8e8e93',
    headerCenterName: true,
    meBubbleBg: '#007aff',
    meBubbleText: '#ffffff',
    themBubbleBg: '#e5e5ea',
    themBubbleText: '#000000',
    bubbleRadius: 18,
    bubbleTail: false,
    showTimestamp: false,
    showCheckmarks: false,
    showDelivered: true,
    typingIndicator: 'bubble',
    fontFamily: '-apple-system, "SF Pro Text", "Helvetica Neue", sans-serif',
    fontSize: 30,
  },
  telegram: {
    bg: '#1c2733',
    wallpaper: true,
    headerBg: '#17212b',
    headerText: '#ffffff',
    headerSubtitle: '#8996a3',
    headerCenterName: false,
    meBubbleBg: '#2b5278',
    meBubbleText: '#ffffff',
    themBubbleBg: '#182533',
    themBubbleText: '#ffffff',
    bubbleRadius: 14,
    bubbleTail: true,
    showTimestamp: true,
    showCheckmarks: true,
    showDelivered: false,
    typingIndicator: 'header',
    fontFamily: '"Roboto", "Segoe UI", sans-serif',
    fontSize: 28,
  },
};
