import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, LiveSession, LiveServerMessage, Modality, Blob } from '@google/genai';
import Spinner from '../components/Spinner';

// Helper functions for audio encoding/decoding
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  // FIX: Corrected typo from dataInt116 to dataInt16
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}


const LiveConversation: React.FC = () => {
    const [isConnecting, setIsConnecting] = useState(false);
    const [isActive, setIsActive] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [transcription, setTranscription] = useState<{user: string, model: string}[]>([]);
    const [currentTurn, setCurrentTurn] = useState({user: '', model: ''});

    const sessionRef = useRef<Promise<LiveSession> | null>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);

    const stopConversation = useCallback(() => {
        setIsActive(false);
        if (sessionRef.current) {
            sessionRef.current.then(session => session.close());
            sessionRef.current = null;
        }
        if (mediaStreamRef.current) {
            mediaStreamRef.current.getTracks().forEach(track => track.stop());
            mediaStreamRef.current = null;
        }
        if (scriptProcessorRef.current) {
            scriptProcessorRef.current.disconnect();
            scriptProcessorRef.current = null;
        }
        if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
            audioContextRef.current.close();
            audioContextRef.current = null;
        }
    }, []);

    const startConversation = async () => {
        setIsConnecting(true);
        setError(null);
        setTranscription([]);
        setCurrentTurn({user: '', model: ''});

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
            
            const outputAudioContext = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 24000 });
            let nextStartTime = 0;
            const sources = new Set<AudioBufferSourceNode>();

            sessionRef.current = ai.live.connect({
                model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                callbacks: {
                    onopen: async () => {
                        console.log('Session opened.');
                        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                        mediaStreamRef.current = stream;

                        const inputAudioContext = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 16000 });
                        audioContextRef.current = inputAudioContext;

                        const source = inputAudioContext.createMediaStreamSource(stream);
                        const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
                        scriptProcessorRef.current = scriptProcessor;

                        scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
                            const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
                            const pcmBlob: Blob = {
                                data: encode(new Uint8Array(new Int16Array(inputData.map(v => v * 32768)).buffer)),
                                mimeType: 'audio/pcm;rate=16000',
                            };
                            
                            if (sessionRef.current) {
                                sessionRef.current.then((session) => {
                                    session.sendRealtimeInput({ media: pcmBlob });
                                });
                            }
                        };
                        source.connect(scriptProcessor);
                        scriptProcessor.connect(inputAudioContext.destination);
                        setIsConnecting(false);
                        setIsActive(true);
                    },
                    onmessage: async (message: LiveServerMessage) => {
                       if (message.serverContent?.inputTranscription) {
                            setCurrentTurn(prev => ({...prev, user: prev.user + message.serverContent.inputTranscription.text}));
                        }
                        if (message.serverContent?.outputTranscription) {
                            setCurrentTurn(prev => ({...prev, model: prev.model + message.serverContent.outputTranscription.text}));
                        }

                        if (message.serverContent?.turnComplete) {
                            setTranscription(prev => [...prev, currentTurn]);
                            setCurrentTurn({user: '', model: ''});
                        }
                        
                        const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
                        if (base64Audio) {
                            nextStartTime = Math.max(nextStartTime, outputAudioContext.currentTime);
                            const audioBuffer = await decodeAudioData(decode(base64Audio), outputAudioContext, 24000, 1);
                            const source = outputAudioContext.createBufferSource();
                            source.buffer = audioBuffer;
                            source.connect(outputAudioContext.destination);
                            source.addEventListener('ended', () => sources.delete(source));
                            source.start(nextStartTime);
                            nextStartTime += audioBuffer.duration;
                            sources.add(source);
                        }
                         if (message.serverContent?.interrupted) {
                            for (const source of sources.values()) {
                                source.stop();
                                sources.delete(source);
                            }
                            nextStartTime = 0;
                         }
                    },
                    onclose: () => {
                        console.log('Session closed.');
                        stopConversation();
                    },
                    onerror: (e: ErrorEvent) => {
                        console.error('Session error:', e);
                        setError('Ocorreu um erro durante a conversa.');
                        stopConversation();
                    },
                },
                config: {
                    responseModalities: [Modality.AUDIO],
                    inputAudioTranscription: {},
                    outputAudioTranscription: {},
                    speechConfig: {
                        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
                    },
                },
            });
        } catch (err) {
            console.error(err);
            setError('Falha ao iniciar a conversa. Por favor, verifique as permissões do microfone.');
            setIsConnecting(false);
        }
    };
    
    useEffect(() => {
        return () => stopConversation();
    }, [stopConversation]);

    return (
        <div className="max-w-4xl mx-auto p-4 flex flex-col h-full">
            <h1 className="text-2xl font-bold mb-4 text-white">Conversa ao Vivo</h1>
            <div className="bg-gray-800 p-6 rounded-lg shadow-lg flex-1 flex flex-col">
                <div className="flex justify-center mb-4">
                    {!isActive ? (
                        <button onClick={startConversation} disabled={isConnecting} className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold rounded-full disabled:opacity-50 disabled:cursor-not-allowed flex items-center">
                            {isConnecting ? <><Spinner /> <span className="ml-2">Conectando...</span></> : 'Iniciar Conversa'}
                        </button>
                    ) : (
                        <button onClick={stopConversation} className="px-6 py-3 bg-gradient-to-r from-red-500 to-rose-500 text-white font-bold rounded-full flex items-center">
                            Parar Conversa
                        </button>
                    )}
                </div>
                {error && <p className="text-red-400 text-center mb-4">{error}</p>}
                <div className="flex-1 bg-gray-900 rounded-lg p-4 overflow-y-auto space-y-4">
                    {transcription.map((turn, index) => (
                        <div key={index}>
                           <p><strong className="text-cyan-400">Você:</strong> {turn.user}</p>
                           <p><strong className="text-fuchsia-400">IA:</strong> {turn.model}</p>
                        </div>
                    ))}
                    {isActive && (
                         <div>
                           {currentTurn.user && <p><strong className="text-cyan-400">Você:</strong> {currentTurn.user}<span className="animate-pulse">...</span></p>}
                           {currentTurn.model && <p><strong className="text-fuchsia-400">IA:</strong> {currentTurn.model}<span className="animate-pulse">...</span></p>}
                        </div>
                    )}
                    {!isActive && transcription.length === 0 && (
                        <p className="text-gray-400 text-center">Clique em "Iniciar Conversa" para começar a falar com a IA.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default LiveConversation;