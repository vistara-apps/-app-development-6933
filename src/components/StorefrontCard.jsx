import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Eye, ShoppingCart, DollarSign } from 'lucide-react';

const StorefrontCard = ({ storefront }) => {
  return (
    <div className="card hover:shadow-lg transition-shadow duration-250">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-text-primary">{storefront.name}</h3>
        <Link
          to={`/storefront/${storefront.id}`}
          className="p-2 text-text-secondary hover:text-primary transition-colors rounded-md"
        >
          <ExternalLink className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="text-center">
          <div className="flex items-center justify-center w-8 h-8 bg-blue-100 rounded-lg mx-auto mb-2">
            <ShoppingCart className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-sm text-text-secondary">Products</p>
          <p className="font-semibold text-text-primary">{storefront.products}</p>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center w-8 h-8 bg-green-100 rounded-lg mx-auto mb-2">
            <Eye className="w-4 h-4 text-green-600" />
          </div>
          <p className="text-sm text-text-secondary">Views</p>
          <p className="font-semibold text-text-primary">{storefront.views.toLocaleString()}</p>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center w-8 h-8 bg-purple-100 rounded-lg mx-auto mb-2">
            <DollarSign className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-sm text-text-secondary">Sales</p>
          <p className="font-semibold text-text-primary">${storefront.sales}</p>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
        <p className="text-sm text-text-secondary">
          Updated {new Date(storefront.lastUpdated).toLocaleDateString()}
        </p>
        <Link
          to={`/storefront/${storefront.id}`}
          className="text-primary hover:underline text-sm font-medium"
        >
          View Store
        </Link>
      </div>
    </div>
  );
};

export default StorefrontCard;