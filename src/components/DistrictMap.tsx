import { useState, useEffect, useRef } from 'react';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import { ZoomIn, ZoomOut, Maximize2, Flag, Undo, X, AlertTriangle, Castle, Search } from 'lucide-react';
import { supabase } from '../lib/supabase';
import ColorCatalog from './ColorCatalog';
import ConquestModal from './ConquestModal';
import BattleModal from './BattleModal';
import Timer from './Timer';
import RankingPanel from './RankingPanel';
import KaleniKur from './KaleniKur';
import { ColorPattern } from '../data/colorPatterns';

interface District {
  id: number;
  province_id: number;
  name: string;
}

interface Province {
  id: number;
  name: string;
  region: string;
}

interface Conquest {
  id: string;
  conqueror_id: string;
  location_name: string;
  type: 'il' | 'ilçe' | 'bölge';
}

interface Conqueror {
  id: string;
  name: string;
  color_pattern: string;
  color_name: string;
  pattern_id: number;
  protection_tokens?: number;
  avatar_url?: string | null;
  player_id?: string | null;
}

const DistrictMap = () => {
  const [districts, setDistricts] = useState<District[]>([]);
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [loading, setLoading] = useState(true);
  const [hoveredDistrict, setHoveredDistrict] = useState<string | null>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [hoveredDistrictInfo, setHoveredDistrictInfo] = useState<{
    name: string;
    province: string;
    region: string;
    conqueror?: string;
    colorName?: string;
    colorPattern?: string;
  } | null>(null);
  const [svgContent, setSvgContent] = useState<string>('');
  const [isCatalogOpen, setIsCatalogOpen] = useState(false);
  const [selectedPattern, setSelectedPattern] = useState<ColorPattern | null>(null);
  const [districtColors, setDistrictColors] = useState<Map<string, string>>(new Map());
  const [canUndo, setCanUndo] = useState(false);
  const [conquests, setConquests] = useState<Conquest[]>([]);
  const [conquerors, setConquerors] = useState<Conqueror[]>([]);
  const [selectedConquerorId, setSelectedConquerorId] = useState<string | null>(null);
  const [isConquestModalOpen, setIsConquestModalOpen] = useState(false);
  const [provinceColors, setProvinceColors] = useState<Map<string, string>>(new Map());
  const [districtConquestColors, setDistrictConquestColors] = useState<Map<string, string>>(new Map());
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);
  const [isRegionPanelOpen, setIsRegionPanelOpen] = useState(false);
  const [conquerorFirstDistricts, setConquerorFirstDistricts] = useState<Map<string, string>>(new Map());
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetConfirmCount, setResetConfirmCount] = useState(0);
  const [topConquerors, setTopConquerors] = useState<Array<{name: string, count: number}>>([]);
  const [isKaleniKurOpen, setIsKaleniKurOpen] = useState(false);
  const [selectedConquerorForKaleniKur, setSelectedConquerorForKaleniKur] = useState<string | null>(null);
  const [conquerorInfoPanel, setConquerorInfoPanel] = useState<{
    conqueror: Conqueror;
    position: { x: number; y: number };
  } | null>(null);
  const [allianceMembers, setAllianceMembers] = useState<Map<string, Array<{ id: string; member_name: string }>>>(new Map());
  const [territoryCounts, setTerritoryCounts] = useState<Map<string, number>>(new Map());
  const [battleInfo, setBattleInfo] = useState<{
    districtName: string;
    defenderId: string;
    defenderName: string;
    defenderColor: string;
    defenderAvatar?: string | null;
    attackerId: string;
    attackerName: string;
    attackerColor: string;
    attackerAvatar?: string | null;
  } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Array<{ name: string; type: 'il' | 'ilçe'; provinceName?: string }>>([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const transformWrapperRef = useRef<any>(null);

  useEffect(() => {
    loadData();
    loadSVG();
    loadDistrictColors();
    checkUndoAvailability();
    loadConquests();
    loadConquerors();
    loadTopConquerors();
    loadAllianceMembers();
    loadTerritoryCounts();
  }, []);

  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }

    const query = searchQuery.toLowerCase().trim();
    const results: Array<{ name: string; type: 'il' | 'ilçe'; provinceName?: string }> = [];

    provinces.forEach(province => {
      if (province.name.toLowerCase().includes(query)) {
        results.push({ name: province.name, type: 'il' });
      }
    });

    districts.forEach(district => {
      if (district.name.toLowerCase().includes(query)) {
        const province = provinces.find(p => p.id === district.province_id);
        results.push({
          name: district.name,
          type: 'ilçe',
          provinceName: province?.name
        });
      }
    });

    setSearchResults(results.slice(0, 10));
    setShowSearchResults(results.length > 0);
  }, [searchQuery, districts, provinces]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        handleUndo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const loadData = async () => {
    const [districtsResult, provincesResult] = await Promise.all([
      supabase.from('districts').select('*'),
      supabase.from('provinces').select('*')
    ]);

    if (districtsResult.data) setDistricts(districtsResult.data);
    if (provincesResult.data) setProvinces(provincesResult.data);
    setLoading(false);
  };

  const loadDistrictColors = async () => {
    const { data } = await supabase.from('district_colors').select('*');
    if (data) {
      const colorMap = new Map<string, string>();
      data.forEach(item => {
        colorMap.set(item.district_name, item.color_pattern);
      });
      setDistrictColors(colorMap);
    }
  };

  const checkUndoAvailability = async () => {
    const { data } = await supabase
      .from('color_history')
      .select('id')
      .order('action_order', { ascending: false })
      .limit(1);

    setCanUndo(!!data && data.length > 0);
  };

  const loadConquests = async () => {
    const { data } = await supabase.from('conquests').select('*');
    if (data) {
      setConquests(data);
      updateConquestColors(data);
    }
    await loadTerritoryCounts();
  };

  const loadConquerors = async () => {
    const { data } = await supabase
      .from('conquerors')
      .select('id, name, color_pattern, color_name, pattern_id, protection_tokens, avatar_url, player_id');
    if (data) setConquerors(data);
  };

  const loadTopConquerors = async () => {
    const { data: conquests } = await supabase
      .from('conquests')
      .select('conqueror_id')
      .eq('type', 'ilçe');

    if (conquests) {
      const countMap = new Map<string, number>();
      conquests.forEach(conquest => {
        countMap.set(conquest.conqueror_id, (countMap.get(conquest.conqueror_id) || 0) + 1);
      });

      const { data: conquerorData } = await supabase
        .from('conquerors')
        .select('id, name');

      if (conquerorData) {
        const topList = Array.from(countMap.entries())
          .map(([id, count]) => ({
            name: conquerorData.find(c => c.id === id)?.name || 'Bilinmeyen',
            count
          }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 3);

        setTopConquerors(topList);
      }
    }
  };

  const loadAllianceMembers = async () => {
    const { data } = await supabase
      .from('alliance_members')
      .select('id, conqueror_id, member_name')
      .order('created_at', { ascending: true });

    if (data) {
      const membersMap = new Map<string, Array<{ id: string; member_name: string }>>();
      data.forEach((member) => {
        const existing = membersMap.get(member.conqueror_id) || [];
        membersMap.set(member.conqueror_id, [...existing, { id: member.id, member_name: member.member_name }]);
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
      data.forEach((record) => {
        const current = countsMap.get(record.conqueror_id) || 0;
        countsMap.set(record.conqueror_id, current + 1);
      });
      setTerritoryCounts(countsMap);
    }
  };

  const handleSearchSelect = (result: { name: string; type: 'il' | 'ilçe'; provinceName?: string }) => {
    setSearchQuery('');
    setShowSearchResults(false);

    const svgElement = document.querySelector('#district-svg-container svg');
    if (!svgElement) return;

    let targetElement: Element | null = null;

    if (result.type === 'ilçe') {
      const districtGroups = svgElement.querySelectorAll('g#features > g[title]');
      districtGroups.forEach((element) => {
        const title = element.getAttribute('title');
        if (title === result.name) {
          targetElement = element;
        }
      });
    } else {
      const provinceGroups = svgElement.querySelectorAll('g#iller > g[title]');
      provinceGroups.forEach((element) => {
        const title = element.getAttribute('title');
        if (title === result.name) {
          targetElement = element;
        }
      });
    }

    if (targetElement) {
      const pathElement = targetElement.querySelector('path');
      if (pathElement) {
        const bbox = pathElement.getBBox();
        const centerX = bbox.x + bbox.width / 2;
        const centerY = bbox.y + bbox.height / 2;

        const svgRect = svgElement.getBoundingClientRect();
        const containerRect = svgElement.parentElement?.getBoundingClientRect();

        if (containerRect && transformWrapperRef.current) {
          const scaleX = svgRect.width / (svgElement as SVGSVGElement).viewBox.baseVal.width;
          const scaleY = svgRect.height / (svgElement as SVGSVGElement).viewBox.baseVal.height;

          const screenX = centerX * scaleX;
          const screenY = centerY * scaleY;

          transformWrapperRef.current.setTransform(
            -screenX * 3 + containerRect.width / 2,
            -screenY * 3 + containerRect.height / 2,
            3,
            300
          );

          pathElement.style.stroke = '#ff0000';
          pathElement.style.strokeWidth = '3px';
          pathElement.style.filter = 'drop-shadow(0 0 10px rgba(255, 0, 0, 0.8))';

          setTimeout(() => {
            pathElement.style.stroke = '';
            pathElement.style.strokeWidth = '';
            pathElement.style.filter = '';
          }, 2000);
        }
      }
    }
  };

  const updateConquestColors = (conquestData: Conquest[]) => {
    const provinceColorMap = new Map<string, string>();
    const districtColorMap = new Map<string, string>();
    const firstDistrictMap = new Map<string, string>();

    const districtsByConqueror = new Map<string, string[]>();
    conquestData.forEach(conquest => {
      if (conquest.type === 'ilçe') {
        if (!districtsByConqueror.has(conquest.conqueror_id)) {
          districtsByConqueror.set(conquest.conqueror_id, []);
        }
        districtsByConqueror.get(conquest.conqueror_id)!.push(conquest.location_name);
      }
    });

    districtsByConqueror.forEach((districts, conquerorId) => {
      if (districts.length > 0) {
        firstDistrictMap.set(conquerorId, districts[0]);
      }
    });

    conquestData.forEach(conquest => {
      const conqueror = conquerors.find(c => c.id === conquest.conqueror_id);
      if (conqueror) {
        if (conquest.type === 'il') {
          provinceColorMap.set(conquest.location_name, conqueror.color_pattern);
        } else if (conquest.type === 'ilçe') {
          districtColorMap.set(conquest.location_name, conqueror.color_pattern);
        } else if (conquest.type === 'bölge') {
          if (conquest.location_name === 'Tüm Türkiye') {
            provinces.forEach(province => {
              if (!provinceColorMap.has(province.name)) {
                provinceColorMap.set(province.name, conqueror.color_pattern);
              }
            });
          } else {
            const provincesInRegion = provinces.filter(p => p.region === conquest.location_name);
            provincesInRegion.forEach(province => {
              if (!provinceColorMap.has(province.name)) {
                provinceColorMap.set(province.name, conqueror.color_pattern);
              }
            });
          }
        }
      }
    });

    setProvinceColors(provinceColorMap);
    setDistrictConquestColors(districtColorMap);
    setConquerorFirstDistricts(firstDistrictMap);
  };

  const saveDistrictColor = async (districtName: string, pattern: ColorPattern, conquerorId: string) => {
    await supabase.from('district_colors').upsert({
      district_name: districtName,
      color_pattern: pattern.pattern,
      color_name: pattern.name,
      pattern_id: pattern.id,
      conqueror_id: conquerorId
    }, { onConflict: 'district_name' });

    const { data: maxOrder } = await supabase
      .from('color_history')
      .select('action_order')
      .order('action_order', { ascending: false })
      .limit(1)
      .maybeSingle();

    const nextOrder = (maxOrder?.action_order || 0) + 1;

    await supabase.from('color_history').insert({
      district_name: districtName,
      color_pattern: pattern.pattern,
      color_name: pattern.name,
      pattern_id: pattern.id,
      action_order: nextOrder
    });

    await checkUndoAvailability();
  };

  const handleUndo = async () => {
    const { data: lastAction } = await supabase
      .from('color_history')
      .select('*')
      .order('action_order', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!lastAction) return;

    await supabase
      .from('color_history')
      .delete()
      .eq('id', lastAction.id);

    await supabase
      .from('district_colors')
      .delete()
      .eq('district_name', lastAction.district_name);

    await supabase
      .from('conquests')
      .delete()
      .eq('location_name', lastAction.district_name)
      .eq('type', 'ilçe');

    setDistrictColors(prev => {
      const newMap = new Map(prev);
      newMap.delete(lastAction.district_name);
      return newMap;
    });

    setDistrictConquestColors(prev => {
      const newMap = new Map(prev);
      newMap.delete(lastAction.district_name);
      return newMap;
    });

    const svgElement = document.querySelector('#district-svg-container svg');
    if (svgElement) {
      const districtGroups = svgElement.querySelectorAll('g[title]');
      districtGroups.forEach((element) => {
        const title = element.getAttribute('title');
        if (title === lastAction.district_name) {
          const pathElement = element.querySelector('path');
          if (pathElement) {
            pathElement.style.fill = 'silver';
            pathElement.style.opacity = '1';
          }
        }
      });
    }

    await checkUndoAvailability();
    await loadConquests();
    await loadTopConquerors();
  };

  const handleResetSystem = async () => {
    await supabase.from('district_colors').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('color_history').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('conquests').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('conquerors').delete().neq('id', '00000000-0000-0000-0000-000000000000');

    setDistrictColors(new Map());
    setDistrictConquestColors(new Map());
    setProvinceColors(new Map());
    setConquerorFirstDistricts(new Map());
    setConquerors([]);

    const svgElement = document.querySelector('#district-svg-container svg');
    if (svgElement) {
      const districtGroups = svgElement.querySelectorAll('g#features > g[title]');
      districtGroups.forEach((element) => {
        const pathElement = element.querySelector('path');
        if (pathElement) {
          pathElement.style.fill = 'silver';
          pathElement.style.opacity = '1';
        }
        const flag = element.querySelector('.conquest-flag');
        if (flag) {
          flag.remove();
        }
      });
    }

    await checkUndoAvailability();
    await loadConquests();
    await loadConquerors();
    await loadTopConquerors();
    setIsResetModalOpen(false);
    setResetConfirmCount(0);
  };

  const loadSVG = async () => {
    try {
      const response = await fetch('/TR-adm2-with-city-borders-compressed.svg');
      const text = await response.text();
      setSvgContent(text);
    } catch (error) {
      console.error('SVG yükleme hatası:', error);
    }
  };

  useEffect(() => {
    if (!svgContent) return;

    const timeout = setTimeout(() => {
      const svgElement = document.querySelector('#district-svg-container svg');
      if (!svgElement) return;

      const illerGroup = svgElement.querySelector('g#iller');
      if (illerGroup) {
        const allPaths = illerGroup.querySelectorAll('path');
        allPaths.forEach((path) => {
          const parentGroup = path.closest('g[title]');
          const provinceName = parentGroup?.getAttribute('title');
          const province = provinceName ? provinces.find(p => p.name === provinceName) : null;
          const isInSelectedRegion = selectedRegion ? province?.region === selectedRegion : true;

          (path as HTMLElement).style.pointerEvents = 'none';
          (path as HTMLElement).style.stroke = 'white';
          (path as HTMLElement).style.strokeWidth = '1.5px';
          (path as HTMLElement).style.vectorEffect = 'non-scaling-stroke';

          if (provinceName && provinceColors.has(provinceName)) {
            (path as HTMLElement).style.fill = provinceColors.get(provinceName)!;
            (path as HTMLElement).style.opacity = isInSelectedRegion ? '1' : '0.05';
          } else {
            (path as HTMLElement).style.fill = 'none';
            (path as HTMLElement).style.opacity = isInSelectedRegion ? '1' : '0.05';
          }
        });
      }

      const districtGroups = svgElement.querySelectorAll('g#features > g[title]');

      districtGroups.forEach((element) => {
        const title = element.getAttribute('title');
        if (!title) return;

        const pathElement = element.querySelector('path');
        if (pathElement) {
          pathElement.style.transition = 'all 0.2s ease';
          pathElement.style.cursor = 'pointer';
          pathElement.style.pointerEvents = 'auto';

          const district = districts.find(d => d.name === title);
          const province = district ? provinces.find(p => p.id === district.province_id) : null;
          const isInSelectedRegion = selectedRegion ? province?.region === selectedRegion : true;

          if (districtConquestColors.has(title)) {
            pathElement.style.fill = districtConquestColors.get(title)!;
            pathElement.style.opacity = isInSelectedRegion ? '1' : '0.05';
          } else if (districtColors.has(title)) {
            pathElement.style.fill = districtColors.get(title)!;
            pathElement.style.opacity = isInSelectedRegion ? '1' : '0.05';
          } else {
            pathElement.style.fill = 'silver';
            pathElement.style.opacity = isInSelectedRegion ? '1' : '0.05';
          }

        }

        const handleMouseEnter = () => {
          setHoveredDistrict(title);

          const district = districts.find(d => d.name === title);
          const province = district ? provinces.find(p => p.id === district.province_id) : null;
          const conquest = conquests.find(c => c.location_name === title && c.type === 'ilçe');
          const conqueror = conquest ? conquerors.find(c => c.id === conquest.conqueror_id) : null;

          setHoveredDistrictInfo({
            name: title,
            province: province?.name || 'Bilinmiyor',
            region: province?.region || 'Bilinmiyor',
            conqueror: conqueror?.name,
            colorName: conqueror?.color_name,
            colorPattern: conqueror?.color_pattern
          });

          if (pathElement && !districtColors.has(title) && !districtConquestColors.has(title)) {
            pathElement.style.fill = '#3b82f6';
            pathElement.style.opacity = '0.8';
          }
        };

        const handleMouseMove = (e: Event) => {
          const mouseEvent = e as MouseEvent;
          setMousePosition({ x: mouseEvent.clientX, y: mouseEvent.clientY });
        };

        const handleMouseLeave = () => {
          setHoveredDistrict(null);
          setHoveredDistrictInfo(null);
          if (pathElement && !districtColors.has(title) && !districtConquestColors.has(title)) {
            pathElement.style.fill = 'silver';
            pathElement.style.opacity = '1';
          }
        };

        const handleClick = async () => {
          const pattern = selectedPattern;
          if (pattern && pathElement && selectedConquerorId) {
            const { data: existingConquest } = await supabase
              .from('conquests')
              .select('id, conqueror_id')
              .eq('location_name', title)
              .eq('type', 'ilçe')
              .maybeSingle();

            if (existingConquest && existingConquest.conqueror_id !== selectedConquerorId) {
              const [defenderDataResult, attackerDataResult, defenderAllianceResult, attackerAllianceResult] = await Promise.all([
                supabase
                  .from('conquerors')
                  .select('id, name, color_pattern, avatar_url, protection_tokens')
                  .eq('id', existingConquest.conqueror_id)
                  .maybeSingle(),
                supabase
                  .from('conquerors')
                  .select('id, name, color_pattern, avatar_url, protection_tokens')
                  .eq('id', selectedConquerorId)
                  .maybeSingle(),
                supabase
                  .from('alliance_members')
                  .select('protection_tokens')
                  .eq('conqueror_id', existingConquest.conqueror_id),
                supabase
                  .from('alliance_members')
                  .select('protection_tokens')
                  .eq('conqueror_id', selectedConquerorId)
              ]);

              const defenderData = defenderDataResult.data;
              const attackerData = attackerDataResult.data;

              if (defenderData && attackerData) {
                setBattleInfo({
                  districtName: title,
                  defenderId: defenderData.id,
                  defenderName: defenderData.name,
                  defenderColor: defenderData.color_pattern,
                  defenderAvatar: defenderData.avatar_url,
                  attackerId: attackerData.id,
                  attackerName: attackerData.name,
                  attackerColor: attackerData.color_pattern,
                  attackerAvatar: attackerData.avatar_url,
                });
                return;
              }
            }

            pathElement.style.fill = pattern.pattern;
            pathElement.style.opacity = '1';

            setDistrictColors(prev => {
              const newMap = new Map(prev);
              newMap.set(title, pattern.pattern);
              return newMap;
            });

            await saveDistrictColor(title, pattern, selectedConquerorId);

            if (existingConquest) {
              if (existingConquest.conqueror_id !== selectedConquerorId) {
                await supabase
                  .from('conquests')
                  .delete()
                  .eq('id', existingConquest.id);

                await supabase.from('conquests').insert({
                  conqueror_id: selectedConquerorId,
                  location_name: title,
                  type: 'ilçe'
                });
              }
            } else {
              await supabase.from('conquests').insert({
                conqueror_id: selectedConquerorId,
                location_name: title,
                type: 'ilçe'
              });
            }

            setDistrictConquestColors(prev => {
              const newMap = new Map(prev);
              newMap.set(title, pattern.pattern);
              return newMap;
            });

            await loadConquests();
          }
        };

        const handleContextMenu = async (e: Event) => {
          e.preventDefault();
          e.stopPropagation();
          const mouseEvent = e as MouseEvent;

          const conquest = conquests.find(c => c.location_name === title && c.type === 'ilçe');
          if (conquest) {
            const conqueror = conquerors.find(c => c.id === conquest.conqueror_id);
            if (conqueror) {
              const territoryCount = territoryCounts.get(conqueror.id) || 0;
              const alliance = allianceMembers.get(conqueror.id) || [];

              setConquerorInfoPanel({
                conqueror,
                position: { x: mouseEvent.clientX, y: mouseEvent.clientY }
              });
            }
          } else {
            const district = districts.find(d => d.name === title);
            if (district) {
              const province = provinces.find(p => p.id === district.province_id);
              if (province) {
                alert(`${title}\nİl: ${province.name}\nBölge: ${province.region}\n\nBu ilçe henüz fethedilmemiş.`);
              }
            }
          }
        };

        element.addEventListener('mouseenter', handleMouseEnter);
        element.addEventListener('mousemove', handleMouseMove);
        element.addEventListener('mouseleave', handleMouseLeave);
        element.addEventListener('click', handleClick);
        element.addEventListener('contextmenu', handleContextMenu);

        (element as any)._listeners = {
          mouseenter: handleMouseEnter,
          mousemove: handleMouseMove,
          mouseleave: handleMouseLeave,
          click: handleClick,
          contextmenu: handleContextMenu
        };
      });
    }, 100);

    return () => {
      clearTimeout(timeout);
      const svgElement = document.querySelector('#district-svg-container svg');
      if (svgElement) {
        const districtGroups = svgElement.querySelectorAll('g#features > g[title]');
        districtGroups.forEach((element) => {
          const listeners = (element as any)._listeners;
          if (listeners) {
            element.removeEventListener('mouseenter', listeners.mouseenter);
            element.removeEventListener('mousemove', listeners.mousemove);
            element.removeEventListener('mouseleave', listeners.mouseleave);
            element.removeEventListener('click', listeners.click);
            element.removeEventListener('contextmenu', listeners.contextmenu);
          }
        });
      }
    };
  }, [svgContent, selectedPattern, districtColors, provinceColors, districtConquestColors, selectedRegion, districts, provinces, conquests, conquerors]);

  useEffect(() => {
    if (conquerors.length > 0 && conquests.length > 0) {
      updateConquestColors(conquests);
    }
  }, [conquerors, conquests, provinces]);

  useEffect(() => {
    if (!svgContent || provinceColors.size === 0) return;

    const svgElement = document.querySelector('#district-svg-container svg');
    if (!svgElement) return;

    const illerGroup = svgElement.querySelector('g#iller');
    if (illerGroup) {
      const allPaths = illerGroup.querySelectorAll('path');
      allPaths.forEach((path) => {
        const parentGroup = path.closest('g[title]');
        const provinceName = parentGroup?.getAttribute('title');

        if (provinceName && provinceColors.has(provinceName)) {
          (path as HTMLElement).style.fill = provinceColors.get(provinceName)!;
        } else {
          (path as HTMLElement).style.fill = 'none';
        }
      });
    }
  }, [provinceColors, svgContent]);

  useEffect(() => {
    if (!svgContent) return;

    const svgElement = document.querySelector('#district-svg-container svg');
    if (!svgElement) return;

    const districtGroups = svgElement.querySelectorAll('g#features > g[title]');

    districtGroups.forEach((element) => {
      const title = element.getAttribute('title');
      if (!title) return;

      const pathElement = element.querySelector('path');
      if (pathElement) {
        if (districtConquestColors.has(title)) {
          pathElement.style.fill = districtConquestColors.get(title)!;
          pathElement.style.opacity = '1';
        } else if (districtColors.has(title)) {
          pathElement.style.fill = districtColors.get(title)!;
          pathElement.style.opacity = '1';
        } else {
          pathElement.style.fill = 'silver';
          pathElement.style.opacity = '1';
        }
      }

      const existingText = element.querySelector('text.district-label');
      if (existingText) {
        existingText.remove();
      }
    });

    const conquerorGroups = new Map<string, { districts: string[], paths: SVGPathElement[] }>();

    districtGroups.forEach((element) => {
      const title = element.getAttribute('title');
      if (!title) return;

      const conquest = conquests.find(c => c.location_name === title && c.type === 'ilçe');
      if (conquest) {
        const pathElement = element.querySelector('path');
        if (pathElement) {
          if (!conquerorGroups.has(conquest.conqueror_id)) {
            conquerorGroups.set(conquest.conqueror_id, { districts: [], paths: [] });
          }
          const group = conquerorGroups.get(conquest.conqueror_id)!;
          group.districts.push(title);
          group.paths.push(pathElement as SVGPathElement);
        }
      }
    });

    conquerorGroups.forEach((group, conquerorId) => {
      const conqueror = conquerors.find(c => c.id === conquerorId);
      if (!conqueror || group.paths.length === 0) return;

      let totalX = 0;
      let totalY = 0;
      let totalArea = 0;

      group.paths.forEach(path => {
        const bbox = path.getBBox();
        const area = bbox.width * bbox.height;
        const centerX = bbox.x + bbox.width / 2;
        const centerY = bbox.y + bbox.height / 2;

        totalX += centerX * area;
        totalY += centerY * area;
        totalArea += area;
      });

      if (totalArea === 0) return;

      const centroidX = totalX / totalArea;
      const centroidY = totalY / totalArea;
    });
  }, [districtColors, districtConquestColors, svgContent, conquests, conquerors]);

  if (loading || !svgContent) {
    return (
      <div className="w-full h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-slate-300 border-t-slate-700 rounded-full animate-spin mx-auto mb-4"></div>
          <div className="text-xl text-slate-600">Harita Yükleniyor...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-screen bg-gradient-to-br from-slate-50 to-slate-100 overflow-hidden">
      <div className="absolute top-6 left-1/2 transform -translate-x-1/2 z-30 w-full max-w-md px-4">
        <div className="relative">
          <div className="flex items-center bg-white rounded-xl shadow-lg">
            <Search className="w-5 h-5 text-slate-400 ml-4" />
            <input
              type="text"
              placeholder="İl veya ilçe arayın..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => searchResults.length > 0 && setShowSearchResults(true)}
              className="flex-1 px-4 py-3 rounded-xl outline-none text-slate-800 placeholder-slate-400"
            />
            {searchQuery && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setShowSearchResults(false);
                }}
                className="p-2 mr-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="w-4 h-4 text-slate-600" />
              </button>
            )}
          </div>

          {showSearchResults && searchResults.length > 0 && (
            <>
              <div
                className="fixed inset-0"
                onClick={() => setShowSearchResults(false)}
              />
              <div className="absolute top-full mt-2 w-full bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden z-40 max-h-96 overflow-y-auto">
                {searchResults.map((result, index) => (
                  <button
                    key={`${result.type}-${result.name}-${index}`}
                    onClick={() => handleSearchSelect(result)}
                    className="w-full px-4 py-3 text-left hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-b-0 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">{result.name}</p>
                      {result.provinceName && (
                        <p className="text-xs text-slate-500 mt-0.5">{result.provinceName}</p>
                      )}
                    </div>
                    <span className={`text-xs font-bold px-2 py-1 rounded ${
                      result.type === 'il'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-green-100 text-green-700'
                    }`}>
                      {result.type === 'il' ? 'İL' : 'İLÇE'}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <Timer />

      <ColorCatalog
        isOpen={isCatalogOpen}
        onClose={() => setIsCatalogOpen(false)}
        currentSelectedConquerorId={selectedConquerorId}
        onSelectPattern={(pattern, conquerorId, openModal) => {
          if (openModal && conquerorId) {
            setSelectedPattern(pattern);
            setSelectedConquerorId(conquerorId);
            setIsCatalogOpen(false);
            setIsConquestModalOpen(true);
          } else if (conquerorId) {
            setSelectedPattern(pattern);
            setSelectedConquerorId(conquerorId);
            setIsCatalogOpen(false);
          } else {
            setSelectedPattern(null);
            setSelectedConquerorId(null);
            setIsCatalogOpen(false);
          }
        }}
        onConquerorDelete={async () => {
          setDistrictColors(new Map());
          setDistrictConquestColors(new Map());
          setProvinceColors(new Map());

          const svgElement = document.querySelector('#district-svg-container svg');
          if (svgElement) {
            const districtGroups = svgElement.querySelectorAll('g#features > g[title]');
            districtGroups.forEach((element) => {
              const pathElement = element.querySelector('path');
              if (pathElement) {
                pathElement.style.fill = 'silver';
                pathElement.style.opacity = '1';
              }
            });

            const illerGroup = svgElement.querySelector('g#iller');
            if (illerGroup) {
              const allPaths = illerGroup.querySelectorAll('path');
              allPaths.forEach((path) => {
                (path as HTMLElement).style.fill = 'none';
                (path as HTMLElement).style.opacity = '1';
              });
            }
          }

          await loadDistrictColors();
          await loadConquests();
          await loadConquerors();
          await loadTopConquerors();
          await loadAllianceMembers();
          await loadTerritoryCounts();
        }}
      />

      <KaleniKur
        isOpen={isKaleniKurOpen}
        onClose={() => {
          setIsKaleniKurOpen(false);
          setSelectedConquerorForKaleniKur(null);
        }}
        selectedConquerorId={selectedConquerorForKaleniKur}
      />

      <ConquestModal
        isOpen={isConquestModalOpen}
        onClose={() => {
          setIsConquestModalOpen(false);
        }}
        conquerorId={selectedConquerorId}
        conquerorName={conquerors.find(c => c.id === selectedConquerorId)?.name || null}
        onConquestsChange={() => {
          loadConquests();
          loadConquerors();
          loadTopConquerors();
        }}
      />

      {battleInfo && (
        <BattleModal
          defenderId={battleInfo.defenderId}
          defenderName={battleInfo.defenderName}
          defenderColor={battleInfo.defenderColor}
          defenderAvatar={battleInfo.defenderAvatar}
          attackerId={battleInfo.attackerId}
          attackerName={battleInfo.attackerName}
          attackerColor={battleInfo.attackerColor}
          attackerAvatar={battleInfo.attackerAvatar}
          locationName={battleInfo.districtName}
          onClose={() => setBattleInfo(null)}
          onBattleComplete={async () => {
            if (!selectedPattern || !selectedConquerorId || !battleInfo) return;

            const svgElement = document.querySelector('#district-svg-container svg');
            if (svgElement) {
              const districtGroups = svgElement.querySelectorAll('g#features > g[title]');
              districtGroups.forEach((element) => {
                const title = element.getAttribute('title');
                if (title === battleInfo.districtName) {
                  const pathElement = element.querySelector('path');
                  if (pathElement) {
                    pathElement.style.fill = selectedPattern.pattern;
                    pathElement.style.opacity = '1';
                  }
                }
              });
            }

            setDistrictColors(prev => {
              const newMap = new Map(prev);
              newMap.set(battleInfo.districtName, selectedPattern.pattern);
              return newMap;
            });

            await saveDistrictColor(battleInfo.districtName, selectedPattern, selectedConquerorId);

            const { data: existingConquest } = await supabase
              .from('conquests')
              .select('id')
              .eq('location_name', battleInfo.districtName)
              .eq('type', 'ilçe')
              .maybeSingle();

            if (existingConquest) {
              await supabase
                .from('conquests')
                .delete()
                .eq('id', existingConquest.id);
            }

            await supabase.from('conquests').insert({
              conqueror_id: selectedConquerorId,
              location_name: battleInfo.districtName,
              type: 'ilçe'
            });

            setDistrictConquestColors(prev => {
              const newMap = new Map(prev);
              newMap.set(battleInfo.districtName, selectedPattern.pattern);
              return newMap;
            });

            await loadConquests();
            await loadTopConquerors();
            setBattleInfo(null);
          }}
        />
      )}

      {isResetModalOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
            onClick={() => {
              setIsResetModalOpen(false);
              setResetConfirmCount(0);
            }}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Sistemi Sıfırla</h3>
                  <p className="text-sm text-slate-600">Bu işlem geri alınamaz!</p>
                </div>
              </div>

              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-sm text-red-800 font-medium mb-2">
                  Aşağıdaki veriler silinecek:
                </p>
                <ul className="text-sm text-red-700 space-y-1 list-disc list-inside">
                  <li>Tüm ilçe renklendirmeleri</li>
                  <li>Tüm fetih kayıtları</li>
                  <li>Tüm fetihçiler ve atanmış renkler</li>
                  <li>Tüm geçmiş kayıtları</li>
                </ul>
              </div>

              <p className="text-sm text-slate-700 font-medium">
                Devam etmek için {2 - resetConfirmCount} kez daha "Sıfırla" butonuna tıklayın
              </p>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setIsResetModalOpen(false);
                    setResetConfirmCount(0);
                  }}
                  className="flex-1 px-4 py-2.5 rounded-lg border-2 border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 transition-colors"
                >
                  İptal
                </button>
                <button
                  onClick={() => {
                    if (resetConfirmCount === 0) {
                      setResetConfirmCount(1);
                    } else if (resetConfirmCount === 1) {
                      handleResetSystem();
                    }
                  }}
                  className={`flex-1 px-4 py-2.5 rounded-lg font-semibold transition-colors ${
                    resetConfirmCount === 0
                      ? 'bg-orange-500 hover:bg-orange-600 text-white'
                      : 'bg-red-600 hover:bg-red-700 text-white animate-pulse'
                  }`}
                >
                  {resetConfirmCount === 0 ? 'Sıfırla (1/2)' : 'Sıfırla (2/2) - EMİNİM!'}
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {selectedPattern && selectedConquerorId && (
        <div className="absolute top-6 left-6 z-20 bg-white rounded-xl shadow-lg px-4 py-3 flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-lg border-2 border-amber-400 shadow-sm"
            style={{ background: selectedPattern.pattern }}
          />
          <div className="flex-1">
            <p className="text-xs text-slate-600">Seçili Fetihçi</p>
            <p className="text-base font-black text-slate-900 uppercase">
              {conquerors.find(c => c.id === selectedConquerorId)?.name || selectedPattern.name}
            </p>
          </div>
          <button
            onClick={() => {
              setSelectedPattern(null);
              setSelectedConquerorId(null);
            }}
            className="p-1.5 hover:bg-red-50 rounded-lg transition-colors text-red-600 hover:text-red-700"
            title="Seçimi İptal Et"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {!selectedPattern && (
        <div className="absolute top-6 left-6 z-20">
          <div className="flex gap-3 mb-3">
            <button
              onClick={() => setIsCatalogOpen(true)}
              className="bg-white hover:bg-slate-50 rounded-xl shadow-lg px-4 py-3 flex items-center gap-2 transition-all hover:shadow-xl group"
            >
              <Flag className="w-5 h-5 text-slate-700 group-hover:text-slate-900" />
              <div className="text-left">
                <p className="text-sm font-bold text-slate-900">Kale Kur</p>
                <p className="text-xs text-slate-600">36 renk</p>
              </div>
            </button>

            <button
              onClick={() => setIsKaleniKurOpen(true)}
              className="bg-white hover:bg-slate-50 rounded-xl shadow-lg px-4 py-3 flex items-center gap-2 transition-all hover:shadow-xl group"
            >
              <Castle className="w-5 h-5 text-purple-700 group-hover:text-purple-900" />
              <div className="text-left">
                <p className="text-sm font-bold text-slate-900">Sıralama</p>
                <p className="text-xs text-slate-600">Koruma sayısı</p>
              </div>
            </button>
          </div>

          {topConquerors.length > 0 && (
            <div className="hidden bg-white rounded-xl shadow-lg p-4 overflow-hidden" style={{ width: '200px' }}>
              <div className="flex items-center gap-2 mb-2">
                <p className="text-xs font-bold text-slate-900 uppercase tracking-wider">Fedai</p>
              </div>
              <div className="h-20 overflow-hidden relative">
                <div className="animate-scroll space-y-2">
                  {[...topConquerors, ...topConquerors].map((conqueror, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between gap-3 py-1.5 px-2 bg-slate-50 rounded-lg"
                    >
                      <span className="text-xs font-semibold text-slate-800">{conqueror.name}</span>
                      <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded">
                        {conqueror.count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <RankingPanel topConquerors={topConquerors} />

      <button
        onClick={handleUndo}
        disabled={!canUndo}
        className={`absolute top-6 right-6 z-20 rounded-xl shadow-lg px-4 py-3 flex items-center gap-2 transition-all ${
          canUndo
            ? 'bg-white hover:bg-slate-50 hover:shadow-xl cursor-pointer'
            : 'bg-slate-200 cursor-not-allowed opacity-50'
        }`}
        title={canUndo ? 'Geri Al (Ctrl+Z)' : 'Geri alınacak işlem yok'}
      >
        <Undo className={`w-5 h-5 ${canUndo ? 'text-slate-700' : 'text-slate-400'}`} />
        <div className="text-left">
          <p className={`text-sm font-bold ${canUndo ? 'text-slate-900' : 'text-slate-500'}`}>Geri Al</p>
          <p className={`text-xs ${canUndo ? 'text-slate-600' : 'text-slate-400'}`}>Ctrl+Z</p>
        </div>
      </button>

      {isRegionPanelOpen ? (
        <div className="hidden absolute bottom-6 left-6 z-20 bg-white rounded-xl shadow-lg p-3">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-bold text-slate-700">Bölge Seçimi</p>
            <button
              onClick={() => setIsRegionPanelOpen(false)}
              className="p-1 hover:bg-slate-100 rounded transition-colors"
            >
              <X className="w-3 h-3 text-slate-600" />
            </button>
          </div>
          <div className="space-y-1">
            <button
              onClick={() => {
                setSelectedRegion(null);
                setIsRegionPanelOpen(false);
              }}
              className={`w-full px-3 py-2 rounded-lg text-xs font-medium transition-colors text-left ${
                selectedRegion === null
                  ? 'bg-amber-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Tüm Türkiye
            </button>
            {['Marmara', 'Ege', 'Akdeniz', 'İç Anadolu', 'Karadeniz', 'Doğu Anadolu', 'Güneydoğu Anadolu'].map(region => (
              <button
                key={region}
                onClick={() => {
                  setSelectedRegion(region);
                  setIsRegionPanelOpen(false);
                }}
                className={`w-full px-3 py-2 rounded-lg text-xs font-medium transition-colors text-left ${
                  selectedRegion === region
                    ? 'bg-amber-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {region}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="absolute bottom-6 left-6 z-20 flex gap-3">
          <button
            onClick={() => setIsRegionPanelOpen(true)}
            className="hidden bg-white hover:bg-slate-50 rounded-xl shadow-lg px-4 py-3 flex items-center gap-2 transition-all hover:shadow-xl"
          >
            <div className="text-left">
              <p className="text-sm font-bold text-slate-900">
                {selectedRegion || 'Bölge Seçimi'}
              </p>
              <p className="text-xs text-slate-600">
                {selectedRegion ? 'Değiştir' : 'Bölge seçin'}
              </p>
            </div>
          </button>

          <button
            onClick={() => setIsResetModalOpen(true)}
            className="bg-red-600 hover:bg-red-700 rounded-xl shadow-lg px-4 py-3 flex items-center gap-2 transition-all hover:shadow-xl text-white"
          >
            <div className="text-left">
              <p className="text-sm font-bold">Sistemi Sıfırla</p>
              <p className="text-xs opacity-90">Tüm renkleri temizle</p>
            </div>
          </button>
        </div>
      )}

      {hoveredDistrictInfo && (
        <div
          className="fixed z-50 bg-white rounded-xl shadow-2xl pointer-events-none border-2 border-slate-200 overflow-hidden"
          style={{
            left: `${mousePosition.x + 15}px`,
            top: `${mousePosition.y + 15}px`,
            minWidth: '280px',
          }}
        >
          {hoveredDistrictInfo.colorPattern && (
            <div
              className="h-2 w-full"
              style={{ background: hoveredDistrictInfo.colorPattern }}
            />
          )}
          <div className="p-4">
            <h4 className="text-lg font-bold text-slate-900 mb-2">{hoveredDistrictInfo.name}</h4>
            <div className="space-y-1.5 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-slate-600 font-medium">İl:</span>
                <span className="text-slate-900 font-semibold">{hoveredDistrictInfo.province}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-600 font-medium">Bölge:</span>
                <span className="text-slate-900">{hoveredDistrictInfo.region}</span>
              </div>
              {hoveredDistrictInfo.conqueror && (
                <>
                  <div className="border-t border-slate-200 my-2 pt-2">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-slate-600 font-medium">Fetihçi:</span>
                      <span className="text-slate-900 font-bold uppercase">{hoveredDistrictInfo.conqueror}</span>
                    </div>
                    {hoveredDistrictInfo.colorName && (
                      <div className="flex items-center gap-2">
                        <span className="text-slate-600 font-medium">Renk:</span>
                        <div className="flex items-center gap-2">
                          <div
                            className="w-4 h-4 rounded border border-slate-300"
                            style={{ background: hoveredDistrictInfo.colorPattern }}
                          />
                          <span className="text-slate-900">{hoveredDistrictInfo.colorName}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
              {!hoveredDistrictInfo.conqueror && (
                <div className="border-t border-slate-200 mt-2 pt-2">
                  <span className="text-slate-500 text-xs italic">Henüz fethedilmemiş</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {conquerorInfoPanel && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setConquerorInfoPanel(null)}
          />
          <div
            className="fixed z-50 bg-white rounded-2xl shadow-2xl border-2 border-slate-200 overflow-hidden"
            style={{
              left: `${Math.min(conquerorInfoPanel.position.x, window.innerWidth - 400)}px`,
              top: `${Math.min(conquerorInfoPanel.position.y, window.innerHeight - 400)}px`,
              width: '380px',
            }}
          >
            <div
              className="p-6 text-white"
              style={{ background: conquerorInfoPanel.conqueror.color_pattern }}
            >
              <div className="flex items-center gap-4 mb-3">
                {conquerorInfoPanel.conqueror.avatar_url ? (
                  <img
                    src={conquerorInfoPanel.conqueror.avatar_url}
                    alt={conquerorInfoPanel.conqueror.name}
                    className="w-16 h-16 rounded-full object-cover border-3 border-white shadow-lg"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center border-3 border-white shadow-lg">
                    <span className="text-3xl font-bold">{conquerorInfoPanel.conqueror.name[0]}</span>
                  </div>
                )}
                <div className="flex-1">
                  <h3 className="text-2xl font-black uppercase tracking-wide mb-1">
                    {conquerorInfoPanel.conqueror.name}
                  </h3>
                  {conquerorInfoPanel.conqueror.player_id && (
                    <span className="text-sm font-mono bg-white/20 px-2 py-1 rounded inline-block opacity-90">
                      ID: {conquerorInfoPanel.conqueror.player_id}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between py-2">
                <span className="text-base font-semibold text-slate-600">Toprak</span>
                <span className="text-2xl font-bold text-amber-700">
                  🏰 {territoryCounts.get(conquerorInfoPanel.conqueror.id) || 0}
                </span>
              </div>

              <div className="flex items-center justify-between py-2">
                <span className="text-base font-semibold text-slate-600">Koruma</span>
                <span className="text-2xl font-bold text-green-700">
                  🛡️ {conquerorInfoPanel.conqueror.protection_tokens || 0}
                </span>
              </div>

              {allianceMembers.get(conquerorInfoPanel.conqueror.id) &&
               allianceMembers.get(conquerorInfoPanel.conqueror.id)!.length > 0 && (
                <div className="pt-4 border-t-2 border-slate-200">
                  <p className="text-base font-bold text-slate-700 mb-3 uppercase tracking-wide">
                    İttifak Üyeleri ({allianceMembers.get(conquerorInfoPanel.conqueror.id)!.length})
                  </p>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {allianceMembers.get(conquerorInfoPanel.conqueror.id)!.map((member) => (
                      <div key={member.id} className="text-lg font-medium text-slate-700 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-slate-400"></span>
                        {member.member_name}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => setConquerorInfoPanel(null)}
              className="absolute top-3 right-3 p-1.5 bg-white/20 hover:bg-white/30 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>
        </>
      )}

      <TransformWrapper
        ref={transformWrapperRef}
        initialScale={1}
        minScale={0.5}
        maxScale={10}
        centerOnInit
        wheel={{ step: 0.1 }}
        doubleClick={{ mode: 'zoomIn' }}
      >
        {({ zoomIn, zoomOut, resetTransform }) => (
          <>
            <div className="absolute bottom-6 right-6 z-20 bg-white rounded-xl shadow-lg p-2 flex flex-col gap-2">
              <button
                onClick={() => zoomIn()}
                className="p-3 rounded-lg bg-slate-100 hover:bg-slate-200 transition-colors"
                title="Yakınlaştır"
              >
                <ZoomIn className="w-5 h-5 text-slate-700" />
              </button>
              <button
                onClick={() => zoomOut()}
                className="p-3 rounded-lg bg-slate-100 hover:bg-slate-200 transition-colors"
                title="Uzaklaştır"
              >
                <ZoomOut className="w-5 h-5 text-slate-700" />
              </button>
              <button
                onClick={() => resetTransform()}
                className="p-3 rounded-lg bg-slate-100 hover:bg-slate-200 transition-colors"
                title="Sıfırla"
              >
                <Maximize2 className="w-5 h-5 text-slate-700" />
              </button>
            </div>

            <TransformComponent
              wrapperStyle={{ width: '100%', height: '100%' }}
              contentStyle={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <div
                id="district-svg-container"
                className="w-full h-full flex items-center justify-center p-8"
                dangerouslySetInnerHTML={{ __html: svgContent }}
              />
            </TransformComponent>
          </>
        )}
      </TransformWrapper>
    </div>
  );
};

export default DistrictMap;
