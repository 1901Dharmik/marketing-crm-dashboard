import React, { useEffect, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { CheckCheck, Check } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

const ChatMessages = ({ messages = [] }) => {
  const bottomRef = useRef(null);
  const scrollAreaRef = useRef(null);

  const formatChatDate = (dateStr) => {
    const date = new Date(dateStr);
    const today = new Date();
    const isToday = date.toDateString() === today.toDateString();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    const isYesterday = date.toDateString() === yesterday.toDateString();

    if (isToday) return "Today";
    if (isYesterday) return "Yesterday";
    return date.toLocaleDateString("en-US", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (dateStr) => {
    return new Date(dateStr).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getDateOnly = (timestamp) => new Date(timestamp).toDateString();

  // Sort messages by timestamp
  const sortedMessages = [...messages].sort(
    (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
  );

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [sortedMessages.length]);

  if (sortedMessages.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <p className="text-sm text-gray-500">No messages yet</p>
          <p className="text-xs text-gray-400 mt-1">
            Start the conversation by sending a message
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full whatsapp_bg">
      <ScrollArea className="h-full w-full ">
        <div className="p-4 space-y-4">
          {sortedMessages.map((message, index) => {
          const isInbound = message.direction === "inbound";
          const currentDate = getDateOnly(message.timestamp);
          const prevDate =
            index > 0 ? getDateOnly(sortedMessages[index - 1].timestamp) : null;
          const showDateSeparator = currentDate !== prevDate;

          return (
            <div key={message.id}>
              {/* Date Separator */}
              {showDateSeparator && (
                <div className="flex justify-center my-4">
                  <Badge
                    variant="secondary"
                    className="text-xs px-3 py-1 bg-gray-100 text-gray-600"
                  >
                    {formatChatDate(message.timestamp)}
                  </Badge>
                </div>
              )}

              {/* Message Bubble */}
              <div
                className={cn(
                  "flex items-start gap-2",
                  isInbound ? "justify-start" : "justify-end"
                )}
              >
                {isInbound && (
                  <Avatar className="h-8 w-8 shrink-0">
                    <AvatarImage
                      src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${message.sender}`}
                    />
                    <AvatarFallback className="bg-gray-200 text-gray-600">
                      {message.sender.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                )}

                <div
                  className={cn(
                    "flex flex-col max-w-[75%] sm:max-w-[70%]",
                    isInbound ? "items-start" : "items-end"
                  )}
                >
                  <Card
                    className={cn(
                      "px-4 py-2 shadow-sm",
                      isInbound
                        ? "bg-white border-gray-200 rounded-tl-none"
                        : "bg-[#e2ffdb] text-black border-transparent rounded-tr-none"
                    )}
                  >
                    <p className="text-sm leading-relaxed wrap-break-word">
                      {message.body}
                    </p>
                  </Card>
                  <div
                    className={cn(
                      "flex items-center gap-1 mt-1 px-1",
                      isInbound ? "justify-start" : "justify-end"
                    )}
                  >
                    <span
                      className={cn(
                        "text-xs",
                        isInbound ? "text-gray-500" : "text-gray-400"
                      )}
                    >
                      {formatTime(message.timestamp)}
                    </span>
                    {!isInbound && (
                      <CheckCheck className="h-3 w-3 text-gray-400" />
                    )}
                  </div>
                </div>

                {!isInbound && (
                  <Avatar className="h-8 w-8 shrink-0">
                    <AvatarImage src="https://api.dicebear.com/7.x/avataaars/svg?seed=You" />
                    <AvatarFallback className="bg-[#039855] text-white">
                      Y
                    </AvatarFallback>
                  </Avatar>
                )}
              </div>
            </div>
          );
        })}
          <div ref={bottomRef} />
        </div>
      </ScrollArea>
    </div>
  );
};

export default ChatMessages;
