import { useState, useEffect } from 'react';
import { X, Plus, Sparkles, Mic, MicOff } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getVoiceFeedback, speak } from '../lib/voice';

interface IngredientInputProps {
  onIngredientsChange: (ingredients: string[]) => void;
  isLoading: boolean;
  onGenerate: () => void;
  preference: 'veg' | 'non-veg';
  onPreferenceChange: (pref: 'veg' | 'non-veg') => void;
}

const COMMON_INGREDIENTS = [
  'Tomato', 'Onion', 'Garlic', 'Ginger', 'Potato', 'Chicken', 'Rice', 'Pasta', 'Egg', 'Milk', 'Paneer', 'Spinach', 'Lemon', 'Chili'
];

export default function IngredientInput({ onIngredientsChange, isLoading, onGenerate, preference, onPreferenceChange }: IngredientInputProps) {
  const [inputValue, setInputValue] = useState('');
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    onIngredientsChange(selectedIngredients);
  }, [selectedIngredients, onIngredientsChange]);

  useEffect(() => {
    let rec: any = null;
    if (typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = 'en-US';

      let silenceTimer: any;

      rec.onresult = (event: any) => {
        clearTimeout(silenceTimer);
        const transcript = event.results[event.results.length - 1][0].transcript;
        
        if (event.results[event.results.length - 1].isFinal) {
          const newItems = transcript
            .toLowerCase()
            .replace(/i have |and |with |please |add /g, '')
            .split(/,|\.| and | /)
            .map((s: string) => s.trim())
            .filter((s: string) => s.length > 2);
          
          if (newItems.length > 0) {
            setSelectedIngredients(prev => {
              const currentList = [...prev];
              const added: string[] = [];
              newItems.forEach((item: string) => {
                if (item && !currentList.includes(item)) {
                  currentList.push(item);
                  added.push(item);
                }
              });

              if (added.length > 0) {
                // AI Feedback shifted to outside to avoid side effects in updater
                setTimeout(() => {
                  getVoiceFeedback(added).then(feedback => speak(feedback)).catch(console.error);
                }, 0);
              }
              return currentList;
            });
          }
        }

        silenceTimer = setTimeout(() => {
          rec.stop();
          setIsListening(false);
        }, 3000);
      };

      rec.onerror = (event: any) => {
        console.error("Speech Recognition Error:", event.error);
        setIsListening(false);
      };
      
      rec.onend = () => {
        setIsListening(false);
      };
      
      setRecognition(rec);
    }

    return () => {
      if (rec) rec.stop();
    };
  }, [onIngredientsChange]); // Remove selectedIngredients dependency

  const toggleListening = () => {
    if (!recognition) {
      alert("Voice input is not supported in this browser.");
      return;
    }
    
    try {
      if (isListening) {
        recognition.stop();
        setIsListening(false);
      } else {
        recognition.start();
        setIsListening(true);
      }
    } catch (error) {
      console.error("Recognition toggle error:", error);
      setIsListening(false);
    }
  };

  const addIngredient = (name: string) => {
    const trimmed = name.trim();
    if (trimmed && !selectedIngredients.includes(trimmed)) {
      setSelectedIngredients(prev => [...prev, trimmed]);
    }
    setInputValue('');
  };

  const removeIngredient = (name: string) => {
    setSelectedIngredients(prev => prev.filter(i => i !== name));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      addIngredient(inputValue);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-8 p-6 bg-white rounded-3xl border-2 border-black bento-shadow">
      <div className="space-y-4">
        <h2 className="text-2xl font-black uppercase tracking-tight text-brand-primary">Pantry Inventory</h2>
        <div className="relative group">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Search items..."
            className="w-full pl-4 pr-24 py-4 rounded-2xl border-2 border-black focus:outline-none focus:ring-4 focus:ring-brand-primary/10 transition-all font-sans font-bold bg-gray-50/50"
          />
          <div className="absolute right-2 top-2 bottom-2 flex gap-1.5">
            <button
              onClick={toggleListening}
              className={`w-10 h-10 rounded-xl border-2 border-black transition-all flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none ${isListening ? 'bg-brand-red text-white animate-pulse' : 'bg-white text-black hover:bg-gray-50'}`}
              title="Voice Input"
            >
              {isListening ? <MicOff size={18} strokeWidth={3} /> : <Mic size={18} strokeWidth={3} />}
            </button>
            <button
              onClick={() => addIngredient(inputValue)}
              className="w-10 h-10 bg-brand-green text-white border-2 border-black rounded-xl hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all flex items-center justify-center"
              title="Add Ingredient"
            >
              <Plus size={20} strokeWidth={4} />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <AnimatePresence>
            {selectedIngredients.map((ingredient) => (
              <motion.span
                key={ingredient}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className="inline-flex items-center gap-1 px-3 py-1 bg-[#E9F5EF] border-2 border-brand-green text-brand-green rounded-full text-xs font-black uppercase"
              >
                {ingredient}
                <button onClick={() => removeIngredient(ingredient)} className="hover:text-brand-red transition-colors">
                  <X size={14} strokeWidth={3} />
                </button>
              </motion.span>
            ))}
          </AnimatePresence>
        </div>

        <div className="pt-4 space-y-3">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Essentials</p>
          <div className="flex flex-wrap gap-2">
            {COMMON_INGREDIENTS.filter(i => !selectedIngredients.includes(i)).map(i => (
              <button
                key={i}
                onClick={() => addIngredient(i)}
                className="px-3 py-1 border-2 border-gray-200 rounded-full text-xs font-bold text-gray-500 hover:border-black hover:text-black transition-all"
              >
                {i}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t-2 border-black/10 pt-8 space-y-6">
        <div className="space-y-4">
          <label className="text-[10px] font-black uppercase tracking-widest text-center block opacity-50">Dietary Profile</label>
          <div className="flex justify-center gap-3 p-1 bg-gray-100 rounded-2xl border-2 border-black/5">
            <button
              onClick={() => onPreferenceChange('veg')}
              className={`flex-1 py-3 rounded-xl transition-all font-black text-xs uppercase ${
                preference === 'veg'
                  ? 'bg-white border-2 border-black bento-shadow-sm text-brand-green'
                  : 'text-gray-400'
              }`}
            >
              Pure Veg
            </button>
            <button
              onClick={() => onPreferenceChange('non-veg')}
              className={`flex-1 py-3 rounded-xl transition-all font-black text-xs uppercase ${
                preference === 'non-veg'
                  ? 'bg-white border-2 border-black bento-shadow-sm text-brand-red'
                  : 'text-gray-400'
              }`}
            >
              Non-Veg
            </button>
          </div>
        </div>

        <button
          onClick={onGenerate}
          disabled={isLoading || selectedIngredients.length === 0}
          className={`w-full py-5 rounded-2xl bg-brand-green text-white font-black text-xl uppercase tracking-tighter border-2 border-black shadow-[0px_6px_0px_0px_rgba(13,43,29,1)] active:translate-y-1 active:shadow-none transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2`}
        >
          {isLoading ? (
             <div className="animate-spin rounded-full h-6 w-6 border-4 border-white/20 border-t-white"></div>
          ) : (
            <>
              GENERATE RECIPES
              <Sparkles size={20} strokeWidth={3} />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
