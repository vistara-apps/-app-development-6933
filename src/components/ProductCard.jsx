import React from 'react';
import { Star, ShoppingCart } from 'lucide-react';

const ProductCard = ({ product, onAddToCart, variant = 'default' }) => {
  const isCompact = variant === 'compact';

  return (
    <div className={`card hover:shadow-lg transition-all duration-250 ${isCompact ? 'p-4' : ''}`}>
      <div className="aspect-square bg-gray-100 rounded-lg mb-4 overflow-hidden">
        <img
          src={product.image}
          alt={product.title}
          className="w-full h-full object-cover hover:scale-105 transition-transform duration-250"
        />
      </div>

      <div className="space-y-3">
        <div>
          <h3 className={`font-semibold text-text-primary ${isCompact ? 'text-sm' : 'text-lg'} line-clamp-2`}>
            {product.title}
          </h3>
          <p className={`text-text-secondary ${isCompact ? 'text-xs' : 'text-sm'} line-clamp-2 mt-1`}>
            {product.description}
          </p>
        </div>

        <div className="flex items-center space-x-1">
          <Star className="w-4 h-4 text-yellow-400 fill-current" />
          <span className="text-sm text-text-secondary">
            {product.rating} ({product.reviews})
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className={`font-bold text-primary ${isCompact ? 'text-lg' : 'text-xl'}`}>
            ${product.price}
          </span>
          <button
            onClick={() => onAddToCart(product)}
            className={`flex items-center space-x-2 bg-primary text-white rounded-lg font-medium hover:opacity-90 transition-opacity ${
              isCompact ? 'px-3 py-2 text-sm' : 'px-4 py-2'
            }`}
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Add</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;