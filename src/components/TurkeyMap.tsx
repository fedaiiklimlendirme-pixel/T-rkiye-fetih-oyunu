import { useState, useEffect } from 'react';
import { ComposableMap, Geographies, Geography, Marker, Annotation } from 'react-simple-maps';
import { supabase, Assignment, Province } from '../lib/supabase';
import { ZoomIn, ZoomOut, Home, ChevronDown, ChevronUp, Undo, MapPin, Trash2, Play, Pause, RotateCcw, Clock } from 'lucide-react';
import AssignmentModal from './AssignmentModal';
import DistrictMap from './DistrictMap';
import { cityCoordinates } from '../data/cityCoordinates';

const geoUrl = 'https://raw.githubusercontent.com/codeforgermany/click_that_hood/main/public/data/turkey.geojson';

const regions = [
  'Marmara',
  'Ege',
  'Akdeniz',
  'İç Anadolu',
  'Karadeniz',
  'Doğu Anadolu',
  'Güneydoğu Anadolu'
];

const TurkeyMap = () => {
  const [selectedProvince, setSelectedProvince] = useState<Province | null>(null);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [modalProvinceId, setModalProvinceId] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [isRegionDropdownOpen, setIsRegionDropdownOpen] = useState(false);
  const [showCityNames, setShowCityNames] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [showDistrictMap, setShowDistrictMap] = useState(false);
  const [selectedProvinceForDistricts, setSelectedProvinceForDistricts] = useState<Province | null>(null);
  const [history, setHistory] = useState<Assignment[][]>([]);
  const [scrollY, setScrollY] = useState(0);
  const [showDistrictButton, setShowDistrictButton] = useState(false);
  const [districtCounts, setDistrictCounts] = useState<Record<number, number>>({});
  const [showBulkAssign, setShowBulkAssign] = useState(false);
  const [bulkAssignType, setBulkAssignType] = useState<'region' | 'country'>('region');
  const [bulkAssignRegion, setBulkAssignRegion] = useState<string>('');
  const [bulkAssignName, setBulkAssignName] = useState('');
  const [bulkAssignColor, setBulkAssignColor] = useState('#3b82f6');
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [showTimer, setShowTimer] = useState(false);
  const [selectedColor, setSelectedColor] = useState('#3b82f6');
  const [paintMode, setPaintMode] = useState(false);
  const [paintName, setPaintName] = useState('');

  const colorPalette = [
    '#ef4444', // red
    '#f97316', // orange
    '#eab308', // yellow
    '#22c55e', // green
    '#06b6d4', // cyan
    '#3b82f6', // blue
    '#8b5cf6', // violet
    '#ec4899', // pink
    '#64748b', // slate
    '#78716c', // stone
  ];

  useEffect(() => {
    loadData();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        setIsPanning(true);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        handleUndo();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        setIsPanning(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [history, assignments]);

  useEffect(() => {
    let interval: number;
    if (isTimerRunning && timerSeconds < 60) {
      interval = window.setInterval(() => {
        setTimerSeconds(prev => {
          if (prev >= 60) {
            setIsTimerRunning(false);
            return 60;
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timerSeconds]);

  const loadData = async () => {
    const [assignmentsResult, provincesResult, districtsResult] = await Promise.all([
      supabase.from('assignments').select('*'),
      supabase.from('provinces').select('*'),
      supabase.from('districts').select('province_id')
    ]);

    if (assignmentsResult.data) setAssignments(assignmentsResult.data);
    if (provincesResult.data) setProvinces(provincesResult.data);

    if (districtsResult.data) {
      const counts: Record<number, number> = {};
      districtsResult.data.forEach((d: any) => {
        counts[d.province_id] = (counts[d.province_id] || 0) + 1;
      });
      setDistrictCounts(counts);
    }
  };

  const normalizeString = (str: string): string => {
    return str
      .toLowerCase()
      .trim()
      .replace(/ı/g, 'i')
      .replace(/ğ/g, 'g')
      .replace(/ü/g, 'u')
      .replace(/ş/g, 's')
      .replace(/ö/g, 'o')
      .replace(/ç/g, 'c')
      .replace(/ş/g, 's');
  };

  const getProvinceByName = (geoName: string): Province | undefined => {
    const normalized = normalizeString(geoName);

    const directMatch = provinces.find(p => {
      const provinceName = normalizeString(p.name);
      return provinceName === normalized;
    });

    if (directMatch) return directMatch;

    if (normalized.includes('sanliurfa') || normalized.includes('urfa')) {
      return provinces.find(p => normalizeString(p.name).includes('urfa'));
    }

    return provinces.find(p => {
      const provinceName = normalizeString(p.name);
      return provinceName.includes(normalized) ||
             normalized.includes(provinceName);
    });
  };

  const handleProvinceClick = async (geo: any, e?: React.MouseEvent) => {
    if (isPanning) return;

    const geoName = geo.properties.name || geo.properties.NAME_1 || geo.properties.NAME || '';
    const province = getProvinceByName(geoName);

    if (!province) return;

    if (paintMode && paintName.trim() && e?.button !== 2) {
      setHistory([...history, [...assignments]]);

      await supabase.from('assignments').delete().eq('province_id', province.id);
      await supabase.from('assignments').insert({
        province_id: province.id,
        assigned_name: paintName.trim(),
        color: selectedColor
      });

      await loadData();
    } else if (e?.button === 2 || e?.ctrlKey) {
      setModalProvinceId(province.id);
      setShowModal(true);
    } else if (showDistrictButton) {
      setSelectedProvinceForDistricts(province);
      setShowDistrictMap(true);
    } else {
      setModalProvinceId(province.id);
      setShowModal(true);
    }
  };

  const getProvinceAssignment = (provinceId: number): Assignment | undefined => {
    return assignments.find(a => a.province_id === provinceId);
  };

  const getProvinceFill = (geo: any): string => {
    const geoName = geo.properties.name || geo.properties.NAME_1 || geo.properties.NAME || '';
    const province = getProvinceByName(geoName);

    if (!province) return '#ffffff';

    const assignment = getProvinceAssignment(province.id);
    if (assignment) {
      return assignment.color;
    }

    return '#ffffff';
  };

  const shouldShowProvince = (geo: any): boolean => {
    if (!selectedRegion) return true;

    const geoName = geo.properties.name || geo.properties.NAME_1 || geo.properties.NAME || '';
    const province = getProvinceByName(geoName);

    return province?.region === selectedRegion;
  };

  const regionBorderProvinces = [
    'Edirne', 'Kırklareli', 'Tekirdağ', 'Çanakkale', 'Balıkesir', 'Bursa', 'Bilecik', 'Sakarya', 'Kocaeli',
    'İzmir', 'Manisa', 'Aydın', 'Denizli', 'Uşak', 'Kütahya', 'Afyonkarahisar', 'Isparta', 'Burdur',
    'Antalya', 'Muğla', 'Bolu', 'Düzce', 'Zonguldak', 'Karabük', 'Bartın', 'Kastamonu', 'Çankırı',
    'Ankara', 'Eskişehir', 'Konya', 'Karaman', 'Mersin', 'Adana', 'Osmaniye', 'Hatay', 'Kahramanmaraş',
    'Gaziantep', 'Kilis', 'Şanlıurfa', 'Adıyaman', 'Malatya', 'Elazığ', 'Bingöl', 'Tunceli', 'Erzincan',
    'Sivas', 'Kayseri', 'Yozgat', 'Kırşehir', 'Nevşehir', 'Niğde', 'Aksaray', 'Çorum', 'Amasya',
    'Tokat', 'Ordu', 'Giresun', 'Gümüşhane', 'Bayburt', 'Erzurum', 'Ağrı', 'Iğdır', 'Kars', 'Ardahan',
    'Artvin', 'Rize', 'Trabzon', 'Sinop', 'Samsun', 'Mardin', 'Batman', 'Siirt', 'Diyarbakır', 'Muş',
    'Bitlis', 'Van', 'Hakkari', 'Şırnak'
  ];

  const getStrokeColor = (geo: any): string => {
    return '#000000';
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

    // Mevcut tüm atamaları sil
    for (const assignment of assignments) {
      await supabase.from('assignments').delete().eq('id', assignment.id);
    }

    // Önceki durumu geri yükle
    if (previousState.length > 0) {
      const insertData = previousState.map(({ id, created_at, updated_at, ...rest }) => rest);
      await supabase.from('assignments').insert(insertData);
    }

    setHistory(newHistory);
    await loadData();
  };

  const handleBulkAssign = async () => {
    if (!bulkAssignName.trim() || !bulkAssignColor) return;

    setHistory([...history, [...assignments]]);

    let targetProvinces: Province[] = [];

    if (bulkAssignType === 'country') {
      targetProvinces = provinces;
    } else if (bulkAssignType === 'region' && bulkAssignRegion) {
      targetProvinces = provinces.filter(p => p.region === bulkAssignRegion);
    }

    const newAssignments = targetProvinces.map(province => ({
      province_id: province.id,
      assigned_name: bulkAssignName.trim(),
      color: bulkAssignColor
    }));

    await supabase.from('assignments').delete().in('province_id', targetProvinces.map(p => p.id));
    await supabase.from('assignments').insert(newAssignments);

    await loadData();
    setShowBulkAssign(false);
    setBulkAssignName('');
    setBulkAssignColor('#3b82f6');
  };

  const handleClearAll = async () => {
    if (!confirm('Tüm atamaları silmek istediğinizden emin misiniz?')) return;

    setHistory([...history, [...assignments]]);

    // Tüm kayıtları tek tek sil
    for (const assignment of assignments) {
      await supabase.from('assignments').delete().eq('id', assignment.id);
    }

    // State'i temizle
    setAssignments([]);
  };

  const handleZoomIn = () => setZoom(prev => Math.min(prev * 1.5, 4));
  const handleZoomOut = () => setZoom(prev => Math.max(prev / 1.5, 1));
  const handleResetZoom = () => {
    setZoom(1);
    setSelectedRegion(null);
    setPosition({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (isPanning) {
      e.preventDefault();
      setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning && e.buttons === 1) {
      e.preventDefault();
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    }
  };

  const handleMouseUp = () => {
    if (isPanning) {
      setDragStart({ x: 0, y: 0 });
    }
  };

  const handleRegionSelect = (region: string) => {
    if (selectedRegion === region) {
      setSelectedRegion(null);
    } else {
      setSelectedRegion(region);
    }
    setIsRegionDropdownOpen(false);
  };

  return (
    <div className="relative w-full h-screen bg-gradient-to-br from-slate-50 to-slate-100">

      {showTimer && (
        <div className="absolute top-6 left-1/2 transform -translate-x-1/2 z-10 bg-white rounded-2xl shadow-lg p-4">
          <div className="flex items-center gap-4">
            <div className="text-3xl font-bold text-slate-800 font-mono w-20 text-center">
              {timerSeconds}s
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setIsTimerRunning(!isTimerRunning)}
                className="p-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-all hover:scale-105 active:scale-95"
                disabled={timerSeconds >= 60}
              >
                {isTimerRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              </button>
              <button
                onClick={() => {
                  setTimerSeconds(0);
                  setIsTimerRunning(false);
                }}
                className="p-2 rounded-lg bg-slate-600 text-white hover:bg-slate-700 transition-all hover:scale-105 active:scale-95"
              >
                <RotateCcw className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="absolute top-6 left-6 z-10 flex flex-col gap-3">
        <div className="bg-white rounded-2xl shadow-lg p-4">
          <div className="text-xs font-semibold text-slate-600 mb-2">Renk Seç</div>
          <div className="grid grid-cols-5 gap-2">
            {colorPalette.map((color) => (
              <button
                key={color}
                onClick={() => {
                  setSelectedColor(color);
                  setPaintMode(true);
                }}
                className={`w-8 h-8 rounded-lg transition-all hover:scale-110 active:scale-95 ${
                  selectedColor === color ? 'ring-4 ring-slate-400 ring-offset-2' : ''
                }`}
                style={{ backgroundColor: color }}
                title={color}
              />
            ))}
          </div>
          {paintMode && (
            <div className="mt-3 pt-3 border-t border-slate-200">
              <input
                type="text"
                value={paintName}
                onChange={(e) => setPaintName(e.target.value)}
                placeholder="İsim girin"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="text-xs text-slate-500 mt-2">
                Haritada illere tıklayarak boyayın
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="absolute top-6 right-6 z-10 flex flex-col gap-2">
        <button
          onClick={() => setShowTimer(!showTimer)}
          className={`p-3 rounded-xl shadow-lg hover:shadow-xl transition-all hover:scale-105 active:scale-95 ${
            showTimer ? 'bg-blue-600 text-white' : 'bg-white text-slate-700'
          }`}
          title="Kronometre"
        >
          <Clock className="w-6 h-6" />
        </button>
        <button
          onClick={() => setShowDistrictButton(!showDistrictButton)}
          className={`p-3 rounded-xl shadow-lg hover:shadow-xl transition-all hover:scale-105 active:scale-95 ${
            showDistrictButton ? 'bg-blue-600 text-white' : 'bg-white text-slate-700'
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
          onClick={handleClearAll}
          className="bg-red-600 text-white p-3 rounded-xl shadow-lg hover:shadow-xl transition-all hover:scale-105 active:scale-95 hover:bg-red-700"
          title="Tüm Atamaları Sil"
        >
          <Trash2 className="w-6 h-6" />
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

      <div className="absolute bottom-6 left-6 z-10 flex flex-col gap-3">
        <button
          onClick={() => setShowBulkAssign(true)}
          className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all hover:scale-105 active:scale-95 font-semibold"
        >
          Toplu Atama
        </button>
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <button
            onClick={() => setIsRegionDropdownOpen(!isRegionDropdownOpen)}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-slate-800">
                {selectedRegion || 'Bölge Seçin'}
              </span>
            </div>
            {isRegionDropdownOpen ? (
              <ChevronUp className="w-5 h-5 text-slate-600" />
            ) : (
              <ChevronDown className="w-5 h-5 text-slate-600" />
            )}
          </button>

          {isRegionDropdownOpen && (
            <div className="border-t border-slate-200">
              {selectedRegion && (
                <button
                  onClick={() => {
                    setSelectedRegion(null);
                    setIsRegionDropdownOpen(false);
                  }}
                  className="w-full px-6 py-3 text-left text-sm text-slate-600 hover:bg-slate-50 transition-colors border-b border-slate-100"
                >
                  Tüm Bölgeler
                </button>
              )}
              {regions.map((region) => (
                <button
                  key={region}
                  onClick={() => handleRegionSelect(region)}
                  className={`w-full px-6 py-3 text-left text-sm transition-colors ${
                    selectedRegion === region
                      ? 'bg-slate-100 text-slate-900 font-medium'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {region}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={() => setShowCityNames(!showCityNames)}
          className={`bg-white px-6 py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all ${
            showCityNames ? 'ring-2 ring-slate-400' : ''
          }`}
        >
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={showCityNames}
              onChange={() => setShowCityNames(!showCityNames)}
              className="w-4 h-4 text-slate-700 rounded border-slate-300 focus:ring-slate-500"
            />
            <span className="text-sm font-semibold text-slate-800">
              Şehirleri Göster
            </span>
          </div>
        </button>
      </div>

      <div
        className="w-full h-full"
        style={{ cursor: isPanning ? 'grab' : 'default' }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <div
          style={{
            transform: `translate(${position.x}px, ${position.y}px)`,
            transition: isPanning ? 'none' : 'transform 0.2s ease-out'
          }}
        >
          <ComposableMap
            projection="geoMercator"
            projectionConfig={{
              scale: 2200 * zoom,
              center: [35, 37]
            }}
            width={1000}
            height={600}
            className="w-full h-full"
          >
          <Geographies geography={geoUrl}>
            {({ geographies }) => {
              if (geographies.length === 0) {
                return null;
              }

              const geoList = geographies.map((geo) => {
                const geoName = geo.properties.name || geo.properties.NAME_1 || geo.properties.NAME || '';
                const province = getProvinceByName(geoName);
                const isVisible = shouldShowProvince(geo);

                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill={isVisible ? getProvinceFill(geo) : '#f8fafc'}
                    stroke={getStrokeColor(geo)}
                    strokeWidth={isVisible ? 1.5 : 0.5}
                    opacity={isVisible ? 1 : 0.3}
                    style={{
                      default: { outline: 'none' },
                      hover: {
                        fill: isVisible ? getProvinceFill(geo) : '#f8fafc',
                        opacity: isVisible ? 0.85 : 0.3,
                        outline: 'none',
                        cursor: isVisible ? 'pointer' : 'default',
                        stroke: isVisible ? '#0f172a' : '#e2e8f0',
                        strokeWidth: isVisible ? 2.5 : 0.5
                      },
                      pressed: { outline: 'none' }
                    }}
                    onClick={(e: any) => isVisible && !isPanning && handleProvinceClick(geo, e)}
                    onContextMenu={(e: any) => {
                      if (isVisible && !isPanning) {
                        e.preventDefault();
                        handleProvinceClick(geo, { button: 2 } as React.MouseEvent);
                      }
                    }}
                    onMouseEnter={() => {
                      if (province && isVisible && !isPanning) {
                        setSelectedProvince(province);
                      }
                    }}
                    onMouseLeave={() => {
                      setSelectedProvince(null);
                    }}
                  />
                );
              });

              return geoList;
            }}
          </Geographies>

          {showCityNames && provinces.map(province => {
            const coords = cityCoordinates[province.id];
            if (!coords) return null;

            const isVisible = !selectedRegion || province.region === selectedRegion;
            if (!isVisible) return null;

            return (
              <Marker key={province.id} coordinates={coords}>
                <text
                  textAnchor="middle"
                  className="text-[6px] font-bold pointer-events-none select-none"
                  fill="#1e293b"
                  stroke="#ffffff"
                  strokeWidth="2"
                  paintOrder="stroke"
                >
                  {province.name}
                </text>
              </Marker>
            );
          })}

          {provinces.map(province => {
            const assignment = getProvinceAssignment(province.id);
            if (!assignment) return null;

            const coords = cityCoordinates[province.id];
            if (!coords) return null;

            const isVisible = !selectedRegion || province.region === selectedRegion;
            if (!isVisible) return null;

            return (
              <Annotation
                key={`assignment-${province.id}`}
                subject={coords}
                dx={0}
                dy={0}
              >
                <text
                  x={4}
                  textAnchor="start"
                  alignmentBaseline="middle"
                  className="pointer-events-none select-none"
                  style={{
                    fontSize: '18px',
                    fontWeight: 'bold',
                    fill: '#1e293b',
                    stroke: '#ffffff',
                    strokeWidth: 4,
                    paintOrder: 'stroke'
                  }}
                >
                  {assignment.assigned_name}
                </text>
              </Annotation>
            );
          })}
        </ComposableMap>
        </div>
      </div>

      {selectedProvince && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white px-6 py-4 rounded-xl shadow-xl pointer-events-none z-20 border-2 border-slate-200">
          <p className="text-xl font-bold text-slate-800">{selectedProvince.name}</p>
          <p className="text-sm text-slate-600 mt-1">{selectedProvince.region}</p>
          <p className="text-3xl font-bold text-blue-600 mt-2">{districtCounts[selectedProvince.id] || 0}</p>
          {getProvinceAssignment(selectedProvince.id) && (
            <p className="text-xs text-slate-500 mt-2">
              {getProvinceAssignment(selectedProvince.id)?.assigned_name}
            </p>
          )}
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

      {showDistrictMap && selectedProvinceForDistricts && (
        <DistrictMap
          province={selectedProvinceForDistricts}
          onClose={() => {
            setShowDistrictMap(false);
            setSelectedProvinceForDistricts(null);
          }}
        />
      )}

      {showBulkAssign && (
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4">
            <h2 className="text-2xl font-bold text-slate-800 mb-6">Toplu Atama</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Atama Tipi</label>
                <div className="flex gap-3">
                  <button
                    onClick={() => setBulkAssignType('region')}
                    className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all ${
                      bulkAssignType === 'region'
                        ? 'bg-blue-600 text-white shadow-lg'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    Bölgesel
                  </button>
                  <button
                    onClick={() => setBulkAssignType('country')}
                    className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all ${
                      bulkAssignType === 'country'
                        ? 'bg-blue-600 text-white shadow-lg'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    Tüm Türkiye
                  </button>
                </div>
              </div>

              {bulkAssignType === 'region' && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Bölge</label>
                  <select
                    value={bulkAssignRegion}
                    onChange={(e) => setBulkAssignRegion(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
                  >
                    <option value="">Bölge Seçin</option>
                    {regions.map((region) => (
                      <option key={region} value={region}>{region}</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">İsim</label>
                <input
                  type="text"
                  value={bulkAssignName}
                  onChange={(e) => setBulkAssignName(e.target.value)}
                  placeholder="Atanacak ismi girin"
                  className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Renk</label>
                <div className="grid grid-cols-6 gap-2">
                  {['#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16', '#22c55e',
                    '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1',
                    '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e', '#64748b',
                    '#475569', '#1e293b', '#991b1b', '#9a3412', '#92400e', '#713f12'].map(color => (
                    <button
                      key={color}
                      onClick={() => setBulkAssignColor(color)}
                      className={`w-full aspect-square rounded-lg transition-all ${
                        bulkAssignColor === color
                          ? 'ring-4 ring-blue-500 ring-offset-2 scale-110'
                          : 'hover:scale-110'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowBulkAssign(false)}
                className="flex-1 px-6 py-3 bg-slate-100 text-slate-700 rounded-xl font-medium hover:bg-slate-200 transition-colors"
              >
                İptal
              </button>
              <button
                onClick={handleBulkAssign}
                disabled={!bulkAssignName.trim() || (bulkAssignType === 'region' && !bulkAssignRegion)}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-medium hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Ata
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TurkeyMap;
