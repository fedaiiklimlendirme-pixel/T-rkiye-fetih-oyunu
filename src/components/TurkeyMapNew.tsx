import { useState, useEffect } from 'react';
import { ComposableMap, Geographies, Geography } from 'react-simple-maps';
import { supabase, Assignment, Province } from '../lib/supabase';
import { ZoomIn, ZoomOut, Home } from 'lucide-react';
import AssignmentModal from './AssignmentModal';

const TURKEY_TOPO_JSON = 'https://raw.githubusercontent.com/deldersveld/topojson/master/countries/turkey/turkey-provinces.json';

interface TransformState {
  scale: number;
  center: [number, number];
}

const regionColors = {
  'Marmara': '#3b82f6',
  'Ege': '#10b981',
  'Akdeniz': '#ef4444',
  'İç Anadolu': '#f59e0b',
  'Karadeniz': '#1e40af',
  'Doğu Anadolu': '#8b5cf6',
  'Güneydoğu Anadolu': '#db2777'
};

const TurkeyMapNew = () => {
  const [transform, setTransform] = useState<TransformState>({ scale: 1, center: [35, 39] });
  const [selectedProvince, setSelectedProvince] = useState<string | null>(null);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [modalProvinceId, setModalProvinceId] = useState<number | null>(null);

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

  const handleZoom = (direction: 'in' | 'out') => {
    setTransform(prev => {
      const newScale = direction === 'in'
        ? Math.min(prev.scale * 1.5, 8)
        : Math.max(prev.scale / 1.5, 1);
      return { ...prev, scale: newScale };
    });
  };

  const handleReset = () => {
    setTransform({ scale: 1, center: [35, 39] });
    setSelectedProvince(null);
  };

  const getProvinceByName = (geoName: string): Province | undefined => {
    return provinces.find(p =>
      p.name.toLowerCase() === geoName.toLowerCase() ||
      p.name.replace('ı', 'i').toLowerCase() === geoName.replace('ı', 'i').toLowerCase()
    );
  };

  const handleProvinceClick = (geo: any) => {
    const province = getProvinceByName(geo.properties.name);
    if (province) {
      setModalProvinceId(province.id);
      setShowModal(true);
    }
  };

  const getProvinceAssignment = (provinceId: number): Assignment | undefined => {
    return assignments.find(a => a.province_id === provinceId);
  };

  const getProvinceFill = (geo: any): string => {
    const province = getProvinceByName(geo.properties.name);
    if (!province) return '#e5e7eb';

    const assignment = getProvinceAssignment(province.id);
    if (assignment) {
      return assignment.color;
    }

    return selectedProvince === geo.properties.name
      ? regionColors[province.region as keyof typeof regionColors] || '#e5e7eb'
      : '#f3f4f6';
  };

  const getProvinceStroke = (geo: any): string => {
    const province = getProvinceByName(geo.properties.name);
    if (!province) return '#94a3b8';

    return regionColors[province.region as keyof typeof regionColors] || '#94a3b8';
  };

  const handleAssignmentSave = async () => {
    await loadData();
    setShowModal(false);
    setModalProvinceId(null);
  };

  return (
    <div className="relative w-full h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="absolute top-6 left-6 z-10 bg-white rounded-2xl shadow-lg p-6 max-w-sm">
        <h1 className="text-2xl font-bold text-slate-800 mb-2">Türkiye Haritası</h1>
        <p className="text-sm text-slate-600">İlleri tıklayarak atama yapabilirsiniz</p>
      </div>

      <div className="absolute top-6 right-6 z-10 flex flex-col gap-2">
        <button
          onClick={() => handleZoom('in')}
          className="bg-white p-3 rounded-xl shadow-lg hover:shadow-xl transition-all hover:scale-105 active:scale-95"
          title="Yakınlaş"
        >
          <ZoomIn className="w-6 h-6 text-slate-700" />
        </button>
        <button
          onClick={() => handleZoom('out')}
          className="bg-white p-3 rounded-xl shadow-lg hover:shadow-xl transition-all hover:scale-105 active:scale-95"
          title="Uzaklaş"
        >
          <ZoomOut className="w-6 h-6 text-slate-700" />
        </button>
        <button
          onClick={handleReset}
          className="bg-white p-3 rounded-xl shadow-lg hover:shadow-xl transition-all hover:scale-105 active:scale-95"
          title="Sıfırla"
        >
          <Home className="w-6 h-6 text-slate-700" />
        </button>
      </div>

      <div className="absolute bottom-6 left-6 z-10 bg-white rounded-2xl shadow-lg p-4 max-w-xs">
        <h3 className="text-sm font-semibold text-slate-800 mb-3">Bölgeler</h3>
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(regionColors).map(([region, color]) => (
            <div key={region} className="flex items-center gap-2">
              <div
                className="w-4 h-4 rounded border-2 border-slate-300 flex-shrink-0"
                style={{ backgroundColor: color }}
              />
              <span className="text-xs text-slate-600">{region}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="w-full h-full">
        <ComposableMap
          projection="geoMercator"
          projectionConfig={{
            scale: 2500 * transform.scale,
            center: transform.center
          }}
          width={1000}
          height={500}
          className="w-full h-full"
        >
          <Geographies geography={TURKEY_TOPO_JSON}>
            {({ geographies }) =>
              geographies.map((geo) => {
                const province = getProvinceByName(geo.properties.name);
                const assignment = province ? getProvinceAssignment(province.id) : undefined;

                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill={getProvinceFill(geo)}
                    stroke={getProvinceStroke(geo)}
                    strokeWidth={selectedProvince === geo.properties.name ? 2 : 1.5}
                    style={{
                      default: { outline: 'none' },
                      hover: {
                        fill: getProvinceFill(geo),
                        opacity: 0.8,
                        outline: 'none',
                        cursor: 'pointer'
                      },
                      pressed: { outline: 'none' }
                    }}
                    onClick={() => handleProvinceClick(geo)}
                    onMouseEnter={() => setSelectedProvince(geo.properties.name)}
                    onMouseLeave={() => setSelectedProvince(null)}
                  />
                );
              })
            }
          </Geographies>
        </ComposableMap>
      </div>

      {selectedProvince && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white px-6 py-3 rounded-xl shadow-lg pointer-events-none">
          <p className="text-lg font-bold text-slate-800">{selectedProvince}</p>
        </div>
      )}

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

export default TurkeyMapNew;
