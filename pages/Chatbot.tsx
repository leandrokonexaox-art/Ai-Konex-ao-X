import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import type { Message, ChatMode, GroundingSource } from '../types';
import Spinner from '../components/Spinner';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const Chatbot: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: 'Olá! Como posso te ajudar a criar conteúdo incrível hoje?' },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chatMode, setChatMode] = useState<ChatMode>('standard');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const getModelForMode = () => {
    switch (chatMode) {
      case 'lite': return 'gemini-2.5-flash-lite';
      case 'thinking': return 'gemini-2.5-pro';
      default: return 'gemini-2.5-flash';
    }
  };

  const modeInfo = {
    standard: { name: "Padrão", desc: "Equilibrado e capaz. (Flash)"},
    lite: { name: "Leve", desc: "Para respostas rápidas e de baixa latência. (Flash-Lite)"},
    thinking: { name: "Pensando", desc: "Para raciocínio complexo. (Pro)"},
    web: { name: "Busca na Web", desc: "Com base nos resultados da Busca Google."},
    maps: { name: "Descoberta Local", desc: "Com base nos dados do Google Maps."},
  }

  const handleSend = async () => {
    if (input.trim() === '' || isLoading) return;

    const userMessage: Message = { role: 'user', text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const model = getModelForMode();
      const config: any = {};
      const toolConfig: any = {};
      
      if (chatMode === 'thinking') {
        config.thinkingConfig = { thinkingBudget: 32768 };
      }
      if (chatMode === 'web') {
        config.tools = [{googleSearch: {}}];
      }
      if (chatMode === 'maps') {
        config.tools = [{googleMaps: {}}];
        
        // Get user location for maps grounding
        navigator.geolocation.getCurrentPosition(position => {
            toolConfig.retrievalConfig = {
              latLng: {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude
              }
            };
        });
      }

      const response = await ai.models.generateContent({
        model,
        contents: input,
        config,
        ...(Object.keys(toolConfig).length > 0 && { toolConfig })
      });
      
      const sources: GroundingSource[] = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
        title: chunk.web?.title || chunk.maps?.title || 'Fonte',
        uri: chunk.web?.uri || chunk.maps?.uri || '#',
      })).filter((s: GroundingSource) => s.uri !== '#') ?? [];

      const modelMessage: Message = { role: 'model', text: response.text, sources };
      setMessages((prev) => [...prev, modelMessage]);

    } catch (error) {
      console.error('Gemini API error:', error);
      const errorMessage: Message = { role: 'model', text: 'Desculpe, encontrei um erro. Por favor, tente novamente.' };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto">
        <div className="p-4 bg-gray-800 rounded-t-lg">
            <h1 className="text-xl font-bold">Chat com IA</h1>
            <div className="flex items-center mt-2">
                <select 
                    value={chatMode} 
                    onChange={(e) => setChatMode(e.target.value as ChatMode)}
                    className="bg-gray-700 text-white rounded-md px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                >
                    {Object.entries(modeInfo).map(([key, value]) => (
                        <option key={key} value={key}>{value.name}</option>
                    ))}
                </select>
                <p className="ml-4 text-sm text-gray-400">{modeInfo[chatMode].desc}</p>
            </div>
        </div>
      <div className="flex-1 overflow-y-auto p-4 bg-gray-800/50 space-y-4">
        {messages.map((msg, index) => (
          <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-lg p-3 rounded-lg ${msg.role === 'user' ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white' : 'bg-gray-700 text-gray-200'}`}>
              <p className="whitespace-pre-wrap">{msg.text}</p>
              {msg.sources && msg.sources.length > 0 && (
                <div className="mt-3 pt-2 border-t border-gray-600">
                    <h4 className="text-xs font-semibold mb-1 text-gray-400">Fontes:</h4>
                    <ul className="text-xs space-y-1">
                        {msg.sources.map((source, i) => (
                            <li key={i}>
                                <a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline">
                                    {i+1}. {source.title}
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-4 bg-gray-800 rounded-b-lg">
        <div className="flex items-center space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Digite sua mensagem..."
            className="flex-1 bg-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            disabled={isLoading}
          />
          <button
            onClick={handleSend}
            disabled={isLoading}
            className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-fuchsia-500 text-white font-semibold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center w-24"
          >
            {isLoading ? <Spinner /> : 'Enviar'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;