import { useState, useEffect } from 'react';
import { ComposableMap, Geographies, Geography, ZoomableGroup, Annotation } from 'react-simple-maps';
import { supabase, Assignment, Province } from '../lib/supabase';
import { ZoomIn, ZoomOut, Home, Undo, MapPin } from 'lucide-react';
import AssignmentModal from './AssignmentModal';
import DistrictMap from './DistrictMap';
import { cityCoordinates } from '../data/cityCoordinates';

const geoUrl = 'https://raw.githubusercontent.com/deldersveld/topojson/master/countries/turkey/turkey-provinces.json';

const regionColors = {
  'Marmara': '#3b82f6',
  'Ege': '#10b981',
  'Akdeniz': '#ef4444',
  'İç Anadolu': '#f59e0b',
  'Karadeniz': '#1e40af',
  'Doğu Anadolu': '#8b5cf6',
  'Güneydoğu Anadolu': '#db2777'
};

const TurkeyMapReal = () => {
  const [selectedProvince, setSelectedProvince] = useState<Province | null>(null);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [modalProvinceId, setModalProvinceId] = useState<number | null>(null);
  const [position, setPosition] = useState({ coordinates: [35, 39], zoom: 1 });
  const [hoveredGeo, setHoveredGeo] = useState<string | null>(null);
  const [history, setHistory] = useState<Assignment[][]>([]);
  const [showDistricts, setShowDistricts] = useState(false);
  const [scrollY, setScrollY] = useState(0);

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

  const getProvinceByName = (geoName: string): Province | undefined => {
    const normalizedGeoName = geoName.toLowerCase().trim();
    return provinces.find(p => {
      const normalizedProvinceName = p.name.toLowerCase().trim();
      return normalizedProvinceName === normalizedGeoName ||
             normalizedProvinceName.replace(/ı/g, 'i') === normalizedGeoName.replace(/ı/g, 'i') ||
             normalizedProvinceName.replace(/İ/g, 'i') === normalizedGeoName.replace(/İ/g, 'i');
    });
  };

  const handleProvinceClick = (geo: any) => {
    const geoName = geo.properties.name || geo.properties.NAME_1 || geo.properties.province;
    const province = getProvinceByName(geoName);
    if (province) {
      setModalProvinceId(province.id);
      setShowModal(true);
    }
  };

  const getProvinceAssignment = (provinceId: number): Assignment | undefined => {
    return assignments.find(a => a.province_id === provinceId);
  };

  const getProvinceFill = (geo: any): string => {
    const geoName = geo.properties.name || geo.properties.NAME_1 || geo.properties.province;
    const province = getProvinceByName(geoName);

    if (!province) return '#d1d5db';

    const assignment = getProvinceAssignment(province.id);
    if (assignment) {
      return assignment.color;
    }

    const regionColor = regionColors[province.region as keyof typeof regionColors];
    return regionColor || '#e5e7eb';
  };

  const handleAssignmentSave = async () => {
    setHistory([...history, [...assignments]]);
    await loadData();
    setShowModal(false);
    setModalProvinceId(null);
  };

  const handleUndo = async () => {
    if (history.length === 0) return;

    const previousState = history[history.length - 1];
    const newHistory = history.slice(0, -1);

    await supabase.from('assignments').delete().neq('id', 0);

    if (previousState.length > 0) {
      await supabase.from('assignments').insert(previousState);
    }

    setHistory(newHistory);
    await loadData();
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        handleUndo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [history, assignments]);

  useEffect(() => {
    let animationId: number;
    let direction = 1;
    let currentY = 0;

    const animate = () => {
      currentY += direction * 2;
      if (currentY >= 300 || currentY <= 0) {
        direction *= -1;
      }
      setScrollY(currentY);
      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationId);
  }, []);

  const handleZoomIn = () => {
    if (position.zoom >= 4) return;
    setPosition(pos => ({ ...pos, zoom: pos.zoom * 1.5 }));
  };

  const handleZoomOut = () => {
    if (position.zoom <= 1) return;
    setPosition(pos => ({ ...pos, zoom: pos.zoom / 1.5 }));
  };

  const handleResetZoom = () => {
    setPosition({ coordinates: [35, 39], zoom: 1 });
  };

  const handleMoveEnd = (position: any) => {
    setPosition(position);
  };

  return (
    <div className="relative w-full h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="absolute top-6 left-6 z-10 bg-white rounded-2xl shadow-lg p-6 max-w-sm">
        <h1 className="text-2xl font-bold text-slate-800 mb-2">Türkiye Haritası</h1>
        <p className="text-sm text-slate-600">İlleri tıklayarak atama yapabilirsiniz</p>
      </div>

      <div className="absolute left-0 top-0 w-2 h-screen bg-gradient-to-b from-blue-500 via-purple-500 to-pink-500 opacity-30 z-5">
        <div
          className="w-6 h-20 bg-white rounded-r-xl shadow-xl border-2 border-slate-300 absolute -right-2 transition-all"
          style={{ top: `${scrollY}px` }}
        />
      </div>

      <div className="absolute top-6 right-6 z-10 flex flex-col gap-2">
        <button
          onClick={() => setShowDistricts(!showDistricts)}
          className={`p-3 rounded-xl shadow-lg hover:shadow-xl transition-all hover:scale-105 active:scale-95 ${
            showDistricts ? 'bg-blue-600 text-white' : 'bg-white text-slate-700'
          }`}
          title="İlçeleri Göster/Gizle"
        >
          <MapPin className="w-6 h-6" />
        </button>
        <button
          onClick={handleUndo}
          disabled={history.length === 0}
          className="bg-white p-3 rounded-xl shadow-lg hover:shadow-xl transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          title="Geri Al (Ctrl+Z)"
        >
          <Undo className="w-6 h-6 text-slate-700" />
        </button>
        <button
          onClick={handleZoomIn}
          className="bg-white p-3 rounded-xl shadow-lg hover:shadow-xl transition-all hover:scale-105 active:scale-95"
          title="Yakınlaş"
        >
          <ZoomIn className="w-6 h-6 text-slate-700" />
        </button>
        <button
          onClick={handleZoomOut}
          className="bg-white p-3 rounded-xl shadow-lg hover:shadow-xl transition-all hover:scale-105 active:scale-95"
          title="Uzaklaş"
        >
          <ZoomOut className="w-6 h-6 text-slate-700" />
        </button>
        <button
          onClick={handleResetZoom}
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
            scale: 2500,
            center: [35, 39]
          }}
          width={1000}
          height={500}
          className="w-full h-full"
        >
          <ZoomableGroup
            zoom={position.zoom}
            center={position.coordinates as [number, number]}
            onMoveEnd={handleMoveEnd}
          >
            <Geographies geography={geoUrl}>
              {({ geographies }) =>
                geographies.map((geo) => {
                  const geoName = geo.properties.name || geo.properties.NAME_1 || geo.properties.province;
                  const province = getProvinceByName(geoName);
                  const isHovered = hoveredGeo === geo.rsmKey;

                  return (
                    <>
                      <Geography
                        key={geo.rsmKey}
                        geography={geo}
                        fill={getProvinceFill(geo)}
                        stroke="#000000"
                        strokeWidth={isHovered ? 2 : 0.75}
                        style={{
                          default: { outline: 'none' },
                          hover: {
                            fill: getProvinceFill(geo),
                            opacity: 0.85,
                            outline: 'none',
                            cursor: 'pointer',
                            stroke: '#000000',
                            strokeWidth: 2
                          },
                          pressed: { outline: 'none' }
                        }}
                        onClick={() => handleProvinceClick(geo)}
                        onMouseEnter={() => {
                          setHoveredGeo(geo.rsmKey);
                          if (province) {
                            setSelectedProvince(province);
                          }
                        }}
                        onMouseLeave={() => {
                          setHoveredGeo(null);
                          setSelectedProvince(null);
                        }}
                      />
                    </>
                  );
                })
              }
            </Geographies>
            {provinces.map(province => {
              const assignment = getProvinceAssignment(province.id);
              if (!assignment) return null;

              const coords = cityCoordinates[province.id];
              if (!coords) return null;

              return (
                <Annotation
                  key={province.id}
                  subject={coords}
                  dx={0}
                  dy={0}
                >
                  <text
                    x={4}
                    textAnchor="start"
                    alignmentBaseline="middle"
                    style={{
                      fontSize: '14px',
                      fontWeight: 'bold',
                      fill: '#1e293b',
                      stroke: '#ffffff',
                      strokeWidth: 3,
                      paintOrder: 'stroke',
                      pointerEvents: 'none'
                    }}
                  >
                    {assignment.assigned_name}
                  </text>
                </Annotation>
              );
            })}
          </ZoomableGroup>
        </ComposableMap>
      </div>

      {selectedProvince && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white px-6 py-4 rounded-xl shadow-xl pointer-events-none z-20 border-2 border-slate-200">
          <p className="text-xl font-bold text-slate-800">{selectedProvince.name}</p>
          <p className="text-sm text-slate-600 mt-1">{selectedProvince.region}</p>
          {getProvinceAssignment(selectedProvince.id) && (
            <p className="text-xs text-slate-500 mt-2">
              {getProvinceAssignment(selectedProvince.id)?.assigned_name}
            </p>
          )}
        </div>
      )}

      {showDistricts && (
        <div className="absolute inset-0 z-30">
          <DistrictMap onClose={() => setShowDistricts(false)} />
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

export default TurkeyMapReal;
