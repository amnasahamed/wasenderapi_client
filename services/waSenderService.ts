
import { Chat, Session, DashboardStats, Message, Snippet, User, UserRole } from "../types";

// Mock data storage for demonstration of CRUD
let mockSnippets: Snippet[] = [
  { id: 's1', title: 'Welcome', text: 'Welcome to our support! How can we assist you today?' },
  { id: 's2', title: 'Pricing', text: 'Our plans start at $29/month. You can find more details at wasenderapi.com/pricing.' },
  { id: 's3', title: 'Closing', text: 'Is there anything else I can help you with before we close this ticket?' },
  { id: 's4', title: 'API Docs', text: 'You can find our full API documentation here: https://wasenderapi.com/api-docs' },
];

let mockSessions: Session[] = [
  { id: '1', name: 'Sales Account', status: 'connected', number: '+1234567890', platform: 'android' },
  { id: '2', name: 'Support Line', status: 'connected', number: '+1987654321', platform: 'ios' },
  { id: '3', name: 'Marketing Hub', status: 'disconnected', number: '+1122334455', platform: 'web' },
];

export const waSenderService = {
  async getCurrentUser(): Promise<User> {
    return {
      id: 'u1',
      name: 'Agent Sarah',
      role: UserRole.ADMIN, // Admin role enabled for full CRUD testing
      avatar: 'https://picsum.photos/seed/sarah/200'
    };
  },

  async getSessions(): Promise<Session[]> {
    return [...mockSessions];
  },

  async updateSession(id: string, updates: Partial<Session>): Promise<Session> {
    mockSessions = mockSessions.map(s => s.id === id ? { ...s, ...updates } : s);
    return mockSessions.find(s => s.id === id)!;
  },

  async getChats(): Promise<Chat[]> {
    return [
      {
        id: 'c1',
        name: 'Alex Johnson',
        lastMessage: 'When will my order arrive?',
        timestamp: '10:45 AM',
        unreadCount: 2,
        avatar: 'https://picsum.photos/seed/alex/200',
        status: 'online',
        tags: ['priority', 'shipping'],
        messages: [
          { id: 'm1', sender: 'Alex', senderName: 'Alex Johnson', text: 'Hi there!', timestamp: '10:30 AM', isMe: false, status: 'read' },
          { id: 'm2', sender: 'Me', senderName: 'Me', text: 'Hello Alex! How can I help?', timestamp: '10:32 AM', isMe: true, status: 'read' },
          { id: 'm3', sender: 'Alex', senderName: 'Alex Johnson', text: 'When will my order arrive?', timestamp: '10:45 AM', isMe: false, status: 'delivered' },
        ]
      },
      {
        id: 'c2',
        name: 'Sarah Parker',
        lastMessage: 'Thanks for the quick fix!',
        timestamp: '9:20 AM',
        unreadCount: 0,
        avatar: 'https://picsum.photos/seed/sarah/200',
        status: 'away',
        tags: ['support'],
        messages: [
          { id: 'm4', sender: 'Sarah', senderName: 'Sarah Parker', text: 'I have a problem with my login.', timestamp: '9:00 AM', isMe: false, status: 'read' },
          { id: 'm5', sender: 'Me', senderName: 'Me', text: 'I have reset it for you.', timestamp: '9:15 AM', isMe: true, status: 'read' },
          { id: 'm6', sender: 'Sarah', senderName: 'Sarah Parker', text: 'Thanks for the quick fix!', timestamp: '9:20 AM', isMe: false, status: 'read' },
        ]
      }
    ];
  },

  async getStats(): Promise<DashboardStats> {
    return {
      totalMessages: 12450,
      activeSessions: 2,
      deliveryRate: 98.4,
      avgResponseTime: '12m',
      sentimentTrend: 8.5
    };
  },

  async getSnippets(): Promise<Snippet[]> {
    return [...mockSnippets];
  },

  async saveSnippet(snippet: Partial<Snippet>): Promise<Snippet> {
    if (snippet.id) {
      mockSnippets = mockSnippets.map(s => s.id === snippet.id ? { ...s, ...snippet } as Snippet : s);
      return mockSnippets.find(s => s.id === snippet.id)!;
    } else {
      const newSnippet = { ...snippet, id: Math.random().toString(36).substr(2, 9) } as Snippet;
      mockSnippets.push(newSnippet);
      return newSnippet;
    }
  },

  async deleteSnippet(id: string): Promise<void> {
    mockSnippets = mockSnippets.filter(s => s.id !== id);
  }
};
