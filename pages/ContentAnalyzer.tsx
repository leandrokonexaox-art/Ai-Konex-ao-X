import React, { useState, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import { fileToGenerativePart } from '../utils/fileUtils';
import Spinner from '../components/Spinner';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const ContentAnalyzer: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>("Descreva este conteúdo em detalhes.");
  const [analysisResult, setAnalysisResult] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setFileUrl(URL.createObjectURL(selectedFile));
      setAnalysisResult('');
      setError(null);
    }
  };

  const handleAnalyze = async () => {
    if (!file) {
      setError('Por favor, envie uma imagem ou vídeo para analisar.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setAnalysisResult('');

    try {
      const isVideo = file.type.startsWith('video/');
      const model = isVideo ? 'gemini-2.5-pro' : 'gemini-2.5-flash';

      const filePart = await fileToGenerativePart(file);
      const textPart = { text: prompt };

      if(isVideo) {
          alert("A análise de vídeo pode levar um momento e processará apenas o início do vídeo. Por favor, seja paciente.")
      }
      
      const response = await ai.models.generateContent({
        model,
        contents: { parts: [textPart, filePart] },
      });
      
      setAnalysisResult(response.text);

    } catch (err) {
      console.error(err);
      setError('Falha ao analisar o conteúdo. O arquivo pode ser muito grande ou estar em um formato não suportado.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4 text-white">Analisador de Conteúdo com IA</h1>
      <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
        <div
          className="border-2 border-dashed border-gray-600 rounded-lg p-6 text-center cursor-pointer hover:border-cyan-500 transition-colors mb-4"
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept="image/*,video/*"
          />
          {fileUrl ? (
            file?.type.startsWith('video/') ? (
              <video src={fileUrl} className="max-h-64 mx-auto rounded-md" controls />
            ) : (
              <img src={fileUrl} alt="Content" className="max-h-64 mx-auto rounded-md" />
            )
          ) : (
            <div className="text-gray-400">
              <p>Clique para enviar uma imagem ou vídeo</p>
            </div>
          )}
        </div>

        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="O que devo procurar? (ex: 'Descreva esta cena', 'Identifique os objetos principais')"
          className="w-full bg-gray-700 rounded-lg p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          rows={3}
          disabled={!file}
        />
        <button
          onClick={handleAnalyze}
          disabled={isLoading || !file}
          className="w-full mt-4 px-4 py-3 bg-gradient-to-r from-cyan-500 to-fuchsia-500 text-white font-bold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
        >
          {isLoading ? <Spinner /> : 'Analisar Conteúdo'}
        </button>
        {error && <p className="text-red-400 mt-4 text-center">{error}</p>}
      </div>

      {(isLoading || analysisResult) && (
        <div className="mt-8 bg-gray-800 p-6 rounded-lg">
          <h2 className="text-xl font-semibold mb-4 text-white">Resultado da Análise:</h2>
          {isLoading ? (
             <div className="flex flex-col items-center justify-center p-8">
                <Spinner className="w-10 h-10" />
                <p className="mt-4 text-gray-300">Analisando... isso pode levar um momento para vídeos.</p>
             </div>
          ) : (
            <p className="text-gray-300 whitespace-pre-wrap">{analysisResult}</p>
          )}
        </div>
      )}
    </div>
  );
};

export default ContentAnalyzer;