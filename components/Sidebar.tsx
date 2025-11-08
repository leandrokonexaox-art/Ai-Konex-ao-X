import React from 'react';
import type { View } from '../types';
import {
  HomeIcon,
  VideoCameraIcon,
  PhotographIcon,
  PencilIcon,
  DocumentSearchIcon,
  ChatAlt2Icon,
  MicrophoneIcon,
  VolumeUpIcon,
} from './icons/FeatureIcons';

interface SidebarProps {
  activeView: View;
  setActiveView: (view: View) => void;
}

const NavLink: React.FC<{
  icon: React.ReactNode;
  label: string;
  view: View;
  activeView: View;
  onClick: (view: View) => void;
}> = ({ icon, label, view, activeView, onClick }) => {
  const isActive = activeView === view;
  return (
    <button
      onClick={() => onClick(view)}
      className={`flex items-center w-full px-4 py-3 text-sm font-medium rounded-lg transition-colors duration-200 ${
        isActive
          ? 'bg-gradient-to-r from-cyan-500 to-fuchsia-500 text-white'
          : 'text-gray-300 hover:bg-gray-700 hover:text-white'
      }`}
    >
      {icon}
      <span className="ml-3">{label}</span>
    </button>
  );
};

const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView }) => {
  return (
    <div className="flex flex-col w-64 h-full bg-gray-800 p-4 space-y-6">
      <div className="flex items-center justify-center text-center py-4">
        <div>
          <div className="flex items-center justify-center">
             <span className="text-5xl font-bold bg-gradient-to-r from-cyan-400 via-blue-500 to-fuchsia-500 text-transparent bg-clip-text">X</span>
             <span className="text-5xl font-bold text-gray-300">K</span>
          </div>
          <h1 className="text-xl font-bold text-white mt-2">AI KONEXÃO</h1>
          <p className="text-xs text-gray-400 mt-1">"criando conexões e transformando vidas"</p>
        </div>
      </div>
      <nav className="flex-1 space-y-2">
        <NavLink icon={<HomeIcon />} label="Painel" view="dashboard" activeView={activeView} onClick={setActiveView} />
        <NavLink icon={<ChatAlt2Icon />} label="Chat com IA" view="chatbot" activeView={activeView} onClick={setActiveView} />
        <NavLink icon={<MicrophoneIcon />} label="Conversa ao Vivo" view="live-conversation" activeView={activeView} onClick={setActiveView} />
        <NavLink icon={<VideoCameraIcon />} label="Geração de Vídeo" view="video-generation" activeView={activeView} onClick={setActiveView} />
        <NavLink icon={<PhotographIcon />} label="Geração de Imagem" view="image-generation" activeView={activeView} onClick={setActiveView} />
        <NavLink icon={<PencilIcon />} label="Editor de Imagem" view="image-editor" activeView={activeView} onClick={setActiveView} />
        <NavLink icon={<DocumentSearchIcon />} label="Analisador de Conteúdo" view="content-analyzer" activeView={activeView} onClick={setActiveView} />
        <NavLink icon={<VolumeUpIcon />} label="Texto para Fala" view="text-to-speech" activeView={activeView} onClick={setActiveView} />
      </nav>
    </div>
  );
};

export default Sidebar;