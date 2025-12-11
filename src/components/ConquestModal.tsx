import { useState, useEffect } from 'react';
import { X, Plus, Trash2, CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Province {
  id: number;
  name: string;
}

interface District {
  id: number;
  name: string;
  province_id: number;
}

interface Conquest {
  id: string;
  location_name: string;
  type: 'il' | 'ilçe' | 'bölge';
}

interface ConquestModalProps {
  isOpen: boolean;
  onClose: () => void;
  conquerorId: string | null;
  conquerorName: string | null;
  onConquestsChange: () => void;
}

const ConquestModal = ({
  isOpen,
  onClose,
  conquerorId,
  conquerorName,
  onConquestsChange
}: ConquestModalProps) => {
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [conquests, setConquests] = useState<Conquest[]>([]);
  const [selectedType, setSelectedType] = useState<'il' | 'ilçe' | 'bölge'>('bölge');
  const [selectedLocation, setSelectedLocation] = useState<string>('');
  const [selectedProvince, setSelectedProvince] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  const regions = [
    'Tüm Türkiye',
    'Marmara',
    'Ege',
    'Akdeniz',
    'İç Anadolu',
    'Karadeniz',
    'Doğu Anadolu',
    'Güneydoğu Anadolu'
  ];

  useEffect(() => {
    if (isOpen && conquerorId) {
      loadData();
    }
  }, [isOpen, conquerorId]);

  useEffect(() => {
    if (selectedProvince && selectedType === 'ilçe') {
      loadDistricts(selectedProvince);
    }
  }, [selectedProvince, selectedType]);

  const loadData = async () => {
    const [provincesResult, conquestsResult, districtsResult] = await Promise.all([
      supabase.from('provinces').select('*').order('name'),
      supabase.from('conquests').select('*').eq('conqueror_id', conquerorId!),
      supabase.from('districts').select('*').order('name')
    ]);

    if (provincesResult.data) setProvinces(provincesResult.data);
    if (conquestsResult.data) setConquests(conquestsResult.data);
    if (districtsResult.data) setDistricts(districtsResult.data);
  };

  const loadDistricts = async (provinceName: string) => {
    const province = provinces.find(p => p.name === provinceName);
    if (!province) return;

    const { data } = await supabase
      .from('districts')
      .select('*')
      .eq('province_id', province.id)
      .order('name');

    if (data) setDistricts(data);
  };

  const handleAddConquest = async () => {
    if (!selectedLocation || !conquerorId) return;

    setLoading(true);

    // Önce bu bölgede varolan fetihi sil
    await supabase
      .from('conquests')
      .delete()
      .eq('location_name', selectedLocation)
      .eq('type', selectedType);

    // Yeni fethi ekle
    const { error } = await supabase
      .from('conquests')
      .insert({
        conqueror_id: conquerorId,
        location_name: selectedLocation,
        type: selectedType
      });

    if (!error) {
      setSelectedLocation('');
      setSelectedProvince('');
      await loadData();
      onConquestsChange();

      setShowSuccessMessage(true);
      setTimeout(() => setShowSuccessMessage(false), 2000);
    }
    setLoading(false);
  };

  const handleDeleteConquest = async (conquestId: string) => {
    setLoading(true);
    await supabase
      .from('conquests')
      .delete()
      .eq('id', conquestId);

    await loadData();
    onConquestsChange();
    setLoading(false);
  };

  const getAvailableLocations = () => {
    switch (selectedType) {
      case 'il':
        return provinces;
      case 'bölge':
        return regions;
      case 'ilçe':
        if (!selectedProvince) return [];
        const province = provinces.find(p => p.name === selectedProvince);
        if (!province) return [];
        return districts.filter(d => d.province_id === province.id);
      default:
        return [];
    }
  };

  const availableLocations = getAvailableLocations();

  const groupedConquests = {
    bölge: conquests.filter(c => c.type === 'bölge'),
    il: conquests.filter(c => c.type === 'il'),
    ilçe: conquests.filter(c => c.type === 'ilçe')
  };

  if (!isOpen || !conquerorId) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col">
          <div className="p-5 bg-gradient-to-r from-amber-700 to-amber-600 text-white rounded-t-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div>
                  <h2 className="text-xl font-bold">Fetih Ekle</h2>
                  <p className="text-sm text-amber-100 font-semibold">{conquerorName}</p>
                </div>
                {showSuccessMessage && (
                  <div className="flex items-center gap-2 bg-green-500 px-3 py-1.5 rounded-lg animate-pulse">
                    <CheckCircle className="w-4 h-4" />
                    <span className="text-sm font-semibold">Kaydedildi!</span>
                  </div>
                )}
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="p-5 flex-1 overflow-y-auto">
            <div className="mb-6">
              <label className="block text-sm font-semibold text-slate-700 mb-3">
                Yeni Fetih Ekle
              </label>

              <div className="hidden gap-3 mb-4 justify-center items-end">
                <button
                  onClick={() => {
                    setSelectedType('ilçe');
                    setSelectedLocation('');
                    setSelectedProvince('');
                  }}
                  className={`rounded-lg font-bold transition-all ${
                    selectedType === 'ilçe'
                      ? 'bg-red-600 text-white shadow-lg scale-105'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-300'
                  }`}
                  style={{ width: '90px', height: '42px', fontSize: '11px' }}
                >
                  BÖLGE HANI
                </button>
                <button
                  onClick={() => {
                    setSelectedType('il');
                    setSelectedLocation('');
                    setSelectedProvince('');
                  }}
                  className={`rounded-lg font-bold transition-all ${
                    selectedType === 'il'
                      ? 'bg-amber-600 text-white shadow-lg scale-105'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-300'
                  }`}
                  style={{ width: '120px', height: '54px', fontSize: '13px' }}
                >
                  HÜKÜMDAR
                </button>
                <button
                  onClick={() => {
                    setSelectedType('bölge');
                    setSelectedLocation('');
                    setSelectedProvince('');
                  }}
                  className={`rounded-xl font-bold transition-all ${
                    selectedType === 'bölge'
                      ? 'bg-purple-700 text-white shadow-xl scale-105'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-300'
                  }`}
                  style={{ width: '150px', height: '66px', fontSize: '15px' }}
                >
                  İMPARATOR
                </button>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                <p className="text-xs text-blue-800 leading-relaxed">
                  {selectedType === 'ilçe' && (
                    <span><strong>Bölge Hanı:</strong> En az bir bölgeye veya 10 şehire 60 saniye boyunca sahip olanlar.</span>
                  )}
                  {selectedType === 'il' && (
                    <span><strong>Hükümdar:</strong> Bir bölgeden fazlasına veya en az 30 şehire 60 saniye boyunca sahip olanlar.</span>
                  )}
                  {selectedType === 'bölge' && (
                    <span><strong>İmparator:</strong> Tüm Türkiye'ye 60 saniye boyunca sahip olanlar.</span>
                  )}
                </p>
              </div>

              <div className="space-y-2">
                {selectedType === 'il' && (
                  <select
                    value={selectedProvince}
                    onChange={(e) => setSelectedProvince(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm"
                    disabled={loading}
                  >
                    <option value="">Önce il seçin...</option>
                    {provinces.map(province => (
                      <option key={province.id} value={province.name}>
                        {province.name}
                      </option>
                    ))}
                  </select>
                )}

                <div className="flex gap-2">
                  <select
                    value={selectedLocation}
                    onChange={(e) => setSelectedLocation(e.target.value)}
                    className="flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm"
                    disabled={loading || (selectedType === 'il' && !selectedProvince)}
                  >
                    <option value="">
                      {selectedType === 'bölge' && 'Bölge seçin...'}
                      {selectedType === 'il' && 'İl seçin...'}
                      {selectedType === 'ilçe' && 'İlçe seçin...'}
                    </option>
                    {selectedType === 'bölge' && availableLocations.map((region: any) => (
                      <option key={region} value={region}>
                        {region}
                      </option>
                    ))}
                    {selectedType === 'il' && availableLocations.map((province: any) => (
                      <option key={province.id} value={province.name}>
                        {province.name}
                      </option>
                    ))}
                    {selectedType === 'ilçe' && availableLocations.map((district: any) => (
                      <option key={district.id} value={district.name}>
                        {district.name}
                      </option>
                    ))}
                    {selectedType === 'bölge' && availableLocations.map((region: string) => (
                      <option key={region} value={region}>
                        {region}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={handleAddConquest}
                    disabled={!selectedLocation || loading}
                    className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Ekle
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Bölgeler ({groupedConquests.bölge.length})
                </label>
                {groupedConquests.bölge.length === 0 ? (
                  <div className="text-center py-4 text-slate-400 text-xs">
                    Henüz yok
                  </div>
                ) : (
                  <div className="space-y-1">
                    {groupedConquests.bölge.map(conquest => (
                      <div
                        key={conquest.id}
                        className="flex items-center justify-between p-2 bg-red-50 rounded hover:bg-red-100 transition-colors border border-red-200"
                      >
                        <span className="text-xs font-medium text-slate-700 truncate">
                          {conquest.location_name}
                        </span>
                        <button
                          onClick={() => handleDeleteConquest(conquest.id)}
                          disabled={loading}
                          className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors disabled:opacity-50 flex-shrink-0"
                          title="Sil"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  İller ({groupedConquests.il.length})
                </label>
                {groupedConquests.il.length === 0 ? (
                  <div className="text-center py-4 text-slate-400 text-xs">
                    Henüz yok
                  </div>
                ) : (
                  <div className="space-y-1">
                    {groupedConquests.il.map(conquest => (
                      <div
                        key={conquest.id}
                        className="flex items-center justify-between p-2 bg-amber-50 rounded hover:bg-amber-100 transition-colors border border-amber-200"
                      >
                        <span className="text-xs font-medium text-slate-700 truncate">
                          {conquest.location_name}
                        </span>
                        <button
                          onClick={() => handleDeleteConquest(conquest.id)}
                          disabled={loading}
                          className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors disabled:opacity-50 flex-shrink-0"
                          title="Sil"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  İlçeler ({groupedConquests.ilçe.length})
                </label>
                {groupedConquests.ilçe.length === 0 ? (
                  <div className="text-center py-4 text-slate-400 text-xs">
                    Henüz yok
                  </div>
                ) : (
                  <div className="space-y-1">
                    {groupedConquests.ilçe.map(conquest => (
                      <div
                        key={conquest.id}
                        className="flex items-center justify-between p-2 bg-purple-50 rounded hover:bg-purple-100 transition-colors border border-purple-200"
                      >
                        <span className="text-xs font-medium text-slate-700 truncate">
                          {conquest.location_name}
                        </span>
                        <button
                          onClick={() => handleDeleteConquest(conquest.id)}
                          disabled={loading}
                          className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors disabled:opacity-50 flex-shrink-0"
                          title="Sil"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="p-5 border-t bg-slate-50 rounded-b-2xl">
            <button
              onClick={onClose}
              className="w-full px-4 py-2.5 bg-slate-700 hover:bg-slate-800 text-white rounded-lg font-medium transition-colors"
            >
              Kapat
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default ConquestModal;
