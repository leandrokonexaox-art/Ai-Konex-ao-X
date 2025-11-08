
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import VideoGeneration from './pages/VideoGeneration';
import ImageGeneration from './pages/ImageGeneration';
import ImageEditor from './pages/ImageEditor';
import ContentAnalyzer from './pages/ContentAnalyzer';
import Chatbot from './pages/Chatbot';
import LiveConversation from './pages/LiveConversation';
import TextToSpeech from './pages/TextToSpeech';
import type { View } from './types';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<View>('dashboard');

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard setActiveView={setActiveView} />;
      case 'video-generation':
        return <VideoGeneration />;
      case 'image-generation':
        return <ImageGeneration />;
      case 'image-editor':
        return <ImageEditor />;
      case 'content-analyzer':
        return <ContentAnalyzer />;
      case 'chatbot':
        return <Chatbot />;
      case 'live-conversation':
        return <LiveConversation />;
      case 'text-to-speech':
        return <TextToSpeech />;
      default:
        return <Dashboard setActiveView={setActiveView} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-900 text-white font-sans">
      <Sidebar activeView={activeView} setActiveView={setActiveView} />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
        {renderView()}
      </main>
    </div>
  );
};

export default App;
