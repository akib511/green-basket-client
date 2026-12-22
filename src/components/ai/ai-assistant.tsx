
"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  MessageCircle,
  X,
  Send,
  Sparkles,
  ShoppingBasket,
  Bot,
  User,
  Paperclip,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { showToast } from "@/lib/toast";
import { normalizeRole } from "@/lib/auth-utils";
import {
  sendAIChatMessage,
  sendAIShoppingMessage,
  type AIMessage,
  type AIProduct,
} from "@/lib/ai-api";

type ChatMode = "chat" | "shopping";

type ChatMessage = {
  role: "user" | "model";
  text: string;
};

export default function AIAssistant() {
  const { data: session, isPending } = authClient.useSession();

  const user = session?.user as
    | { role?: string | null }
    | undefined;

  const role = normalizeRole(user?.role);

  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<ChatMode>("chat");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [products, setProducts] = useState<AIProduct[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, isLoading]);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen, mode]);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  if (isPending || !session || role !== "customer") {
    return null;
  }

  const handleModeChange = (nextMode: ChatMode) => {
    if (mode === nextMode) return;

    setMode(nextMode);
    setMessages([]);
    setProducts([]);
    setError("");
    setInput("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const message = input.trim();

    if (!message || isLoading) return;

    const previousMessages = messages;

    setMessages((current) => [
      ...current,
      { role: "user", text: message },
      { role: "model", text: "" },
    ]);

    setInput("");
    setError("");
    setProducts([]);
    setIsLoading(true);

    const history: AIMessage[] = previousMessages.slice(-10).map((item) => ({
      role: item.role,
      text: item.text,
    }));

    const handleChunk = (chunk: string) => {
      setMessages((current) =>
        current.map((item, index) =>
          index === current.length - 1 && item.role === "model"
            ? { ...item, text: item.text + chunk }
            : item,
        ),
      );
    };

    const handleProducts = (nextProducts: AIProduct[]) => {
      setProducts(nextProducts);
    };

    try {
      const result =
        mode === "chat"
          ? await sendAIChatMessage(message, history, {
              onChunk: handleChunk,
            })
          : await sendAIShoppingMessage(message, history, {
              onChunk: handleChunk,
              onProducts: handleProducts,
            });

      if (!result.success || !result.data) {
        throw new Error(result.message || "AI response failed");
      }

      setMessages((current) =>
        current.map((item, index) =>
          index === current.length - 1 && item.role === "model"
            ? { ...item, text: result.data!.answer }
            : item,
        ),
      );

      if (mode === "shopping" && "products" in result.data) {
        const shoppingData = result.data as { products?: AIProduct[] };
        setProducts(shoppingData.products || []);
      }
    } catch (requestError) {
      setMessages((current) =>
        current.filter(
          (item, index) =>
            !(index === current.length - 1 &&
              item.role === "model" &&
              !item.text),
        ),
      );

      const messageText =
        requestError instanceof Error
          ? requestError.message
          : "Something went wrong. Please try again.";
      setError(messageText);
      showToast.error("Assistant unavailable", messageText);
    } finally {
      setIsLoading(false);
    }
  };

  const formatAnswer = (text: string) => {
    return text.split("\n").map((line, index) => (
      <p key={`${index}-${line}`} className="min-h-1">
        {line.replace(/\*\*/g, "").replace(/\*/g, "")}
      </p>
    ));
  };

  return (
    <>
      {/* Chat Window */}
      {isOpen && (
        <div
          className="
            fixed inset-0 z-[200]
            flex h-[100dvh] w-full flex-col overflow-hidden
            rounded-none border-0
            bg-[#5c5c54]
            shadow-none

            md:inset-auto md:bottom-5 md:right-5
            md:h-[min(650px,calc(100dvh-110px))]
            md:w-[min(390px,calc(100vw-32px))]
            md:rounded-3xl
            md:border md:border-[#4a4a42]
            md:shadow-2xl md:shadow-black/40
          "
        >
          {/* Header */}
          <div className="flex shrink-0 items-center justify-between bg-[#3f3f38] px-4 py-4 pt-[max(1rem,env(safe-area-inset-top))] md:pt-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f5e663] text-[#2b2b26] shadow-sm">
                <Bot size={22} />
              </div>

              <div>
                <h3 className="font-bold text-white">
                  GreenBasket— AI Assistant
                </h3>
                <p className="text-xs text-gray-300">
                  Your smart grocery assistant
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close AI assistant"
              className="rounded-full p-2 text-gray-200 transition hover:bg-white/10"
            >
              <X size={23} />
            </button>
          </div>

          {/* Mode Switch */}
          <div className="grid shrink-0 grid-cols-2 gap-2 border-b border-[#4a4a42] bg-[#4a4a42] p-3">
            <button
              type="button"
              onClick={() => handleModeChange("chat")}
              className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                mode === "chat"
                  ? "bg-[#f5e663] text-[#2b2b26] shadow-md"
                  : "border border-white/20 bg-white/10 text-gray-200 hover:bg-white/20"
              }`}
            >
              <Bot size={17} />
              Grocery Chat
            </button>

            <button
              type="button"
              onClick={() => handleModeChange("shopping")}
              className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold transition ${
                mode === "shopping"
                  ? "bg-[#f5e663] text-[#2b2b26] shadow-md"
                  : "border border-white/20 bg-white/10 text-gray-200 hover:bg-white/20"
              }`}
            >
              <ShoppingBasket size={17} />
              Shopping AI
            </button>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain bg-[#5c5c54] p-4">
            {messages.length === 0 && (
              <div className="flex min-h-full flex-col items-center justify-center text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#f5e663] text-[#2b2b26] shadow-sm">
                  <Sparkles size={30} />
                </div>

                <h4 className="text-lg font-bold text-white">
                  {mode === "chat"
                    ? "Hello! How can I help?"
                    : "What do you need today?"}
                </h4>

                <p className="mt-2 max-w-[260px] text-sm text-gray-300">
                  {mode === "chat"
                    ? "Ask me about groceries, delivery, payments and GreenBasket."
                    : "Tell me your grocery needs and budget. I'll suggest available products."}
                </p>

                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {(mode === "chat"
                    ? [
                        "How does GreenBasket work?",
                        "Tell me about delivery",
                      ]
                    : [
                        "Suggest affordable groceries",
                        "I have a budget of 500",
                      ]
                  ).map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => setInput(suggestion)}
                      className="rounded-full border border-white/20 bg-white/10 px-3 py-2 text-xs font-medium text-gray-100 shadow-sm transition hover:bg-white/20"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message, index) => (
              <div
                key={`${index}-${message.role}`}
                className={`flex gap-2 ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {message.role === "model" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f5e663] text-[#2b2b26] shadow-sm">
                    <Bot size={17} />
                  </div>
                )}

                <div
                  className={`max-w-[85%] space-y-1 rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                    message.role === "user"
                      ? "rounded-br-sm bg-[#d9d9d9] text-[#1f1f1f]"
                      : "rounded-bl-sm bg-white text-[#1f1f1f]"
                  }`}
                >
                  {message.role === "model" ? (
                    message.text ? (
                      formatAnswer(message.text)
                    ) : isLoading ? (
                      <div className="flex items-center gap-1.5 py-1">
                        <span className="h-2 w-2 animate-bounce rounded-full bg-[#2b2b26] [animation-delay:-0.3s]" />
                        <span className="h-2 w-2 animate-bounce rounded-full bg-[#2b2b26] [animation-delay:-0.15s]" />
                        <span className="h-2 w-2 animate-bounce rounded-full bg-[#2b2b26]" />
                      </div>
                    ) : null
                  ) : (
                    message.text
                  )}
                </div>

                {message.role === "user" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/30 bg-[#3f3f38] text-white shadow-sm">
                    <User size={16} />
                  </div>
                )}
              </div>
            ))}

            {error && (
              <div className="rounded-xl border border-red-300/40 bg-red-100/20 p-3 text-sm text-red-100">
                {error}
                <button
                  type="button"
                  onClick={() => setError("")}
                  className="ml-2 font-semibold underline"
                >
                  Dismiss
                </button>
              </div>
            )}

            {mode === "shopping" && products.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-white">
                  Available GreenBasket Products
                </h4>

                <div className="space-y-2">
                  {products.slice(0, 5).map((product) => {
                    const currentPrice =
                      typeof product.discountPrice === "number" &&
                      product.discountPrice > 0 &&
                      product.discountPrice < product.price
                        ? product.discountPrice
                        : product.price;

                    return (
                      <div
                        key={product.id}
                        className="rounded-xl border border-white/20 bg-white/10 p-3 shadow-sm"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-white">
                              {product.name}
                            </p>
                            <p className="mt-1 text-xs text-gray-300">
                              Stock: {product.stock} {product.unit}
                            </p>
                          </div>

                          <p className="shrink-0 font-bold text-[#f5e663]">
                            ৳{currentPrice}
                            <span className="text-xs font-normal text-gray-300">
                              /{product.unit}
                            </span>
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex shrink-0 items-center gap-2 border-t border-[#4a4a42] bg-[#4a4a42] p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:pb-3"
          >
            <button
              type="button"
              aria-label="Attach file"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#3f3f38] text-gray-200 transition hover:bg-[#2f2f2a]"
            >
              <Paperclip size={18} />
            </button>

            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder={
                mode === "chat"
                  ? "Ask anything..."
                  : "Tell me your budget or needs..."
              }
              maxLength={2000}
              disabled={isLoading}
              className="min-w-0 flex-1 rounded-full bg-[#5c5c54] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-300 focus:bg-[#66665e]"
            />

            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1f1f1a] text-white shadow-md transition hover:bg-black disabled:cursor-not-allowed disabled:bg-gray-500"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      )}

      {/* Floating Button - Hidden on mobile while chat is open */}
      {!isOpen && (
        <div className="fixed bottom-5 right-5 z-[100]">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Open AI assistant"
            className="flex h-14 w-14 items-center justify-center rounded-full bg-[#1f1f1a] text-white shadow-xl shadow-black/40 transition hover:scale-105 hover:bg-black"
          >
            <MessageCircle size={25} />
          </button>
        </div>
      )}
    </>
  );
}
