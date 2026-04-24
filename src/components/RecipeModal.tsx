import { useState, useEffect } from 'react';
import { Recipe } from '../types';
import { X, Clock, ChefHat, CheckCircle2, ChevronRight, Play, Volume2, Square } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { speak } from '../lib/voice';

interface RecipeModalProps {
  recipe: Recipe | null;
  onClose: () => void;
}

export default function RecipeModal({ recipe, onClose }: RecipeModalProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    if (recipe) {
      handleSpeak();
    }
    return () => {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    };
  }, [recipe]);

  if (!recipe) return null;

  const handleSpeak = () => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const textToRead = `
      Now reading recipe for: ${recipe.title}.
      Description: ${recipe.description}.
      Cooking time: ${recipe.cookingTime}.
      The ingredients you will need are: ${recipe.ingredients.join(', ')}.
      ${recipe.missingIngredients.length > 0 ? `Note, you are missing: ${recipe.missingIngredients.join(', ')}.` : ''}
      Instructions:
      ${recipe.instructions.map((step, i) => `Step ${i + 1}: ${step}`).join('. ')}
      Bon appétit!
    `;

    const utterance = speak(textToRead);
    if (utterance) {
      setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
    }
  };

  const handleWatchOnYouTube = () => {
    const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(recipe.title + ' recipe tutorial')}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      >
        <div className="absolute inset-0 bg-brand-primary/20 backdrop-blur-sm" onClick={onClose} />
        
        <motion.div
          initial={{ scale: 0.9, y: 20, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.9, y: 20, opacity: 0 }}
          className="relative w-full max-w-4xl max-h-[90vh] bg-bg-base border-4 border-black rounded-[2.5rem] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] overflow-hidden flex flex-col"
        >
          <button
            onClick={onClose}
            className="absolute top-6 right-6 z-20 p-2 bg-white border-2 border-black rounded-full text-black hover:bg-gray-50 transition-colors bento-shadow-sm active:translate-y-[2px] active:shadow-none"
          >
            <X size={24} strokeWidth={3} />
          </button>

          <div className="overflow-y-auto flex-1 scrollbar-hide">
            <div className="bg-white p-8 sm:p-12 border-b-4 border-black">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between w-full gap-6">
                <div className="space-y-4">
                  <div className="inline-flex gap-2">
                     <span className="px-3 py-1 bg-accent-yellow border-2 border-black text-black rounded-full text-xs font-black uppercase flex items-center gap-1">
                      <Clock size={14} strokeWidth={3} />
                      {recipe.cookingTime}
                    </span>
                    <button 
                      onClick={handleSpeak}
                      className={`px-3 py-1 border-2 border-black rounded-full text-xs font-black uppercase flex items-center gap-1 transition-colors ${isSpeaking ? 'bg-black text-white' : 'bg-white text-black hover:bg-gray-50'}`}
                    >
                      {isSpeaking ? <Square size={14} fill="white" /> : <Volume2 size={14} strokeWidth={3} />}
                      {isSpeaking ? 'Stop Listening' : 'Listen to Recipe'}
                    </button>
                  </div>
                  <h2 className="text-4xl sm:text-5xl font-black text-black uppercase tracking-tighter leading-tight">{recipe.title}</h2>
                </div>
                
                <button
                  onClick={handleWatchOnYouTube}
                  className="bg-brand-red text-white px-6 py-4 rounded-2xl border-4 border-black font-black uppercase tracking-tighter flex items-center gap-2 bento-shadow hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all active:translate-y-[4px] shrink-0"
                >
                  <Play size={20} fill="white" strokeWidth={3} />
                  Watch Tutorial
                </button>
              </div>
            </div>

            <div className="p-8 space-y-12">
              <div className="space-y-4">
                <p className="text-xl text-black font-bold italic leading-tight border-l-4 border-brand-green pl-6">
                  {recipe.description}
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-12">
                <div className="space-y-6">
                  <h3 className="text-2xl font-black text-brand-primary uppercase tracking-tighter flex items-center gap-2">
                    <ChefHat className="text-brand-green" strokeWidth={3} />
                    The Inventory
                  </h3>
                  <ul className="space-y-3">
                    {recipe.ingredients.map((ing, idx) => (
                      <li key={idx} className="flex items-start gap-3 bg-white border-2 border-black p-3 rounded-xl font-bold text-sm">
                        <CheckCircle2 size={18} className="mt-0.5 text-brand-green shrink-0" strokeWidth={3} />
                        <span>{ing}</span>
                      </li>
                    ))}
                    {recipe.missingIngredients.map((ing, idx) => (
                      <li key={idx} className="flex items-start gap-3 bg-red-50 border-2 border-brand-red/30 p-3 rounded-xl font-bold text-sm text-brand-red">
                        <X size={18} className="mt-0.5 shrink-0" strokeWidth={3} />
                        <span>{ing} (MISSING)</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-6">
                  <h3 className="text-2xl font-black text-brand-primary uppercase tracking-tighter flex items-center gap-2">
                    <ChevronRight className="text-brand-green" strokeWidth={3} />
                    Methodology
                  </h3>
                  <div className="space-y-4">
                    {recipe.instructions.map((step, idx) => (
                      <div key={idx} className="flex gap-4 items-start">
                        <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-black text-white font-black shrink-0 text-sm">
                          {idx + 1}
                        </span>
                        <p className="text-black font-bold leading-tight pt-1">{step}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="pt-8 border-t-2 border-black/10">
                 <h3 className="text-xl font-black text-brand-primary uppercase tracking-tighter mb-4">Neural Tip</h3>
                 <div className="bg-accent-blue/20 border-2 border-accent-blue p-6 rounded-3xl">
                   <p className="text-black font-bold italic">
                     This recipe was optimized for your specific pantry combination. To achieve the best "Top Match" score, ensure the pan is pre-heated before adding the aromatics.
                   </p>
                 </div>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
