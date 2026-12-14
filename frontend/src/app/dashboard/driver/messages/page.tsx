'use client';

import { useState } from 'react';
import { Send, Search, Phone, MoreVertical, Image, Paperclip, Smile } from 'lucide-react';

export default function DriverMessagesPage() {
  const [selectedChat, setSelectedChat] = useState(1);
  const [message, setMessage] = useState('');

  const conversations = [
    {
      id: 1,
      name: 'Sarah Johnson',
      type: 'Customer',
      lastMessage: 'Thanks for the quick delivery!',
      time: '2:45 PM',
      unread: 0,
      avatar: 'SJ',
      online: true
    },
    {
      id: 2,
      name: 'Pizza Palace',
      type: 'Restaurant',
      lastMessage: 'Order is ready for pickup',
      time: '2:30 PM',
      unread: 2,
      avatar: 'PP',
      online: true
    },
    {
      id: 3,
      name: 'Support Team',
      type: 'Support',
      lastMessage: 'How can we help you today?',
      time: '1:15 PM',
      unread: 0,
      avatar: 'ST',
      online: true
    },
    {
      id: 4,
      name: 'Michael Chen',
      type: 'Customer',
      lastMessage: 'Please leave at the door',
      time: 'Yesterday',
      unread: 0,
      avatar: 'MC',
      online: false
    }
  ];

  const messages = {
    1: [
      { id: 1, sender: 'other', text: 'Hi! Could you please add extra sauce?', time: '2:30 PM' },
      { id: 2, sender: 'me', text: 'Sure! I will let the restaurant know.', time: '2:32 PM' },
      { id: 3, sender: 'other', text: 'Perfect, thank you!', time: '2:33 PM' },
      { id: 4, sender: 'me', text: 'I am on my way with your order now!', time: '2:40 PM' },
      { id: 5, sender: 'other', text: 'Thanks for the quick delivery!', time: '2:45 PM' }
    ],
    2: [
      { id: 1, sender: 'other', text: 'Order #1156 is ready for pickup', time: '2:25 PM' },
      { id: 2, sender: 'me', text: 'On my way!', time: '2:26 PM' },
      { id: 3, sender: 'other', text: 'Order is ready for pickup', time: '2:30 PM' }
    ],
    3: [
      { id: 1, sender: 'other', text: 'Hello! How can we help you today?', time: '1:15 PM' },
      { id: 2, sender: 'me', text: 'I have a question about my earnings', time: '1:16 PM' },
      { id: 3, sender: 'other', text: 'I would be happy to help! What is your question?', time: '1:17 PM' }
    ],
    4: [
      { id: 1, sender: 'other', text: 'Please leave at the door', time: 'Yesterday' }
    ]
  };

  const currentChat = conversations.find(c => c.id === selectedChat);
  const currentMessages = messages[selectedChat as keyof typeof messages] || [];

  const handleSendMessage = () => {
    if (message.trim()) {
      // Handle sending message
      setMessage('');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Messages</h1>
          <p className="text-gray-600">Chat with customers, restaurants, and support</p>
        </div>

        {/* Chat Container */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden" style={{ height: 'calc(100vh - 240px)' }}>
          <div className="flex h-full">
            {/* Conversations List */}
            <div className="w-80 border-r border-gray-200 flex flex-col">
              {/* Search */}
              <div className="p-4 border-b border-gray-200">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search conversations..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Conversation List */}
              <div className="flex-1 overflow-y-auto">
                {conversations.map((conv) => (
                  <div
                    key={conv.id}
                    onClick={() => setSelectedChat(conv.id)}
                    className={`p-4 cursor-pointer transition-colors border-b border-gray-100 ${
                      selectedChat === conv.id
                        ? 'bg-gradient-to-r from-emerald-50 to-teal-50'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className="relative">
                        <div className="bg-gradient-to-br from-emerald-600 to-teal-600 rounded-full w-12 h-12 flex items-center justify-center text-white font-bold">
                          {conv.avatar}
                        </div>
                        {conv.online && (
                          <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <div className="font-semibold text-gray-900 truncate">{conv.name}</div>
                          <div className="text-xs text-gray-500">{conv.time}</div>
                        </div>
                        <div className="text-sm text-gray-600 truncate">{conv.lastMessage}</div>
                        <div className="text-xs text-emerald-600 mt-1">{conv.type}</div>
                      </div>
                      {conv.unread > 0 && (
                        <div className="bg-emerald-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                          {conv.unread}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col">
              {/* Chat Header */}
              {currentChat && (
                <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-emerald-50 to-teal-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="relative">
                        <div className="bg-gradient-to-br from-emerald-600 to-teal-600 rounded-full w-12 h-12 flex items-center justify-center text-white font-bold">
                          {currentChat.avatar}
                        </div>
                        {currentChat.online && (
                          <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                        )}
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900">{currentChat.name}</div>
                        <div className="text-sm text-emerald-600">{currentChat.type}</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button className="p-2 hover:bg-emerald-100 rounded-lg transition-colors">
                        <Phone className="w-5 h-5 text-emerald-600" />
                      </button>
                      <button className="p-2 hover:bg-emerald-100 rounded-lg transition-colors">
                        <MoreVertical className="w-5 h-5 text-gray-600" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gradient-to-br from-gray-50 to-white">
                {currentMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${
                        msg.sender === 'me'
                          ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white'
                          : 'bg-white text-gray-900 shadow-md'
                      }`}
                    >
                      <div className="text-sm">{msg.text}</div>
                      <div
                        className={`text-xs mt-1 ${
                          msg.sender === 'me' ? 'text-emerald-100' : 'text-gray-500'
                        }`}
                      >
                        {msg.time}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Message Input */}
              <div className="p-4 border-t border-gray-200 bg-white">
                <div className="flex items-center space-x-3">
                  <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <Image className="w-5 h-5 text-gray-600" />
                  </button>
                  <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <Paperclip className="w-5 h-5 text-gray-600" />
                  </button>
                  <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                  <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <Smile className="w-5 h-5 text-gray-600" />
                  </button>
                  <button
                    onClick={handleSendMessage}
                    className="p-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl hover:shadow-lg transition-all"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
