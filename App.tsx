
import React, { useState } from 'react';
import { StoryboardPanelData } from './types';
import * as geminiService from './services/geminiService';
import FileUpload from './components/FileUpload';
import StoryboardPanel from './components/StoryboardPanel';
import LoadingSpinner from './components/LoadingSpinner';
import Chatbot from './components/Chatbot';

const App: React.FC = () => {
  const [script, setScript] = useState<string | null>(null);
  const [panels, setPanels] = useState<StoryboardPanelData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);

  const handleFileSelect = (content: string) => {
    setScript(content);
    setPanels([]);
    setError(null);
  };

  const handleGenerateStoryboard = async () => {
    if (!script) return;

    setIsLoading(true);
    setError(null);
    setPanels([]);

    try {
      setLoadingMessage('Parsing script into scenes...');
      const sceneData = await geminiService.parseScriptToScenes(script);
      
      if (sceneData.length === 0) {
        throw new Error("The model couldn't identify any scenes in your script. Please try a different script.");
      }

      const initialPanels: StoryboardPanelData[] = sceneData.map(d => ({ ...d, is_generating: true }));
      setPanels(initialPanels);

      for (let i = 0; i < sceneData.length; i++) {
        setLoadingMessage(`Generating image ${i + 1} of ${sceneData.length}...`);
        try {
          const imageUrl = await geminiService.generateImage(sceneData[i].image_prompt);
          setPanels(prevPanels => {
            const newPanels = [...prevPanels];
            newPanels[i] = { ...newPanels[i], image_url: imageUrl, is_generating: false };
            return newPanels;
          });
        } catch (imgError) {
          console.error(`Failed to generate image for panel ${i}`, imgError);
          setPanels(prevPanels => {
            const newPanels = [...prevPanels];
            newPanels[i] = { ...newPanels[i], is_generating: false, error: 'Image generation failed.' };
            return newPanels;
          });
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans p-4 md:p-8">
      <div className="container mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight">
            Storyboard <span className="text-indigo-400">AI</span>
          </h1>
          <p className="mt-2 text-lg text-gray-400">
            From Script to Screen: Visualize Your Story in Seconds
          </p>
        </header>

        <main>
          <div className="bg-gray-800 p-6 rounded-lg shadow-xl mb-8">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="w-full md:w-1/2">
                <FileUpload onFileSelect={handleFileSelect} disabled={isLoading} />
              </div>
              <div className="w-full md:w-1/2">
                <button
                  onClick={handleGenerateStoryboard}
                  disabled={!script || isLoading}
                  className="w-full px-6 py-4 text-lg font-semibold text-white transition-all duration-300 ease-in-out bg-green-600 rounded-lg shadow-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-75 disabled:bg-gray-500 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {isLoading ? (
                    <>
                      <LoadingSpinner size="6" color="white" />
                      <span className="ml-3">{loadingMessage}</span>
                    </>
                  ) : (
                    'Generate Storyboard'
                  )}
                </button>
              </div>
            </div>
            {error && <p className="mt-4 text-center text-red-400">{error}</p>}
          </div>

          {panels.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {panels.map((panel, index) => (
                <StoryboardPanel key={index} panel={panel} index={index} />
              ))}
            </div>
          )}
        </main>

        <button 
          onClick={() => setIsChatOpen(true)} 
          className="fixed bottom-6 right-6 bg-indigo-600 text-white p-4 rounded-full shadow-lg hover:bg-indigo-700 transition-transform transform hover:scale-110 z-40"
          aria-label="Open chat assistant"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
        </button>

        {isChatOpen && <Chatbot onClose={() => setIsChatOpen(false)} />}
      </div>
    </div>
  );
};

export default App;
