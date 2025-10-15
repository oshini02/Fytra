import React from 'react';
import { Clock, Users } from 'lucide-react';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=1200&auto=format&fit=crop';

function cn(...cls) {
  return cls.filter(Boolean).join(' ');
}

const MealCard = ({
  meal,
  showNutrition = true,
  className = '',
  cardHeight = 430,         
  imageHeight = 200,   
}) => {
  if (!meal || typeof meal !== 'object') return null;

  const name = meal?.name ?? 'Meal';
  const description = meal?.description ?? '';
  const image = meal?.image || FALLBACK_IMG;
  const difficulty = (meal?.difficulty || 'Easy').toString();
  const cookingTime = Number.isFinite(meal?.cookingTime) ? meal.cookingTime : 0;

  const calories = meal?.nutrition?.calories ?? 0;
  const protein  = meal?.nutrition?.protein ?? 0;

  return (
    <div
      className={cn(
        'rounded-xl shadow-sm border border-gray-200 bg-white overflow-hidden transition-shadow duration-300 hover:shadow-md',
        'flex flex-col',         
        className
      )}
      style={{ height: cardHeight }} 
    >
      {/* Image */}
      <div className="relative" style={{ height: imageHeight }}>
        <img
          src={image}
          alt={name}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <div className="absolute bottom-3 left-3 bg-white/95 backdrop-blur px-2 py-1 rounded-full text-xs font-medium text-emerald-700 capitalize border border-emerald-100">
          {difficulty}
        </div>
      </div>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col min-h-0">
        {/* Title */}
        <h3 className="font-semibold text-gray-900 leading-snug mb-1 line-clamp-2">
          {name}
        </h3>

        {description ? (
          <p className="text-sm text-gray-600 line-clamp-2 mb-3 min-h-[40px]">
            {description}
          </p>
        ) : (
          <div className="mb-3 min-h-[40px]" />
        )}

        {/* Meta */}
        <div className="flex items-center text-sm text-gray-500 space-x-4 mb-3">
          <div className="flex items-center space-x-1">
            <Clock className="h-4 w-4" />
            <span>{cookingTime} min</span>
          </div>
          <div className="flex items-center space-x-1">
            <Users className="h-4 w-4" />
            <span>1 serving</span>
          </div>
        </div>

        {/* Push nutrition to the bottom */}
        <div className="mt-auto">
          {showNutrition && (
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-emerald-50 p-2 rounded text-center border border-emerald-100">
                <div className="font-semibold text-emerald-700">{calories}</div>
                <div className="text-emerald-600">Calories</div>
              </div>
              <div className="bg-orange-50 p-2 rounded text-center border border-orange-100">
                <div className="font-semibold text-orange-700">{protein}g</div>
                <div className="text-orange-600">Protein</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MealCard;
