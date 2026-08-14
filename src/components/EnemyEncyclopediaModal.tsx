import React, { useState, useRef, useEffect } from 'react';
import { EnemyData } from '../types';
import { ENEMIES } from '../data/enemies';

interface EnemyEncyclopediaModalProps {
  defeatedEnemies: string[];
  onClose: () => void;
}

const EnemyCanvas: React.FC<{ enemy: EnemyData }> = ({ enemy }) => {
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

      ctx.save();
      // Center the enemy, slightly lower
      ctx.translate(width / 2, height / 2 + 40);
      
      const scale = (enemy.sizeScale || 1.0) * 1.8;
      
      // Floating animation for UFO
      if (enemy.shape === 'ufo') {
         ctx.translate(0, Math.sin(timeAcc * 2) * 10);
      } else {
         const walkBob = Math.sin(timeAcc * 4) * 4;
         ctx.translate(0, -walkBob);
      }

      // Draw shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.beginPath();
      ctx.ellipse(0, 6, 20 * scale, 7 * scale, 0, 0, Math.PI * 2);
      ctx.fill();

      // Enemy Body
      const shape = enemy.shape;
      ctx.fillStyle = enemy.color || '#fbbf24';
      ctx.strokeStyle = enemy.secondaryColor || '#020617';
      ctx.lineWidth = 3;

      if (shape === 'dog') {
        ctx.beginPath();
        ctx.ellipse(0, -16 * scale, 18 * scale, 14 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = enemy.secondaryColor || '#78350f';
        ctx.beginPath();
        ctx.ellipse(-15 * scale, -22 * scale, 7 * scale, 14 * scale, 0.3, 0, Math.PI * 2);
        ctx.ellipse(15 * scale, -22 * scale, 7 * scale, 14 * scale, -0.3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#020617';
        ctx.beginPath();
        ctx.arc(-7 * scale, -18 * scale, 3 * scale, 0, Math.PI * 2);
        ctx.arc(7 * scale, -18 * scale, 3 * scale, 0, Math.PI * 2);
        ctx.arc(0, -12 * scale, 4 * scale, 0, Math.PI * 2);
        ctx.fill();
      } else if (shape === 'pig') {
        ctx.beginPath();
        ctx.arc(0, -18 * scale, 20 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#f472b6';
        ctx.beginPath();
        ctx.ellipse(0, -14 * scale, 9 * scale, 7 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (shape === 'gorilla' || shape === 'robot') {
        ctx.fillRect(-20 * scale, -36 * scale, 40 * scale, 36 * scale);
        ctx.strokeRect(-20 * scale, -36 * scale, 40 * scale, 36 * scale);

        ctx.fillStyle = '#ef4444';
        ctx.shadowColor = '#dc2626';
        ctx.shadowBlur = 10;
        ctx.fillRect(-14 * scale, -28 * scale, 28 * scale, 8 * scale);
        ctx.shadowBlur = 0;
      } else if (shape === 'ufo') {
        ctx.beginPath();
        ctx.ellipse(0, -20 * scale, 28 * scale, 12 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = 'rgba(56, 189, 248, 0.7)';
        ctx.beginPath();
        ctx.arc(0, -24 * scale, 14 * scale, Math.PI, 0);
        ctx.fill();
        ctx.stroke();
      } else if (shape === 'dragon') {
        ctx.beginPath();
        ctx.ellipse(0, -28 * scale, 32 * scale, 25 * scale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.moveTo(-12 * scale, -45 * scale);
        ctx.lineTo(-24 * scale, -68 * scale);
        ctx.lineTo(-3 * scale, -50 * scale);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(12 * scale, -45 * scale);
        ctx.lineTo(24 * scale, -68 * scale);
        ctx.lineTo(3 * scale, -50 * scale);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, -18 * scale, 18 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
      animationFrameId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationFrameId);
  }, [enemy]);

  return <canvas ref={canvasRef} width={400} height={250} className="w-full h-[200px] object-contain drop-shadow-2xl" />;
};

export const EnemyEncyclopediaModal: React.FC<EnemyEncyclopediaModalProps> = ({ defeatedEnemies, onClose }) => {
  const [selectedEnemyId, setSelectedEnemyId] = useState<string | null>(null);

  const selectedEnemy = selectedEnemyId ? ENEMIES[selectedEnemyId] : null;
  const isSelectedDefeated = selectedEnemyId ? defeatedEnemies.includes(selectedEnemyId) : false;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-4xl h-[80vh] rounded-3xl bg-slate-900 border border-slate-700 shadow-2xl overflow-hidden text-slate-100 flex flex-col">
        <div className="p-4 bg-slate-800 border-b border-slate-700 flex items-center justify-between shrink-0">
          <h2 className="text-xl font-black text-white">敵図鑑</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white">✕</button>
        </div>
        
        <div className="flex flex-1 overflow-hidden">
          {/* Left Panel: Enemy List */}
          <div className="w-1/3 border-r border-slate-700 bg-slate-800/50 overflow-y-auto p-2">
            <div className="flex flex-col gap-1">
              {Object.values(ENEMIES).map((enemy) => {
                const isDefeated = defeatedEnemies.includes(enemy.id);
                const isSelected = selectedEnemyId === enemy.id;
                
                return (
                  <button
                    key={enemy.id}
                    onClick={() => setSelectedEnemyId(enemy.id)}
                    className={`text-left p-3 rounded-xl transition-all font-bold text-sm border ${
                      isSelected 
                        ? 'bg-rose-500/20 border-rose-500/50 text-white' 
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
                    }`}
                  >
                    {isDefeated ? enemy.name : '？？？'}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Panel: Enemy Details */}
          <div className="w-2/3 flex flex-col bg-slate-900 relative">
            {selectedEnemy ? (
              <>
                {/* Top Half: Visual */}
                <div className="h-[250px] bg-slate-950/50 flex items-center justify-center border-b border-slate-800 relative">
                  {isSelectedDefeated ? (
                    <EnemyCanvas enemy={selectedEnemy} />
                  ) : (
                    <div className="text-6xl text-slate-700 animate-pulse">?</div>
                  )}
                </div>
                
                {/* Bottom Half: Details */}
                <div className="flex-1 p-6 overflow-y-auto">
                  <h3 className={`text-2xl font-black mb-2 ${isSelectedDefeated ? 'text-white' : 'text-slate-500'}`}>
                    {isSelectedDefeated ? selectedEnemy.name : '未遭遇の敵'}
                  </h3>
                  
                  {isSelectedDefeated ? (
                    <div className="space-y-6">
                      <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700">
                        <p className="text-slate-300 leading-relaxed text-sm">
                          {selectedEnemy.description}
                        </p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
                          <div className="text-xs text-slate-500 font-bold mb-1">HP</div>
                          <div className="text-lg text-emerald-400 font-black">{selectedEnemy.hp.toLocaleString()}</div>
                        </div>
                        <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
                          <div className="text-xs text-slate-500 font-bold mb-1">攻撃力</div>
                          <div className="text-lg text-rose-400 font-black">{selectedEnemy.attack.toLocaleString()}</div>
                        </div>
                        <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
                          <div className="text-xs text-slate-500 font-bold mb-1">射程</div>
                          <div className="text-lg text-amber-400 font-black">{selectedEnemy.attackRange}</div>
                        </div>
                        <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800">
                          <div className="text-xs text-slate-500 font-bold mb-1">移動速度</div>
                          <div className="text-lg text-sky-400 font-black">{selectedEnemy.movementSpeed}</div>
                        </div>
                        <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800 col-span-2">
                          <div className="text-xs text-slate-500 font-bold mb-1">特性</div>
                          <div className="text-sm text-purple-300 font-bold">
                            {selectedEnemy.isAreaAttack ? '範囲攻撃 ' : '単体攻撃 '}
                            {selectedEnemy.isKnockbackImmune ? ' / ふっとばし無効' : ''}
                            {selectedEnemy.isBoss ? ' / ボス' : ''}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-slate-500 text-sm">
                      この敵はまだステージで倒していません。遭遇して撃破すると詳細が解放されます。
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
                <div className="text-4xl mb-4">🛡️</div>
                <div className="font-bold">左のリストから敵を選択してください</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
