import { apiFetch } from "@/lib/api-fetch";

import type { ApiResponse } from "@/lib/api";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export interface AIMessage {
  role: "user" | "model";
  text: string;
}

export interface AIProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  discountPrice: number | null;
  stock: number;
  image: string;
  unit: string;
}

interface AIStreamCallbacks {
  onChunk?: (text: string) => void;
  onProducts?: (products: AIProduct[]) => void;
}

const readAIStream = async <T>(
  endpoint: string,
  message: string,
  history: AIMessage[] = [],
  callbacks: AIStreamCallbacks = {}
): Promise<ApiResponse<T>> => {
  try {
    const response = await apiFetch(`${API_BASE_URL}/api/ai/${endpoint}`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "text/event-stream",
      },
      body: JSON.stringify({
        message,
        history: history.slice(-10),
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);

      return {
        success: false,
        message: errorData?.message || "Unable to connect to AI.",
      } as ApiResponse<T>;
    }

    if (!response.body) {
      return {
        success: false,
        message: "AI stream is not available.",
      } as ApiResponse<T>;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    let buffer = "";
    let fullAnswer = "";
    let products: AIProduct[] = [];
    let streamError = "";

    const processEvent = (eventText: string) => {
      let eventName = "";
      const dataLines: string[] = [];

      for (const line of eventText.split(/\r?\n/)) {
        if (line.startsWith("event:")) {
          eventName = line.slice(6).trim();
        }

        if (line.startsWith("data:")) {
          dataLines.push(line.slice(5).trimStart());
        }
      }

      if (!eventName || dataLines.length === 0) return;

      let data: unknown;

      try {
        data = JSON.parse(dataLines.join("\n"));
      } catch {
        streamError = "Unable to process AI response.";
        return;
      }

      if (eventName === "chunk") {
        if (
          typeof data === "object" &&
          data !== null &&
          "text" in data &&
          typeof data.text === "string"
        ) {
          fullAnswer += data.text;
          callbacks.onChunk?.(data.text);
        }
      }

      if (eventName === "products" && Array.isArray(data)) {
        products = data as AIProduct[];
        callbacks.onProducts?.(products);
      }

      if (eventName === "error") {
        streamError =
          typeof data === "object" &&
          data !== null &&
          "message" in data &&
          typeof data.message === "string"
            ? data.message
            : "AI response failed.";
      }
    };

    while (true) {
      const { value, done } = await reader.read();

      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      const events = buffer.split(/\r?\n\r?\n/);
      buffer = events.pop() || "";

      for (const eventText of events) {
        processEvent(eventText);

        if (streamError) {
          await reader.cancel();

          return {
            success: false,
            message: streamError,
          } as ApiResponse<T>;
        }
      }
    }

    buffer += decoder.decode();

    if (buffer.trim()) {
      processEvent(buffer);
    }

    if (streamError) {
      return {
        success: false,
        message: streamError,
      } as ApiResponse<T>;
    }

    if (!fullAnswer.trim()) {
      return {
        success: false,
        message: "AI returned an empty response.",
      } as ApiResponse<T>;
    }

    return {
      success: true,
      message: "AI response generated successfully.",
      data: {
        answer: fullAnswer.trim(),
        ...(endpoint === "shopping-assistant" ? { products } : {}),
      },
    } as ApiResponse<T>;
  } catch (error) {
    console.error("AI API Error:", error);

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Something went wrong with AI.",
    } as ApiResponse<T>;
  }
};

export const sendAIChatMessage = (
  message: string,
  history: AIMessage[] = [],
  callbacks: AIStreamCallbacks = {}
) =>
  readAIStream<{ answer: string }>(
    "chat",
    message,
    history,
    callbacks
  );

export const sendAIShoppingMessage = (
  message: string,
  history: AIMessage[] = [],
  callbacks: AIStreamCallbacks = {}
) =>
  readAIStream<{
    answer: string;
    products: AIProduct[];
  }>(
    "shopping-assistant",
    message,
    history,
    callbacks
  );
