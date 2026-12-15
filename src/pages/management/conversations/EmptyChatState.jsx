import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { MessageCircle, ArrowRight, Send, Users } from "lucide-react";

const EmptyChatState = () => {
  return (
    <div className="h-full flex items-center justify-center bg-gradient-to-br from-gray-50 via-white to-gray-50">
      <Card className="max-w-md w-full mx-4 border-0 bg-white/80 backdrop-blur-sm">
        <CardContent className="p-8 text-center">
          {/* Icon */}
          <div className="mb-6 flex justify-center">
            <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[#039855]/10 to-[#039855]/5 flex items-center justify-center">
              <MessageCircle className="h-10 w-10 text-[#039855]" />
            </div>
          </div>

          {/* Title */}
          <h2 className="text-xl font-semibold text-gray-900 mb-3">
            Select a Conversation to Get Started
          </h2>

          {/* Description */}
          <p className="text-sm text-gray-500 leading-relaxed mb-6">
            Choose a conversation from the list to view messages and start
            chatting with your contacts. You&apos;ll be able to see the full
            chat history and send responses here.
          </p>

          {/* Feature List */}
          <div className="space-y-3 text-left">
            <div className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
              <div className="h-6 w-6 rounded-full bg-[#039855]/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <MessageCircle className="h-3.5 w-3.5 text-[#039855]" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">
                  View Message History
                </p>
                <p className="text-xs text-gray-500">
                  Access complete conversation threads
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
              <div className="h-6 w-6 rounded-full bg-[#039855]/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Send className="h-3.5 w-3.5 text-[#039855]" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Send Responses
                </p>
                <p className="text-xs text-gray-500">
                  Reply to customer inquiries instantly
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
              <div className="h-6 w-6 rounded-full bg-[#039855]/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Users className="h-3.5 w-3.5 text-[#039855]" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Manage Conversations
                </p>
                <p className="text-xs text-gray-500">
                  Keep track of all your customer interactions
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EmptyChatState;
