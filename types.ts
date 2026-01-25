
export interface Message {
  id: string;
  sender: string;
  senderName: string;
  text?: string;
  audioUrl?: string;
  timestamp: string;
  isMe: boolean;
  status: 'sent' | 'delivered' | 'read' | 'failed';
  translatedText?: string;
  transcription?: string;
  reactions?: string[];
  quotedId?: string;
  isInternal?: boolean;
}

export interface Chat {
  id: string;
  name: string;
  lastMessage: string;
  timestamp: string;
  unreadCount: number;
  avatar: string;
  status: 'online' | 'offline' | 'away';
  messages: Message[];
  sentiment?: 'positive' | 'neutral' | 'negative';
  assignedTo?: string;
  typingUsers?: string[];
  internalNotes?: string;
  category?: 'billing' | 'support' | 'sales' | 'general';
  tags?: string[];
}

export interface Session {
  id: string;
  name: string;
  status: 'connected' | 'disconnected' | 'connecting';
  number: string;
  platform: 'android' | 'ios' | 'web';
  battery?: number;
  uptime?: string;
  signalStrength?: number;
}

export interface DashboardStats {
  totalMessages: number;
  activeSessions: number;
  deliveryRate: number;
  avgResponseTime: string;
  sentimentTrend: number;
  peakHour?: string;
}

export interface Snippet {
  id: string;
  title: string;
  text: string;
}

export enum UserRole {
  ADMIN = 'admin',
  AGENT = 'agent',
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
  avatar: string;
}

export enum AppRoute {
  DASHBOARD = 'dashboard',
  INBOX = 'inbox',
  SESSIONS = 'sessions',
  CONTACTS = 'contacts',
  SETTINGS = 'settings'
}

export interface WASenderConfig {
  baseUrl: string;
  token: string;
}

// Webhook Types based on Official Documentation
export interface MessageKey {
  id: string;
  fromMe: boolean;
  remoteJid: string;
  cleanedSenderPn?: string;
  senderLid?: string;
  cleanedParticipantPn?: string;
}

export interface RawMessage {
  conversation?: string;
  imageMessage?: any;
  videoMessage?: any;
  audioMessage?: any;
  documentMessage?: any;
  stickerMessage?: any;
  extendedTextMessage?: {
    text: string;
  };
  [key: string]: any;
}

export interface IncomingMessageData {
  key: MessageKey;
  messageBody: string;
  message: RawMessage;
}

export interface WebhookPayload {
  event: string; // e.g., "messages.received"
  timestamp: number;
  data: {
    messages: IncomingMessageData;
  };
}
