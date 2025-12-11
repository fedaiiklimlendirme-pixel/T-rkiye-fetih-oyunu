import { useState, useEffect } from 'react';
import { X, Castle, Users, ChevronDown, ChevronUp, User, Edit2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface KaleniKurProps {
  isOpen: boolean;
  onClose: () => void;
  selectedConquerorId?: string | null;
}

interface Conqueror {
  id: string;
  name: string;
  color_pattern: string;
  protection_tokens: number;
  avatar_url?: string | null;
  player_id?: string | null;
}

interface AllianceMember {
  id: string;
  conqueror_id: string;
  member_name: string;
  protection_tokens?: number;
  avatar_url?: string | null;
  player_id?: string | null;
}

const KaleniKur = ({ isOpen, onClose, selectedConquerorId }: KaleniKurProps) => {
  const [conquerors, setConquerors] = useState<Conqueror[]>([]);
  const [showAllianceMemberModal, setShowAllianceMemberModal] = useState(false);
  const [selectedConqueror, setSelectedConqueror] = useState<Conqueror | null>(null);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberProtectionTokens, setNewMemberProtectionTokens] = useState('0');
  const [newMemberPlayerId, setNewMemberPlayerId] = useState('');
  const [newMemberAvatarFile, setNewMemberAvatarFile] = useState<File | null>(null);
  const [uploadingMemberAvatar, setUploadingMemberAvatar] = useState(false);
  const [allianceMembers, setAllianceMembers] = useState<Map<string, AllianceMember[]>>(new Map());
  const [territoryCounts, setTerritoryCounts] = useState<Map<string, number>>(new Map());
  const [expandedConqueror, setExpandedConqueror] = useState<string | null>(null);
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [avatarConqueror, setAvatarConqueror] = useState<Conqueror | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [showPlayerIdModal, setShowPlayerIdModal] = useState(false);
  const [playerIdConqueror, setPlayerIdConqueror] = useState<Conqueror | null>(null);
  const [newPlayerId, setNewPlayerId] = useState('');
  const [showEditMemberModal, setShowEditMemberModal] = useState(false);
  const [editingMember, setEditingMember] = useState<AllianceMember | null>(null);
  const [editMemberProtectionTokens, setEditMemberProtectionTokens] = useState('0');

  useEffect(() => {
    if (isOpen) {
      loadConquerors();
      loadAllianceMembers();
      loadTerritoryCounts();
      if (selectedConquerorId) {
        setExpandedConqueror(selectedConquerorId);
      }
    }
  }, [isOpen, selectedConquerorId]);

  const loadConquerors = async () => {
    const { data } = await supabase
      .from('conquerors')
      .select('id, name, color_pattern, protection_tokens, avatar_url, player_id')
      .order('protection_tokens', { ascending: false });

    if (data) {
      setConquerors(data);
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

  const loadTerritoryCounts = async () => {
    const { data } = await supabase
      .from('conquests')
      .select('conqueror_id')
      .eq('type', 'ilçe');

    if (data) {
      const countsMap = new Map<string, number>();
      data.forEach((record: { conqueror_id: string }) => {
        const current = countsMap.get(record.conqueror_id) || 0;
        countsMap.set(record.conqueror_id, current + 1);
      });
      setTerritoryCounts(countsMap);
    }
  };

  const handleOpenAllianceMemberModal = (conqueror: Conqueror) => {
    setSelectedConqueror(conqueror);
    setShowAllianceMemberModal(true);
    setNewMemberName('');
    setNewMemberProtectionTokens('0');
    setNewMemberPlayerId('');
    setNewMemberAvatarFile(null);
  };

  const toggleExpandConqueror = (conquerorId: string) => {
    setExpandedConqueror(expandedConqueror === conquerorId ? null : conquerorId);
  };

  const handleSaveAllianceMember = async () => {
    if (!selectedConqueror || !newMemberName.trim()) return;

    try {
      setUploadingMemberAvatar(true);

      let avatarUrl: string | null = null;

      if (newMemberAvatarFile) {
        const fileExt = newMemberAvatarFile.name.split('.').pop();
        const fileName = `${crypto.randomUUID()}.${fileExt}`;
        const filePath = `${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(filePath, newMemberAvatarFile);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('avatars')
          .getPublicUrl(filePath);

        avatarUrl = publicUrl;
      }

      const protectionTokens = parseInt(newMemberProtectionTokens) || 0;

      await supabase
        .from('alliance_members')
        .insert({
          conqueror_id: selectedConqueror.id,
          member_name: newMemberName.trim(),
          protection_tokens: protectionTokens,
          avatar_url: avatarUrl,
          player_id: newMemberPlayerId.trim() || null
        });

      await loadAllianceMembers();
      setShowAllianceMemberModal(false);
      setNewMemberName('');
      setNewMemberProtectionTokens('0');
      setNewMemberPlayerId('');
      setNewMemberAvatarFile(null);
      setSelectedConqueror(null);
    } catch (error) {
      console.error('İttifak üyesi ekleme hatası:', error);
      alert('İttifak üyesi eklenirken bir hata oluştu');
    } finally {
      setUploadingMemberAvatar(false);
    }
  };

  const handleAvatarUpload = async (file: File) => {
    if (!avatarConqueror) return;

    try {
      setUploadingAvatar(true);

      const fileExt = file.name.split('.').pop();
      const fileName = `${crypto.randomUUID()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      await supabase
        .from('conquerors')
        .update({ avatar_url: publicUrl })
        .eq('id', avatarConqueror.id);

      await loadConquerors();
      setShowAvatarModal(false);
      setAvatarConqueror(null);
    } catch (error) {
      console.error('Avatar yükleme hatası:', error);
      alert('Avatar yüklenirken bir hata oluştu');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSavePlayerId = async () => {
    if (!playerIdConqueror) return;

    try {
      await supabase
        .from('conquerors')
        .update({ player_id: newPlayerId.trim() || null })
        .eq('id', playerIdConqueror.id);

      await loadConquerors();
      setShowPlayerIdModal(false);
      setPlayerIdConqueror(null);
      setNewPlayerId('');
    } catch (error) {
      console.error('Oyuncu kimliği kaydetme hatası:', error);
      alert('Oyuncu kimliği kaydedilemedi');
    }
  };

  const handleOpenEditMemberModal = (member: AllianceMember) => {
    setEditingMember(member);
    setEditMemberProtectionTokens(String(member.protection_tokens || 0));
    setShowEditMemberModal(true);
  };

  const handleSaveEditMember = async () => {
    if (!editingMember) return;

    try {
      const protectionTokens = parseInt(editMemberProtectionTokens) || 0;

      await supabase
        .from('alliance_members')
        .update({ protection_tokens: protectionTokens })
        .eq('id', editingMember.id);

      await loadAllianceMembers();
      setShowEditMemberModal(false);
      setEditingMember(null);
      setEditMemberProtectionTokens('0');
    } catch (error) {
      console.error('İttifak üyesi güncelleme hatası:', error);
      alert('İttifak üyesi güncellenirken bir hata oluştu');
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/30 backdrop-blur-sm z-30 transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-0 bg-white shadow-2xl z-40 overflow-hidden flex flex-col transform transition-transform">
        <div className="p-6 bg-gradient-to-r from-purple-800 to-purple-700 text-white">
          <div className="flex items-center justify-between mb-2">
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/10 rounded transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
            <h2 className="text-2xl font-bold tracking-wider">SIRALAMA</h2>
            <div className="w-10"></div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {conquerors.length > 0 ? (
            <div className="border rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-slate-100 border-b">
                      <th className="px-4 py-3 text-left text-xs font-bold text-slate-700 uppercase">Fetihçi</th>
                      <th className="px-4 py-3 text-center text-xs font-bold text-slate-700 uppercase">Toprak Sayısı</th>
                      <th className="px-4 py-3 text-center text-xs font-bold text-slate-700 uppercase">Koruma Askeri</th>
                    </tr>
                  </thead>
                  <tbody>
                    {conquerors
                      .map((conqueror) => {
                        const members = allianceMembers.get(conqueror.id) || [];
                        const allianceTotalProtection = members.reduce((sum, member) => sum + (member.protection_tokens || 0), 0);
                        const totalProtectionTokens = conqueror.protection_tokens + allianceTotalProtection;
                        return { conqueror, members, totalProtectionTokens };
                      })
                      .sort((a, b) => b.totalProtectionTokens - a.totalProtectionTokens)
                      .map(({ conqueror, members, totalProtectionTokens }) => {
                      const territoryCount = territoryCounts.get(conqueror.id) || 0;
                      const isExpanded = expandedConqueror === conqueror.id;
                      return (
                        <>
                          <tr key={conqueror.id} className="border-b hover:bg-slate-50 transition-colors">
                            <td className="px-4 py-4">
                              <div className="flex items-center gap-3">
                                <div
                                  className="w-10 h-10 rounded flex items-center justify-center flex-shrink-0"
                                  style={{ background: conqueror.color_pattern }}
                                >
                                  <Castle className="w-5 h-5 text-white" />
                                </div>
                                {conqueror.avatar_url ? (
                                  <div
                                    className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-slate-200 shadow-md flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
                                    onClick={() => {
                                      setAvatarConqueror(conqueror);
                                      setShowAvatarModal(true);
                                    }}
                                    title="Resmi değiştir"
                                  >
                                    <img
                                      src={conqueror.avatar_url}
                                      alt={conqueror.name}
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                ) : (
                                  <div
                                    className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 border-2 border-slate-200 shadow-md cursor-pointer hover:bg-slate-100 transition-colors"
                                    style={{ background: conqueror.color_pattern }}
                                    onClick={() => {
                                      setAvatarConqueror(conqueror);
                                      setShowAvatarModal(true);
                                    }}
                                    title="Resim ekle"
                                  >
                                    <User className="w-6 h-6 text-white" />
                                  </div>
                                )}
                                <div className="flex flex-col">
                                  <div className="flex items-center gap-2">
                                    <span className="font-bold text-slate-900 text-lg uppercase">{conqueror.name}</span>
                                    <button
                                      onClick={() => {
                                        setPlayerIdConqueror(conqueror);
                                        setNewPlayerId(conqueror.player_id || '');
                                        setShowPlayerIdModal(true);
                                      }}
                                      className="text-xs text-slate-500 hover:text-slate-700 font-mono px-1.5 py-0.5 rounded hover:bg-slate-100 transition-colors"
                                      title="Oyuncu kimliğini düzenle"
                                    >
                                      {conqueror.player_id || 'ID ekle'}
                                    </button>
                                  </div>
                                  <button
                                    onClick={() => toggleExpandConqueror(conqueror.id)}
                                    className="flex items-center gap-1 text-xs px-2 py-1 rounded font-semibold transition-colors w-fit"
                                    style={{
                                      backgroundColor: `${conqueror.color_pattern}20`,
                                      color: conqueror.color_pattern
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = `${conqueror.color_pattern}30`}
                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = `${conqueror.color_pattern}20`}
                                  >
                                    <Users className="w-3 h-3" />
                                    {members.length > 0 ? `${members.length} İttifak Üyesi` : 'İttifak'}
                                    {isExpanded ? (
                                      <ChevronUp className="w-3 h-3" />
                                    ) : (
                                      <ChevronDown className="w-3 h-3" />
                                    )}
                                  </button>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-4 text-center">
                              <span className="text-xl font-bold text-amber-700">
                                🏰 {territoryCount}
                              </span>
                            </td>
                            <td className="px-4 py-4">
                              <div className="flex items-center justify-center">
                                <span className="text-2xl mr-2">🛡️</span>
                                <span className="text-2xl font-bold text-green-700 min-w-[60px] text-right tabular-nums">{totalProtectionTokens}</span>
                              </div>
                            </td>
                          </tr>
                          {isExpanded && (
                            <tr key={`${conqueror.id}-members`}>
                              <td colSpan={3} className="px-4 py-3 border-b" style={{ backgroundColor: `${conqueror.color_pattern}10` }}>
                                <div className="ml-14 space-y-2">
                                  <div className="flex items-center justify-between mb-3">
                                    <p className="text-sm font-bold uppercase tracking-wide" style={{ color: conqueror.color_pattern }}>İttifak Üyeleri:</p>
                                    <button
                                      onClick={() => handleOpenAllianceMemberModal(conqueror)}
                                      className="flex items-center gap-2 px-4 py-2 rounded-lg text-white font-semibold transition-all shadow-md"
                                      style={{ backgroundColor: conqueror.color_pattern }}
                                      onMouseEnter={(e) => e.currentTarget.style.filter = 'brightness(1.1)'}
                                      onMouseLeave={(e) => e.currentTarget.style.filter = 'brightness(1)'}
                                      title="İttifak üyesi ekle"
                                    >
                                      <Users className="w-4 h-4" />
                                      İttifak Ekle
                                    </button>
                                  </div>
                                  {members.length > 0 ? (
                                    <div className="grid grid-cols-4 gap-3">
                                      {members.map((member) => (
                                        <div
                                          key={member.id}
                                          className="relative flex flex-col items-center gap-2 p-3 rounded-lg border-2 shadow-sm hover:shadow-md transition-all"
                                          style={{
                                            backgroundColor: `${conqueror.color_pattern}10`,
                                            borderColor: `${conqueror.color_pattern}40`
                                          }}
                                        >
                                          <button
                                            onClick={() => handleOpenEditMemberModal(member)}
                                            className="absolute top-2 right-2 p-1.5 rounded-full hover:bg-white/80 transition-colors shadow-sm"
                                            style={{ backgroundColor: 'rgba(255,255,255,0.6)' }}
                                            title="Koruma askerlerini düzenle"
                                          >
                                            <Edit2 className="w-3.5 h-3.5" style={{ color: conqueror.color_pattern }} />
                                          </button>
                                          <div className="flex flex-col items-center gap-1">
                                            {member.avatar_url ? (
                                              <img
                                                src={member.avatar_url}
                                                alt={member.member_name}
                                                className="w-16 h-16 rounded-full object-cover border-2 shadow-md"
                                                style={{ borderColor: conqueror.color_pattern }}
                                              />
                                            ) : (
                                              <div
                                                className="w-16 h-16 rounded-full flex items-center justify-center border-2 shadow-md"
                                                style={{
                                                  backgroundColor: `${conqueror.color_pattern}30`,
                                                  borderColor: conqueror.color_pattern
                                                }}
                                              >
                                                <User className="w-7 h-7" style={{ color: conqueror.color_pattern }} />
                                              </div>
                                            )}
                                            <div className="text-sm font-bold">
                                              🛡️ {member.protection_tokens || 0}
                                            </div>
                                          </div>
                                          <div className="flex flex-col items-center gap-0.5 w-full">
                                            <span
                                              className="text-sm font-bold text-center truncate w-full"
                                              style={{ color: conqueror.color_pattern }}
                                              title={member.member_name}
                                            >
                                              {member.member_name}
                                            </span>
                                            {member.player_id && (
                                              <span
                                                className="text-xs font-mono truncate w-full text-center"
                                                style={{ color: `${conqueror.color_pattern}90` }}
                                                title={`ID: ${member.player_id}`}
                                              >
                                                ID: {member.player_id}
                                              </span>
                                            )}
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    <p className="text-base italic" style={{ color: `${conqueror.color_pattern}80` }}>Henüz ittifak üyesi eklenmemiş</p>
                                  )}
                                </div>
                              </td>
                            </tr>
                          )}
                        </>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <Castle className="w-16 h-16 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 font-medium">Henüz fetihçi eklenmemiş</p>
              <p className="text-sm text-slate-400 mt-1">Önce Renk Kataloğu'ndan fetihçi ekleyin</p>
            </div>
          )}
        </div>
      </div>

      {showAllianceMemberModal && selectedConqueror && (
        <>
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            onClick={() => {
              setShowAllianceMemberModal(false);
              setNewMemberName('');
              setNewMemberProtectionTokens('0');
              setNewMemberPlayerId('');
              setNewMemberAvatarFile(null);
              setSelectedConqueror(null);
            }}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
              <div className="flex items-center gap-3 mb-4">
                <div
                  className="w-12 h-12 rounded flex items-center justify-center"
                  style={{ background: selectedConqueror.color_pattern }}
                >
                  <Castle className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{selectedConqueror.name}</h3>
                  <p className="text-sm text-slate-500">İttifak Üyesi Ekle</p>
                </div>
              </div>

              {allianceMembers.get(selectedConqueror.id) && allianceMembers.get(selectedConqueror.id)!.length > 0 && (
                <div
                  className="mb-4 p-4 rounded-lg border-2"
                  style={{
                    backgroundColor: `${selectedConqueror.color_pattern}20`,
                    borderColor: selectedConqueror.color_pattern
                  }}
                >
                  <p className="text-sm font-bold mb-3 uppercase tracking-wide" style={{ color: selectedConqueror.color_pattern }}>
                    Mevcut İttifak Üyeleri:
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {allianceMembers.get(selectedConqueror.id)!.map((member) => (
                      <div
                        key={member.id}
                        className="flex flex-col items-center gap-2 p-2 rounded-lg border-2 shadow-sm"
                        style={{
                          backgroundColor: `${selectedConqueror.color_pattern}05`,
                          borderColor: `${selectedConqueror.color_pattern}30`
                        }}
                      >
                        <div className="flex flex-col items-center gap-1">
                          {member.avatar_url ? (
                            <img
                              src={member.avatar_url}
                              alt={member.member_name}
                              className="w-12 h-12 rounded-full object-cover border-2 shadow-sm"
                              style={{ borderColor: selectedConqueror.color_pattern }}
                            />
                          ) : (
                            <div
                              className="w-12 h-12 rounded-full flex items-center justify-center border-2 shadow-sm"
                              style={{
                                backgroundColor: `${selectedConqueror.color_pattern}30`,
                                borderColor: selectedConqueror.color_pattern
                              }}
                            >
                              <User className="w-5 h-5" style={{ color: selectedConqueror.color_pattern }} />
                            </div>
                          )}
                          <div className="text-xs font-bold">
                            🛡️ {member.protection_tokens || 0}
                          </div>
                        </div>
                        <div className="flex flex-col items-center gap-0.5 w-full">
                          <span
                            className="text-xs font-bold text-center truncate w-full"
                            style={{ color: selectedConqueror.color_pattern }}
                            title={member.member_name}
                          >
                            {member.member_name}
                          </span>
                          {member.player_id && (
                            <span
                              className="text-xs font-mono truncate w-full text-center"
                              style={{ color: `${selectedConqueror.color_pattern}90` }}
                              title={`ID: ${member.player_id}`}
                            >
                              ID: {member.player_id}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    İttifak Üyesinin Adı
                  </label>
                  <input
                    type="text"
                    value={newMemberName}
                    onChange={(e) => setNewMemberName(e.target.value)}
                    placeholder="Üye adını girin..."
                    className="w-full px-4 py-3 border-2 rounded-lg focus:outline-none text-sm transition-colors"
                    style={{ borderColor: `${selectedConqueror.color_pattern}60` }}
                    onFocus={(e) => e.target.style.borderColor = selectedConqueror.color_pattern}
                    onBlur={(e) => e.target.style.borderColor = `${selectedConqueror.color_pattern}60`}
                    autoFocus
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Koruma Askeri Sayısı
                  </label>
                  <input
                    type="number"
                    value={newMemberProtectionTokens}
                    onChange={(e) => setNewMemberProtectionTokens(e.target.value)}
                    placeholder="0"
                    min="0"
                    className="w-full px-4 py-3 border-2 rounded-lg focus:outline-none text-sm transition-colors"
                    style={{ borderColor: `${selectedConqueror.color_pattern}60` }}
                    onFocus={(e) => e.target.style.borderColor = selectedConqueror.color_pattern}
                    onBlur={(e) => e.target.style.borderColor = `${selectedConqueror.color_pattern}60`}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Oyuncu Kimliği (Opsiyonel)
                  </label>
                  <input
                    type="text"
                    value={newMemberPlayerId}
                    onChange={(e) => setNewMemberPlayerId(e.target.value)}
                    placeholder="Harf veya rakam giriniz..."
                    className="w-full px-4 py-3 border-2 rounded-lg focus:outline-none text-sm font-mono transition-colors"
                    style={{ borderColor: `${selectedConqueror.color_pattern}60` }}
                    onFocus={(e) => e.target.style.borderColor = selectedConqueror.color_pattern}
                    onBlur={(e) => e.target.style.borderColor = `${selectedConqueror.color_pattern}60`}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Profil Resmi (Opsiyonel)
                  </label>
                  <label className="block">
                    <div
                      className="border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-all"
                      style={{ borderColor: `${selectedConqueror.color_pattern}60` }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = selectedConqueror.color_pattern;
                        e.currentTarget.style.backgroundColor = `${selectedConqueror.color_pattern}10`;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = `${selectedConqueror.color_pattern}60`;
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      {newMemberAvatarFile ? (
                        <div className="flex items-center gap-3 justify-center">
                          <img
                            src={URL.createObjectURL(newMemberAvatarFile)}
                            alt="Preview"
                            className="w-12 h-12 rounded-full object-cover border-2"
                            style={{ borderColor: selectedConqueror.color_pattern }}
                          />
                          <div className="text-left">
                            <p className="text-sm font-semibold text-slate-700">{newMemberAvatarFile.name}</p>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                setNewMemberAvatarFile(null);
                              }}
                              className="text-xs text-red-600 hover:text-red-700 font-medium"
                            >
                              Kaldır
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-2">
                          <User className="w-10 h-10" style={{ color: selectedConqueror.color_pattern }} />
                          <p className="text-sm font-semibold text-slate-700">Resim Seç</p>
                          <p className="text-xs text-slate-500">PNG, JPG (Max 5MB)</p>
                        </div>
                      )}
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setNewMemberAvatarFile(file);
                        }
                      }}
                    />
                  </label>
                </div>
              </div>
              <div className="flex gap-3 mt-4">
                <button
                  onClick={() => {
                    setShowAllianceMemberModal(false);
                    setNewMemberName('');
                    setNewMemberProtectionTokens('0');
                    setNewMemberPlayerId('');
                    setNewMemberAvatarFile(null);
                    setSelectedConqueror(null);
                  }}
                  className="flex-1 px-4 py-2.5 rounded-lg border-2 font-semibold transition-colors"
                  style={{
                    borderColor: selectedConqueror.color_pattern,
                    color: selectedConqueror.color_pattern
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = `${selectedConqueror.color_pattern}10`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  İptal
                </button>
                <button
                  onClick={handleSaveAllianceMember}
                  disabled={!newMemberName.trim() || uploadingMemberAvatar}
                  className="flex-1 px-4 py-2.5 rounded-lg text-white font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ backgroundColor: selectedConqueror.color_pattern }}
                  onMouseEnter={(e) => {
                    if (newMemberName.trim() && !uploadingMemberAvatar) {
                      e.currentTarget.style.filter = 'brightness(1.1)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.filter = 'brightness(1)';
                  }}
                >
                  {uploadingMemberAvatar ? 'Ekleniyor...' : 'Ekle'}
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {showPlayerIdModal && playerIdConqueror && (
        <>
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            onClick={() => {
              setShowPlayerIdModal(false);
              setPlayerIdConqueror(null);
              setNewPlayerId('');
            }}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
              <div className="flex items-center gap-3 mb-4">
                <div
                  className="w-12 h-12 rounded flex items-center justify-center"
                  style={{ background: playerIdConqueror.color_pattern }}
                >
                  <Castle className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{playerIdConqueror.name}</h3>
                  <p className="text-sm text-slate-500">Oyuncu Kimliği Düzenle</p>
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Oyuncu Kimliği
                </label>
                <input
                  type="text"
                  value={newPlayerId}
                  onChange={(e) => setNewPlayerId(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSavePlayerId();
                  }}
                  placeholder="Harf veya rakam giriniz..."
                  className="w-full px-4 py-3 border-2 border-slate-300 rounded-lg focus:border-purple-500 focus:outline-none text-sm font-mono"
                  autoFocus
                />
                <p className="text-xs text-slate-500 mt-1">
                  Bu kimlik sadece sizin tarafınızdan görülecektir.
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowPlayerIdModal(false);
                    setPlayerIdConqueror(null);
                    setNewPlayerId('');
                  }}
                  className="flex-1 px-4 py-2.5 rounded-lg border-2 border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 transition-colors"
                >
                  İptal
                </button>
                <button
                  onClick={handleSavePlayerId}
                  className="flex-1 px-4 py-2.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-semibold transition-colors"
                >
                  Kaydet
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {showAvatarModal && avatarConqueror && (
        <>
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            onClick={() => {
              setShowAvatarModal(false);
              setAvatarConqueror(null);
            }}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
              <div className="flex items-center gap-3 mb-4">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center"
                  style={{ background: avatarConqueror.color_pattern }}
                >
                  {avatarConqueror.avatar_url ? (
                    <img
                      src={avatarConqueror.avatar_url}
                      alt={avatarConqueror.name}
                      className="w-full h-full object-cover rounded-full"
                    />
                  ) : (
                    <User className="w-8 h-8 text-white" />
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{avatarConqueror.name}</h3>
                  <p className="text-sm text-slate-500">Profil Resmi {avatarConqueror.avatar_url ? 'Değiştir' : 'Ekle'}</p>
                </div>
              </div>

              <label className="block">
                <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center cursor-pointer hover:border-purple-500 hover:bg-purple-50 transition-all">
                  {uploadingAvatar ? (
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
                      <p className="text-sm text-slate-600">Yükleniyor...</p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <User className="w-12 h-12 text-slate-400" />
                      <p className="text-sm font-semibold text-slate-700">Resim Seç</p>
                      <p className="text-xs text-slate-500">PNG, JPG veya JPEG (Max 5MB)</p>
                    </div>
                  )}
                </div>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploadingAvatar}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      await handleAvatarUpload(file);
                    }
                  }}
                />
              </label>

              <div className="flex gap-3 mt-4">
                <button
                  onClick={() => {
                    setShowAvatarModal(false);
                    setAvatarConqueror(null);
                  }}
                  className="flex-1 px-4 py-2.5 rounded-lg border-2 border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 transition-colors"
                  disabled={uploadingAvatar}
                >
                  İptal
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {showEditMemberModal && editingMember && (
        <>
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            onClick={() => {
              setShowEditMemberModal(false);
              setEditingMember(null);
              setEditMemberProtectionTokens('0');
            }}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
              <div className="flex items-center gap-3 mb-4">
                {editingMember.avatar_url ? (
                  <img
                    src={editingMember.avatar_url}
                    alt={editingMember.member_name}
                    className="w-16 h-16 rounded-full object-cover border-2 shadow-md"
                    style={{ borderColor: conquerors.find(c => c.id === editingMember.conqueror_id)?.color_pattern }}
                  />
                ) : (
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center border-2 shadow-md"
                    style={{
                      backgroundColor: `${conquerors.find(c => c.id === editingMember.conqueror_id)?.color_pattern}30`,
                      borderColor: conquerors.find(c => c.id === editingMember.conqueror_id)?.color_pattern
                    }}
                  >
                    <User className="w-7 h-7" style={{ color: conquerors.find(c => c.id === editingMember.conqueror_id)?.color_pattern }} />
                  </div>
                )}
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{editingMember.member_name}</h3>
                  <p className="text-sm text-slate-500">Koruma Askeri Düzenle</p>
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Koruma Askeri Sayısı
                </label>
                <input
                  type="number"
                  value={editMemberProtectionTokens}
                  onChange={(e) => setEditMemberProtectionTokens(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveEditMember();
                  }}
                  placeholder="0"
                  min="0"
                  className="w-full px-4 py-3 border-2 rounded-lg focus:outline-none text-sm transition-colors"
                  style={{
                    borderColor: `${conquerors.find(c => c.id === editingMember.conqueror_id)?.color_pattern}60`,
                  }}
                  onFocus={(e) => {
                    const color = conquerors.find(c => c.id === editingMember.conqueror_id)?.color_pattern;
                    if (color) e.target.style.borderColor = color;
                  }}
                  onBlur={(e) => {
                    const color = conquerors.find(c => c.id === editingMember.conqueror_id)?.color_pattern;
                    if (color) e.target.style.borderColor = `${color}60`;
                  }}
                  autoFocus
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowEditMemberModal(false);
                    setEditingMember(null);
                    setEditMemberProtectionTokens('0');
                  }}
                  className="flex-1 px-4 py-2.5 rounded-lg border-2 font-semibold transition-colors"
                  style={{
                    borderColor: conquerors.find(c => c.id === editingMember.conqueror_id)?.color_pattern,
                    color: conquerors.find(c => c.id === editingMember.conqueror_id)?.color_pattern
                  }}
                  onMouseEnter={(e) => {
                    const color = conquerors.find(c => c.id === editingMember.conqueror_id)?.color_pattern;
                    if (color) e.currentTarget.style.backgroundColor = `${color}10`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  İptal
                </button>
                <button
                  onClick={handleSaveEditMember}
                  className="flex-1 px-4 py-2.5 rounded-lg text-white font-semibold transition-colors"
                  style={{ backgroundColor: conquerors.find(c => c.id === editingMember.conqueror_id)?.color_pattern }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.filter = 'brightness(1.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.filter = 'brightness(1)';
                  }}
                >
                  Kaydet
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default KaleniKur;
