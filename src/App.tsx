import { useState } from 'react';
import { ChefHat, RotateCcw, UtensilsCrossed, Smartphone, Sparkles, Instagram, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import IngredientInput from './components/IngredientInput';
import RecipeCard from './components/RecipeCard';
import RecipeModal from './components/RecipeModal';
import { Recipe, Preference } from './types';
import { generateRecipes } from './lib/gemini';

export default function App() {
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [preference, setPreference] = useState<Preference>('veg');
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);

  const handleGenerate = async () => {
    if (ingredients.length === 0) return;
    
    setIsLoading(true);
    setError(null);
    setRecipes([]);

    try {
      const generatedRecipes = await generateRecipes(ingredients, preference);
      setRecipes(generatedRecipes);
    } catch (error: any) {
      console.error("Failed to generate recipes:", error);
      if (error?.message?.includes('429') || error?.message?.includes('EXHAUSTED')) {
        setError("Our AI Chef is a bit overwhelmed! Please wait about 30 seconds and try again.");
      } else {
        setError("Something went wrong. Let's try that again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const openRecipe = (recipe: Recipe) => {
    setSelectedRecipe(recipe);
  };

  const handleWatchVideo = (title: string) => {
    const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(title + ' recipe tutorial')}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen pb-24 sm:pb-8 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b-2 border-black">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-center">
          <div className="flex flex-col items-center">
            <h1 className="text-3xl font-black tracking-tighter text-brand-primary">AI SOUS CHEF<span className="text-brand-red">.</span></h1>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10 w-full flex-grow">
        <AnimatePresence mode="wait">
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-12"
            >
              {/* Layout: Input + Results in a bento grid */}
              <div className="grid grid-cols-12 gap-8 items-start">
                {/* Column 1: Input (3 units wide on large screens) */}
                <div className="col-span-12 lg:col-span-4 xl:col-span-3">
                   <IngredientInput 
                    onIngredientsChange={setIngredients}
                    isLoading={isLoading}
                    onGenerate={handleGenerate}
                    preference={preference}
                    onPreferenceChange={setPreference}
                  />
                </div>

                {/* Column 2: Results Display (Rest) */}
                <div className="col-span-12 lg:col-span-8 xl:col-span-9 space-y-8">
                  {error ? (
                    <div className="h-full min-h-[400px] flex flex-col justify-center items-center text-center p-12 bg-white border-2 border-black rounded-[2.5rem] bento-shadow">
                       <div className="w-16 h-16 bg-brand-red rounded-full flex items-center justify-center mb-6 border-2 border-black">
                         <Search size={32} className="text-white" />
                       </div>
                       <h2 className="text-3xl font-black uppercase tracking-tighter text-brand-primary mb-2">Chef's Break!</h2>
                       <p className="text-gray-500 font-bold max-w-sm mb-6">{error}</p>
                       <button 
                         onClick={handleGenerate}
                         className="bg-black text-white px-8 py-3 rounded-xl font-black uppercase text-xs bento-shadow-sm active:translate-y-1 active:shadow-none transition-all"
                       >
                         Try Again
                       </button>
                    </div>
                  ) : recipes.length === 0 && !isLoading ? (
                    <div className="h-full min-h-[400px] flex flex-col justify-center items-center text-center p-12 bg-white border-2 border-black rounded-[2.5rem] bento-shadow border-dashed">
                       <UtensilsCrossed size={64} className="text-gray-200 mb-6" />
                       <h2 className="text-4xl font-black uppercase tracking-tighter text-brand-primary mb-2">Ready to cook?</h2>
                       <p className="text-gray-400 font-bold max-w-sm">Add your ingredients in the pantry and we'll generate the perfect recipes.</p>
                    </div>
                  ) : (
                    <div className="space-y-8">
                      <div className="flex items-center justify-between bg-black text-white px-6 py-3 rounded-2xl">
                        <h3 className="text-sm font-black uppercase tracking-widest">AI Suggestions</h3>
                        <span className="text-[10px] font-black opacity-60">TOP MATCHES: {(ingredients.length * 12) % 100}% RELEVANCE</span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {isLoading ? (
                          Array.from({ length: 3 }).map((_, i) => (
                            <div key={i} className="bg-white border-2 border-black rounded-3xl h-[400px] animate-pulse bento-shadow" />
                          ))
                        ) : (
                          recipes.map((recipe, index) => (
                            <RecipeCard
                              key={recipe.id}
                              recipe={recipe}
                              index={index}
                              onView={() => openRecipe(recipe)}
                              onWatch={() => handleWatchVideo(recipe.title)}
                            />
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
        </AnimatePresence>
      </main>

      {/* Modal */}
      <RecipeModal 
        recipe={selectedRecipe}
        onClose={() => setSelectedRecipe(null)}
      />

      <footer className="mt-auto border-t-2 border-black bg-white py-10 px-6 text-center">
        <p className="text-sm font-black uppercase tracking-widest text-brand-primary italic">
          Built by ❤️ Aravind S Gudi
        </p>
      </footer>
    </div>
  );
}
