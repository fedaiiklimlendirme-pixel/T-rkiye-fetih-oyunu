import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { supabase, Assignment, DistrictAssignment } from '../lib/supabase';

interface AssignmentModalProps {
  provinceId: number | null;
  districtId?: number | null;
  provinceName: string;
  onClose: () => void;
  onSave: () => void;
}

const COLORS = [
  { name: 'Mavi', value: '#3b82f6' },
  { name: 'Kırmızı', value: '#ef4444' },
  { name: 'Yeşil', value: '#22c55e' },
  { name: 'Sarı', value: '#eab308' },
  { name: 'Mor', value: '#a855f7' },
  { name: 'Turuncu', value: '#f97316' },
  { name: 'Pembe', value: '#ec4899' },
  { name: 'Turkuaz', value: '#06b6d4' },
  { name: 'Gri', value: '#6b7280' },
  { name: 'Kahverengi', value: '#92400e' },
];

const PATTERNS = [
  { name: 'Düz', value: 'solid' },
  { name: 'Yatay Çizgili', value: 'horizontal-stripes' },
  { name: 'Dikey Çizgili', value: 'vertical-stripes' },
  { name: 'Çapraz Çizgili', value: 'diagonal-stripes' },
  { name: 'Noktalı', value: 'dots' },
  { name: 'Dama', value: 'checkerboard' },
];

const AssignmentModal = ({ provinceId, districtId, provinceName, onClose, onSave }: AssignmentModalProps) => {
  const [name, setName] = useState('');
  const [color, setColor] = useState(COLORS[0].value);
  const [pattern, setPattern] = useState(PATTERNS[0].value);
  const [loading, setLoading] = useState(false);
  const [existingAssignment, setExistingAssignment] = useState<Assignment | DistrictAssignment | null>(null);
  const isDistrict = districtId !== undefined && districtId !== null;

  useEffect(() => {
    loadExistingAssignment();
  }, [provinceId, districtId]);

  const loadExistingAssignment = async () => {
    if (isDistrict && districtId) {
      const { data } = await supabase
        .from('district_assignments')
        .select('*')
        .eq('district_id', districtId)
        .maybeSingle();

      if (data) {
        setExistingAssignment(data);
        setName(data.assigned_name);
        setColor(data.color);
        setPattern(data.pattern);
      }
    } else if (provinceId) {
      const { data } = await supabase
        .from('assignments')
        .select('*')
        .eq('province_id', provinceId)
        .maybeSingle();

      if (data) {
        setExistingAssignment(data);
        setName(data.assigned_name);
        setColor(data.color);
        setPattern(data.pattern);
      }
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      alert('Lütfen bir isim girin');
      return;
    }

    setLoading(true);

    try {
      if (isDistrict && districtId) {
        if (existingAssignment) {
          const { error } = await supabase
            .from('district_assignments')
            .update({
              assigned_name: name,
              color,
              pattern,
              updated_at: new Date().toISOString()
            })
            .eq('id', existingAssignment.id);

          if (error) throw error;
        } else {
          const { error } = await supabase
            .from('district_assignments')
            .insert({
              district_id: districtId,
              assigned_name: name,
              color,
              pattern
            });

          if (error) throw error;
        }
      } else if (provinceId) {
        if (existingAssignment) {
          const { error } = await supabase
            .from('assignments')
            .update({
              assigned_name: name,
              color,
              pattern,
              updated_at: new Date().toISOString()
            })
            .eq('id', existingAssignment.id);

          if (error) throw error;
        } else {
          const { error } = await supabase
            .from('assignments')
            .insert({
              province_id: provinceId,
              assigned_name: name,
              color,
              pattern
            });

          if (error) throw error;
        }
      }

      onSave();
    } catch (error) {
      console.error('Error saving assignment:', error);
      alert('Atama kaydedilemedi');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!existingAssignment) return;

    if (!confirm('Bu atamayı silmek istediğinizden emin misiniz?')) {
      return;
    }

    setLoading(true);

    try {
      const tableName = isDistrict ? 'district_assignments' : 'assignments';
      const { error } = await supabase
        .from(tableName)
        .delete()
        .eq('id', existingAssignment.id);

      if (error) throw error;

      onSave();
    } catch (error) {
      console.error('Error deleting assignment:', error);
      alert('Atama silinemedi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full mx-4 transform transition-all">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">{provinceName}</h2>
            <p className="text-sm text-slate-600 mt-1">{isDistrict ? 'İlçe' : 'İl'} ataması yapın</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-slate-600" />
          </button>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              İsim
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Kişi veya kurum adı"
              className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-3">
              Renk
            </label>
            <div className="grid grid-cols-5 gap-2">
              {COLORS.map((c) => (
                <button
                  key={c.value}
                  onClick={() => setColor(c.value)}
                  className={`w-full aspect-square rounded-lg transition-all ${
                    color === c.value
                      ? 'ring-4 ring-offset-2 ring-blue-500 scale-110'
                      : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: c.value }}
                  title={c.name}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-3">
              Desen
            </label>
            <div className="grid grid-cols-2 gap-2">
              {PATTERNS.map((p) => (
                <button
                  key={p.value}
                  onClick={() => setPattern(p.value)}
                  className={`px-4 py-3 rounded-xl border-2 transition-all font-medium ${
                    pattern === p.value
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-slate-200 hover:border-slate-300 text-slate-700'
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            {existingAssignment && (
              <button
                onClick={handleDelete}
                disabled={loading}
                className="flex-1 px-6 py-3 bg-red-500 text-white rounded-xl font-semibold hover:bg-red-600 active:scale-95 transition-all disabled:opacity-50"
              >
                Sil
              </button>
            )}
            <button
              onClick={handleSave}
              disabled={loading}
              className="flex-1 px-6 py-3 bg-blue-500 text-white rounded-xl font-semibold hover:bg-blue-600 active:scale-95 transition-all disabled:opacity-50"
            >
              {loading ? 'Kaydediliyor...' : 'Kaydet'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssignmentModal;
