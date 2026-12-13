'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, Smile, MoreVertical, Phone, Video, Image as ImageIcon, Check, CheckCheck } from 'lucide-react';
import CustomerHeader from '@/components/dashboard/CustomerHeader';
import CustomerSidebar from '@/components/dashboard/CustomerSidebar';

interface Message {
  id: string;
  text: string;
  sender: 'me' | 'other';
  timestamp: string;
  status: 'sent' | 'delivered' | 'read';
  image?: string;
}

interface Conversation {
  id: string;
  name: string;
  avatar: string;
  lastMessage: string;
  timestamp: string;
  unread: number;
  online: boolean;
  type: 'driver' | 'support' | 'vendor';
}

export default function MessagesPage() {
  const [selectedConversation, setSelectedConversation] = useState<string>('1');
  const [messageInput, setMessageInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [conversations] = useState<Conversation[]>([
    {
      id: '1',
      name: 'Daniel (Driver)',
      avatar: 'https://ui-avatars.com/api/?name=Daniel+Tesfaye&background=5533e8&color=fff&size=100',
      lastMessage: "I'm on my way! ETA 5 minutes",
      timestamp: '2 min ago',
      unread: 2,
      online: true,
      type: 'driver'
    },
    {
      id: '2',
      name: 'Pizza Heaven',
      avatar: 'https://ui-avatars.com/api/?name=Pizza+Heaven&background=f97316&color=fff&size=100',
      lastMessage: 'Your order is being prepared',
      timestamp: '15 min ago',
      unread: 0,
      online: true,
      type: 'vendor'
    },
    {
      id: '3',
      name: 'Customer Support',
      avatar: 'https://ui-avatars.com/api/?name=Berry+Support&background=10b981&color=fff&size=100',
      lastMessage: 'How can I help you today?',
      timestamp: '1 hour ago',
      unread: 0,
      online: true,
      type: 'support'
    },
    {
      id: '4',
      name: 'Sarah (Driver)',
      avatar: 'https://ui-avatars.com/api/?name=Sarah+Bekele&background=8b5cf6&color=fff&size=100',
      lastMessage: 'Order delivered successfully!',
      timestamp: 'Yesterday',
      unread: 0,
      online: false,
      type: 'driver'
    },
    {
      id: '5',
      name: 'Burger Palace',
      avatar: 'https://ui-avatars.com/api/?name=Burger+Palace&background=ef4444&color=fff&size=100',
      lastMessage: 'Thank you for your order!',
      timestamp: '2 days ago',
      unread: 0,
      online: false,
      type: 'vendor'
    }
  ]);

  const [messagesData, setMessagesData] = useState<Record<string, Message[]>>({
    '1': [
      {
        id: '1',
        text: "Hi! I've picked up your order from Pizza Heaven",
        sender: 'other',
        timestamp: '10:30 AM',
        status: 'read'
      },
      {
        id: '2',
        text: 'Great! How long will it take?',
        sender: 'me',
        timestamp: '10:31 AM',
        status: 'read'
      },
      {
        id: '3',
        text: 'About 10 minutes. Traffic is light',
        sender: 'other',
        timestamp: '10:32 AM',
        status: 'read'
      },
      {
        id: '4',
        text: 'Perfect, thank you!',
        sender: 'me',
        timestamp: '10:32 AM',
        status: 'read'
      },
      {
        id: '5',
        text: "I'm on my way! ETA 5 minutes",
        sender: 'other',
        timestamp: '10:38 AM',
        status: 'delivered'
      },
      {
        id: '6',
        text: "Okay, I'm waiting at the entrance",
        sender: 'me',
        timestamp: '10:39 AM',
        status: 'sent'
      }
    ],
    '2': [
      {
        id: '1',
        text: 'Hello! Your order #12345 is confirmed',
        sender: 'other',
        timestamp: '10:00 AM',
        status: 'read'
      },
      {
        id: '2',
        text: 'Thanks! Can I add extra cheese?',
        sender: 'me',
        timestamp: '10:01 AM',
        status: 'read'
      },
      {
        id: '3',
        text: "Of course! I've added it. No extra charge 😊",
        sender: 'other',
        timestamp: '10:02 AM',
        status: 'read'
      },
      {
        id: '4',
        text: 'Awesome, thank you so much!',
        sender: 'me',
        timestamp: '10:03 AM',
        status: 'read'
      },
      {
        id: '5',
        text: 'Your order is being prepared',
        sender: 'other',
        timestamp: '10:15 AM',
        status: 'read'
      }
    ],
    '3': [
      {
        id: '1',
        text: 'Hi! Welcome to Berry Delivery support. How can I help you today?',
        sender: 'other',
        timestamp: '9:00 AM',
        status: 'read'
      },
      {
        id: '2',
        text: 'I had an issue with my last order',
        sender: 'me',
        timestamp: '9:02 AM',
        status: 'read'
      },
      {
        id: '3',
        text: "I'm sorry to hear that. Can you provide your order number?",
        sender: 'other',
        timestamp: '9:03 AM',
        status: 'read'
      },
      {
        id: '4',
        text: 'ORD-20261103-015',
        sender: 'me',
        timestamp: '9:04 AM',
        status: 'read'
      },
      {
        id: '5',
        text: "Thank you! I've issued a full refund to your wallet. It should reflect in 2-3 hours.",
        sender: 'other',
        timestamp: '9:06 AM',
        status: 'read'
      }
    ],
    '4': [
      {
        id: '1',
        text: "I've arrived at your location",
        sender: 'other',
        timestamp: 'Yesterday, 2:30 PM',
        status: 'read'
      },
      {
        id: '2',
        text: 'Coming down now!',
        sender: 'me',
        timestamp: 'Yesterday, 2:31 PM',
        status: 'read'
      },
      {
        id: '3',
        text: 'Order delivered successfully!',
        sender: 'other',
        timestamp: 'Yesterday, 2:35 PM',
        status: 'read'
      },
      {
        id: '4',
        text: 'Thank you! Great service 😊',
        sender: 'me',
        timestamp: 'Yesterday, 2:36 PM',
        status: 'read'
      }
    ],
    '5': [
      {
        id: '1',
        text: 'Your order is ready for pickup!',
        sender: 'other',
        timestamp: '2 days ago, 7:30 PM',
        status: 'read'
      },
      {
        id: '2',
        text: 'Great! Driver should arrive soon',
        sender: 'me',
        timestamp: '2 days ago, 7:31 PM',
        status: 'read'
      },
      {
        id: '3',
        text: 'Thank you for your order!',
        sender: 'other',
        timestamp: '2 days ago, 7:45 PM',
        status: 'read'
      }
    ]
  });

  const currentConversation = conversations.find(c => c.id === selectedConversation);
  const currentMessages = messagesData[selectedConversation] || [];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [currentMessages, selectedConversation]);

  const handleSendMessage = () => {
    if (!messageInput.trim()) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      text: messageInput,
      sender: 'me',
      timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      status: 'sent'
    };

    setMessagesData({
      ...messagesData,
      [selectedConversation]: [...currentMessages, newMessage]
    });

    setMessageInput('');

    // Simulate message delivery
    setTimeout(() => {
      setMessagesData(prev => ({
        ...prev,
        [selectedConversation]: prev[selectedConversation].map(msg =>
          msg.id === newMessage.id ? { ...msg, status: 'delivered' as const } : msg
        )
      }));
    }, 1000);

    // Simulate auto-reply for support
    if (currentConversation?.type === 'support') {
      setTimeout(() => {
        const autoReply: Message = {
          id: (Date.now() + 1).toString(),
          text: 'Thank you for your message. A support agent will respond shortly.',
          sender: 'other',
          timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          status: 'read'
        };
        setMessagesData(prev => ({
          ...prev,
          [selectedConversation]: [...prev[selectedConversation], autoReply]
        }));
      }, 2000);
    }
  };

  const getMessageStatusIcon = (status: string) => {
    if (status === 'sent') return <Check className="w-4 h-4" />;
    if (status === 'delivered') return <CheckCheck className="w-4 h-4" />;
    if (status === 'read') return <CheckCheck className="w-4 h-4 text-blue-500" />;
    return null;
  };

  return (
    <div className="min-h-screen bg-[#f8f9fb] text-slate-900 font-sans">
      <CustomerSidebar />
      <div className="lg:pl-64 min-h-screen flex flex-col">
        <CustomerHeader cartItemCount={3} notificationCount={7} />
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto">
        <div className="max-w-7xl mx-auto h-[calc(100vh-144px)]">
          <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/20 h-full flex overflow-hidden">
            {/* Conversations List */}
            <div className="w-full md:w-80 border-r border-gray-200 flex flex-col bg-gray-50">
              {/* Header */}
              <div className="p-6 border-b border-gray-200 bg-white">
                <h2 className="text-2xl font-bold text-gray-800">💬 Messages</h2>
                <p className="text-sm text-gray-600 mt-1">
                  {conversations.filter(c => c.unread > 0).length} unread conversations
                </p>
              </div>

              {/* Conversations */}
              <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
                {conversations.map((conv) => (
                  <div
                    key={conv.id}
                    onClick={() => setSelectedConversation(conv.id)}
                    className={`p-4 border-b border-gray-200 cursor-pointer transition-all hover:bg-white ${
                      selectedConversation === conv.id ? 'bg-white shadow-sm' : ''
                    }`}
                  >
                    <div className="flex gap-3">
                      <div className="relative">
                        <img
                          src={conv.avatar}
                          alt={conv.name}
                          className="w-12 h-12 rounded-full"
                        />
                        {conv.online && (
                          <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="font-semibold text-gray-800 truncate">{conv.name}</h3>
                          <span className="text-xs text-gray-500">{conv.timestamp}</span>
                        </div>
                        <p className="text-sm text-gray-600 truncate">{conv.lastMessage}</p>
                      </div>
                      {conv.unread > 0 && (
                        <div className="flex items-center">
                          <span className="w-6 h-6 bg-gradient-to-r from-[#7a1c44] to-[#9d174d] text-white text-xs font-bold rounded-full flex items-center justify-center">
                            {conv.unread}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col">
              {currentConversation ? (
                <>
                  {/* Chat Header */}
                  <div className="p-6 border-b border-gray-200 bg-white">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <img
                            src={currentConversation.avatar}
                            alt={currentConversation.name}
                            className="w-12 h-12 rounded-full"
                          />
                          {currentConversation.online && (
                            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                          )}
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-800">{currentConversation.name}</h3>
                          <p className="text-sm text-gray-600">
                            {currentConversation.online ? (
                              <span className="text-green-600">● Online</span>
                            ) : (
                              'Offline'
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button className="p-3 hover:bg-gray-100 rounded-xl transition-all">
                          <Phone className="w-5 h-5 text-gray-600" />
                        </button>
                        <button className="p-3 hover:bg-gray-100 rounded-xl transition-all">
                          <Video className="w-5 h-5 text-gray-600" />
                        </button>
                        <button className="p-3 hover:bg-gray-100 rounded-xl transition-all">
                          <MoreVertical className="w-5 h-5 text-gray-600" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gradient-to-br from-gray-50 to-gray-100 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
                    {currentMessages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${message.sender === 'me' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`max-w-md ${message.sender === 'me' ? 'order-2' : 'order-1'}`}>
                          <div
                            className={`px-4 py-3 rounded-2xl ${
                              message.sender === 'me'
                                ? 'bg-gradient-to-r from-[#7a1c44] to-[#9d174d] text-white rounded-br-none'
                                : 'bg-white text-gray-800 shadow-md rounded-bl-none'
                            }`}
                          >
                            {message.image && (
                              <img
                                src={message.image}
                                alt="Attachment"
                                className="rounded-xl mb-2 max-w-full"
                              />
                            )}
                            <p className="text-sm">{message.text}</p>
                          </div>
                          <div className={`flex items-center gap-2 mt-1 text-xs text-gray-500 ${
                            message.sender === 'me' ? 'justify-end' : 'justify-start'
                          }`}>
                            <span>{message.timestamp}</span>
                            {message.sender === 'me' && getMessageStatusIcon(message.status)}
                          </div>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Input Area */}
                  <div className="p-6 border-t border-gray-200 bg-white">
                    <div className="flex items-center gap-3">
                      <button className="p-3 hover:bg-gray-100 rounded-xl transition-all">
                        <Paperclip className="w-5 h-5 text-gray-600" />
                      </button>
                      <button className="p-3 hover:bg-gray-100 rounded-xl transition-all">
                        <ImageIcon className="w-5 h-5 text-gray-600" />
                      </button>
                      <input
                        type="text"
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder="Type a message..."
                        className="flex-1 px-4 py-3 bg-gray-100 rounded-full focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                      />
                      <button className="p-3 hover:bg-gray-100 rounded-xl transition-all">
                        <Smile className="w-5 h-5 text-gray-600" />
                      </button>
                      <button
                        onClick={handleSendMessage}
                        disabled={!messageInput.trim()}
                        className="p-3 bg-gradient-to-r from-[#7a1c44] to-[#9d174d] text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Send className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-6xl mb-4">💬</div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">Select a Conversation</h3>
                    <p className="text-gray-600">Choose a conversation to start messaging</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      </div>
    </div>
  );
}
