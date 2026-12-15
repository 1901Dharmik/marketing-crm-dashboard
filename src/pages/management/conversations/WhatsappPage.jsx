import React, { useState, useMemo, useEffect, useRef } from "react";
import { Search, ArrowLeft, Send, MoreVertical, Phone, Video, Info } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useNavigate, useLocation } from "react-router";
import ChatMessages from "./ChatMessages";
import ConversationList from "./ConversationList";
import EmptyChatState from "./EmptyChatState";

// Sample conversations data with messages
const initialConversations = [
  {
    id: 1,
    user_number: "+1234567890",
    name: "John Doe",
    last_message: "Thank you for your interest. How can I help?",
    last_message_time: new Date().toISOString(),
    unread_count: 2,
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=John Doe",
  },
  {
    id: 2,
    user_number: "+1234567891",
    name: "Jane Smith",
    last_message: "I'd like to know more about pricing",
    last_message_time: new Date(Date.now() - 1800000).toISOString(),
    unread_count: 0,
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Jane Smith",
  },
  {
    id: 3,
    user_number: "+1234567892",
    name: "Mike Johnson",
    last_message: "When can we schedule a demo?",
    last_message_time: new Date(Date.now() - 3600000).toISOString(),
    unread_count: 1,
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Mike Johnson",
  },
  {
    id: 4,
    user_number: "+1234567893",
    name: "Sarah Williams",
    last_message: "That sounds great!",
    last_message_time: new Date(Date.now() - 7200000).toISOString(),
    unread_count: 0,
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah Williams",
  },
  {
    id: 5,
    user_number: "+1234567894",
    name: "David Brown",
    last_message: "I'll get back to you soon",
    last_message_time: new Date(Date.now() - 86400000).toISOString(),
    unread_count: 3,
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=David Brown",
  },
  {
    id: 6,
    user_number: "+1234567894",
    name: "David Brown",
    last_message: "I'll get back to you soon",
    last_message_time: new Date(Date.now() - 86400000).toISOString(),
    unread_count: 3,
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=David Brown",
  },
  {
    id: 7,
    user_number: "+1234567894",
    name: "David Brown",
    last_message: "I'll get back to you soon",
    last_message_time: new Date(Date.now() - 86400000).toISOString(),
    unread_count: 3,
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=David Brown",
  },
  {
    id: 8,
    user_number: "+1234567894",
    name: "David Brown",
    last_message: "I'll get back to you soon",
    last_message_time: new Date(Date.now() - 86400000).toISOString(),
    unread_count: 3,
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=David Brown",
  },
  {
    id: 9,
    user_number: "+1234567894",
    name: "David Brown",
    last_message: "I'll get back to you soon",
    last_message_time: new Date(Date.now() - 86400000).toISOString(),
    unread_count: 3,
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=David Brown",
  },
  {
    id: 10,
    user_number: "+1234567894",
    name: "David Brown",
    last_message: "I'll get back to you soon",
    last_message_time: new Date(Date.now() - 86400000).toISOString(),
    unread_count: 3,
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=David Brown",
  },
  {
    id: 11,
    user_number: "+1234567894",
    name: "David Brown",
    last_message: "I'll get back to you soon",
    last_message_time: new Date(Date.now() - 86400000).toISOString(),
    unread_count: 3,
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=David Brown",
  },
  {
    id: 12,
    user_number: "+1234567894",
    name: "David Brown",
    last_message: "I'll get back to you soon",
    last_message_time: new Date(Date.now() - 86400000).toISOString(),
    unread_count: 3,
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=David Brown",
  },
  {
    id: 13,
    user_number: "+1234567894",
    name: "David Brown",
    last_message: "I'll get back to you soon",
    last_message_time: new Date(Date.now() - 86400000).toISOString(),
    unread_count: 3,
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=David Brown",
  },
];

// Sample messages for each conversation
const initialMessages = {
  1: [
    {
      id: 1,
      timestamp: new Date(Date.now() - 86400000).toISOString(),
      direction: "inbound",
      body: "Hello! I'm interested in your product.",
      sender: "John Doe",
    },
    {
      id: 2,
      timestamp: new Date(Date.now() - 86400000 + 60000).toISOString(),
      direction: "outbound",
      body: "Hi! Thank you for your interest. How can I help you today?",
      sender: "You",
    },
    {
      id: 3,
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      direction: "inbound",
      body: "I'd like to know more about the pricing and features.",
      sender: "John Doe",
    },
    {
      id: 4,
      timestamp: new Date(Date.now() - 3600000 + 60000).toISOString(),
      direction: "outbound",
      body: "Sure! Our pricing starts at $99/month. Would you like to schedule a demo?",
      sender: "You",
    },
    {
      id: 5,
      timestamp: new Date(Date.now() - 1800000).toISOString(),
      direction: "inbound",
      body: "That sounds great! When can we schedule it?",
      sender: "John Doe",
    },
    {
      id: 6,
      timestamp: new Date(Date.now() - 1800000 + 60000).toISOString(),
      direction: "outbound",
      body: "Thank you for your interest. How can I help?",
      sender: "You",
    },
  ],
  2: [
    {
      id: 1,
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      direction: "inbound",
      body: "I'd like to know more about pricing",
      sender: "Jane Smith",
    },
  ],
  3: [
    {
      id: 1,
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      direction: "inbound",
      body: "When can we schedule a demo?",
      sender: "Mike Johnson",
    },
  ],
  4: [
    {
      id: 1,
      timestamp: new Date(Date.now() - 7200000).toISOString(),
      direction: "inbound",
      body: "That sounds great!",
      sender: "Sarah Williams",
    },
  ],
  5: [
    {
      id: 1,
      timestamp: new Date(Date.now() - 86400000).toISOString(),
      direction: "inbound",
      body: "I'll get back to you soon",
      sender: "David Brown",
    },
  ],
};

const WhatsappPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchInput, setSearchInput] = useState("");
  const [selectedConversationId, setSelectedConversationId] = useState(null);
  const [conversations, setConversations] = useState(initialConversations);
  const [messages, setMessages] = useState(initialMessages);
  const [messageInput, setMessageInput] = useState("");
  const fromCampaignPerformance = location.state?.fromCampaignPerformance || false;

  // Filter conversations based on search
  const filteredConversations = useMemo(() => {
    if (!searchInput.trim()) return conversations;
    const searchLower = searchInput.toLowerCase();
    return conversations.filter(
      (conv) =>
        conv.name.toLowerCase().includes(searchLower) ||
        conv.user_number.includes(searchLower) ||
        conv.last_message.toLowerCase().includes(searchLower)
    );
  }, [conversations, searchInput]);

  // Get selected conversation
  const selectedConversation = useMemo(() => {
    return conversations.find((c) => c.id === selectedConversationId);
  }, [conversations, selectedConversationId]);

  // Get messages for selected conversation
  const currentMessages = useMemo(() => {
    return selectedConversationId ? messages[selectedConversationId] || [] : [];
  }, [messages, selectedConversationId]);

  // Handle conversation selection
  const handleSelectConversation = (id) => {
    setSelectedConversationId(id);
    // Mark conversation as read
    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === id ? { ...conv, unread_count: 0 } : conv
      )
    );
  };

  // Handle sending a message
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!messageInput.trim() || !selectedConversationId) return;

    const newMessage = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      direction: "outbound",
      body: messageInput.trim(),
      sender: "You",
    };

    // Add message to messages
    setMessages((prev) => ({
      ...prev,
      [selectedConversationId]: [
        ...(prev[selectedConversationId] || []),
        newMessage,
      ],
    }));

    // Update conversation last message
    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === selectedConversationId
          ? {
              ...conv,
              last_message: newMessage.body,
              last_message_time: newMessage.timestamp,
            }
          : conv
      )
    );

    setMessageInput("");
  };

  // Handle back button
  const handleBackToConversations = () => {
    setSelectedConversationId(null);
  };

  return (
    <div className="flex h-[calc(100vh-52px)] bg-white">
      {/* Left Sidebar - Conversation List */}
      <div
        className={`w-full lg:w-96 border-r border-gray-200 flex flex-col h-[calc(100vh-52px)] overflow-hidden ${
          selectedConversationId ? "hidden lg:flex" : "flex"
        }`}
      >
        {/* Header */}
        <Card className="rounded-none border-0 border-b py-0 shrink-0">
          <div className="p-4 space-y-4">
            <h2 className="text-lg font-semibold text-[#039855]">
              Conversations
            </h2>

            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 pointer-events-none" />
              <Input
                type="text"
                placeholder="Search conversations..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="pl-9 h-9 rounded-full border-gray-300 focus:ring-2 focus:ring-[#039855] focus:border-transparent"
              />
            </div>
          </div>
        </Card>

        {/* Conversation List */}
        <div className="flex-1 min-h-0 overflow-hidden">
          <ConversationList
            conversations={filteredConversations}
            selectedConversationId={selectedConversationId}
            onSelectConversation={handleSelectConversation}
          />
        </div>
      </div>

      {/* Right Pane - Chat Area */}
      <div
        className={`flex-1 h-[calc(100vh-52px)] overflow-hidden flex flex-col bg-[#f9fafb] ${
          selectedConversationId
            ? "bg-[url('/WhatsappChatBgImage.svg')] bg-repeat bg-auto flex"
            : "hidden lg:flex"
        }`}
      >
        {selectedConversationId && selectedConversation ? (
          <div className="flex flex-col h-full">
            {/* Chat Header */}
            <Card className="rounded-none border-0 border-b bg-white shadow-sm shrink-0 py-0">
              <div className="px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  {/* Back button for mobile */}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleBackToConversations}
                    className="lg:hidden shrink-0"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </Button>

                  {/* Avatar */}
                  <Avatar className="h-10 w-10 shrink-0">
                    <AvatarImage src={selectedConversation.avatar} />
                    <AvatarFallback className="bg-[#039855] text-white">
                      {selectedConversation.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>

                  {/* Name and Phone */}
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-sm font-medium text-gray-900 truncate">
                      {selectedConversation.name}
                    </span>
                    <span className="text-xs text-gray-500 truncate">
                      {selectedConversation.user_number}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 shrink-0">
                  <Button variant="ghost" size="icon" className="h-9 w-9">
                    <Phone className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-9 w-9">
                    <Video className="h-4 w-4" />
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-9 w-9">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>
                        <Info className="h-4 w-4 mr-2" />
                        View Contact Info
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => {
                          navigate(
                            fromCampaignPerformance
                              ? "/campaign-performance"
                              : "/campaign-dashboard"
                          );
                        }}
                      >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back to {fromCampaignPerformance ? "Campaigns" : "Dashboard"}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </Card>

            {/* Messages Area */}
            <div className="flex-1 overflow-hidden min-h-0">
              <ChatMessages messages={currentMessages} />
            </div>

            {/* Message Input Area */}
            <Card className="rounded-none border-0 border-t bg-white shadow-sm py-2 shrink-0">
              <form onSubmit={handleSendMessage} className="px-4">
                <div className="flex items-center gap-2">
                  <Input
                    type="text"
                    placeholder="Type a message..."
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    className="flex-1 rounded-full border-gray-300 focus:ring-2 focus:ring-[#039855] h-10"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage(e);
                      }
                    }}
                  />
                  <Button
                    type="submit"
                    size="icon"
                    disabled={!messageInput.trim()}
                    className="rounded-full bg-[#039855] hover:bg-[#039855]/90 h-10 w-10 shrink-0 disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        ) : (
          <EmptyChatState />
        )}
      </div>
    </div>
  );
};

export default WhatsappPage;
