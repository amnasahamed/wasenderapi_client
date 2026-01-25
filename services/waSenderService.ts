
import { Chat, Session, DashboardStats, Message, Snippet, User, UserRole, WASenderConfig } from "../types";

// Keep snippets local/mock as they are not part of the external API
let mockSnippets: Snippet[] = [
  { id: 's1', title: 'Welcome', text: 'Welcome to our support! How can we assist you today?' },
  { id: 's2', title: 'Pricing', text: 'Our plans start at $29/month. You can find more details at wasenderapi.com/pricing.' },
  { id: 's3', title: 'Closing', text: 'Is there anything else I can help you with before we close this ticket?' },
  { id: 's4', title: 'API Docs', text: 'You can find our full API documentation here: https://wasenderapi.com/api-docs' },
];

class WaSenderService {
  private config: WASenderConfig = {
    baseUrl: 'https://wasenderapi.com/api',
    token: '' // User must set this via Settings
  };

  setCredentials(baseUrl: string, token: string) {
    this.config = { baseUrl, token };
    localStorage.setItem('wasender_config', JSON.stringify(this.config));
  }

  constructor() {
    const saved = localStorage.getItem('wasender_config');
    if (saved) {
      try {
        this.config = JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse saved config", e);
      }
    }
  }

  private get headers() {
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.config.token}`
    };
  }

  async getCurrentUser(): Promise<User> {
    // There is a /api/user endpoint in the docs: "Get Session User Info"
    // GET /api/user
    if (!this.config.token) {
        return {
            id: 'u1',
            name: 'Agent (No Token)',
            role: UserRole.AGENT,
            avatar: 'https://picsum.photos/200'
        };
    }

    try {
        const res = await fetch(`${this.config.baseUrl}/user`, { headers: this.headers });
        if (res.ok) {
            const data = await res.json();
            // Assuming data has name/id. If not, fallback.
            return {
                id: data.id || 'u1',
                name: data.name || 'API User',
                role: UserRole.ADMIN,
                avatar: data.avatar || 'https://picsum.photos/200'
            };
        }
    } catch (e) {
        console.error("Error fetching user", e);
    }
    return {
      id: 'u1',
      name: 'Agent Sarah',
      role: UserRole.ADMIN,
      avatar: 'https://picsum.photos/seed/sarah/200'
    };
  }

  // --- Sessions API ---

  async getSessions(): Promise<Session[]> {
    if (!this.config.token) return [];
    try {
      const res = await fetch(`${this.config.baseUrl}/whatsapp-sessions`, { headers: this.headers });
      if (!res.ok) throw new Error(`API Error: ${res.status}`);
      const data = await res.json();
      // Map API response to Session type
      // Assuming API returns array of objects compatible or we map them
      return Array.isArray(data) ? data.map((s: any) => ({
        id: s.id || s.uuid,
        name: s.name || 'Unnamed Session',
        status: s.status || 'disconnected',
        number: s.number || '',
        platform: 'web', // default or from API
        battery: s.battery,
        uptime: s.uptime,
        signalStrength: s.signal_strength
      })) : [];
    } catch (e) {
      console.error("Error fetching sessions", e);
      return [];
    }
  }

  async createSession(name: string): Promise<Session | null> {
    try {
        const res = await fetch(`${this.config.baseUrl}/whatsapp-sessions`, {
            method: 'POST',
            headers: this.headers,
            body: JSON.stringify({ name }) // Assuming body expects name
        });
        if (!res.ok) throw new Error(`API Error: ${res.status}`);
        const data = await res.json();
        return {
            id: data.id,
            name: data.name,
            status: 'disconnected',
            number: '',
            platform: 'web'
        };
    } catch (e) {
        console.error("Error creating session", e);
        return null;
    }
  }

  async updateSession(id: string, updates: Partial<Session>): Promise<void> {
    // If status update (connect/disconnect), handle separately as API has specific endpoints
    if (updates.status) {
        if (updates.status === 'connected') {
            await this.connectSession(id);
        } else if (updates.status === 'disconnected') {
            await this.disconnectSession(id);
        }
    }

    // For other updates (name), use PUT
    if (updates.name) {
        try {
            await fetch(`${this.config.baseUrl}/whatsapp-sessions/${id}`, {
                method: 'PUT',
                headers: this.headers,
                body: JSON.stringify({ name: updates.name })
            });
        } catch (e) {
            console.error("Error updating session", e);
        }
    }
  }

  async connectSession(id: string): Promise<void> {
      await fetch(`${this.config.baseUrl}/whatsapp-sessions/${id}/connect`, {
          method: 'POST',
          headers: this.headers
      });
  }

  async disconnectSession(id: string): Promise<void> {
      await fetch(`${this.config.baseUrl}/whatsapp-sessions/${id}/disconnect`, {
          method: 'POST',
          headers: this.headers
      });
  }

  async restartSession(id: string): Promise<void> {
      await fetch(`${this.config.baseUrl}/whatsapp-sessions/${id}/restart`, {
          method: 'POST',
          headers: this.headers
      });
  }

  async deleteSession(id: string): Promise<void> {
      await fetch(`${this.config.baseUrl}/whatsapp-sessions/${id}`, {
          method: 'DELETE',
          headers: this.headers
      });
  }

  // --- Contacts & Chats ---

  async getContacts(): Promise<any[]> {
    if (!this.config.token) return [];
    try {
        const res = await fetch(`${this.config.baseUrl}/contacts`, { headers: this.headers });
        if (res.ok) {
            return await res.json();
        }
    } catch (e) {
        console.error("Error fetching contacts", e);
    }
    return [];
  }

  async getChats(): Promise<Chat[]> {
    // The API doesn't support "Get Chats" with messages directly.
    // We will simulate this by fetching contacts and converting them to Chats.
    // In a real app, you'd likely fetch messages for the active chat separately.
    const contacts = await this.getContacts();

    if (contacts.length === 0 && !this.config.token) {
        // Return mocks if no token to allow UI testing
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
    }

    return contacts.map((c: any) => ({
        id: c.phone_number || c.id,
        name: c.name || c.phone_number || 'Unknown',
        lastMessage: '', // No info from contacts API
        timestamp: '',
        unreadCount: 0,
        avatar: c.profile_picture_url || 'https://picsum.photos/200',
        status: 'offline', // No presence info in contacts list usually
        messages: [] // Empty messages initially
    }));
  }

  async sendMessage(to: string, text: string): Promise<Message | null> {
      try {
          const res = await fetch(`${this.config.baseUrl}/send-message`, {
              method: 'POST',
              headers: this.headers,
              body: JSON.stringify({
                  phone_number: to,
                  message: text
                  // "type": "text" might be default or inferred? Docs say /api/send-message for text
              })
          });
          if (res.ok) {
              const data = await res.json();
              // Return a Message object compatible with UI
              return {
                  id: data.id || Date.now().toString(),
                  sender: 'Me',
                  senderName: 'Me',
                  text: text,
                  timestamp: new Date().toLocaleTimeString(),
                  isMe: true,
                  status: 'sent'
              };
          }
      } catch (e) {
          console.error("Error sending message", e);
      }
      return null;
  }

  // --- Other ---

  async getStats(): Promise<DashboardStats> {
    // No specific "Stats" endpoint in the provided docs that aggregates everything.
    // There is "Get Session Logs" and "Get Message Logs" which could be counted.
    // We will keep mock stats for dashboard visual.
    return {
      totalMessages: 12450,
      activeSessions: (await this.getSessions()).filter(s => s.status === 'connected').length,
      deliveryRate: 98.4,
      avgResponseTime: '12m',
      sentimentTrend: 8.5
    };
  }

  async getSnippets(): Promise<Snippet[]> {
    return [...mockSnippets];
  }

  async saveSnippet(snippet: Partial<Snippet>): Promise<Snippet> {
    if (snippet.id) {
      mockSnippets = mockSnippets.map(s => s.id === snippet.id ? { ...s, ...snippet } as Snippet : s);
      return mockSnippets.find(s => s.id === snippet.id)!;
    } else {
      const newSnippet = { ...snippet, id: Math.random().toString(36).substr(2, 9) } as Snippet;
      mockSnippets.push(newSnippet);
      return newSnippet;
    }
  }

  async deleteSnippet(id: string): Promise<void> {
    mockSnippets = mockSnippets.filter(s => s.id !== id);
  }
}

export const waSenderService = new WaSenderService();
