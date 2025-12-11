import { X, Swords, Shield, Users, Crown, Sparkles, Trophy, Gift } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useState, useEffect } from 'react';

interface AllianceMember {
  id: string;
  member_name: string;
  protection_tokens?: number;
}

interface BattleModalProps {
  defenderId: string;
  defenderName: string;
  defenderColor: string;
  defenderAvatar?: string | null;
  attackerId: string;
  attackerName: string;
  attackerColor: string;
  attackerAvatar?: string | null;
  locationName: string;
  provinceId?: number | null;
  districtId?: number | null;
  onClose: () => void;
  onBattleComplete: () => void;
}

const BattleModal = ({
  defenderId,
  defenderName,
  defenderColor,
  defenderAvatar,
  attackerId,
  attackerName,
  attackerColor,
  attackerAvatar,
  locationName,
  provinceId,
  districtId,
  onClose,
  onBattleComplete
}: BattleModalProps) => {
  const [loading, setLoading] = useState(false);
  const [defenderAlliance, setDefenderAlliance] = useState<AllianceMember[]>([]);
  const [attackerAlliance, setAttackerAlliance] = useState<AllianceMember[]>([]);
  const [defenderTotalProtection, setDefenderTotalProtection] = useState(0);
  const [attackerTotalProtection, setAttackerTotalProtection] = useState(0);
  const [defenderProtectionTokens, setDefenderProtectionTokens] = useState(0);
  const [attackerProtectionTokens, setAttackerProtectionTokens] = useState(0);
  const [defenderDistrictCount, setDefenderDistrictCount] = useState(0);
  const [attackerDistrictCount, setAttackerDistrictCount] = useState(0);
  const [showDefenderAlliance, setShowDefenderAlliance] = useState(false);
  const [showAttackerAlliance, setShowAttackerAlliance] = useState(false);
  const [battleState, setBattleState] = useState<'preparation' | 'fighting' | 'result'>('preparation');
  const [winner, setWinner] = useState<'defender' | 'attacker' | null>(null);
  const [defenderCurrentPower, setDefenderCurrentPower] = useState(0);
  const [attackerCurrentPower, setAttackerCurrentPower] = useState(0);
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState<string>('');
  const [editingConquerorId, setEditingConquerorId] = useState<string | null>(null);
  const [editingConquerorValue, setEditingConquerorValue] = useState<string>('');
  const [showAttackerLoot, setShowAttackerLoot] = useState(false);
  const [showDefenderLoot, setShowDefenderLoot] = useState(false);
  const isDistrict = districtId !== undefined && districtId !== null;

  useEffect(() => {
    loadConquerorStats();
    loadAllianceMembers();
  }, [defenderId, attackerId]);

  const loadConquerorStats = async () => {
    const [defenderConquerorData, attackerConquerorData, defenderConquestsData, attackerConquestsData] = await Promise.all([
      supabase
        .from('conquerors')
        .select('protection_tokens')
        .eq('id', defenderId)
        .maybeSingle(),
      supabase
        .from('conquerors')
        .select('protection_tokens')
        .eq('id', attackerId)
        .maybeSingle(),
      supabase
        .from('conquests')
        .select('id')
        .eq('conqueror_id', defenderId)
        .eq('type', 'ilçe'),
      supabase
        .from('conquests')
        .select('id')
        .eq('conqueror_id', attackerId)
        .eq('type', 'ilçe')
    ]);

    if (defenderConquerorData.data) {
      setDefenderProtectionTokens(defenderConquerorData.data.protection_tokens || 0);
    }
    if (defenderConquestsData.data) {
      setDefenderDistrictCount(defenderConquestsData.data.length);
    }

    if (attackerConquerorData.data) {
      setAttackerProtectionTokens(attackerConquerorData.data.protection_tokens || 0);
    }
    if (attackerConquestsData.data) {
      setAttackerDistrictCount(attackerConquestsData.data.length);
    }
  };

  const loadAllianceMembers = async () => {
    const [defenderData, attackerData] = await Promise.all([
      supabase
        .from('alliance_members')
        .select('id, member_name, protection_tokens')
        .eq('conqueror_id', defenderId),
      supabase
        .from('alliance_members')
        .select('id, member_name, protection_tokens')
        .eq('conqueror_id', attackerId)
    ]);

    if (defenderData.data) {
      setDefenderAlliance(defenderData.data);
      const total = defenderData.data.reduce((sum, member) => sum + (member.protection_tokens || 0), 0);
      setDefenderTotalProtection(total);
    }

    if (attackerData.data) {
      setAttackerAlliance(attackerData.data);
      const total = attackerData.data.reduce((sum, member) => sum + (member.protection_tokens || 0), 0);
      setAttackerTotalProtection(total);
    }
  };

  const handleUpdateMemberTokens = async (memberId: string, newValue: number) => {
    try {
      const { data: memberData, error: fetchError } = await supabase
        .from('alliance_members')
        .select('member_name')
        .eq('id', memberId)
        .maybeSingle();

      if (fetchError) throw fetchError;
      if (!memberData) throw new Error('Member not found');

      const { error } = await supabase
        .from('alliance_members')
        .update({ protection_tokens: newValue })
        .eq('member_name', memberData.member_name);

      if (error) throw error;

      await loadAllianceMembers();
      await loadConquerorStats();
      setEditingMemberId(null);
      setEditingValue('');
    } catch (error) {
      console.error('Error updating member tokens:', error);
      alert('Koruma değeri güncellenemedi');
    }
  };

  const startEditing = (memberId: string, currentValue: number) => {
    setEditingMemberId(memberId);
    setEditingValue(currentValue.toString());
  };

  const cancelEditing = () => {
    setEditingMemberId(null);
    setEditingValue('');
  };

  const handleKeyPress = (e: React.KeyboardEvent, memberId: string) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const value = parseInt(editingValue);
      if (!isNaN(value) && value >= 0) {
        handleUpdateMemberTokens(memberId, value);
      }
    } else if (e.key === 'Escape') {
      cancelEditing();
    }
  };

  const handleSaveEdit = (memberId: string) => {
    const value = parseInt(editingValue);
    if (!isNaN(value) && value >= 0) {
      handleUpdateMemberTokens(memberId, value);
    } else {
      cancelEditing();
    }
  };

  const handleUpdateConquerorTokens = async (conquerorId: string, newValue: number) => {
    console.log('Updating tokens for conqueror:', conquerorId, 'New value:', newValue);

    try {
      const { error } = await supabase
        .from('conquerors')
        .update({ protection_tokens: newValue })
        .eq('id', conquerorId);

      if (error) {
        console.error('Update error:', error);
        throw error;
      }

      console.log('Successfully updated conqueror protection tokens');

      await loadConquerorStats();
      setEditingConquerorId(null);
      setEditingConquerorValue('');

      console.log('Conqueror update complete!');
    } catch (error) {
      console.error('Error updating conqueror tokens:', error);
      alert(`Koruma değeri güncellenemedi: ${error instanceof Error ? error.message : 'Bilinmeyen hata'}`);
    }
  };

  const startEditingConqueror = (conquerorId: string, currentValue: number) => {
    setEditingConquerorId(conquerorId);
    setEditingConquerorValue(currentValue.toString());
  };

  const cancelEditingConqueror = () => {
    setEditingConquerorId(null);
    setEditingConquerorValue('');
  };

  const handleConquerorKeyPress = (e: React.KeyboardEvent, conquerorId: string) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const value = parseInt(editingConquerorValue);
      if (!isNaN(value) && value >= 0) {
        handleUpdateConquerorTokens(conquerorId, value);
      }
    } else if (e.key === 'Escape') {
      cancelEditingConqueror();
    }
  };

  const handleSaveConquerorEdit = (conquerorId: string) => {
    const value = parseInt(editingConquerorValue);
    if (!isNaN(value) && value >= 0) {
      handleUpdateConquerorTokens(conquerorId, value);
    } else {
      cancelEditingConqueror();
    }
  };

  const calculateLandLoot = (districtCount: number) => {
    return Math.ceil(districtCount / 2);
  };

  const calculateProtectionLoot = (totalProtection: number) => {
    return Math.floor(totalProtection * 0.05);
  };

  const handleBattle = async () => {
    const defenderTotal = defenderProtectionTokens + defenderTotalProtection;
    const attackerTotal = attackerProtectionTokens + attackerTotalProtection;

    setLoading(true);
    setBattleState('fighting');

    setDefenderCurrentPower(defenderTotal);
    setAttackerCurrentPower(attackerTotal);

    await new Promise(resolve => setTimeout(resolve, 500));

    const battleRounds = Math.max(defenderTotal, attackerTotal) / 10;
    const roundDuration = 2000 / battleRounds;

    for (let i = 0; i < battleRounds; i++) {
      await new Promise(resolve => setTimeout(resolve, roundDuration));

      setDefenderCurrentPower(prev => Math.max(0, prev - (defenderTotal / battleRounds)));
      setAttackerCurrentPower(prev => Math.max(0, prev - (attackerTotal / battleRounds)));
    }

    await new Promise(resolve => setTimeout(resolve, 500));

    const battleWinner = attackerTotal > defenderTotal ? 'attacker' : 'defender';
    setWinner(battleWinner);
    setBattleState('result');

    await new Promise(resolve => setTimeout(resolve, 1500));

    try {
      const winnerName = battleWinner === 'defender' ? defenderName : attackerName;
      const winnerColor = battleWinner === 'defender' ? defenderColor : attackerColor;
      const winnerId = battleWinner === 'defender' ? defenderId : attackerId;
      const loserId = battleWinner === 'defender' ? attackerId : defenderId;

      const winnerTotalPower = battleWinner === 'defender' ? defenderTotal : attackerTotal;
      const loserTotalPower = battleWinner === 'defender' ? attackerTotal : defenderTotal;
      const powerDifference = winnerTotalPower - loserTotalPower;

      await supabase
        .from('conquerors')
        .update({ protection_tokens: 0 })
        .eq('id', loserId);

      await supabase
        .from('alliance_members')
        .update({ protection_tokens: 0 })
        .eq('conqueror_id', loserId);

      const winnerConquerorTokens = battleWinner === 'defender' ? defenderProtectionTokens : attackerProtectionTokens;
      const winnerAllianceData = battleWinner === 'defender' ? defenderAlliance : attackerAlliance;

      let remainingToDeduct = loserTotalPower;

      if (winnerConquerorTokens >= remainingToDeduct) {
        await supabase
          .from('conquerors')
          .update({ protection_tokens: winnerConquerorTokens - remainingToDeduct })
          .eq('id', winnerId);
      } else {
        await supabase
          .from('conquerors')
          .update({ protection_tokens: 0 })
          .eq('id', winnerId);

        remainingToDeduct -= winnerConquerorTokens;

        for (const member of winnerAllianceData) {
          if (remainingToDeduct <= 0) break;

          const memberTokens = member.protection_tokens || 0;
          if (memberTokens >= remainingToDeduct) {
            await supabase
              .from('alliance_members')
              .update({ protection_tokens: memberTokens - remainingToDeduct })
              .eq('id', member.id);
            remainingToDeduct = 0;
          } else {
            await supabase
              .from('alliance_members')
              .update({ protection_tokens: 0 })
              .eq('id', member.id);
            remainingToDeduct -= memberTokens;
          }
        }
      }

      if (isDistrict && districtId) {
        const { data: existing } = await supabase
          .from('district_assignments')
          .select('id')
          .eq('district_id', districtId)
          .maybeSingle();

        if (existing) {
          const { error } = await supabase
            .from('district_assignments')
            .update({
              assigned_name: winnerName,
              color: winnerColor,
              updated_at: new Date().toISOString()
            })
            .eq('id', existing.id);

          if (error) throw error;
        } else {
          const { error } = await supabase
            .from('district_assignments')
            .insert({
              district_id: districtId,
              assigned_name: winnerName,
              color: winnerColor
            });

          if (error) throw error;
        }

        const { data: districtData } = await supabase
          .from('districts')
          .select('name')
          .eq('id', districtId)
          .maybeSingle();

        if (districtData) {
          const { data: existingColor } = await supabase
            .from('district_colors')
            .select('id')
            .eq('district_name', districtData.name)
            .maybeSingle();

          if (existingColor) {
            await supabase
              .from('district_colors')
              .update({
                color: winnerColor,
                person_name: winnerName,
                updated_at: new Date().toISOString()
              })
              .eq('id', existingColor.id);
          } else {
            await supabase
              .from('district_colors')
              .insert({
                district_name: districtData.name,
                color: winnerColor,
                person_name: winnerName
              });
          }
        }
      } else if (provinceId) {
        const { data: existing } = await supabase
          .from('assignments')
          .select('id')
          .eq('province_id', provinceId)
          .maybeSingle();

        if (existing) {
          const { error } = await supabase
            .from('assignments')
            .update({
              assigned_name: winnerName,
              color: winnerColor,
              updated_at: new Date().toISOString()
            })
            .eq('id', existing.id);

          if (error) throw error;
        } else {
          const { error } = await supabase
            .from('assignments')
            .insert({
              province_id: provinceId,
              assigned_name: winnerName,
              color: winnerColor
            });

          if (error) throw error;
        }

        const { data: provinceData } = await supabase
          .from('provinces')
          .select('name')
          .eq('id', provinceId)
          .maybeSingle();

        if (provinceData) {
          const { data: districts } = await supabase
            .from('districts')
            .select('name')
            .eq('province', provinceData.name);

          if (districts && districts.length > 0) {
            for (const district of districts) {
              const { data: existingColor } = await supabase
                .from('district_colors')
                .select('id')
                .eq('district_name', district.name)
                .maybeSingle();

              if (existingColor) {
                await supabase
                  .from('district_colors')
                  .update({
                    color: winnerColor,
                    person_name: winnerName,
                    updated_at: new Date().toISOString()
                  })
                  .eq('id', existingColor.id);
              } else {
                await supabase
                  .from('district_colors')
                  .insert({
                    district_name: district.name,
                    color: winnerColor,
                    person_name: winnerName
                  });
              }
            }
          }
        }
      }

      await new Promise(resolve => setTimeout(resolve, 2000));
      onBattleComplete();
    } catch (error) {
      console.error('Error in battle:', error);
      alert('Savaş gerçekleştirilemedi');
    } finally {
      setLoading(false);
    }
  };

  if (battleState === 'fighting' || battleState === 'result') {
    const winnerData = winner === 'defender'
      ? { name: defenderName, color: defenderColor, avatar: defenderAvatar }
      : { name: attackerName, color: attackerColor, avatar: attackerAvatar };

    return (
      <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-md overflow-hidden">
        <div className="relative w-full h-full flex flex-col items-center justify-center">
          <div
            className="absolute inset-0 opacity-10 animate-pulse"
            style={{
              backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 35px, rgba(255,255,255,0.05) 35px, rgba(255,255,255,0.05) 70px)',
            }}
          />

          {battleState === 'fighting' && (
            <>
              <div className="relative z-10 text-center mb-12">
                <h2 className="text-7xl font-black text-amber-400 uppercase tracking-wider drop-shadow-2xl animate-pulse mb-4">
                  SAVAŞ BAŞLADI!
                </h2>
                <p className="text-3xl text-white font-bold">{locationName}</p>
              </div>

              <div className="relative z-10 grid grid-cols-3 gap-12 items-center w-full max-w-6xl px-8">
                <div className="text-center space-y-4">
                  <div className="relative inline-block">
                    {attackerAvatar ? (
                      <img
                        src={attackerAvatar}
                        alt={attackerName}
                        className="w-40 h-40 rounded-full shadow-2xl object-cover animate-pulse"
                        style={{ border: `8px solid ${attackerColor}` }}
                      />
                    ) : (
                      <div
                        className="w-40 h-40 rounded-full shadow-2xl flex items-center justify-center animate-pulse"
                        style={{ backgroundColor: attackerColor, border: `8px solid ${attackerColor}` }}
                      >
                        <Crown className="w-20 h-20 text-white" />
                      </div>
                    )}
                    <div className="absolute -top-4 -right-4 bg-red-600 rounded-full p-3 shadow-xl">
                      <Swords className="w-8 h-8 text-white" />
                    </div>
                  </div>
                  <h3 className="text-3xl font-black text-white uppercase">{attackerName}</h3>
                  <div className="space-y-2">
                    <div className="bg-black/40 rounded-lg p-4">
                      <p className="text-sm text-white/80 mb-2">Saldırı Gücü</p>
                      <div className="relative h-8 bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className="absolute inset-y-0 left-0 bg-gradient-to-r from-red-500 to-red-600 transition-all duration-300 flex items-center justify-end px-3"
                          style={{
                            width: `${(attackerCurrentPower / (attackerProtectionTokens + attackerTotalProtection)) * 100}%`
                          }}
                        >
                          <span className="text-white font-bold text-sm drop-shadow-lg">
                            {Math.round(attackerCurrentPower)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center">
                  <Swords className="w-32 h-32 text-red-500 animate-bounce drop-shadow-2xl" />
                  <p className="text-4xl font-black text-red-400 mt-4 animate-pulse">VS</p>
                </div>

                <div className="text-center space-y-4">
                  <div className="relative inline-block">
                    {defenderAvatar ? (
                      <img
                        src={defenderAvatar}
                        alt={defenderName}
                        className="w-40 h-40 rounded-full shadow-2xl object-cover animate-pulse"
                        style={{ border: `8px solid ${defenderColor}` }}
                      />
                    ) : (
                      <div
                        className="w-40 h-40 rounded-full shadow-2xl flex items-center justify-center animate-pulse"
                        style={{ backgroundColor: defenderColor, border: `8px solid ${defenderColor}` }}
                      >
                        <Crown className="w-20 h-20 text-white" />
                      </div>
                    )}
                    <div className="absolute -top-4 -right-4 bg-blue-600 rounded-full p-3 shadow-xl">
                      <Shield className="w-8 h-8 text-white" />
                    </div>
                  </div>
                  <h3 className="text-3xl font-black text-white uppercase">{defenderName}</h3>
                  <div className="space-y-2">
                    <div className="bg-black/40 rounded-lg p-4">
                      <p className="text-sm text-white/80 mb-2">Savunma Gücü</p>
                      <div className="relative h-8 bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className="absolute inset-y-0 left-0 bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-300 flex items-center justify-end px-3"
                          style={{
                            width: `${(defenderCurrentPower / (defenderProtectionTokens + defenderTotalProtection)) * 100}%`
                          }}
                        >
                          <span className="text-white font-bold text-sm drop-shadow-lg">
                            {Math.round(defenderCurrentPower)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {battleState === 'result' && winner && (
            <div className="relative z-10 text-center space-y-4 animate-in fade-in zoom-in duration-1000">
              <div className="relative">
                <div className="absolute inset-0 blur-3xl opacity-50 animate-pulse" style={{ backgroundColor: winnerData.color }} />
                <Trophy className="w-24 h-24 mx-auto relative z-10 animate-bounce" style={{ color: winnerData.color }} />
              </div>

              <div className="space-y-3">
                <h2 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 uppercase tracking-wider drop-shadow-2xl animate-pulse">
                  ZAFER!
                </h2>

                <div className="flex items-center justify-center gap-4">
                  {winnerData.avatar ? (
                    <img
                      src={winnerData.avatar}
                      alt={winnerData.name}
                      className="w-20 h-20 rounded-full shadow-2xl object-cover"
                      style={{ border: `4px solid ${winnerData.color}` }}
                    />
                  ) : (
                    <div
                      className="w-20 h-20 rounded-full shadow-2xl flex items-center justify-center"
                      style={{ backgroundColor: winnerData.color, border: `4px solid ${winnerData.color}` }}
                    >
                      <Crown className="w-10 h-10 text-white" />
                    </div>
                  )}
                  <div className="text-left">
                    <p className="text-lg text-white/80 font-bold mb-1">Kazanan</p>
                    <h3 className="text-3xl font-black text-white uppercase tracking-wide">{winnerData.name}</h3>
                  </div>
                </div>

                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-pulse" />
                  <p className="text-2xl text-amber-300 font-black relative z-10 flex items-center justify-center gap-2">
                    <Sparkles className="w-6 h-6" />
                    {locationName}
                    <Sparkles className="w-6 h-6" />
                  </p>
                  <p className="text-base text-white/90 font-bold mt-2">
                    artık {winnerData.name}'in kontrolünde!
                  </p>
                </div>

                <div className="relative mt-4 flex justify-center">
                  <div
                    className="rounded-xl p-4 shadow-2xl border-3 backdrop-blur-sm"
                    style={{
                      background: `linear-gradient(to bottom right, ${winnerData.color}CC, ${winnerData.color}E6)`,
                      borderColor: `${winnerData.color}80`
                    }}
                  >
                    <div className="flex items-center justify-center gap-2 mb-3">
                      <Gift className="w-6 h-6 text-white" />
                      <h4 className="text-xl font-black text-white uppercase tracking-wide">
                        Elde Edilen Ganimet
                      </h4>
                      <Gift className="w-6 h-6 text-white" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-black/30 rounded-lg px-5 py-3 border-2 border-amber-500/40">
                        <p className="text-sm text-white/90 font-bold mb-1">Toprak Ganimeti</p>
                        <p className="text-3xl font-black text-amber-300 drop-shadow-lg">
                          🏰 {winner === 'defender' ? calculateLandLoot(attackerDistrictCount) : calculateLandLoot(defenderDistrictCount)}
                        </p>
                      </div>
                      <div className="bg-black/30 rounded-lg px-5 py-3 border-2 border-amber-500/40">
                        <p className="text-sm text-white/90 font-bold mb-1">Asker Ganimeti</p>
                        <p className="text-3xl font-black text-amber-300 drop-shadow-lg">
                          🛡️ {winner === 'defender'
                            ? calculateProtectionLoot(attackerProtectionTokens + attackerTotalProtection)
                            : calculateProtectionLoot(defenderProtectionTokens + defenderTotalProtection)
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 justify-center mt-4">
                {[...Array(5)].map((_, i) => (
                  <Sparkles
                    key={i}
                    className="w-6 h-6 text-amber-400 animate-pulse"
                    style={{ animationDelay: `${i * 0.2}s` }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md">
      <div className="relative w-full h-full flex flex-col">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)',
          }}
        />

        <div className="relative z-10 p-8 bg-gradient-to-b from-red-950/80 to-transparent border-b-4 border-amber-500/50">
          <div className="max-w-7xl mx-auto">
            <button
              onClick={onClose}
              className="absolute top-8 right-8 p-4 bg-red-900/50 hover:bg-red-800 rounded-xl transition-all border-2 border-red-700"
            >
              <X className="w-8 h-8 text-white" />
            </button>

            <div className="flex flex-col items-center gap-4">
              <div className="flex items-center gap-6">
                <div className="relative">
                  <div className="absolute inset-0 bg-amber-500 blur-2xl opacity-50 animate-pulse" />
                  <Swords className="w-16 h-16 text-amber-400 relative z-10" />
                </div>
                <h2 className="text-6xl font-black text-white uppercase tracking-wider drop-shadow-2xl">
                  Savaş Meydanı
                </h2>
              </div>
              <div className="text-center">
                <p className="text-4xl text-amber-300 font-black flex items-center justify-center gap-3">
                  <Shield className="w-10 h-10" />
                  {locationName}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-6xl grid grid-cols-3 gap-6 items-stretch">
            <div
              className="backdrop-blur-sm rounded-2xl p-5 border-4 shadow-2xl flex flex-col h-[550px]"
              style={{
                background: `linear-gradient(to bottom right, ${attackerColor}CC, ${attackerColor}E6)`,
                borderColor: `${attackerColor}80`
              }}
            >
              <div className="text-center flex-1 flex flex-col">
                <div className="flex items-center justify-center gap-2 mb-4 relative">
                  <Swords className="w-6 h-6 text-white" />
                  <h3 className="text-2xl font-black text-white uppercase tracking-wider">
                    Saldıran
                  </h3>
                  <button
                    onClick={() => setShowAttackerLoot(!showAttackerLoot)}
                    className="ml-2 p-2 bg-amber-600 hover:bg-amber-500 rounded-full transition-all hover:scale-110 relative"
                  >
                    <Gift className="w-5 h-5 text-white" />
                  </button>
                  {showAttackerLoot && (
                    <div
                      className="absolute z-50 top-full mt-2 left-1/2 transform -translate-x-1/2 w-64 rounded-xl p-4 shadow-2xl border-2 animate-in fade-in slide-in-from-top-2"
                      style={{
                        backgroundColor: attackerColor,
                        borderColor: `${attackerColor}`,
                        filter: 'brightness(0.95)'
                      }}
                    >
                      <div className="space-y-3">
                        <div className="text-center">
                          <h4 className="text-lg font-black text-white mb-3 uppercase">Potansiyel Ganimet</h4>
                        </div>
                        <div className="bg-black/20 rounded-lg px-4 py-3">
                          <p className="text-sm text-white/90 mb-1">Toprak Ganimeti</p>
                          <p className="text-2xl font-black text-white">
                            🏰 {calculateLandLoot(defenderDistrictCount)}
                          </p>
                        </div>
                        <div className="bg-black/20 rounded-lg px-4 py-3">
                          <p className="text-sm text-white/90 mb-1">Asker Ganimeti (%5)</p>
                          <p className="text-2xl font-black text-white">
                            🛡️ {calculateProtectionLoot(defenderProtectionTokens + defenderTotalProtection)}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {attackerAvatar ? (
                  <img
                    src={attackerAvatar}
                    alt={attackerName}
                    className="w-32 h-32 rounded-full mx-auto mb-4 shadow-2xl object-cover"
                    style={{ border: `6px solid ${attackerColor}` }}
                  />
                ) : (
                  <div
                    className="w-32 h-32 rounded-full mx-auto mb-4 shadow-2xl flex items-center justify-center"
                    style={{
                      backgroundColor: attackerColor,
                      border: `6px solid ${attackerColor}`,
                      filter: 'brightness(0.9)'
                    }}
                  >
                    <Crown className="w-16 h-16 text-white" />
                  </div>
                )}

                <h4 className="text-2xl font-black text-white mb-2 uppercase tracking-wide">
                  {attackerName}
                </h4>

                <div className="mb-3">
                  {editingConquerorId === attackerId ? (
                    <div className="flex items-center justify-center gap-2">
                      <input
                        type="number"
                        value={editingConquerorValue}
                        onChange={(e) => setEditingConquerorValue(e.target.value)}
                        onKeyDown={(e) => handleConquerorKeyPress(e, attackerId)}
                        autoFocus
                        min="0"
                        className="w-24 px-2 py-1 bg-white/20 border-2 border-white/40 rounded text-white font-bold text-center focus:outline-none focus:border-white"
                      />
                      <button
                        onClick={() => handleSaveConquerorEdit(attackerId)}
                        className="px-2 py-1 bg-green-600 hover:bg-green-700 rounded text-white text-xs font-bold transition-colors"
                      >
                        ✓
                      </button>
                      <button
                        onClick={cancelEditingConqueror}
                        className="px-2 py-1 bg-red-600 hover:bg-red-700 rounded text-white text-xs font-bold transition-colors"
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => startEditingConqueror(attackerId, attackerProtectionTokens)}
                      className="text-lg font-bold text-white hover:bg-white/10 px-4 py-1.5 rounded transition-colors"
                    >
                      👑 Kendi Koruması: 🛡️ {attackerProtectionTokens}
                    </button>
                  )}
                </div>

                <div
                  className="rounded-lg px-4 py-2 mb-3"
                  style={{ backgroundColor: `${attackerColor}40` }}
                >
                  <p className="text-sm text-white font-bold">İstilacı Güç</p>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-4">
                  <div
                    className="rounded-lg px-4 py-3 border-2"
                    style={{
                      backgroundColor: 'rgba(0, 0, 0, 0.4)',
                      borderColor: `${attackerColor}60`
                    }}
                  >
                    <p className="text-sm text-white font-bold mb-1" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>Toprak</p>
                    <p className="text-2xl font-black text-white" style={{ textShadow: '0 2px 6px rgba(0,0,0,0.7)' }}>
                      🏰 {attackerDistrictCount}
                    </p>
                  </div>
                  <div
                    className="rounded-lg px-4 py-3 border-2"
                    style={{
                      backgroundColor: 'rgba(0, 0, 0, 0.4)',
                      borderColor: `${attackerColor}60`
                    }}
                  >
                    <p className="text-sm text-white font-bold mb-1" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>Koruma</p>
                    <p className="text-2xl font-black text-white" style={{ textShadow: '0 2px 6px rgba(0,0,0,0.7)' }}>
                      🛡️ {attackerProtectionTokens + attackerTotalProtection}
                    </p>
                  </div>
                </div>

                {attackerAlliance.length > 0 && (
                  <div className="relative mt-auto">
                    <button
                      onClick={() => setShowAttackerAlliance(!showAttackerAlliance)}
                      className="w-full rounded-lg px-4 py-3 transition-all hover:scale-105"
                      style={{ backgroundColor: `${attackerColor}80` }}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-center gap-2">
                          <Users className="w-5 h-5 text-white" />
                          <p className="text-lg font-black text-white uppercase">
                            İttifak
                          </p>
                        </div>
                        <div className="text-center">
                          <p className="text-sm font-bold text-white">
                            {attackerAlliance.length} Üye
                          </p>
                          <p className="text-lg font-black text-white flex items-center justify-center gap-2">
                            🛡️ {attackerTotalProtection} Asker
                          </p>
                        </div>
                      </div>
                    </button>

                    {showAttackerAlliance && (
                      <div
                        className="absolute z-50 bottom-full mb-2 w-full rounded-xl p-4 shadow-2xl border-2 animate-in fade-in slide-in-from-bottom-2"
                        style={{
                          backgroundColor: attackerColor,
                          borderColor: `${attackerColor}`,
                          filter: 'brightness(0.95)'
                        }}
                      >
                        <div className="space-y-2 max-h-48 overflow-y-auto">
                          {attackerAlliance.map((member) => (
                            <div key={member.id} className="bg-black/20 rounded-lg px-4 py-2 flex items-center justify-between gap-3">
                              <p className="text-lg font-semibold text-white">{member.member_name}</p>
                              <div className="flex items-center gap-2">
                                {editingMemberId === member.id ? (
                                  <div className="flex items-center gap-1">
                                    <input
                                      type="number"
                                      value={editingValue}
                                      onChange={(e) => setEditingValue(e.target.value)}
                                      onKeyDown={(e) => handleKeyPress(e, member.id)}
                                      autoFocus
                                      min="0"
                                      className="w-20 px-2 py-1 bg-white/20 border-2 border-white/40 rounded text-white font-bold text-center focus:outline-none focus:border-white"
                                    />
                                    <button
                                      onClick={() => handleSaveEdit(member.id)}
                                      className="save-btn px-2 py-1 bg-green-600 hover:bg-green-700 rounded text-white text-xs font-bold transition-colors"
                                    >
                                      ✓
                                    </button>
                                    <button
                                      onClick={cancelEditing}
                                      className="px-2 py-1 bg-red-600 hover:bg-red-700 rounded text-white text-xs font-bold transition-colors"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => startEditing(member.id, member.protection_tokens || 0)}
                                    className="text-base font-bold text-white hover:bg-white/10 px-3 py-1 rounded transition-colors"
                                  >
                                    🛡️ {member.protection_tokens || 0}
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col items-center gap-4">
              <div className="relative">
                <div className="absolute inset-0 bg-red-600 blur-2xl opacity-60 animate-pulse" />
                <Swords className="w-20 h-20 text-amber-400 relative z-10 drop-shadow-2xl animate-bounce" />
              </div>

              <div className="text-center">
                <p className="text-2xl text-amber-300 font-black mb-2 uppercase tracking-wider drop-shadow-lg">
                  VS
                </p>
<p className="text-lg font-extrabold tracking-wide 
    bg-gradient-to-r from-amber-300 via-yellow-400 to-red-500 
    bg-clip-text text-transparent
    drop-shadow-[0_0_6px_rgba(255,200,0,0.8)]
    animate-pulse text-center">
  ⚔️ KAZANAN TARAF %5 GANİMET ELDE EDER ⚔️
</p>
              </div>

              <button
                onClick={handleBattle}
                disabled={loading}
                className="relative px-10 py-5 bg-gradient-to-r from-red-700 via-red-600 to-red-700 text-white rounded-xl font-black text-2xl shadow-2xl hover:shadow-red-500/50 active:scale-95 transition-all disabled:opacity-50 border-4 border-amber-500 uppercase tracking-wider overflow-hidden group"
              >
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000" />
                <span className="relative z-10 drop-shadow-lg">
                  {loading ? 'Savaşılıyor...' : 'SAVAŞ BAŞLADI !'}
                </span>
              </button>
            </div>

            <div
              className="backdrop-blur-sm rounded-2xl p-5 border-4 shadow-2xl flex flex-col h-[550px]"
              style={{
                background: `linear-gradient(to bottom right, ${defenderColor}CC, ${defenderColor}E6)`,
                borderColor: `${defenderColor}80`
              }}
            >
              <div className="text-center flex-1 flex flex-col">
                <div className="flex items-center justify-center gap-2 mb-4 relative">
                  <Shield className="w-6 h-6 text-white" />
                  <h3 className="text-2xl font-black text-white uppercase tracking-wider">
                    Savunan
                  </h3>
                  <button
                    onClick={() => setShowDefenderLoot(!showDefenderLoot)}
                    className="ml-2 p-2 bg-amber-600 hover:bg-amber-500 rounded-full transition-all hover:scale-110 relative"
                  >
                    <Gift className="w-5 h-5 text-white" />
                  </button>
                  {showDefenderLoot && (
                    <div
                      className="absolute z-50 top-full mt-2 left-1/2 transform -translate-x-1/2 w-64 rounded-xl p-4 shadow-2xl border-2 animate-in fade-in slide-in-from-top-2"
                      style={{
                        backgroundColor: defenderColor,
                        borderColor: `${defenderColor}`,
                        filter: 'brightness(0.95)'
                      }}
                    >
                      <div className="space-y-3">
                        <div className="text-center">
                          <h4 className="text-lg font-black text-white mb-3 uppercase">Potansiyel Ganimet</h4>
                        </div>
                        <div className="bg-black/20 rounded-lg px-4 py-3">
                          <p className="text-sm text-white/90 mb-1">Toprak Ganimeti</p>
                          <p className="text-2xl font-black text-white">
                            🏰 {calculateLandLoot(attackerDistrictCount)}
                          </p>
                        </div>
                        <div className="bg-black/20 rounded-lg px-4 py-3">
                          <p className="text-sm text-white/90 mb-1">Asker Ganimeti (%5)</p>
                          <p className="text-2xl font-black text-white">
                            🛡️ {calculateProtectionLoot(attackerProtectionTokens + attackerTotalProtection)}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {defenderAvatar ? (
                  <img
                    src={defenderAvatar}
                    alt={defenderName}
                    className="w-32 h-32 rounded-full mx-auto mb-4 shadow-2xl object-cover"
                    style={{ border: `6px solid ${defenderColor}` }}
                  />
                ) : (
                  <div
                    className="w-32 h-32 rounded-full mx-auto mb-4 shadow-2xl flex items-center justify-center"
                    style={{
                      backgroundColor: defenderColor,
                      border: `6px solid ${defenderColor}`,
                      filter: 'brightness(0.9)'
                    }}
                  >
                    <Crown className="w-16 h-16 text-white" />
                  </div>
                )}

                <h4 className="text-2xl font-black text-white mb-2 uppercase tracking-wide">
                  {defenderName}
                </h4>

                <div className="mb-3">
                  {editingConquerorId === defenderId ? (
                    <div className="flex items-center justify-center gap-2">
                      <input
                        type="number"
                        value={editingConquerorValue}
                        onChange={(e) => setEditingConquerorValue(e.target.value)}
                        onKeyDown={(e) => handleConquerorKeyPress(e, defenderId)}
                        autoFocus
                        min="0"
                        className="w-24 px-2 py-1 bg-white/20 border-2 border-white/40 rounded text-white font-bold text-center focus:outline-none focus:border-white"
                      />
                      <button
                        onClick={() => handleSaveConquerorEdit(defenderId)}
                        className="px-2 py-1 bg-green-600 hover:bg-green-700 rounded text-white text-xs font-bold transition-colors"
                      >
                        ✓
                      </button>
                      <button
                        onClick={cancelEditingConqueror}
                        className="px-2 py-1 bg-red-600 hover:bg-red-700 rounded text-white text-xs font-bold transition-colors"
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => startEditingConqueror(defenderId, defenderProtectionTokens)}
                      className="text-lg font-bold text-white hover:bg-white/10 px-4 py-1.5 rounded transition-colors"
                    >
                      👑 Kendi Koruması: 🛡️ {defenderProtectionTokens}
                    </button>
                  )}
                </div>

                <div
                  className="rounded-lg px-4 py-2 mb-3"
                  style={{ backgroundColor: `${defenderColor}40` }}
                >
                  <p className="text-sm text-white font-bold">Mevcut Hükümdar</p>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-4">
                  <div
                    className="rounded-lg px-4 py-3 border-2"
                    style={{
                      backgroundColor: 'rgba(0, 0, 0, 0.4)',
                      borderColor: `${defenderColor}60`
                    }}
                  >
                    <p className="text-sm text-white font-bold mb-1" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>Toprak</p>
                    <p className="text-2xl font-black text-white" style={{ textShadow: '0 2px 6px rgba(0,0,0,0.7)' }}>
                      🏰 {defenderDistrictCount}
                    </p>
                  </div>
                  <div
                    className="rounded-lg px-4 py-3 border-2"
                    style={{
                      backgroundColor: 'rgba(0, 0, 0, 0.4)',
                      borderColor: `${defenderColor}60`
                    }}
                  >
                    <p className="text-sm text-white font-bold mb-1" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>Koruma</p>
                    <p className="text-2xl font-black text-white" style={{ textShadow: '0 2px 6px rgba(0,0,0,0.7)' }}>
                      🛡️ {defenderProtectionTokens + defenderTotalProtection}
                    </p>
                  </div>
                </div>

                {defenderAlliance.length > 0 && (
                  <div className="relative mt-auto">
                    <button
                      onClick={() => setShowDefenderAlliance(!showDefenderAlliance)}
                      className="w-full rounded-lg px-4 py-3 transition-all hover:scale-105"
                      style={{ backgroundColor: `${defenderColor}80` }}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-center gap-2">
                          <Users className="w-5 h-5 text-white" />
                          <p className="text-lg font-black text-white uppercase">
                            İttifak
                          </p>
                        </div>
                        <div className="text-center">
                          <p className="text-sm font-bold text-white">
                            {defenderAlliance.length} Üye
                          </p>
                          <p className="text-lg font-black text-white flex items-center justify-center gap-2">
                            🛡️ {defenderTotalProtection} Asker
                          </p>
                        </div>
                      </div>
                    </button>

                    {showDefenderAlliance && (
                      <div
                        className="absolute z-50 bottom-full mb-2 w-full rounded-xl p-4 shadow-2xl border-2 animate-in fade-in slide-in-from-bottom-2"
                        style={{
                          backgroundColor: defenderColor,
                          borderColor: `${defenderColor}`,
                          filter: 'brightness(0.95)'
                        }}
                      >
                        <div className="space-y-2 max-h-48 overflow-y-auto">
                          {defenderAlliance.map((member) => (
                            <div key={member.id} className="bg-black/20 rounded-lg px-4 py-2 flex items-center justify-between gap-3">
                              <p className="text-lg font-semibold text-white">{member.member_name}</p>
                              <div className="flex items-center gap-2">
                                {editingMemberId === member.id ? (
                                  <div className="flex items-center gap-1">
                                    <input
                                      type="number"
                                      value={editingValue}
                                      onChange={(e) => setEditingValue(e.target.value)}
                                      onKeyDown={(e) => handleKeyPress(e, member.id)}
                                      autoFocus
                                      min="0"
                                      className="w-20 px-2 py-1 bg-white/20 border-2 border-white/40 rounded text-white font-bold text-center focus:outline-none focus:border-white"
                                    />
                                    <button
                                      onClick={() => handleSaveEdit(member.id)}
                                      className="save-btn px-2 py-1 bg-green-600 hover:bg-green-700 rounded text-white text-xs font-bold transition-colors"
                                    >
                                      ✓
                                    </button>
                                    <button
                                      onClick={cancelEditing}
                                      className="px-2 py-1 bg-red-600 hover:bg-red-700 rounded text-white text-xs font-bold transition-colors"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => startEditing(member.id, member.protection_tokens || 0)}
                                    className="text-base font-bold text-white hover:bg-white/10 px-3 py-1 rounded transition-colors"
                                  >
                                    🛡️ {member.protection_tokens || 0}
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 p-6 bg-gradient-to-t from-slate-950/80 to-transparent border-t-2 border-slate-700/50">
          <button
            onClick={onClose}
            className="max-w-md mx-auto block w-full px-8 py-4 bg-slate-800/80 hover:bg-slate-700 text-white rounded-xl text-xl font-bold transition-all border-2 border-slate-600"
          >
            Geri Dön
          </button>
        </div>
      </div>
    </div>
  );
};

export default BattleModal;
