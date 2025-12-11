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

interface ProvinceCoordinate {
  id: number;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

const provinceCoordinates: ProvinceCoordinate[] = [
  { id: 34, name: 'İstanbul', x: 280, y: 105, width: 35, height: 30 },
  { id: 6, name: 'Ankara', x: 330, y: 150, width: 50, height: 45 },
  { id: 35, name: 'İzmir', x: 180, y: 175, width: 45, height: 40 },
  { id: 7, name: 'Antalya', x: 280, y: 220, width: 55, height: 40 },
  { id: 1, name: 'Adana', x: 390, y: 220, width: 45, height: 35 },
  { id: 16, name: 'Bursa', x: 250, y: 120, width: 45, height: 35 },
  { id: 38, name: 'Kayseri', x: 390, y: 175, width: 45, height: 40 },
  { id: 42, name: 'Konya', x: 330, y: 200, width: 60, height: 50 },
  { id: 55, name: 'Samsun', x: 390, y: 95, width: 50, height: 30 },
  { id: 61, name: 'Trabzon', x: 470, y: 85, width: 45, height: 30 },
  { id: 25, name: 'Erzurum', x: 530, y: 125, width: 50, height: 40 },
  { id: 21, name: 'Diyarbakır', x: 490, y: 185, width: 50, height: 40 },
  { id: 27, name: 'Gaziantep', x: 430, y: 225, width: 50, height: 35 },
  { id: 63, name: 'Şanlıurfa', x: 480, y: 235, width: 50, height: 35 },
  { id: 65, name: 'Van', x: 600, y: 170, width: 45, height: 40 },
  { id: 22, name: 'Edirne', x: 180, y: 85, width: 35, height: 30 },
  { id: 39, name: 'Kırklareli', x: 220, y: 80, width: 35, height: 28 },
  { id: 59, name: 'Tekirdağ', x: 230, y: 105, width: 35, height: 25 },
  { id: 10, name: 'Balıkesir', x: 210, y: 135, width: 50, height: 40 },
  { id: 17, name: 'Çanakkale', x: 180, y: 125, width: 40, height: 40 },
  { id: 45, name: 'Manisa', x: 210, y: 170, width: 45, height: 35 },
  { id: 9, name: 'Aydın', x: 200, y: 200, width: 45, height: 35 },
  { id: 48, name: 'Muğla', x: 215, y: 230, width: 50, height: 40 },
  { id: 20, name: 'Denizli', x: 245, y: 195, width: 45, height: 35 },
  { id: 3, name: 'Afyonkarahisar', x: 270, y: 170, width: 50, height: 40 },
  { id: 26, name: 'Eskişehir', x: 280, y: 145, width: 45, height: 35 },
  { id: 43, name: 'Kütahya', x: 245, y: 150, width: 40, height: 35 },
  { id: 64, name: 'Uşak', x: 235, y: 180, width: 35, height: 30 },
  { id: 15, name: 'Burdur', x: 265, y: 210, width: 35, height: 30 },
  { id: 32, name: 'Isparta', x: 285, y: 200, width: 35, height: 30 },
  { id: 41, name: 'Kocaeli', x: 295, y: 105, width: 30, height: 25 },
  { id: 54, name: 'Sakarya', x: 305, y: 115, width: 35, height: 28 },
  { id: 11, name: 'Bilecik', x: 285, y: 130, width: 30, height: 25 },
  { id: 14, name: 'Bolu', x: 325, y: 120, width: 35, height: 30 },
  { id: 81, name: 'Düzce', x: 330, y: 105, width: 30, height: 20 },
  { id: 67, name: 'Zonguldak', x: 345, y: 90, width: 35, height: 25 },
  { id: 78, name: 'Karabük', x: 360, y: 108, width: 30, height: 22 },
  { id: 74, name: 'Bartın', x: 360, y: 95, width: 28, height: 20 },
  { id: 37, name: 'Kastamonu', x: 375, y: 110, width: 40, height: 35 },
  { id: 18, name: 'Çankırı', x: 360, y: 135, width: 35, height: 30 },
  { id: 19, name: 'Çorum', x: 390, y: 130, width: 40, height: 32 },
  { id: 5, name: 'Amasya', x: 405, y: 118, width: 35, height: 25 },
  { id: 60, name: 'Tokat', x: 430, y: 125, width: 40, height: 30 },
  { id: 58, name: 'Sivas', x: 450, y: 145, width: 50, height: 40 },
  { id: 40, name: 'Kırşehir', x: 365, y: 160, width: 35, height: 30 },
  { id: 50, name: 'Nevşehir', x: 380, y: 180, width: 35, height: 28 },
  { id: 51, name: 'Niğde', x: 390, y: 205, width: 35, height: 30 },
  { id: 68, name: 'Aksaray', x: 365, y: 190, width: 35, height: 30 },
  { id: 70, name: 'Karaman', x: 360, y: 220, width: 35, height: 28 },
  { id: 33, name: 'Mersin', x: 385, y: 240, width: 50, height: 30 },
  { id: 57, name: 'Sinop', x: 400, y: 85, width: 35, height: 25 },
  { id: 52, name: 'Ordu', x: 430, y: 100, width: 35, height: 25 },
  { id: 28, name: 'Giresun', x: 455, y: 95, width: 35, height: 25 },
  { id: 53, name: 'Rize', x: 500, y: 85, width: 30, height: 22 },
  { id: 8, name: 'Artvin', x: 520, y: 75, width: 30, height: 25 },
  { id: 29, name: 'Gümüşhane', x: 470, y: 115, width: 35, height: 25 },
  { id: 69, name: 'Bayburt', x: 495, y: 110, width: 30, height: 22 },
  { id: 24, name: 'Erzincan', x: 485, y: 135, width: 40, height: 28 },
  { id: 44, name: 'Malatya', x: 465, y: 165, width: 45, height: 32 },
  { id: 23, name: 'Elazığ', x: 490, y: 170, width: 38, height: 28 },
  { id: 62, name: 'Tunceli', x: 475, y: 155, width: 30, height: 22 },
  { id: 12, name: 'Bingöl', x: 510, y: 155, width: 35, height: 25 },
  { id: 49, name: 'Muş', x: 535, y: 155, width: 35, height: 28 },
  { id: 36, name: 'Kars', x: 565, y: 100, width: 40, height: 35 },
  { id: 75, name: 'Ardahan', x: 565, y: 85, width: 35, height: 25 },
  { id: 76, name: 'Iğdır', x: 600, y: 125, width: 30, height: 22 },
  { id: 4, name: 'Ağrı', x: 585, y: 145, width: 38, height: 30 },
  { id: 13, name: 'Bitlis', x: 555, y: 170, width: 35, height: 28 },
  { id: 56, name: 'Siirt', x: 535, y: 200, width: 35, height: 28 },
  { id: 72, name: 'Batman', x: 525, y: 215, width: 35, height: 25 },
  { id: 47, name: 'Mardin', x: 520, y: 235, width: 40, height: 25 },
  { id: 73, name: 'Şırnak', x: 560, y: 225, width: 38, height: 30 },
  { id: 30, name: 'Hakkari', x: 590, y: 210, width: 35, height: 30 },
  { id: 2, name: 'Adıyaman', x: 465, y: 200, width: 40, height: 28 },
  { id: 46, name: 'Kahramanmaraş', x: 430, y: 205, width: 45, height: 30 },
  { id: 80, name: 'Osmaniye', x: 420, y: 235, width: 35, height: 25 },
  { id: 31, name: 'Hatay', x: 395, y: 260, width: 40, height: 30 },
  { id: 79, name: 'Kilis', x: 435, y: 245, width: 28, height: 22 },
  { id: 66, name: 'Yozgat', x: 405, y: 150, width: 40, height: 30 },
  { id: 71, name: 'Kırıkkale', x: 365, y: 145, width: 35, height: 25 },
  { id: 77, name: 'Yalova', x: 275, y: 115, width: 25, height: 20 },
];

const TurkeyMapSVG = () => {
  const [selectedProvince, setSelectedProvince] = useState<Province | null>(null);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [modalProvinceId, setModalProvinceId] = useState<number | null>(null);
  const [scale, setScale] = useState(1);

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

  const handleProvinceClick = (provinceId: number) => {
    setModalProvinceId(provinceId);
    setShowModal(true);
  };

  const getProvinceAssignment = (provinceId: number): Assignment | undefined => {
    return assignments.find(a => a.province_id === provinceId);
  };

  const getProvinceById = (provinceId: number): Province | undefined => {
    return provinces.find(p => p.id === provinceId);
  };

  const handleAssignmentSave = async () => {
    await loadData();
    setShowModal(false);
    setModalProvinceId(null);
  };

  const handleZoom = (direction: 'in' | 'out' | 'reset') => {
    if (direction === 'reset') {
      setScale(1);
    } else if (direction === 'in') {
      setScale(prev => Math.min(prev * 1.3, 3));
    } else {
      setScale(prev => Math.max(prev / 1.3, 0.5));
    }
  };

  return (
    <div className="relative w-full h-screen bg-gradient-to-br from-slate-50 to-slate-100 overflow-hidden">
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
          onClick={() => handleZoom('reset')}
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

      <div className="w-full h-full flex items-center justify-center overflow-auto p-8">
        <svg
          viewBox="0 0 800 400"
          className="max-w-full max-h-full transition-transform duration-300"
          style={{ transform: `scale(${scale})` }}
        >
          <rect x="0" y="0" width="800" height="400" fill="#e0f2fe" />

          {provinceCoordinates.map((coord) => {
            const province = getProvinceById(coord.id);
            if (!province) return null;

            const assignment = getProvinceAssignment(coord.id);
            const regionColor = regionColors[province.region as keyof typeof regionColors] || '#94a3b8';
            const fillColor = assignment ? assignment.color : regionColor;

            return (
              <g key={coord.id}>
                <rect
                  x={coord.x}
                  y={coord.y}
                  width={coord.width}
                  height={coord.height}
                  fill={fillColor}
                  stroke="#fff"
                  strokeWidth="2"
                  className="cursor-pointer transition-all hover:opacity-80"
                  onClick={() => handleProvinceClick(coord.id)}
                  onMouseEnter={() => setSelectedProvince(province)}
                  onMouseLeave={() => setSelectedProvince(null)}
                  opacity={selectedProvince?.id === coord.id ? 0.8 : 1}
                />
                <text
                  x={coord.x + coord.width / 2}
                  y={coord.y + coord.height / 2}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="text-[8px] font-semibold fill-white pointer-events-none"
                  style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.5)' }}
                >
                  {coord.name}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {selectedProvince && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white px-6 py-3 rounded-xl shadow-lg pointer-events-none z-20">
          <p className="text-lg font-bold text-slate-800">{selectedProvince.name}</p>
          <p className="text-sm text-slate-600">{selectedProvince.region}</p>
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

export default TurkeyMapSVG;
