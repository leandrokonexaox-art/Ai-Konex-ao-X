import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import Spinner from '../components/Spinner';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const ImageGeneration: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateImage = async () => {
    if (!prompt) {
      setError('Por favor, insira um comando.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/png',
          aspectRatio,
        },
      });

      const base64ImageBytes = response.generatedImages[0].image.imageBytes;
      const imageUrl = `data:image/png;base64,${base64ImageBytes}`;
      setGeneratedImage(imageUrl);
    } catch (err) {
      console.error(err);
      setError('Falha ao gerar a imagem. Por favor, tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const aspectRatios = ["1:1", "16:9", "9:16", "4:3", "3:4"];

  return (
    <div className="max-w-4xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4 text-white">Geração de Imagem com Imagen</h1>
      <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="ex: Um holograma de neon de um gato dirigindo um carro esporte em alta velocidade..."
          className="w-full bg-gray-700 rounded-lg p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          rows={4}
        />
        <div className="my-4">
          <label className="block text-sm font-medium text-gray-300 mb-2">Proporção da Tela</label>
          <div className="flex flex-wrap gap-2">
            {aspectRatios.map((ratio) => (
              <button
                key={ratio}
                onClick={() => setAspectRatio(ratio)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  aspectRatio === ratio
                    ? 'bg-gradient-to-r from-cyan-500 to-fuchsia-500 text-white'
                    : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                }`}
              >
                {ratio}
              </button>
            ))}
          </div>
        </div>
        <button
          onClick={generateImage}
          disabled={isLoading}
          className="w-full mt-2 px-4 py-3 bg-gradient-to-r from-cyan-500 to-fuchsia-500 text-white font-bold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
        >
          {isLoading ? <Spinner /> : 'Gerar Imagem'}
        </button>
        {error && <p className="text-red-400 mt-4 text-center">{error}</p>}
      </div>

      <div className="mt-8">
        {isLoading && (
          <div className="flex flex-col items-center justify-center bg-gray-800 rounded-lg p-8">
            <Spinner className="w-12 h-12" />
            <p className="mt-4 text-gray-300">Gerando sua obra-prima...</p>
          </div>
        )}
        {generatedImage && (
          <div className="bg-gray-800 rounded-lg p-4">
            <h2 className="text-xl font-semibold mb-4 text-white">Resultado:</h2>
            <img src={generatedImage} alt="Generated" className="rounded-lg w-full" />
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageGeneration;