import React from 'react';
import FeatureCard from '../components/FeatureCard';
import {
  VideoCameraIcon,
  PhotographIcon,
  PencilIcon,
  DocumentSearchIcon,
  ChatAlt2Icon,
  MicrophoneIcon,
  VolumeUpIcon
} from '../components/icons/FeatureIcons';
import type { View } from '../types';

interface DashboardProps {
  setActiveView: (view: View) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ setActiveView }) => {
  const features = [
    {
      icon: <ChatAlt2Icon />,
      title: 'Chat com IA',
      description: 'Interaja com vários modelos de IA para perguntas e respostas, criação de conteúdo e pesquisa fundamentada.',
      view: 'chatbot' as View,
    },
    {
      icon: <MicrophoneIcon />,
      title: 'Conversa ao Vivo',
      description: 'Tenha uma conversa de voz em tempo real com o Gemini. Faça perguntas e receba respostas faladas.',
      view: 'live-conversation' as View,
    },
    {
      icon: <VideoCameraIcon />,
      title: 'Geração de Vídeo',
      description: 'Crie vídeos incríveis a partir de prompts de texto ou animando suas imagens com o Veo.',
      view: 'video-generation' as View,
    },
    {
      icon: <PhotographIcon />,
      title: 'Geração de Imagem',
      description: 'Gere imagens únicas e de alta qualidade a partir de descrições de texto simples usando o Imagen.',
      view: 'image-generation' as View,
    },
    {
      icon: <PencilIcon />,
      title: 'Editor de Imagem',
      description: 'Envie e edite suas imagens com IA. Adicione filtros, remova objetos e muito mais.',
      view: 'image-editor' as View,
    },
    {
      icon: <DocumentSearchIcon />,
      title: 'Analisador de Conteúdo',
      description: 'Obtenha insights do seu conteúdo. Analise imagens e vídeos para extrair informações importantes.',
      view: 'content-analyzer' as View,
    },
     {
      icon: <VolumeUpIcon />,
      title: 'Texto para Fala',
      description: 'Converta seu texto em fala com som natural com o Gemini TTS.',
      view: 'text-to-speech' as View,
    }
  ];

  return (
    <div className="animate-fade-in">
      <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-2">Bem-vindo ao <span className="bg-gradient-to-r from-cyan-400 to-fuchsia-500 text-transparent bg-clip-text">Ai Konexão X</span></h1>
      <p className="text-base sm:text-lg text-gray-400 mb-8">Seu estúdio tudo-em-um de criação de conteúdo com IA para redes sociais.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((feature) => (
          <FeatureCard
            key={feature.view}
            icon={feature.icon}
            title={feature.title}
            description={feature.description}
            view={feature.view}
            onClick={setActiveView}
          />
        ))}
      </div>
    </div>
  );
};

export default Dashboard;