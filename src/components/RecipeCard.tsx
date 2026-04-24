import { Recipe } from '../types';
import { Clock, Play, Eye } from 'lucide-react';
import { motion } from 'motion/react';

interface RecipeCardProps {
  recipe: Recipe;
  onView: () => void;
  onWatch: () => void;
  index: number;
}

const COLORS = ['bg-accent-yellow', 'bg-accent-blue', 'bg-accent-lime', 'bg-accent-pink'];

export default function RecipeCard({ recipe, onView, onWatch, index }: RecipeCardProps) {
  const bgColor = COLORS[index % COLORS.length];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className={`group ${bgColor} border-2 border-black rounded-3xl overflow-hidden bento-shadow hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all duration-300 flex flex-col h-full relative`}
    >
      <div className="p-5 flex-1 flex flex-col pt-8">
        <div className="absolute top-3 left-3 flex gap-2 z-10">
          <div className="bg-white border-2 border-black px-2 py-0.5 rounded flex items-center gap-1 text-[10px] font-black text-black">
            <Clock size={12} strokeWidth={3} />
            {recipe.cookingTime.toUpperCase()}
          </div>
        </div>

        <div className="absolute top-0 right-0 bg-black text-white px-3 py-1 font-black text-[10px] rounded-bl-xl uppercase tracking-tighter italic z-10">
          AI Match: {95 + (index % 5)}%
        </div>

        <div className="flex-1 space-y-2 mt-4">
          <h3 className="text-xl font-black leading-tight mb-2 uppercase tracking-tighter">{recipe.title}</h3>
          <p className="text-sm font-bold text-black/60 line-clamp-2 leading-tight italic">{recipe.description}</p>
        </div>

        <div className="mt-5 flex gap-2">
          <button
            onClick={onView}
            className="flex-1 bg-white border-2 border-black text-black py-3 rounded-xl flex items-center justify-center gap-2 font-black text-xs uppercase hover:bg-gray-50 transition-all bento-shadow-sm active:shadow-none active:translate-y-[2px]"
          >
            <Eye size={16} strokeWidth={3} />
            View
          </button>
          <button
            onClick={onWatch}
            className="w-12 h-12 bg-white border-2 border-black text-black rounded-xl hover:bg-gray-50 transition-all flex items-center justify-center bento-shadow-sm active:shadow-none active:translate-y-[2px]"
          >
            <Play size={18} fill="black" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
