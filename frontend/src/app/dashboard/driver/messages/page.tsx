"use client";
import DriverShell from '@/components/dashboard/DriverShell';

import { useState } from "react";
import { ArrowLeft, Send, MessageCircle, Search } from "lucide-react";
import Link from "next/link";

interface Message {
  id: string;
  sender: "user" | "customer" | "support";
  text: string;
  timestamp: string;
  avatar?: string;
}

interface Conversation {
  id: string;
  name: string;
  type: "customer" | "support";
  lastMessage: string;
  timestamp: string;
  unread: number;
  avatar: string;
}

export default function MessagesPage() {
  const [selectedConversation, setSelectedConversation] = useState<string>("1");
  const [messageText, setMessageText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const conversations: Conversation[] = [
    {
      id: "1",
      name: "John Doe - ORD-001234",
      type: "customer",
      lastMessage: "Thank you for the quick delivery!",
      timestamp: "2 mins ago",
      unread: 0,
      avatar: "👤",
    },
    {
      id: "2",
      name: "Sarah Johnson - ORD-001233",
      type: "customer",
      lastMessage: "Still waiting for delivery...",
      timestamp: "15 mins ago",
      unread: 1,
      avatar: "👤",
    },
    {
      id: "3",
      name: "Support Team",
      type: "support",
      lastMessage: "Your payout has been processed",
      timestamp: "1 hour ago",
      unread: 0,
      avatar: "🛟",
    },
    {
      id: "4",
      name: "Mike Wilson - ORD-001231",
      type: "customer",
      lastMessage: "Can you deliver by 6 PM?",
      timestamp: "3 hours ago",
      unread: 0,
      avatar: "👤",
    },
  ];

  const messages: Record<string, Message[]> = {
    "1": [
      {
        id: "1",
        sender: "customer",
        text: "Hi, where are you?",
        timestamp: "3:45 PM",
      },
      {
        id: "2",
        sender: "user",
        text: "Im 5 minutes away! Traffic is a bit heavy",
        timestamp: "3:46 PM",
      },
      {
        id: "3",
        sender: "customer",
        text: "Great, thank you!",
        timestamp: "3:47 PM",
      },
      {
        id: "4",
        sender: "user",
        text: "Just arrived! Coming to your door now",
        timestamp: "3:50 PM",
      },
      {
        id: "5",
        sender: "customer",
        text: "Thank you for the quick delivery!",
        timestamp: "3:52 PM",
      },
    ],
    "2": [
      {
        id: "1",
        sender: "customer",
        text: "Hi, when will my order arrive?",
        timestamp: "2:30 PM",
      },
      {
        id: "2",
        sender: "user",
        text: "Your order is on the way. ETA 15 minutes",
        timestamp: "2:32 PM",
      },
      {
        id: "3",
        sender: "customer",
        text: "Still waiting for delivery...",
        timestamp: "2:50 PM",
      },
    ],
    "3": [
      {
        id: "1",
        sender: "support",
        text: "Hello! Your payout request has been approved",
        timestamp: "12:00 PM",
      },
      { id: "2", sender: "user", text: "Thank you!", timestamp: "12:05 PM" },
      {
        id: "3",
        sender: "support",
        text: "Your payout has been processed",
        timestamp: "1:00 PM",
      },
    ],
    "4": [
      {
        id: "1",
        sender: "customer",
        text: "Can you deliver by 6 PM?",
        timestamp: "12:30 PM",
      },
    ],
  };

  const currentConversation = conversations.find(
    (c) => c.id === selectedConversation,
  );
  const currentMessages = messages[selectedConversation] || [];
  const filteredConversations = conversations.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleSendMessage = () => {
    if (messageText.trim()) {
      setMessageText("");
      // Add message to conversation
    }
  };

  return (
    <DriverShell breadcrumb="Messages">
      {/* Header */}
      <Link
        href="/dashboard/driver"
        className="inline-flex items-center gap-2 text-[#7a1c44] hover:text-[#611435] mb-6"
      >
        <ArrowLeft size={20} />
        Back
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[calc(100vh-150px)]">
        {/* Conversations List */}
        <div className="bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-4 lg:col-span-1 flex flex-col">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Messages</h2>

          {/* Search */}
          <div className="relative mb-4">
            <Search
              size={18}
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-100 border border-slate-600 text-white rounded-lg focus:outline-none focus:border-blue-500 text-sm"
            />
          </div>

          {/* Conversations */}
          <div className="flex-1 overflow-y-auto space-y-2">
            {filteredConversations.map((conversation) => (
              <button
                key={conversation.id}
                onClick={() => setSelectedConversation(conversation.id)}
                className={`w-full text-left p-4 rounded-lg transition ${selectedConversation === conversation.id ? "bg-[#7a1c44]/30 border border-blue-500" : "hover:bg-slate-100/30 border border-transparent"}`}
              >
                <div className="flex items-start gap-3">
                  <div className="text-2xl">{conversation.avatar}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-semibold text-slate-900 truncate">
                        {conversation.name}
                      </p>
                      {conversation.unread > 0 && (
                        <span className="bg-red-600 text-white text-xs px-2 py-1 rounded-full">
                          {conversation.unread}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-400 truncate">
                      {conversation.lastMessage}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {conversation.timestamp}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        {currentConversation ? (
          <div className="lg:col-span-2 bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-4 flex flex-col">
            {/* Header */}
            <div className="border-b border-slate-200 pb-4 mb-4">
              <p className="font-semibold text-slate-900 flex items-center gap-2">
                <span className="text-2xl">{currentConversation.avatar}</span>
                {currentConversation.name}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                {currentConversation.type === "customer"
                  ? "Customer"
                  : "Support"}
              </p>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto mb-4 space-y-4">
              {currentMessages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-xs px-4 py-2 rounded-lg ${
                      message.sender === "user"
                        ? "bg-[#7a1c44] text-white rounded-br-none"
                        : "bg-slate-100 text-gray-200 rounded-bl-none"
                    }`}
                  >
                    <p className="text-sm">{message.text}</p>
                    <p
                      className={`text-xs mt-1 ${message.sender === "user" ? "text-blue-200" : "text-gray-400"}`}
                    >
                      {message.timestamp}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Input */}
            <div className="flex gap-2">
              <input
                type="text"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                placeholder="Type a message..."
                className="flex-1 bg-slate-100 border border-slate-600 text-white px-4 py-3 rounded-lg focus:outline-none focus:border-blue-500"
              />
              <button
                onClick={handleSendMessage}
                className="bg-[#7a1c44] hover:bg-blue-700 text-white px-4 py-3 rounded-lg transition"
              >
                <Send size={20} />
              </button>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-2 bg-slate-50 backdrop-blur border border-slate-200 rounded-lg p-4 flex items-center justify-center">
            <div className="text-center">
              <MessageCircle size={48} className="mx-auto text-gray-400 mb-4" />
              <p className="text-gray-400">
                Select a conversation to start messaging
              </p>
            </div>
          </div>
        )}
      </div>
    </DriverShell>
  );
}