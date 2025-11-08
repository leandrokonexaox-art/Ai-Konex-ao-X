
import React from 'react';
import type { View } from '../types';

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  view: View;
  onClick: (view: View) => void;
}

const FeatureCard: React.FC<FeatureCardProps> = ({ icon, title, description, view, onClick }) => {
  return (
    <div
      onClick={() => onClick(view)}
      className="bg-gray-800 rounded-xl p-6 flex flex-col items-start cursor-pointer transition-all duration-300 hover:bg-gray-700 hover:shadow-lg hover:shadow-cyan-500/20 transform hover:-translate-y-1"
    >
      <div className="p-3 mb-4 bg-gray-900 rounded-lg text-cyan-400">
        {icon}
      </div>
      <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
      <p className="text-sm text-gray-400">{description}</p>
    </div>
  );
};

export default FeatureCard;
