import React from 'react';
import { NavLink } from 'react-router-dom';
import { Calendar, Database, UserCheck, ShoppingCart, Settings } from 'lucide-react';

const Navigation = () => {
  const navItems = [
    {
      to: '/app/personalized-plan',
      label: 'Personalized Meal Plan',
      icon: Calendar,
    },
    {
      to: '/app/plans-database',
      label: 'Meal Plans Database',
      icon: Database,
    },
    {
      to: '/app/book-dietitian',
      label: 'Book Dietitian',
      icon: UserCheck,
    },
    {
      to: '/app/cart',
      label: 'Cart',
      icon: ShoppingCart,
    },
    {
      to: '/app/profile-goals',
      label: 'Profile & Goals',
      icon: Settings,
    },
  ];

  return (
    <nav className="bg-white border-b border-gray-200 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex space-x-8 overflow-x-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center space-x-2 py-4 px-2 border-b-2 text-sm font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'border-emerald-500 text-emerald-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`
              }
            >
              <item.icon className="h-5 w-5" />
              <span className="hidden sm:inline">{item.label}</span>
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
