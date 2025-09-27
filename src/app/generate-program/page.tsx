"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Send, Bot, User, Loader2 } from "lucide-react";

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const GenerateProgramPage = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [chatStarted, setChatStarted] = useState(false);
  const [programGenerated, setProgramGenerated] = useState(false);

  const { user, isLoaded } = useUser();
  const router = useRouter();

  // Debug user info
  useEffect(() => {
    if (isLoaded && user) {
      console.log("👤 User loaded:", {
        id: user.id,
        firstName: user.firstName,
        fullName: user.fullName,
        imageUrl: user.imageUrl,
        hasImage: !!user.imageUrl,
        hasProfileImage: !!user.hasImage,
        emailAddress: user.primaryEmailAddress?.emailAddress
      });
      
      // Also check if the image URL is accessible
      if (user.imageUrl) {
        console.log("🖼️ Profile image URL:", user.imageUrl);
      } else {
        console.log("❌ No profile image URL found");
      }
    } else if (isLoaded && !user) {
      console.log("❌ User not loaded or not authenticated");
    }
  }, [isLoaded, user]);

  const messageContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll messages
  useEffect(() => {
    if (messageContainerRef.current) {
      messageContainerRef.current.scrollTop = messageContainerRef.current.scrollHeight;
    }
  }, [messages]);

  // Start chat with welcome message
  const startChat = () => {
    setChatStarted(true);
    const welcomeMessage: Message = {
      role: 'assistant',
      content: `Hi ${user?.firstName || 'there'}! 👋 I'm your personal AI fitness guru. I'm here to create a personalized workout and diet plan just for you! 

To get started, could you tell me:
• What's your main fitness goal? (weight loss, muscle gain, general fitness)
• How many days per week can you work out?
• Do you have any injuries or physical limitations?

Let's build your perfect fitness program together! 💪`
    };
    setMessages([welcomeMessage]);
    setTimeout(() => inputRef.current?.focus(), 500);
  };

  // Send message to AI
  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      content: inputMessage
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: inputMessage,
          conversationHistory: messages,
        }),
      });

      const data = await response.json();

      if (data.success) {
        const aiMessage: Message = {
          role: 'assistant',
          content: data.response
        };
        setMessages(prev => [...prev, aiMessage]);

        // Check if AI suggests generating a program
        if (data.response.toLowerCase().includes('generate') || 
            data.response.toLowerCase().includes('create your plan') ||
            data.response.toLowerCase().includes('ready to build')) {
          // Show generate program button after AI response
          setTimeout(() => setProgramGenerated(false), 1000);
        }
      }
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        role: 'assistant',
        content: "Sorry, I encountered an error. Please try again!"
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Generate fitness program
  const generateProgram = async () => {
    setIsLoading(true);
    
    try {
      const userResponses = messages
        .filter(msg => msg.role === 'user')
        .map(msg => msg.content);

      const response = await fetch('/api/generate-program', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user?.id,
          userResponses,
        }),
      });

      const data = await response.json();

      if (data.success) {
        const successMessage: Message = {
          role: 'assistant',
          content: "🎉 Perfect! I've created your personalized fitness program based on our conversation. You can view your complete workout plan and diet recommendations in your profile. Redirecting you there now..."
        };
        setMessages(prev => [...prev, successMessage]);
        setProgramGenerated(true);
        
        setTimeout(() => {
          router.push("/profile");
        }, 3000);
      } else {
        throw new Error(data.error);
      }
    } catch (error) {
      console.error('Error generating program:', error);
      const errorMessage: Message = {
        role: 'assistant',
        content: "I encountered an error while generating your program. Please try again or contact support."
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Enter key
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex flex-col min-h-screen text-foreground overflow-hidden pb-6 pt-24">
      <div className="container mx-auto px-4 h-full max-w-4xl">
        {/* Title */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold font-mono">
            <span>Meet Your </span>
            <span className="text-primary uppercase">AI Fitness Guru</span>
          </h1>
          <p className="text-muted-foreground mt-2">
            Chat with your personal AI trainer to create your customized workout and nutrition plan
          </p>
        </div>

        {!chatStarted ? (
          /* WELCOME SCREEN */
          <div className="flex flex-col items-center justify-center space-y-8">
            {/* User Profile Section */}
            {user && (
              <div className="text-center mb-4">
                <div className="relative w-16 h-16 mx-auto mb-3">
                  {user.imageUrl ? (
                    <img 
                      src={user.imageUrl} 
                      alt={user.fullName || 'Your Profile'} 
                      className="w-full h-full object-cover rounded-full border-2 border-primary/20"
                    />
                  ) : (
                    <div className="w-full h-full rounded-full bg-gradient-to-br from-primary/30 to-secondary/30 flex items-center justify-center border-2 border-primary/20">
                      <span className="text-lg font-bold text-primary">
                        {user.firstName?.charAt(0) || user.fullName?.charAt(0) || 'U'}
                      </span>
                    </div>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  Welcome back, {user.firstName || user.fullName || 'User'}!
                </p>
              </div>
            )}

            <Card className="bg-card/90 backdrop-blur-sm border border-border overflow-hidden p-8 text-center max-w-md">
              <div className="mb-6">
                <div className="relative size-24 mx-auto mb-4">
                  <div className="relative w-full h-full rounded-full bg-card flex items-center justify-center border border-border overflow-hidden">
                    <img 
                      src="/ai-avatar.png" 
                      alt="AI Fitness Guru" 
                      className="w-full h-full object-cover rounded-full"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-primary/10 to-transparent rounded-full"></div>
                  </div>
                </div>
                <h2 className="text-xl font-bold text-foreground">AI Fitness Guru</h2>
                <p className="text-sm text-muted-foreground mt-2">
                  Ready to create your personalized fitness and diet plan
                </p>
              </div>
              
              <Button 
                onClick={startChat}
                className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3"
              >
                Start Conversation
              </Button>
            </Card>
          </div>
        ) : (
          /* CHAT INTERFACE */
          <div className="flex flex-col h-[600px]">
            {/* Messages */}
            <div
              ref={messageContainerRef}
              className="flex-1 bg-card/90 backdrop-blur-sm border border-border rounded-t-xl p-4 overflow-y-auto space-y-4"
            >
              {messages.map((msg, index) => (
                <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`flex items-start gap-3 max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center overflow-hidden ${
                      msg.role === 'user' 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-secondary text-secondary-foreground'
                    }`}>
                      {msg.role === 'user' ? (
                        user?.imageUrl ? (
                          <img 
                            src={user.imageUrl} 
                            alt={user.fullName || 'User'} 
                            className="w-full h-full object-cover rounded-full"
                          />
                        ) : (
                          <span className="text-xs font-bold">
                            {user?.firstName?.charAt(0) || user?.fullName?.charAt(0) || 'U'}
                          </span>
                        )
                      ) : (
                        <img 
                          src="/ai-avatar.png" 
                          alt="AI Coach" 
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className={`rounded-lg p-3 ${
                      msg.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-foreground'
                    }`}>
                      <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  </div>
                </div>
              ))}
              
              {isLoading && (
                <div className="flex justify-start">
                  <div className="flex items-start gap-3 max-w-[80%]">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center bg-secondary text-secondary-foreground overflow-hidden">
                      <img 
                        src="/ai-avatar.png" 
                        alt="AI Coach" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="rounded-lg p-3 bg-muted text-foreground">
                      <div className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-sm">AI is thinking...</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input Area */}
            <div className="bg-card/90 backdrop-blur-sm border border-t-0 border-border rounded-b-xl p-4">
              {!programGenerated && (
                <div className="flex items-center gap-2">
                  <input
                    ref={inputRef}
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type your message here..."
                    className="flex-1 bg-background border border-border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    disabled={isLoading}
                  />
                  <Button
                    onClick={sendMessage}
                    disabled={!inputMessage.trim() || isLoading}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2"
                  >
                    <Send size={16} />
                  </Button>
                </div>
              )}
              
              {messages.length >= 6 && !programGenerated && (
                <div className="mt-4 text-center">
                  <Button
                    onClick={generateProgram}
                    disabled={isLoading}
                    className="bg-green-600 hover:bg-green-700 text-white px-8 py-3"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Generating Program...
                      </>
                    ) : (
                      'Generate My Fitness Program'
                    )}
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
export default GenerateProgramPage;
