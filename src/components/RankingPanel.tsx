import { useState, useEffect } from 'react';
import { Crown, Shield, Swords, X, ChevronDown, ChevronUp } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface RankingPanelProps {
  topConquerors: Array<{ name: string; count: number }>;
}

interface RankingEntry {
  name: string;
  timestamp: number;
}

interface AllianceMember {
  id: string;
  conqueror_id: string;
  member_name: string;
}

const STORAGE_KEYS = {
  region: 'ranking_region',
  conqueror: 'ranking_conqueror',
  emperor: 'ranking_emperor'
};

export default function RankingPanel({ topConquerors }: RankingPanelProps) {
  const [regionEntries, setRegionEntries] = useState<RankingEntry[]>([]);
  const [conquerorEntries, setConquerorEntries] = useState<RankingEntry[]>([]);
  const [emperorEntries, setEmperorEntries] = useState<RankingEntry[]>([]);
  const [newName, setNewName] = useState('');
  const [selectedRank, setSelectedRank] = useState<'region' | 'conqueror' | 'emperor' | null>(null);
  const [allianceMembers, setAllianceMembers] = useState<Map<string, AllianceMember[]>>(new Map());
  const [expandedEntry, setExpandedEntry] = useState<string | null>(null);
  const [conquerorIds, setConquerorIds] = useState<Map<string, string>>(new Map());

  useEffect(() => {
    const loadedRegion = JSON.parse(localStorage.getItem(STORAGE_KEYS.region) || '[]');
    const loadedConqueror = JSON.parse(localStorage.getItem(STORAGE_KEYS.conqueror) || '[]');
    const loadedEmperor = JSON.parse(localStorage.getItem(STORAGE_KEYS.emperor) || '[]');

    setRegionEntries(loadedRegion);
    setConquerorEntries(loadedConqueror);
    setEmperorEntries(loadedEmperor);

    loadConquerorIds();
    loadAllianceMembers();
  }, []);

  const loadConquerorIds = async () => {
    const { data } = await supabase
      .from('conquerors')
      .select('id, name');

    if (data) {
      const idsMap = new Map<string, string>();
      data.forEach((c: { id: string; name: string }) => {
        idsMap.set(c.name.toLowerCase(), c.id);
      });
      setConquerorIds(idsMap);
    }
  };

  const loadAllianceMembers = async () => {
    const { data } = await supabase
      .from('alliance_members')
      .select('*')
      .order('created_at', { ascending: true });

    if (data) {
      const membersMap = new Map<string, AllianceMember[]>();
      data.forEach((member: AllianceMember) => {
        const existing = membersMap.get(member.conqueror_id) || [];
        membersMap.set(member.conqueror_id, [...existing, member]);
      });
      setAllianceMembers(membersMap);
    }
  };

  const addEntry = (rank: 'region' | 'conqueror' | 'emperor') => {
    if (!newName.trim()) return;

    const entry: RankingEntry = {
      name: newName.trim(),
      timestamp: Date.now()
    };

    let updatedEntries: RankingEntry[] = [];

    switch (rank) {
      case 'region':
        updatedEntries = [...regionEntries, entry];
        setRegionEntries(updatedEntries);
        localStorage.setItem(STORAGE_KEYS.region, JSON.stringify(updatedEntries));
        break;
      case 'conqueror':
        updatedEntries = [...conquerorEntries, entry];
        setConquerorEntries(updatedEntries);
        localStorage.setItem(STORAGE_KEYS.conqueror, JSON.stringify(updatedEntries));
        break;
      case 'emperor':
        updatedEntries = [...emperorEntries, entry];
        setEmperorEntries(updatedEntries);
        localStorage.setItem(STORAGE_KEYS.emperor, JSON.stringify(updatedEntries));
        break;
    }

    setNewName('');
    setSelectedRank(null);
  };

  const removeEntry = (rank: 'region' | 'conqueror' | 'emperor', timestamp: number) => {
    let updatedEntries: RankingEntry[] = [];

    switch (rank) {
      case 'region':
        updatedEntries = regionEntries.filter(e => e.timestamp !== timestamp);
        setRegionEntries(updatedEntries);
        localStorage.setItem(STORAGE_KEYS.region, JSON.stringify(updatedEntries));
        break;
      case 'conqueror':
        updatedEntries = conquerorEntries.filter(e => e.timestamp !== timestamp);
        setConquerorEntries(updatedEntries);
        localStorage.setItem(STORAGE_KEYS.conqueror, JSON.stringify(updatedEntries));
        break;
      case 'emperor':
        updatedEntries = emperorEntries.filter(e => e.timestamp !== timestamp);
        setEmperorEntries(updatedEntries);
        localStorage.setItem(STORAGE_KEYS.emperor, JSON.stringify(updatedEntries));
        break;
    }
  };

  const ScrollingNames = ({ entries, rank }: { entries: RankingEntry[], rank: 'region' | 'conqueror' | 'emperor' }) => {
    const displayEntries = entries.length > 0 ? [...entries, ...entries, ...entries, ...entries] : [];

    const getMembersForEntry = (entryName: string) => {
      const conquerorId = conquerorIds.get(entryName.toLowerCase());
      if (!conquerorId) return [];
      return allianceMembers.get(conquerorId) || [];
    };

    const toggleExpanded = (entryName: string) => {
      setExpandedEntry(expandedEntry === entryName ? null : entryName);
    };

    const getRankColor = (index: number) => {
      if (index === 0) return 'text-yellow-300';
      if (index === 1) return 'text-slate-300';
      if (index === 2) return 'text-amber-600';
      return 'text-white';
    };

    const getRankBg = (index: number) => {
      if (index === 0) return 'bg-yellow-500/30';
      if (index === 1) return 'bg-slate-400/30';
      if (index === 2) return 'bg-amber-700/30';
      return 'bg-transparent';
    };

    return (
      <div className="h-auto max-h-32 overflow-y-auto relative">
        {displayEntries.length > 0 ? (
          <div className="space-y-1">
            {entries.map((entry, index) => {
              const members = getMembersForEntry(entry.name);
              const isExpanded = expandedEntry === entry.name;

              return (
                <div key={entry.timestamp}>
                  <div className={`flex items-center justify-between px-2 py-1 group rounded ${getRankBg(index)}`}>
                    <div className="flex items-center gap-2 flex-1">
                      <span className={`text-base font-black uppercase tracking-wide min-w-[24px] ${getRankColor(index)}`}>
                        {index + 1}.
                      </span>
                      <span className="text-lg font-black text-white uppercase tracking-wide">
                        {entry.name}
                      </span>
                      {members.length > 0 && (
                        <button
                          onClick={() => toggleExpanded(entry.name)}
                          className="text-white/70 hover:text-white transition-colors"
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-3 h-3" />
                          ) : (
                            <ChevronDown className="w-3 h-3" />
                          )}
                        </button>
                      )}
                    </div>
                    <button
                      onClick={() => removeEntry(rank, entry.timestamp)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 hover:bg-white/20 rounded"
                    >
                      <X className="w-3 h-3 text-white" />
                    </button>
                  </div>
                  {isExpanded && members.length > 0 && (
                    <div className="ml-4 space-y-1 mb-2">
                      {members.map((member) => (
                        <div
                          key={member.id}
                          className="text-base font-semibold text-white/90 px-2 py-1"
                        >
                          • {member.member_name}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="h-16 flex items-center justify-center">
            <p className="text-xs text-white/70 italic">Henüz kimse yok</p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="hidden fixed bottom-6 left-1/2 transform -translate-x-1/2 z-20 flex gap-3 items-end">
      <div className="bg-red-600 rounded-lg shadow-lg p-3" style={{ width: '130px' }}>
        <div className="flex items-center justify-center gap-1.5 mb-2">
          <Shield className="w-3.5 h-3.5 text-white" />
          <p className="text-xs font-bold text-white uppercase tracking-wide">Bölge Hanı</p>
        </div>
        <ScrollingNames entries={regionEntries} rank="region" />
        <button
          onClick={() => setSelectedRank('region')}
          className="w-full mt-2 px-2 py-1 bg-white/20 hover:bg-white/30 rounded text-xs font-semibold text-white transition-colors"
        >
          + Ekle
        </button>
      </div>

      <div className="bg-amber-600 rounded-lg shadow-lg p-3.5" style={{ width: '160px' }}>
        <div className="flex items-center justify-center gap-2 mb-2">
          <Swords className="w-4 h-4 text-white" />
          <p className="text-sm font-bold text-white uppercase tracking-wide">Hükümdar</p>
        </div>
        <ScrollingNames entries={conquerorEntries} rank="conqueror" />
        <button
          onClick={() => setSelectedRank('conqueror')}
          className="w-full mt-2 px-2.5 py-1.5 bg-white/20 hover:bg-white/30 rounded-lg text-xs font-semibold text-white transition-colors"
        >
          + Ekle
        </button>
      </div>

      <div className="bg-purple-700 rounded-xl shadow-xl p-4 relative" style={{ width: '190px' }}>
        <div className="relative">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Crown className="w-5 h-5 text-yellow-300" />
            <p className="text-base font-bold text-yellow-200 uppercase tracking-wide">İmparator</p>
          </div>
          <ScrollingNames entries={emperorEntries} rank="emperor" />
          <button
            onClick={() => setSelectedRank('emperor')}
            className="w-full mt-2 px-3 py-2 bg-yellow-400/30 hover:bg-yellow-400/40 rounded-lg text-sm font-bold text-yellow-200 transition-colors"
          >
            + Ekle
          </button>
        </div>
      </div>

      {selectedRank && (
        <>
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            onClick={() => {
              setSelectedRank(null);
              setNewName('');
            }}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6">
              <h3 className="text-lg font-bold text-slate-900 mb-4">
                {selectedRank === 'region' && 'Bölge Hanı Ekle'}
                {selectedRank === 'conqueror' && 'Hükümdar Ekle'}
                {selectedRank === 'emperor' && 'İmparator Ekle'}
              </h3>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') addEntry(selectedRank);
                }}
                placeholder="İsim girin..."
                className="w-full px-4 py-3 border-2 border-slate-300 rounded-lg focus:border-amber-500 focus:outline-none text-sm"
                autoFocus
              />
              <div className="flex gap-3 mt-4">
                <button
                  onClick={() => {
                    setSelectedRank(null);
                    setNewName('');
                  }}
                  className="flex-1 px-4 py-2.5 rounded-lg border-2 border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 transition-colors"
                >
                  İptal
                </button>
                <button
                  onClick={() => addEntry(selectedRank)}
                  className="flex-1 px-4 py-2.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold transition-colors"
                >
                  Ekle
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
