import React, { useState, useRef } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import { fileToGenerativePart } from '../utils/fileUtils';
import Spinner from '../components/Spinner';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const ImageEditor: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<File | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);
  const [editedImageUrl, setEditedImageUrl] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setOriginalImage(file);
      setOriginalImageUrl(URL.createObjectURL(file));
      setEditedImageUrl(null);
      setError(null);
    }
  };

  const handleEdit = async () => {
    if (!originalImage || !prompt) {
      setError('Por favor, envie uma imagem e insira um comando de edição.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setEditedImageUrl(null);

    try {
      const imagePart = await fileToGenerativePart(originalImage);
      const textPart = { text: prompt };

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [imagePart, textPart] },
        config: {
          responseModalities: [Modality.IMAGE],
        },
      });

      for (const part of response.candidates?.[0]?.content.parts ?? []) {
        if (part.inlineData) {
          const base64ImageBytes: string = part.inlineData.data;
          const imageUrl = `data:image/png;base64,${base64ImageBytes}`;
          setEditedImageUrl(imageUrl);
          break;
        }
      }
    } catch (err) {
      console.error(err);
      setError('Falha ao editar a imagem. Por favor, tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4 text-white">Editor de Imagem com IA</h1>
      <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div
            className="border-2 border-dashed border-gray-600 rounded-lg p-6 text-center cursor-pointer hover:border-cyan-500 transition-colors"
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept="image/*"
            />
            {originalImageUrl ? (
              <img src={originalImageUrl} alt="Original" className="max-h-64 mx-auto rounded-md" />
            ) : (
              <div className="text-gray-400">
                <p>Clique para enviar uma imagem</p>
                <p className="text-sm mt-1">ou arraste e solte</p>
              </div>
            )}
          </div>
          <div>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Descreva sua edição... ex: 'Adicione um filtro retrô', 'Faça o céu parecer um pôr do sol'"
              className="w-full h-40 bg-gray-700 rounded-lg p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              disabled={!originalImage}
            />
            <button
              onClick={handleEdit}
              disabled={isLoading || !originalImage || !prompt}
              className="w-full mt-4 px-4 py-3 bg-gradient-to-r from-cyan-500 to-fuchsia-500 text-white font-bold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isLoading ? <Spinner /> : 'Aplicar Edição'}
            </button>
            {error && <p className="text-red-400 mt-4 text-center">{error}</p>}
          </div>
        </div>
      </div>
      
      {isLoading && (
        <div className="mt-8 flex flex-col items-center justify-center bg-gray-800 rounded-lg p-8">
            <Spinner className="w-12 h-12" />
            <p className="mt-4 text-gray-300">Aplicando a mágica da IA...</p>
        </div>
      )}

      {editedImageUrl && (
        <div className="mt-8 bg-gray-800 p-6 rounded-lg">
            <h2 className="text-xl font-semibold mb-4 text-white">Resultado Editado:</h2>
            <img src={editedImageUrl} alt="Edited" className="rounded-lg w-full" />
        </div>
      )}
    </div>
  );
};

export default ImageEditor;