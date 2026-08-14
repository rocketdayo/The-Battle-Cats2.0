import React, { useState, useRef, useEffect } from 'react';
import { CatUnitData } from '../types';
import { drawAdvancedUnitCharacter } from './BattleCanvas';

interface CatEncyclopediaModalProps {
  cats: CatUnitData[];
  onClose: () => void;
}

const CatCanvas: React.FC<{ cat: CatUnitData; stage: 'stage1' | 'stage2' | 'stage3a' | 'stage3b' }> = ({ cat, stage }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let timeAcc = 0;
    let animationFrameId: number;

    const render = () => {
      timeAcc += 0.05;
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      const evolution = stage === 'stage3a' ? cat.evolutions.stage3Branches?.branchA :
                        stage === 'stage3b' ? cat.evolutions.stage3Branches?.branchB :
                        cat.evolutions[stage as 'stage1' | 'stage2'] || cat.evolutions.stage1;
                        
      if (!evolution) return;

      const mockActiveUnit = {
        ...cat,
        ...evolution,
        side: 'player',
        x: 0,
        y: 0,
        hp: Math.floor(cat.baseHp * evolution.hpMultiplier),
        maxHp: Math.floor(cat.baseHp * evolution.hpMultiplier),
        attackCooldown: 0,
        knockbackCount: cat.knockbackCount,
        currentKnockbacks: 0,
        isKnockedBack: false,
        knockbackTimer: 0,
        walkFrame: Math.floor(timeAcc * 6),
        attackAnimTimer: 0,
        hitEffectTimer: 0,
        level: 1,
        currentStage: stage,
        shape: evolution.icon
      } as any;

      drawAdvancedUnitCharacter(ctx, width / 2, height / 2 + 30, mockActiveUnit, timeAcc);

      animationFrameId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationFrameId);
  }, [cat, stage]);

  return <canvas ref={canvasRef} width={400} height={250} className="w-full h-[200px] object-contain drop-shadow-2xl" />;
};

export const CatEncyclopediaModal: React.FC<CatEncyclopediaModalProps> = ({ cats, onClose }) => {
  const [selectedCatId, setSelectedCatId] = useState<string | null>(null);
  const [filterRarity, setFilterRarity] = useState<'All' | 'Normal' | 'Rare' | 'SuperRare' | 'Legend'>('All');
  const [selectedStage, setSelectedStage] = useState<'stage1' | 'stage2' | 'stage3a' | 'stage3b'>('stage1');

  const selectedCat = selectedCatId ? cats.find(c => c.id === selectedCatId) : null;

  useEffect(() => {
    setSelectedStage('stage1');
  }, [selectedCatId]);

  const filteredCats = cats.filter(cat => filterRarity === 'All' || cat.rarity === filterRarity);

  const rarityOptions = [
    { value: 'All', label: 'すべて' },
    { value: 'Normal', label: '基本' },
    { value: 'Rare', label: 'レア' },
    { value: 'SuperRare', label: '激レア' },
    { value: 'Legend', label: '超激レア' },
  ];

  const currentEvolution = selectedCat ? (
    selectedStage === 'stage3a' ? selectedCat.evolutions.stage3Branches?.branchA :
    selectedStage === 'stage3b' ? selectedCat.evolutions.stage3Branches?.branchB :
    selectedCat.evolutions[selectedStage as 'stage1' | 'stage2'] || selectedCat.evolutions.stage1
  ) : null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-5xl h-[85vh] rounded-3xl bg-slate-900 border border-slate-700 shadow-2xl overflow-hidden text-slate-100 flex flex-col">
        <div className="p-4 bg-slate-800 border-b border-slate-700 flex items-center justify-between shrink-0">
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <span>🐾</span> にゃんこ図鑑
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-700">✕</button>
        </div>
        
        <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
          <div className="w-full md:w-1/3 h-[35%] md:h-full border-b md:border-b-0 md:border-r border-slate-700 bg-slate-800/50 flex flex-col shrink-0">
            <div className="p-2 border-b border-slate-700 bg-slate-800 flex flex-wrap gap-1 shrink-0">
              {rarityOptions.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setFilterRarity(opt.value as any)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex-1 min-w-[60px] text-center ${
                    filterRarity === opt.value
                      ? 'bg-amber-500 text-slate-900'
                      : 'bg-slate-900 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-2">
              <div className="flex flex-col gap-1">
                {filteredCats.map((cat) => {
                  const isSelected = selectedCatId === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCatId(cat.id)}
                      className={`text-left p-3 rounded-xl transition-all font-bold text-sm border flex items-center justify-between ${
                        isSelected 
                          ? 'bg-amber-500/20 border-amber-500/50 text-white' 
                          : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
                      }`}
                    >
                      <span className="truncate mr-2">{cat.baseName}</span>
                      <span className="text-[10px] bg-slate-950/50 px-2 py-0.5 rounded-full whitespace-nowrap shrink-0 border border-slate-700/50">
                        {cat.rarity === 'Normal' ? '基本' : 
                         cat.rarity === 'Rare' ? 'レア' : 
                         cat.rarity === 'SuperRare' ? '激レア' : '超激レア'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="w-full md:w-2/3 flex-1 flex flex-col bg-slate-900 relative overflow-y-auto">
            {selectedCat && currentEvolution ? (
              <div className="flex flex-col min-h-max">
                <div className="h-[240px] md:h-[280px] bg-slate-950/50 flex flex-col border-b border-slate-800 relative shrink-0">
                  <div className="absolute top-4 right-4 z-10 flex gap-1 bg-slate-900/80 p-1 rounded-xl border border-slate-700 backdrop-blur-md">
                    {(['stage1', 'stage2'] as const).map((stage, idx) => {
                      if (!selectedCat.evolutions[stage]) return null;
                      return (
                        <button
                          key={stage}
                          onClick={() => setSelectedStage(stage)}
                          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                            selectedStage === stage
                              ? 'bg-emerald-500 text-slate-900 shadow-lg scale-105'
                              : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                          }`}
                        >
                          第{idx + 1}形態
                        </button>
                      );
                    })}
                    {selectedCat.evolutions.stage3Branches && selectedCat.evolutions.stage3Branches.branchA && (
                      <button
                        onClick={() => setSelectedStage('stage3a')}
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                          selectedStage === 'stage3a'
                            ? 'bg-emerald-500 text-slate-900 shadow-lg scale-105'
                            : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                        }`}
                      >
                        第3形態(A)
                      </button>
                    )}
                    {selectedCat.evolutions.stage3Branches && selectedCat.evolutions.stage3Branches.branchB && (
                      <button
                        onClick={() => setSelectedStage('stage3b')}
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                          selectedStage === 'stage3b'
                            ? 'bg-emerald-500 text-slate-900 shadow-lg scale-105'
                            : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                        }`}
                      >
                        第3形態(B)
                      </button>
                    )}
                  </div>

                  <div className="flex-1 flex items-center justify-center relative">
                    <CatCanvas cat={selectedCat} stage={selectedStage} />
                  </div>
                </div>
                
                <div className="flex-1 p-4 md:p-6 shrink-0">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-2xl font-black text-white">{currentEvolution.name}</h3>
                    <span className="text-xs font-bold px-3 py-1 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      第{selectedStage === 'stage1' ? '1' : selectedStage === 'stage2' ? '2' : selectedStage === 'stage3a' ? '3(A)' : '3(B)'}形態
                    </span>
                    <span className="text-xs font-bold px-3 py-1 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
                      {selectedCat.rarity === 'Normal' ? '基本' : 
                       selectedCat.rarity === 'Rare' ? 'レア' : 
                       selectedCat.rarity === 'SuperRare' ? '激レア' : '超激レア'}
                    </span>
                  </div>
                  
                  <div className="space-y-6">
                    <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700">
                      <p className="text-slate-300 leading-relaxed text-sm">
                        {currentEvolution.description}
                      </p>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
                        <div className="text-xs text-slate-500 font-bold mb-1">基本HP</div>
                        <div className="text-lg text-emerald-400 font-black">{Math.floor(selectedCat.baseHp * currentEvolution.hpMultiplier).toLocaleString()}</div>
                      </div>
                      <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
                        <div className="text-xs text-slate-500 font-bold mb-1">基本攻撃力</div>
                        <div className="text-lg text-rose-400 font-black">{Math.floor(selectedCat.baseAttack * currentEvolution.attackMultiplier).toLocaleString()}</div>
                      </div>
                      <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
                        <div className="text-xs text-slate-500 font-bold mb-1">射程</div>
                        <div className="text-lg text-amber-400 font-black">{selectedCat.attackRange}</div>
                      </div>
                      <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
                        <div className="text-xs text-slate-500 font-bold mb-1">移動速度</div>
                        <div className="text-lg text-sky-400 font-black">{Math.floor(selectedCat.movementSpeed * currentEvolution.speedMultiplier)}</div>
                      </div>
                      <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
                        <div className="text-xs text-slate-500 font-bold mb-1">生産コスト</div>
                        <div className="text-lg text-yellow-400 font-black">¥{selectedCat.deployCost}</div>
                      </div>
                      <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
                        <div className="text-xs text-slate-500 font-bold mb-1">再生産時間</div>
                        <div className="text-lg text-purple-400 font-black">{selectedCat.cooldownSeconds.toFixed(1)}s</div>
                      </div>
                      <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800 col-span-2">
                        <div className="text-xs text-slate-500 font-bold mb-1">特性</div>
                        <div className="text-sm text-purple-300 font-bold flex flex-wrap gap-2">
                          <span className="bg-purple-900/50 px-2 py-1 rounded text-purple-200">
                            {selectedCat.isAreaAttack ? '範囲攻撃' : '単体攻撃'}
                          </span>
                          {currentEvolution.specialTrait && currentEvolution.specialTrait.split(',').map((trait, idx) => (
                            <span key={idx} className="bg-pink-900/50 px-2 py-1 rounded text-pink-200">
                              {trait.trim()}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
                <div className="text-6xl mb-4 opacity-50">🐾</div>
                <div className="font-bold text-lg">左のリストからにゃんこを選択してください</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
