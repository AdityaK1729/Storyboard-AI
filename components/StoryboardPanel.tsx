
import React from 'react';
import { StoryboardPanelData } from '../types';
import LoadingSpinner from './LoadingSpinner';

interface StoryboardPanelProps {
  panel: StoryboardPanelData;
  index: number;
}

const StoryboardPanel: React.FC<StoryboardPanelProps> = ({ panel, index }) => {
  return (
    <div className="flex flex-col bg-gray-800 rounded-lg shadow-xl overflow-hidden animate-fade-in">
      <div className="relative w-full aspect-video bg-gray-700 flex items-center justify-center">
        {panel.is_generating && <LoadingSpinner size="12" />}
        {panel.error && (
            <div className="p-4 text-center text-red-400">
                <p><strong>Error</strong></p>
                <p>{panel.error}</p>
            </div>
        )}
        {panel.image_url && (
          <img
            src={panel.image_url}
            alt={`Storyboard scene ${index + 1}`}
            className="object-cover w-full h-full"
          />
        )}
         <div className="absolute top-2 left-2 bg-black bg-opacity-50 text-white text-lg font-bold px-3 py-1 rounded">
          {index + 1}
        </div>
      </div>
      <div className="p-4">
        <p className="text-gray-300 text-sm">{panel.scene_description}</p>
        <p className="text-gray-500 text-xs mt-2 italic">Prompt: "{panel.image_prompt}"</p>
      </div>
    </div>
  );
};

export default StoryboardPanel;
