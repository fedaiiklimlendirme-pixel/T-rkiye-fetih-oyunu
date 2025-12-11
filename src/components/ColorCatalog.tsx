import { useState, useEffect } from 'react';
import { X, Save, Trash2, Users, UserX, Skull, Edit2 } from 'lucide-react';
import { colorPatterns, ColorPattern } from '../data/colorPatterns';
import { supabase } from '../lib/supabase';

interface ColorCatalogProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPattern: (pattern: ColorPattern, conquerorId?: string, openModal?: boolean) => void;
  currentSelectedConquerorId?: string | null;
  onConquerorDelete?: () => void;
}

interface Conqueror {
  id: string;
  name: string;
  color_pattern: string;
  color_name: string;
  pattern_id: number;
  protection_tokens: number;
  alliance_id?: string | null;
  alliance_leader?: boolean;
  separation_tokens?: number;
  betrayal_tokens?: number;
  imprisoned?: boolean;
  imprisoned_by?: string | null;
  alliance_tokens?: number;
}

const ColorCatalog = ({ isOpen, onClose, onSelectPattern, currentSelectedConquerorId, onConquerorDelete }: ColorCatalogProps) => {
  const [conquerors, setConquerors] = useState<Conqueror[]>([]);
  const [editingNames, setEditingNames] = useState<Map<number, string>>(new Map());
  const [editingTokens, setEditingTokens] = useState<Map<number, number>>(new Map());
  const [showAllianceModal, setShowAllianceModal] = useState(false);
  const [allianceLeader, setAllianceLeader] = useState<Conqueror | null>(null);
  const [selectedAllyIds, setSelectedAllyIds] = useState<Set<string>>(new Set());
  const [showAllianceActionsModal, setShowAllianceActionsModal] = useState(false);
  const [selectedAlliance, setSelectedAlliance] = useState<{ leader: Conqueror; members: Conqueror[] } | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadConquerors();
    }
  }, [isOpen]);

  const loadConquerors = async () => {
    const { data } = await supabase
      .from('conquerors')
      .select('*')
      .order('created_at', { ascending: true });

    if (data) {
      setConquerors(data);
    }
  };

  const handleOpenAllianceModal = (conqueror: Conqueror) => {
    if (conqueror.alliance_id) {
      const allies = conquerors.filter(c => c.alliance_id === conqueror.alliance_id && c.id !== conqueror.id);
      setSelectedAllyIds(new Set(allies.map(a => a.id)));
    } else {
      setSelectedAllyIds(new Set());
    }
    setAllianceLeader(conqueror);
    setShowAllianceModal(true);
  };

  const handleSaveAlliance = async () => {
    if (!allianceLeader) return;

    const allianceId = allianceLeader.alliance_id || crypto.randomUUID();
    const allyIdsArray = Array.from(selectedAllyIds);

    if (allyIdsArray.length === 0) {
      await supabase
        .from('conquerors')
        .update({
          alliance_id: null,
          alliance_leader: false
        })
        .eq('alliance_id', allianceId);
    } else {
      await supabase
        .from('conquerors')
        .update({
          alliance_id: allianceId,
          alliance_leader: true
        })
        .eq('id', allianceLeader.id);

      await supabase
        .from('conquerors')
        .update({
          alliance_id: allianceId,
          alliance_leader: false
        })
        .in('id', allyIdsArray);

      for (const allyId of allyIdsArray) {
        const ally = conquerors.find(c => c.id === allyId);
        if (ally?.imprisoned) {
          await supabase
            .from('conquerors')
            .update({
              imprisoned: false,
              imprisoned_by: null
            })
            .eq('id', allyId);
        }
      }

      const previousAllies = conquerors.filter(
        c => c.alliance_id === allianceId && c.id !== allianceLeader.id && !allyIdsArray.includes(c.id)
      );

      if (previousAllies.length > 0) {
        await supabase
          .from('conquerors')
          .update({
            alliance_id: null,
            alliance_leader: false
          })
          .in('id', previousAllies.map(a => a.id));
      }
    }

    await loadConquerors();
    setShowAllianceModal(false);
    setAllianceLeader(null);
    setSelectedAllyIds(new Set());
  };

  const toggleAllySelection = (conquerorId: string) => {
    setSelectedAllyIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(conquerorId)) {
        newSet.delete(conquerorId);
      } else {
        newSet.add(conquerorId);
      }
      return newSet;
    });
  };

  const handleOpenAllianceActions = (leader: Conqueror, members: Conqueror[]) => {
    setSelectedAlliance({ leader, members });
    setShowAllianceActionsModal(true);
  };

  const handleSeparation = async (conquerorId: string) => {
    const conqueror = conquerors.find(c => c.id === conquerorId);
    if (!conqueror || !conqueror.alliance_id) return;

    const allianceMembers = conquerors.filter(c => c.alliance_id === conqueror.alliance_id);
    const updatedSeparationTokens = (conqueror.separation_tokens || 0) + 1;

    await supabase
      .from('conquerors')
      .update({ separation_tokens: updatedSeparationTokens })
      .eq('id', conquerorId);

    if (allianceMembers.length === 2) {
      const partner = allianceMembers.find(m => m.id !== conquerorId);
      if (partner && (partner.separation_tokens || 0) >= 1) {
        await supabase
          .from('conquerors')
          .update({
            alliance_id: null,
            alliance_leader: false,
            separation_tokens: 0
          })
          .eq('alliance_id', conqueror.alliance_id);
      }
    } else {
      const allVoted = allianceMembers.every(m =>
        m.id === conquerorId ? updatedSeparationTokens >= 1 : (m.separation_tokens || 0) >= 1
      );

      if (allVoted) {
        await supabase
          .from('conquerors')
          .update({
            alliance_id: null,
            alliance_leader: false,
            separation_tokens: 0
          })
          .eq('alliance_id', conqueror.alliance_id);
      }
    }

    await loadConquerors();
  };

  const handleBetrayal = async (betrayerId: string, victimId: string) => {
    const betrayer = conquerors.find(c => c.id === betrayerId);
    const victim = conquerors.find(c => c.id === victimId);

    if (!betrayer || !victim || !betrayer.alliance_id) return;

    await supabase
      .from('conquerors')
      .update({ betrayal_tokens: (betrayer.betrayal_tokens || 0) + 1 })
      .eq('id', betrayerId);

    if ((betrayer.betrayal_tokens || 0) + 1 >= 1) {
      const { data: victimDistricts } = await supabase
        .from('district_colors')
        .select('*')
        .eq('conqueror_id', victimId);

      if (victimDistricts && victimDistricts.length > 0) {
        const halfCount = Math.floor(victimDistricts.length / 2);
        const districtsToSteal = victimDistricts.slice(0, halfCount);

        for (const district of districtsToSteal) {
          await supabase
            .from('district_colors')
            .update({ conqueror_id: betrayerId })
            .eq('id', district.id);
        }
      }

      await supabase
        .from('conquerors')
        .update({
          imprisoned: true,
          imprisoned_by: betrayerId,
          alliance_id: null,
          alliance_leader: false,
          betrayal_tokens: 0,
          separation_tokens: 0
        })
        .eq('id', victimId);

      await supabase
        .from('conquerors')
        .update({
          alliance_id: null,
          alliance_leader: false,
          betrayal_tokens: 0,
          separation_tokens: 0
        })
        .eq('id', betrayerId);
    }

    await loadConquerors();
  };

  const getAllianceMembers = (allianceId: string | null | undefined) => {
    if (!allianceId) return [];
    return conquerors.filter(c => c.alliance_id === allianceId);
  };

  const getGroupedConquerors = () => {
    const alliances: { leader: Conqueror; members: Conqueror[] }[] = [];
    const independents: Conqueror[] = [];

    const processedAllianceIds = new Set<string>();

    conquerors.forEach(conqueror => {
      if (conqueror.alliance_id && !processedAllianceIds.has(conqueror.alliance_id)) {
        processedAllianceIds.add(conqueror.alliance_id);
        const members = getAllianceMembers(conqueror.alliance_id);
        const leader = members.find(m => m.alliance_leader) || members[0];
        const otherMembers = members.filter(m => m.id !== leader.id);
        alliances.push({ leader, members: otherMembers });
      } else if (!conqueror.alliance_id) {
        independents.push(conqueror);
      }
    });

    return { alliances, independents };
  };

  const handleSaveConqueror = async (pattern: ColorPattern) => {
    const name = editingNames.get(pattern.id)?.trim();
    const tokens = editingTokens.get(pattern.id) || 0;

    if (!name) return;

    const existingConqueror = conquerors.find(c => c.pattern_id === pattern.id);

    if (existingConqueror) {
      await supabase
        .from('conquerors')
        .update({
          name,
          protection_tokens: tokens
        })
        .eq('id', existingConqueror.id);
    } else {
      await supabase
        .from('conquerors')
        .insert({
          name,
          color_pattern: pattern.pattern,
          color_name: pattern.name,
          pattern_id: pattern.id,
          protection_tokens: tokens
        });
    }

    setEditingNames(prev => {
      const newMap = new Map(prev);
      newMap.delete(pattern.id);
      return newMap;
    });

    setEditingTokens(prev => {
      const newMap = new Map(prev);
      newMap.delete(pattern.id);
      return newMap;
    });

    await loadConquerors();
  };

  const handleDeleteConqueror = async (pattern: ColorPattern) => {
    const conqueror = conquerors.find(c => c.pattern_id === pattern.id);
    if (!conqueror) return;

    const { data: districtColorData } = await supabase
      .from('district_colors')
      .select('district_name')
      .eq('conqueror_id', conqueror.id);

    if (districtColorData && districtColorData.length > 0) {
      const districtNames = districtColorData.map(d => d.district_name);

      await supabase
        .from('color_history')
        .delete()
        .in('district_name', districtNames);
    }

    await supabase
      .from('district_colors')
      .delete()
      .eq('conqueror_id', conqueror.id);

    await supabase
      .from('conquests')
      .delete()
      .eq('conqueror_id', conqueror.id);

    await supabase
      .from('alliance_members')
      .delete()
      .eq('conqueror_id', conqueror.id);

    await supabase
      .from('conquerors')
      .delete()
      .eq('id', conqueror.id);

    setEditingNames(prev => {
      const newMap = new Map(prev);
      newMap.delete(pattern.id);
      return newMap;
    });

    await loadConquerors();
    if (onConquerorDelete) {
      onConquerorDelete();
    }
  };

  const handleSelectConqueror = (pattern: ColorPattern) => {
    const conqueror = conquerors.find(c => c.pattern_id === pattern.id);
    if (conqueror) {
      const newSelectedId = currentSelectedConquerorId === conqueror.id ? null : conqueror.id;
      onSelectPattern(pattern, newSelectedId || undefined);
    }
  };

  const getConquerorForPattern = (patternId: number) => {
    return conquerors.find(c => c.pattern_id === patternId);
  };

  if (!isOpen) return null;

  const { alliances, independents } = getGroupedConquerors();

  const renderConquerorCard = (pattern: ColorPattern, conqueror: Conqueror | undefined, showAllianceIndicator: boolean = false) => {
    const editingName = editingNames.get(pattern.id);
    const isEditing = editingName !== undefined;
    const isSelected = conqueror && currentSelectedConquerorId === conqueror.id;

    return (
      <div
        key={pattern.id}
        className={`border rounded-lg overflow-hidden transition-all ${
          isSelected ? 'ring-2 ring-blue-500 shadow-lg' : 'shadow-sm hover:shadow-md'
        }`}
      >
        <div className="flex items-center gap-2 p-3">
          <div
            className="w-12 h-12 rounded shadow-sm flex-shrink-0 cursor-pointer hover:scale-105 transition-transform"
            style={{ background: pattern.pattern }}
            onClick={() => {
              if (conqueror) {
                handleSelectConqueror(pattern);
              }
            }}
            onContextMenu={(e) => {
              e.preventDefault();
              if (conqueror) {
                onSelectPattern(pattern, conqueror.id, true);
              }
            }}
            title={conqueror ? 'Sol tık: Renk seç | Sağ tık: Detayları gör' : ''}
          />
          <div className="flex-1 min-w-0 space-y-1">
            <div>
              <p className="text-xs font-medium text-slate-500 truncate">{pattern.name}</p>
              {conqueror && !isEditing ? (
                <div className="flex items-center gap-1.5">
                  <p className="text-xl text-slate-900 truncate font-black leading-tight uppercase">{conqueror.name}</p>
                  <button
                    onClick={() => {
                      const newMap = new Map(editingNames);
                      newMap.set(pattern.id, conqueror.name);
                      setEditingNames(newMap);
                      const tokenMap = new Map(editingTokens);
                      tokenMap.set(pattern.id, conqueror.protection_tokens || 0);
                      setEditingTokens(tokenMap);
                    }}
                    className="p-0.5 rounded hover:bg-slate-200 text-slate-600 transition-colors flex-shrink-0"
                    title="İsmi ve koruma askerini düzenle"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  {showAllianceIndicator && conqueror.alliance_id && (
                    <Users className="w-4 h-4 text-blue-600 flex-shrink-0" title="İttifak üyesi" />
                  )}
                  {conqueror.imprisoned && (
                    <span className="text-xs px-2 py-0.5 bg-gray-800 text-white rounded font-bold" title="Zindanda">
                      🔒 ZİNDAN
                    </span>
                  )}
                </div>
              ) : (
                <input
                  type="text"
                  placeholder="Fetihçi adı yazın..."
                  value={isEditing ? editingName : ''}
                  onChange={(e) => {
                    const newMap = new Map(editingNames);
                    newMap.set(pattern.id, e.target.value);
                    setEditingNames(newMap);
                  }}
                  onFocus={() => {
                    if (!isEditing) {
                      const newMap = new Map(editingNames);
                      newMap.set(pattern.id, conqueror?.name || '');
                      setEditingNames(newMap);
                      const tokenMap = new Map(editingTokens);
                      tokenMap.set(pattern.id, conqueror?.protection_tokens || 0);
                      setEditingTokens(tokenMap);
                    }
                  }}
                  className="w-full text-base px-2 py-1 border rounded focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none font-semibold"
                />
              )}
            </div>
            {(conqueror || isEditing) && (
              <div className="space-y-1">
                {conqueror && !isEditing ? (
                  <>
                    <p className="text-sm text-amber-700 font-semibold">
                      🛡️ {conqueror.protection_tokens} Koruma Askeri
                    </p>
                    {conqueror.alliance_id && (
                      <p className="text-xs text-blue-700 font-semibold">
                        🤝 {conqueror.alliance_tokens || 0} İttifak Jetonu
                      </p>
                    )}
                  </>
                ) : isEditing ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-600 whitespace-nowrap">Koruma:</span>
                    <input
                      type="number"
                      placeholder="0"
                      min="0"
                      value={editingTokens.get(pattern.id) ?? ''}
                      onChange={(e) => {
                        const newMap = new Map(editingTokens);
                        const value = e.target.value === '' ? 0 : parseInt(e.target.value) || 0;
                        newMap.set(pattern.id, value);
                        setEditingTokens(newMap);
                      }}
                      className="flex-1 text-sm px-2 py-1 border rounded focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
                    />
                  </div>
                ) : null}
              </div>
            )}
          </div>
          <div className="flex gap-1 flex-shrink-0">
            {isEditing && (
              <button
                onClick={() => handleSaveConqueror(pattern)}
                disabled={!editingName?.trim()}
                className="p-2 rounded bg-green-100 hover:bg-green-200 text-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                title="Kaydet"
              >
                <Save className="w-5 h-5" />
              </button>
            )}
            {conqueror && (
              <button
                onClick={() => handleDeleteConqueror(pattern)}
                className="p-2 rounded bg-red-100 hover:bg-red-200 text-red-700 transition-colors"
                title="Sil"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <div
        className="fixed inset-0 bg-black/30 backdrop-blur-sm z-30 transition-opacity"
        onClick={onClose}
      />

      <div className="fixed left-0 top-0 bottom-0 w-[480px] bg-white shadow-2xl z-40 overflow-hidden flex flex-col transform transition-transform">
        <div className="p-4 bg-gradient-to-r from-amber-800 to-amber-700 text-white">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-sm font-bold">Kale Kur</h2>
            <button
              onClick={onClose}
              className="p-1 hover:bg-white/10 rounded transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-amber-200">36 renk mevcut</p>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          <div className="grid gap-2">
            {alliances.map(({ leader, members }) => {
              const leaderPattern = colorPatterns.find(p => p.id === leader.pattern_id);
              if (!leaderPattern) return null;

              return (
                <div key={leader.id} className="space-y-2">
                  <div className="bg-blue-50 rounded-lg p-2 border border-blue-200">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-blue-700" />
                        <span className="text-xs font-bold text-blue-800">İTTİFAK GRUBU</span>
                      </div>
                    </div>
                    {renderConquerorCard(leaderPattern, leader, true)}
                    {members.map(member => {
                      const memberPattern = colorPatterns.find(p => p.id === member.pattern_id);
                      if (!memberPattern) return null;
                      return (
                        <div key={member.id} className="mt-2 ml-4">
                          {renderConquerorCard(memberPattern, member, true)}
                        </div>
                      );
                    })}
                    <div className="mt-3 pt-3 border-t border-blue-200 flex gap-2">
                      <button
                        onClick={() => handleOpenAllianceActions(leader, members)}
                        className="flex-1 px-3 py-2 rounded-lg bg-orange-100 hover:bg-orange-200 text-orange-800 font-semibold text-sm transition-colors flex items-center justify-center gap-2"
                      >
                        <UserX className="w-4 h-4" />
                        Ayrılık
                      </button>
                      <button
                        onClick={() => handleOpenAllianceActions(leader, members)}
                        className="flex-1 px-3 py-2 rounded-lg bg-red-100 hover:bg-red-200 text-red-800 font-semibold text-sm transition-colors flex items-center justify-center gap-2"
                      >
                        <Skull className="w-4 h-4" />
                        İhanet
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {independents.map(conqueror => {
              const pattern = colorPatterns.find(p => p.id === conqueror.pattern_id);
              if (!pattern) return null;
              return renderConquerorCard(pattern, conqueror, false);
            })}

            {colorPatterns.filter(p => !getConquerorForPattern(p.id)).map(pattern => {
              return renderConquerorCard(pattern, undefined, false);
            })}
          </div>
        </div>
      </div>

      {showAllianceModal && allianceLeader && (
        <>
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            onClick={() => setShowAllianceModal(false)}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[80vh] overflow-hidden flex flex-col">
              <div className="p-4 bg-gradient-to-r from-blue-800 to-blue-700 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      İttifak Yönetimi
                    </h3>
                    <p className="text-sm text-blue-200 mt-1">{allianceLeader.name}</p>
                  </div>
                  <button
                    onClick={() => setShowAllianceModal(false)}
                    className="p-1 hover:bg-white/10 rounded transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4">
                <p className="text-sm text-slate-600 mb-4">
                  Bu fetihçi ile ittifak yapacak diğer fetihçileri seçin:
                </p>

                <div className="space-y-2">
                  {conquerors
                    .filter(c => c.id !== allianceLeader.id)
                    .map(conqueror => {
                      const pattern = colorPatterns.find(p => p.id === conqueror.pattern_id);
                      if (!pattern) return null;

                      const isSelected = selectedAllyIds.has(conqueror.id);

                      return (
                        <div
                          key={conqueror.id}
                          onClick={() => toggleAllySelection(conqueror.id)}
                          className={`flex items-center gap-3 p-3 border-2 rounded-lg cursor-pointer transition-all ${
                            conqueror.imprisoned
                              ? 'border-gray-400 bg-gray-50'
                              : isSelected
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-slate-200 hover:border-slate-300 bg-white'
                          }`}
                        >
                          <div
                            className="w-10 h-10 rounded shadow-sm flex-shrink-0"
                            style={{ background: pattern.pattern }}
                          />
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <p className="font-bold text-slate-800">{conqueror.name}</p>
                              {conqueror.imprisoned && (
                                <span className="text-xs px-2 py-0.5 bg-gray-800 text-white rounded font-bold">
                                  🔒 ZİNDAN
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500">{pattern.name}</p>
                            {conqueror.imprisoned && (
                              <p className="text-xs text-red-600 mt-1 font-semibold">
                                İttifak kurarak serbest bırakabilirsiniz
                              </p>
                            )}
                          </div>
                          {isSelected && (
                            <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0">
                              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              </div>

              <div className="p-4 border-t bg-slate-50">
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowAllianceModal(false)}
                    className="flex-1 px-4 py-2 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold transition-colors"
                  >
                    İptal
                  </button>
                  <button
                    onClick={handleSaveAlliance}
                    className="flex-1 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors"
                  >
                    Kaydet
                  </button>
                </div>
                {selectedAllyIds.size > 0 && (
                  <p className="text-xs text-slate-600 text-center mt-2">
                    {selectedAllyIds.size} müttefik seçildi
                  </p>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {showAllianceActionsModal && selectedAlliance && (
        <>
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            onClick={() => setShowAllianceActionsModal(false)}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[80vh] overflow-hidden flex flex-col">
              <div className="p-4 bg-gradient-to-r from-slate-800 to-slate-700 text-white">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold">İttifak Eylemleri</h3>
                  <button
                    onClick={() => setShowAllianceActionsModal(false)}
                    className="p-1 hover:bg-white/10 rounded transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
                  <div className="flex items-start gap-3 mb-3">
                    <UserX className="w-5 h-5 text-orange-700 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-orange-900 mb-2">Ayrılık (Anlaşmalı)</h4>
                      <p className="text-sm text-orange-800 leading-relaxed mb-2">
                        <strong>Anlaşmalı ayrılık:</strong> Herkes aldığı toprakları korur.
                      </p>
                      <p className="text-sm text-orange-800 leading-relaxed">
                        Ayrılık jetonları her iki taraf atarak anlaşmalı şekilde ayrılmış olur.
                      </p>
                    </div>
                  </div>
                  <div className="space-y-2 mt-4">
                    {[selectedAlliance.leader, ...selectedAlliance.members].map(member => {
                      const pattern = colorPatterns.find(p => p.id === member.pattern_id);
                      if (!pattern) return null;

                      return (
                        <div key={member.id} className="flex items-center justify-between p-3 bg-white rounded-lg border border-orange-200">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-8 h-8 rounded shadow-sm"
                              style={{ background: pattern.pattern }}
                            />
                            <span className="font-semibold text-slate-800">{member.name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-orange-700 font-semibold">
                              {member.separation_tokens || 0} jeton
                            </span>
                            <button
                              onClick={() => handleSeparation(member.id)}
                              className="px-3 py-1 rounded bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold transition-colors"
                            >
                              Jeton At
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                  <div className="flex items-start gap-3 mb-3">
                    <Skull className="w-5 h-5 text-red-700 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-red-900 mb-2">İhanet</h4>
                      <p className="text-sm text-red-800 leading-relaxed mb-2">
                        <strong>İhanet jetonunu ilk atan kişi</strong> diğerine ihanet etmiş olur.
                      </p>
                      <p className="text-sm text-red-800 leading-relaxed mb-2">
                        İhanet eden, mağdurun topraklarının <strong>yarısını alır</strong>.
                      </p>
                      <p className="text-sm text-red-800 leading-relaxed">
                        Mağdur, oyun bitene kadar <strong>zindana atılır</strong>. Zindandan kurtuluş, bir başkasının kendisine ittifakıyla olur. İttifak jetonlarıyla haberleşebilirler.
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 mt-4">
                    {[selectedAlliance.leader, ...selectedAlliance.members].map(betrayer => {
                      const betrayerPattern = colorPatterns.find(p => p.id === betrayer.pattern_id);
                      if (!betrayerPattern) return null;

                      return (
                        <div key={betrayer.id} className="space-y-2">
                          <div className="flex items-center gap-2 p-2 bg-white rounded-lg border border-red-200">
                            <div
                              className="w-6 h-6 rounded shadow-sm flex-shrink-0"
                              style={{ background: betrayerPattern.pattern }}
                            />
                            <span className="text-sm font-semibold text-slate-800">{betrayer.name}</span>
                          </div>
                          {[selectedAlliance.leader, ...selectedAlliance.members]
                            .filter(v => v.id !== betrayer.id)
                            .map(victim => {
                              const victimPattern = colorPatterns.find(p => p.id === victim.pattern_id);
                              if (!victimPattern) return null;

                              return (
                                <button
                                  key={victim.id}
                                  onClick={() => {
                                    if (confirm(`${betrayer.name}, ${victim.name}'e ihanet edecek. Emin misiniz?`)) {
                                      handleBetrayal(betrayer.id, victim.id);
                                      setShowAllianceActionsModal(false);
                                    }
                                  }}
                                  className="w-full px-2 py-2 rounded bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1"
                                >
                                  <Skull className="w-3 h-3" />
                                  {victim.name}'e İhanet
                                </button>
                              );
                            })}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="p-4 border-t bg-slate-50">
                <button
                  onClick={() => setShowAllianceActionsModal(false)}
                  className="w-full px-4 py-2 rounded-lg bg-slate-600 hover:bg-slate-700 text-white font-semibold transition-colors"
                >
                  Kapat
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default ColorCatalog;
