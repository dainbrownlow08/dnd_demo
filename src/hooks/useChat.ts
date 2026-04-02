import { useState, useCallback, useRef } from 'react';
import { streamChat, SYSTEM_PROMPT, type ChatMessage } from '../services/ollama';

const MAX_CONTEXT_MESSAGES = 50;
const SUMMARIZE_THRESHOLD = 40;

const SUMMARIZE_PROMPT = `Summarize the entire campaign so far. Include: all player characters and their current state (HP, conditions, inventory changes), all key decisions and outcomes, active quests, current location, any NPCs encountered, and the current situation. Be thorough — this summary will replace the conversation history so nothing important can be lost.`;

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [campaignSummary, setCampaignSummary] = useState<string | null>(null);
  const streamingContent = useRef('');
  const isSummarizing = useRef(false);

  const buildApiMessages = useCallback((msgs: ChatMessage[]): ChatMessage[] => {
    const recentMessages = msgs.slice(-MAX_CONTEXT_MESSAGES);
    return [
      { role: 'system', content: SYSTEM_PROMPT },
      ...(campaignSummary ? [{ role: 'system' as const, content: `## Campaign So Far\n${campaignSummary}` }] : []),
      ...recentMessages,
    ];
  }, [campaignSummary]);

  const summarizeIfNeeded = useCallback(async (currentMessages: ChatMessage[]): Promise<ChatMessage[]> => {
    if (currentMessages.length < SUMMARIZE_THRESHOLD || isSummarizing.current) {
      return currentMessages;
    }

    isSummarizing.current = true;

    // Ask the model to summarize
    const summaryMessages = buildApiMessages([
      ...currentMessages,
      { role: 'user', content: SUMMARIZE_PROMPT },
    ]);

    let summary = '';

    try {
      await streamChat(
        summaryMessages,
        (token) => { summary += token; },
        () => {},
      );

      setCampaignSummary(prev => prev ? `${prev}\n\n---\n\n${summary}` : summary);

      // Keep only the last few messages for continuity
      const trimmed = currentMessages.slice(-5);
      setMessages(trimmed);
      isSummarizing.current = false;
      return trimmed;
    } catch {
      isSummarizing.current = false;
      return currentMessages;
    }
  }, [buildApiMessages]);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || isStreaming) return;

    const userMessage: ChatMessage = { role: 'user', content: text.trim() };
    setMessages(prev => [...prev, userMessage]);
    setIsStreaming(true);
    setError(null);
    streamingContent.current = '';

    // Check if we need to summarize before proceeding
    const currentMessages = await summarizeIfNeeded([...messages, userMessage]);

    const apiMessages = buildApiMessages(currentMessages);

    // Add empty assistant message to stream into
    setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

    try {
      await streamChat(
        apiMessages,
        (token) => {
          streamingContent.current += token;
          const content = streamingContent.current;
          setMessages(prev => {
            const next = [...prev];
            next[next.length - 1] = { role: 'assistant', content };
            return next;
          });
        },
        () => setIsStreaming(false),
      );
    } catch (e) {
      setIsStreaming(false);
      setError(e instanceof Error ? e.message : 'Failed to connect to Ollama');
      setMessages(prev => prev.slice(0, -1));
    }
  }, [messages, isStreaming, buildApiMessages, summarizeIfNeeded]);

  const clearChat = useCallback(() => {
    setMessages([]);
    setCampaignSummary(null);
    setError(null);
  }, []);

  return { messages, isStreaming, error, sendMessage, clearChat, campaignSummary };
}
