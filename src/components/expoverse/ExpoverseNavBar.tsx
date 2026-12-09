import React from 'react';
import { ArrowLeft, Building2, Calendar, Compass, Globe2, Handshake, ShieldCheck, Sparkles, Ticket } from 'lucide-react';

export type ExpoverseTab =
  | 'entrance'
  | 'cities'
  | 'city-detail'
  | 'programmes'
  | 'programme-detail'
  | 'booth-detail'
  | 'exhibitor'
  | 'events'
  | 'sponsors'
  | 'visitor';

interface ExpoverseNavBarProps {
  activeTab: ExpoverseTab;
  onSelectTab: (tab: ExpoverseTab) => void;
  isAdmin: boolean;
  onOpenOwnerCommand: () => void;
  onBackHome: () => void;
  selectedCityName?: string;
  selectedProgrammeTitle?: string;
}

export const ExpoverseNavBar: React.FC<ExpoverseNavBarProps> = ({
  activeTab,
  onSelectTab,
  isAdmin,
  onOpenOwnerCommand,
  onBackHome,
  selectedCityName,
  selectedProgrammeTitle
}) => {
  const navItems: Array<{ id: ExpoverseTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'entrance', label: 'Universe Entrance', icon: Compass },
    { id: 'programmes', label: 'Global Summits (24)', icon: Sparkles },
    { id: 'cities', label: '12 Exhibition Cities', icon: Globe2 },
    { id: 'events', label: 'Global Events', icon: Calendar },
    { id: 'exhibitor', label: 'Exhibitor Portal & Booth Forge', icon: Building2 },
    { id: 'sponsors', label: 'Sponsorships', icon: Handshake },
    { id: 'visitor', label: 'Visitor Pass', icon: Ticket }
  ];

  return (
    <div className="bg-[#0B0F19] border-b border-[#1E273B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackHome}
            className="flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white border border-[#243047] bg-[#0E131F] px-2.5 py-1.5 rounded-lg transition cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#FFD700]" />
            <span>BAA Home</span>
          </button>

          <div className="flex items-center gap-2 text-xs text-slate-400 truncate">
            <span className="font-heading font-bold text-white tracking-tight">BAA EXPOVERSE</span>
            {selectedCityName && (activeTab === 'city-detail' || activeTab === 'booth-detail') && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#38BDF8] font-medium truncate">{selectedCityName}</span>
              </>
            )}
            {selectedProgrammeTitle && activeTab === 'programme-detail' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#FFD700] font-medium truncate">{selectedProgrammeTitle}</span>
              </>
            )}
          </div>
        </div>

        <nav className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5" aria-label="EXPOVERSE navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              activeTab === item.id ||
              (item.id === 'cities' && (activeTab === 'city-detail' || activeTab === 'booth-detail')) ||
              (item.id === 'programmes' && activeTab === 'programme-detail');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 border transition cursor-pointer ${
                  isActive
                    ? 'bg-[#FFD700] text-[#07090F] border-[#FFD700]'
                    : 'bg-[#0E131F] text-slate-300 border-[#1E273B] hover:border-[#38BDF8]/60 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}

          {isAdmin && (
            <button
              type="button"
              onClick={onOpenOwnerCommand}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 border border-emerald-500/50 bg-emerald-950/60 text-emerald-300 hover:bg-emerald-900/70 transition cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Owner Command</span>
            </button>
          )}
        </nav>
      </div>
    </div>
  );
};
