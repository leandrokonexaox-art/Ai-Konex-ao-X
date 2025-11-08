import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import { blobToBase64 } from '../utils/fileUtils';
import Spinner from '../components/Spinner';

// FIX: Removed duplicate global declaration, which is already present in types.ts
const loadingMessages = [
  "Reticulando splines...",
  "Aquecendo os circuitos de vídeo...",
  "Dirigindo os atores digitais...",
  "Renderizando brilho cinematográfico...",
  "Isso pode levar alguns minutos, aguente firme!",
];

const VideoGeneration: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState(loadingMessages[0]);
  const [isKeyReady, setIsKeyReady] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const checkApiKey = async () => {
      if (window.aistudio && await window.aistudio.hasSelectedApiKey()) {
        setIsKeyReady(true);
      }
    };
    checkApiKey();
  }, []);

  useEffect(() => {
    let interval: number;
    if (isLoading) {
      interval = window.setInterval(() => {
        setLoadingMessage(prev => {
          const currentIndex = loadingMessages.indexOf(prev);
          return loadingMessages[(currentIndex + 1) % loadingMessages.length];
        });
      }, 3000);
    }
    return () => window.clearInterval(interval);
  }, [isLoading]);

  const handleSelectKey = async () => {
    if (window.aistudio) {
      await window.aistudio.openSelectKey();
      setIsKeyReady(true);
    } else {
        setError("A seleção de Chave de API não está disponível neste ambiente.");
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImageUrl(URL.createObjectURL(file));
    }
  };
  
  const generateVideo = async () => {
    if (!prompt && !imageFile) {
      setError('Por favor, forneça um comando ou uma imagem.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedVideoUrl(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      
      const payload: any = {
        model: 'veo-3.1-fast-generate-preview',
        prompt,
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio,
        }
      };

      if (imageFile) {
        payload.image = {
          imageBytes: await blobToBase64(imageFile),
          mimeType: imageFile.type,
        };
      }
      
      let operation = await ai.models.generateVideos(payload);

      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({ operation });
      }

      if (operation.response?.generatedVideos?.[0]?.video?.uri) {
        const downloadLink = operation.response.generatedVideos[0].video.uri;
        // The API key is appended to the URI for auth
        const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
        const videoBlob = await videoResponse.blob();
        setGeneratedVideoUrl(URL.createObjectURL(videoBlob));
      } else {
        throw new Error("Video generation completed, but no video URI was found.");
      }

    } catch (err: any) {
      console.error(err);
      if (err.message?.includes("Requested entity was not found")) {
         setError('A Chave de API é inválida. Por favor, selecione uma chave válida.');
         setIsKeyReady(false);
      } else {
        setError('Falha ao gerar o vídeo. Por favor, tente novamente.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (!isKeyReady) {
    return (
        <div className="flex flex-col items-center justify-center h-full text-center">
            <h2 className="text-2xl font-bold mb-4">Chave de API Necessária para Geração de Vídeo</h2>
            <p className="mb-6 text-gray-300 max-w-md">A geração de vídeo com Veo exige que você selecione uma chave de API pessoal. Isso garante o faturamento e o rastreamento de uso adequados. Você pode gerenciar suas chaves no Google AI Studio.</p>
            <button onClick={handleSelectKey} className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-fuchsia-500 text-white font-bold rounded-lg">
                Selecionar Chave de API
            </button>
             <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="mt-4 text-sm text-cyan-400 hover:underline">
                Saiba mais sobre faturamento
            </a>
            {error && <p className="text-red-400 mt-4">{error}</p>}
        </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4 text-white">Geração de Vídeo com Veo</h1>
      <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="ex: Um holograma de neon de um gato dirigindo um carro esporte em alta velocidade..."
          className="w-full bg-gray-700 rounded-lg p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          rows={3}
        />

        <div className="mt-4">
            <label className="block text-sm font-medium text-gray-300 mb-2">Imagem Inicial (Opcional)</label>
             <div
                className="border-2 border-dashed border-gray-600 rounded-lg p-4 text-center cursor-pointer hover:border-cyan-500 transition-colors"
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                  accept="image/*"
                />
                {imageUrl ? (
                  <img src={imageUrl} alt="Uploaded" className="max-h-32 mx-auto rounded-md" />
                ) : (
                  <p className="text-gray-400">Clique para enviar uma imagem</p>
                )}
            </div>
        </div>

        <div className="my-4">
          <label className="block text-sm font-medium text-gray-300 mb-2">Proporção da Tela</label>
          <div className="flex gap-2">
            {['16:9', '9:16'].map(ratio => (
              <button key={ratio} onClick={() => setAspectRatio(ratio)} className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${aspectRatio === ratio ? 'bg-gradient-to-r from-cyan-500 to-fuchsia-500 text-white' : 'bg-gray-700 hover:bg-gray-600 text-gray-300'}`}>
                {ratio} {ratio === '16:9' ? '(Paisagem)' : '(Retrato)'}
              </button>
            ))}
          </div>
        </div>
        
        <button onClick={generateVideo} disabled={isLoading} className="w-full mt-2 px-4 py-3 bg-gradient-to-r from-cyan-500 to-fuchsia-500 text-white font-bold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center">
          {isLoading ? <Spinner /> : 'Gerar Vídeo'}
        </button>
        {error && <p className="text-red-400 mt-4 text-center">{error}</p>}
      </div>

      <div className="mt-8">
        {isLoading && (
          <div className="flex flex-col items-center justify-center bg-gray-800 rounded-lg p-8">
            <Spinner className="w-12 h-12" />
            <p className="mt-4 text-gray-300">{loadingMessage}</p>
          </div>
        )}
        {generatedVideoUrl && (
          <div className="bg-gray-800 rounded-lg p-4">
            <h2 className="text-xl font-semibold mb-4 text-white">Resultado:</h2>
            <video src={generatedVideoUrl} controls autoPlay loop className="rounded-lg w-full" />
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoGeneration;