import React, { useState } from 'react';
import { 
  Home, 
  LayoutGrid, 
  Settings, 
  User, 
  Navigation, 
  ChevronLeft, 
  Search, 
  FileUp,
  Loader2,
  Menu
} from 'lucide-react';
import { SidebarProps } from '../types';

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, toggleSidebar, onSearch, isSearching }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchActive, setIsSearchActive] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchQuery);
  };

  return (
    <div className="flex h-full shadow-2xl transition-all duration-300">
      {/* Primary Navigation Rail (Dark) */}
      <div className="w-[70px] bg-[#6D6B65] flex flex-col items-center py-6 gap-8 text-white/70 h-full backdrop-blur-md bg-opacity-90 z-20">
        <button 
            onClick={toggleSidebar}
            className="mb-4 text-orange-400 opacity-100 hover:text-orange-300 transition-colors"
        >
          {isOpen ? (
             <Navigation size={32} strokeWidth={2.5} className="transform -rotate-45" />
          ) : (
             <Menu size={32} />
          )}
         
        </button>
        
        <button className="p-2 hover:bg-white/10 rounded-xl transition-colors text-orange-100">
          <Home size={24} />
        </button>
        
        <button className="p-2 hover:bg-white/10 rounded-xl transition-colors">
          <LayoutGrid size={24} />
        </button>

        <div className="mt-auto flex flex-col gap-6 mb-4">
          <button className="p-2 hover:bg-white/10 rounded-xl transition-colors">
            <User size={24} />
          </button>
          <button className="p-2 hover:bg-white/10 rounded-xl transition-colors">
            <Settings size={24} />
          </button>
        </div>
      </div>

      {/* Secondary Panel (Content) */}
      <div 
        className={`bg-[#F9F6F0] w-[340px] flex flex-col border-r border-gray-200 transition-all duration-300 ease-in-out relative z-10 ${isOpen ? 'translate-x-0 opacity-100' : '-translate-x-[340px] opacity-0 w-0 overflow-hidden'}`}
      >
        {/* Header */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-2 text-orange-400 mb-6 cursor-pointer hover:text-orange-500 transition-colors">
            <ChevronLeft size={16} />
            <span className="text-sm font-medium">Define Area of Interest</span>
          </div>

          <h2 className="text-gray-900 font-semibold text-lg leading-tight mb-4">
            Define the area(s) <span className="font-normal text-gray-600">where you will apply your object count & detection model</span>
          </h2>
          
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
            Options:
          </p>
        </div>

        {/* Content Actions */}
        <div className="p-6 flex flex-col gap-4">
          {/* Search Card - Interactive */}
          <div 
            className={`bg-[#EFEDE6] p-4 rounded-lg transition-all duration-200 border ${isSearchActive ? 'bg-white border-orange-400 ring-2 ring-orange-100' : 'border-transparent hover:border-gray-300 hover:bg-[#E5E2D8]'} cursor-text group`}
            onClick={() => setIsSearchActive(true)}
          >
            <div className="flex items-start gap-3">
              {isSearching ? (
                 <Loader2 className="text-orange-500 mt-1 animate-spin" size={18} />
              ) : (
                 <Search className={`mt-1 transition-colors ${isSearchActive ? 'text-orange-500' : 'text-gray-500'}`} size={18} />
              )}
              
              <div className="flex flex-col flex-1">
                <span className={`text-gray-800 font-bold text-sm mb-1 ${isSearchActive ? 'text-orange-900' : ''}`}>Search</span>
                
                {isSearchActive ? (
                    <form onSubmit={handleSearchSubmit}>
                        <input 
                            autoFocus
                            type="text" 
                            className="w-full bg-transparent border-b border-orange-200 focus:border-orange-500 outline-none text-sm text-gray-800 placeholder-gray-400 pb-1"
                            placeholder="Enter city or address..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onBlur={() => !searchQuery && setIsSearchActive(false)}
                        />
                    </form>
                ) : (
                    <>
                        <span className="text-gray-500 text-sm">for a city, town...</span>
                        <span className="text-gray-500 text-sm">or <span className="font-bold text-gray-700">draw</span> area on map</span>
                    </>
                )}
              </div>
            </div>
          </div>

          {/* Upload Card */}
          <div className="bg-[#EFEDE6] p-4 rounded-lg hover:bg-[#E5E2D8] transition-colors cursor-pointer group flex items-center gap-3 border border-transparent hover:border-gray-300">
            <FileUp className="text-gray-500" size={18} />
            <span className="text-gray-500 text-sm font-medium">Uploading a shape file</span>
          </div>
        </div>

        {/* Footer / Info area placeholder */}
        <div className="mt-auto p-6 text-gray-400 text-xs text-center">
          Step 1 of 3
        </div>
      </div>
    </div>
  );
};