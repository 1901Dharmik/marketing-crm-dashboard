import React, { useMemo } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const ConversationList = ({
  conversations = [],
  selectedConversationId = null,
  onSelectConversation,
}) => {
  const formatTime = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / 60000);

    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440)
      return `${Math.floor(diffInMinutes / 60)}h ago`;
    if (diffInMinutes < 10080) {
      const days = Math.floor(diffInMinutes / 1440);
      return `${days}d ago`;
    }
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const formatPhoneNumber = (phone) => {
    // Format: +1 (234) 567-890
    const cleaned = phone.replace(/\D/g, "");
    if (cleaned.length === 11 && cleaned.startsWith("1")) {
      return `+${cleaned[0]} (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7)}`;
    }
    if (cleaned.length === 10) {
      return `+1 (${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
    }
    return phone;
  };

  // Sort conversations by last message time (most recent first)
  const sortedConversations = useMemo(() => {
    return [...conversations].sort((a, b) => {
      return (
        new Date(b.last_message_time) - new Date(a.last_message_time)
      );
    });
  }, [conversations]);

  return (
    <ScrollArea className="h-full w-full">
      {sortedConversations.length > 0 ? (
        <div className="divide-y divide-gray-100">
          {sortedConversations.map((conversation) => {
            const isSelected = selectedConversationId === conversation.id;

            return (
              <div
                key={conversation.id}
                onClick={() => onSelectConversation?.(conversation.id)}
                className={cn(
                  "px-4 py-3 cursor-pointer transition-colors",
                  isSelected
                    ? "bg-[#039855]/5 border-l-2 border-l-[#039855]"
                    : "hover:bg-gray-50"
                )}
              >
                <div className="flex items-center gap-3">
                  {/* Avatar */}
                  <div className="relative flex-shrink-0">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={conversation.avatar} />
                      <AvatarFallback className="bg-[#039855] text-white text-sm font-medium">
                        {conversation.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    {conversation.unread_count > 0 && (
                      <div className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-[#039855] flex items-center justify-center border-2 border-white">
                        <span className="text-xs text-white font-semibold">
                          {conversation.unread_count > 9 ? "9+" : conversation.unread_count}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3
                        className={cn(
                          "text-sm font-medium truncate",
                          isSelected ? "text-[#039855]" : "text-gray-900",
                          conversation.unread_count > 0 && "font-semibold"
                        )}
                      >
                        {conversation.name}
                      </h3>
                      <span className="text-xs text-gray-500 ml-2 flex-shrink-0">
                        {formatTime(conversation.last_message_time)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <p
                        className={cn(
                          "text-xs truncate flex-1",
                          conversation.unread_count > 0
                            ? "text-gray-900 font-medium"
                            : "text-gray-500"
                        )}
                      >
                        {conversation.last_message}
                      </p>
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5 truncate">
                      {formatPhoneNumber(conversation.user_number)}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-full p-8 text-center min-h-[400px]">
          <MessageCircle className="h-12 w-12 text-gray-300 mb-4" />
          <p className="text-sm font-medium text-gray-500 mb-1">
            No conversations found
          </p>
          <p className="text-xs text-gray-400">
            Start a new conversation to see it here
          </p>
        </div>
      )}
    </ScrollArea>
  );
};

export default ConversationList;
