import { useState, useEffect } from 'react';
import { supabase, Assignment, Province } from '../lib/supabase';
import { ZoomIn, ZoomOut, Home } from 'lucide-react';
import AssignmentModal from './AssignmentModal';

const regionColors = {
  'Marmara': '#3b82f6',
  'Ege': '#10b981',
  'Akdeniz': '#ef4444',
  'İç Anadolu': '#f59e0b',
  'Karadeniz': '#1e40af',
  'Doğu Anadolu': '#8b5cf6',
  'Güneydoğu Anadolu': '#db2777'
};

const TurkeyMapSimplified = () => {
  const [selectedProvince, setSelectedProvince] = useState<Province | null>(null);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [modalProvinceId, setModalProvinceId] = useState<number | null>(null);
  const [filterRegion, setFilterRegion] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [assignmentsResult, provincesResult] = await Promise.all([
      supabase.from('assignments').select('*'),
      supabase.from('provinces').select('*')
    ]);

    if (assignmentsResult.data) setAssignments(assignmentsResult.data);
    if (provincesResult.data) setProvinces(provincesResult.data);
  };

  const handleProvinceClick = (province: Province) => {
    setModalProvinceId(province.id);
    setShowModal(true);
  };

  const getProvinceAssignment = (provinceId: number): Assignment | undefined => {
    return assignments.find(a => a.province_id === provinceId);
  };

  const handleAssignmentSave = async () => {
    await loadData();
    setShowModal(false);
    setModalProvinceId(null);
  };

  const filteredProvinces = filterRegion
    ? provinces.filter(p => p.region === filterRegion)
    : provinces;

  const groupedByRegion = provinces.reduce((acc, province) => {
    if (!acc[province.region]) {
      acc[province.region] = [];
    }
    acc[province.region].push(province);
    return acc;
  }, {} as Record<string, Province[]>);

  return (
    <div className="relative w-full min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h1 className="text-3xl font-bold text-slate-800 mb-2">Türkiye Haritası</h1>
          <p className="text-slate-600">İlleri tıklayarak atama yapabilirsiniz</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Bölgelere Göre Filtrele</h3>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setFilterRegion(null)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                filterRegion === null
                  ? 'bg-slate-800 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Tümü ({provinces.length})
            </button>
            {Object.entries(regionColors).map(([region, color]) => {
              const count = groupedByRegion[region]?.length || 0;
              return (
                <button
                  key={region}
                  onClick={() => setFilterRegion(region)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 ${
                    filterRegion === region
                      ? 'text-white shadow-lg'
                      : 'bg-white text-slate-700 hover:shadow-md border-2'
                  }`}
                  style={{
                    backgroundColor: filterRegion === region ? color : undefined,
                    borderColor: color
                  }}
                >
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                  {region} ({count})
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredProvinces
            .sort((a, b) => a.name.localeCompare(b.name, 'tr'))
            .map((province) => {
              const assignment = getProvinceAssignment(province.id);
              const regionColor = regionColors[province.region as keyof typeof regionColors] || '#94a3b8';

              return (
                <button
                  key={province.id}
                  onClick={() => handleProvinceClick(province)}
                  onMouseEnter={() => setSelectedProvince(province)}
                  onMouseLeave={() => setSelectedProvince(null)}
                  className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all p-6 text-left group hover:scale-105 active:scale-95 border-2"
                  style={{
                    borderColor: assignment ? assignment.color : regionColor,
                    backgroundColor: assignment ? `${assignment.color}15` : 'white'
                  }}
                >
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-lg font-bold text-slate-800 group-hover:text-slate-900">
                      {province.name}
                    </h3>
                    <div
                      className="w-6 h-6 rounded-full flex-shrink-0"
                      style={{ backgroundColor: assignment ? assignment.color : regionColor }}
                    />
                  </div>

                  <div className="flex items-center gap-2 mb-3">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: regionColor }}
                    />
                    <span className="text-xs font-medium text-slate-600">
                      {province.region}
                    </span>
                  </div>

                  {assignment ? (
                    <div className="mt-3 pt-3 border-t border-slate-200">
                      <p className="text-sm font-semibold text-slate-700">
                        {assignment.assigned_name}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Atanmış
                      </p>
                    </div>
                  ) : (
                    <div className="mt-3 pt-3 border-t border-slate-200">
                      <p className="text-xs text-slate-400 italic">
                        Henüz atanmadı
                      </p>
                    </div>
                  )}
                </button>
              );
            })}
        </div>

        {filteredProvinces.length === 0 && (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <p className="text-slate-400 text-lg">Bu bölgede il bulunamadı</p>
          </div>
        )}
      </div>

      {showModal && modalProvinceId && (
        <AssignmentModal
          provinceId={modalProvinceId}
          provinceName={provinces.find(p => p.id === modalProvinceId)?.name || ''}
          onClose={() => {
            setShowModal(false);
            setModalProvinceId(null);
          }}
          onSave={handleAssignmentSave}
        />
      )}
    </div>
  );
};

export default TurkeyMapSimplified;
