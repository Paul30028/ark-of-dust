'use client';

import React, { useEffect, useRef, useState } from 'react';
import { HISTORICAL_TIMELINE, HistoricalMilestone } from '@/game/data/historicalNodes';
import { soundEngine } from '@/game/core/AudioSynthesizer';
import { Flame, Users, Wheat, Compass, RotateCcw, Volume2, Sparkles } from 'lucide-react';

interface Follower {
  offsetX: number;
  offsetY: number;
  phase: number;
}

interface SandParticle {
  x: number;
  y: number;
  speed: number;
  size: number;
  alpha: number;
}

interface Hazard {
  id: number;
  type: 'FIERY_SERPENT' | 'QUICKSAND';
  x: number;
  y: number;
  baseY: number;
  phase: number;
  radius: number;
  hitCooldown: number;
}

interface Debris {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

const MAX_DISTANCE = 4500;

export default function ImmersiveCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [hud, setHud] = useState({
    distance: 0,
    era: '创世星辰',
    people: 65,
    food: 85,
    faith: 80,
    seals: [] as string[],
    activeEvent: null as HistoricalMilestone | null,
    siegeProgress: 0,
    jerichoResonance: 0,
    isHoldingStaff: false,
    gameOver: null as { victory: boolean; title: string; desc: string } | null,
  });

  const worldRef = useRef({
    distance: 0,
    baseSpeed: 105,
    pillarY: 300,
    targetY: 300,
    lastPillarY: 300,
    people: 65,
    food: 85,
    faith: 80,
    era: '创世星辰',
    seals: [] as string[],
    triggeredDistances: new Set<number>(),
    activeEvent: null as HistoricalMilestone | null,
    siegeProgress: 0,
    jerichoResonance: 0,
    isHoldingStaff: false,
    shakeIntensity: 0,
    flashAlpha: 0,
    gameOver: null as { victory: boolean; title: string; desc: string } | null,
    followers: Array.from({ length: 50 }, (_, i) => ({
      offsetX: -28 - (i % 10) * 13 - Math.random() * 10,
      offsetY: ((i % 5) - 2) * 15 + (Math.random() - 0.5) * 10,
      phase: Math.random() * Math.PI * 2,
    })) as Follower[],
    particles: Array.from({ length: 95 }, () => ({
      x: Math.random() * 1500,
      y: Math.random() * 900,
      speed: 140 + Math.random() * 220,
      size: 1 + Math.random() * 2.2,
      alpha: 0.15 + Math.random() * 0.45,
    })) as SandParticle[],
    mannaOrbs: [] as { x: number; y: number; collected: boolean }[],
    hazards: [] as Hazard[],
    debris: [] as Debris[],
    nextHazardId: 1,
  });

  const resetWorld = () => {
    soundEngine.playShofar();
    worldRef.current = {
      ...worldRef.current,
      distance: 0,
      people: 65,
      food: 85,
      faith: 80,
      era: '创世星辰',
      seals: [],
      triggeredDistances: new Set<number>(),
      activeEvent: null,
      siegeProgress: 0,
      jerichoResonance: 0,
      isHoldingStaff: false,
      shakeIntensity: 0,
      flashAlpha: 0.6,
      gameOver: null,
      mannaOrbs: [],
      hazards: [],
      debris: [],
    };
    setHud({
      distance: 0,
      era: '创世星辰',
      people: 65,
      food: 85,
      faith: 80,
      seals: [],
      activeEvent: null,
      siegeProgress: 0,
      jerichoResonance: 0,
      isHoldingStaff: false,
      gameOver: null,
    });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      if (worldRef.current.distance === 0) {
        worldRef.current.pillarY = canvas.height / 2;
        worldRef.current.targetY = canvas.height / 2;
        worldRef.current.lastPillarY = canvas.height / 2;
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    const onPointerMove = (e: PointerEvent) => {
      worldRef.current.targetY = e.clientY;
    };
    const onPointerDown = () => {
      worldRef.current.isHoldingStaff = true;
    };
    const onPointerUp = () => {
      worldRef.current.isHoldingStaff = false;
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') worldRef.current.isHoldingStaff = true;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') worldRef.current.targetY -= 55;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') worldRef.current.targetY += 55;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') worldRef.current.isHoldingStaff = false;
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let lastTime = performance.now();
    let hudSyncTimer = 0;
    let animationId: number;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const w = worldRef.current;
      const width = canvas.width;
      const height = canvas.height;
      const playerX = width * 0.28;

      if (!w.gameOver) {
        w.targetY = Math.max(90, Math.min(height - 90, w.targetY));
        w.lastPillarY = w.pillarY;
        w.pillarY += (w.targetY - w.pillarY) * Math.min(1, dt * 7.5);
        const verticalTravel = Math.abs(w.pillarY - w.lastPillarY);

        // 检查是否进入新的历史节点
        const upcoming = HISTORICAL_TIMELINE.find(
          (m) => !w.triggeredDistances.has(m.distance) && w.distance >= m.distance
        );
        if (upcoming && !w.activeEvent) {
          w.activeEvent = upcoming;
          w.era = upcoming.era;
          w.siegeProgress = 0;
          w.jerichoResonance = 0;
          w.hazards = []; // 进入历史节点清空杂兵障碍，专注事件
          if (upcoming.type === 'HOLD_STAFF_SIEGE' || upcoming.type === 'JERICHO_ORBIT') {
            soundEngine.playWarDrum();
            w.shakeIntensity = 8;
          } else {
            soundEngine.playShofar();
          }
        }

        // 计算流沙减速影响
        let currentSpeed = w.baseSpeed;
        w.hazards.forEach((h) => {
          if (h.type === 'QUICKSAND' && Math.hypot(h.x - playerX, h.y - w.pillarY) < h.radius) {
            currentSpeed *= 0.45;
            w.food = Math.max(0, w.food - dt * 2.5);
          }
        });

        if (!w.activeEvent) {
          w.distance += currentSpeed * dt;
          w.food = Math.max(0, w.food - dt * 1.4);

          // 生成“晨露吗哪”补给光球
          if (Math.random() < dt * 1.45) {
            w.mannaOrbs.push({
              x: width + 40,
              y: 110 + Math.random() * (height - 220),
              collected: false,
            });
          }

          // 生成地形危险源（出埃及后出现流沙，旷野试炼出现火蛇）
          if (w.distance > 600 && Math.random() < dt * 0.85) {
            const isSerpent = w.distance > 1300 && Math.random() > 0.45;
            const spawnY = 120 + Math.random() * (height - 240);
            w.hazards.push({
              id: w.nextHazardId++,
              type: isSerpent ? 'FIERY_SERPENT' : 'QUICKSAND',
              x: width + 80,
              y: spawnY,
              baseY: spawnY,
              phase: Math.random() * Math.PI * 2,
              radius: isSerpent ? 22 : 58,
              hitCooldown: 0,
            });
          }

          if (w.distance >= MAX_DISTANCE) {
            soundEngine.playShofar();
            w.flashAlpha = 0.95;
            w.gameOver = {
              victory: true,
              title: '应许达成 · 永恒星辰之约',
              desc: `历经三千年风沙与试炼，你带领 ${Math.round(w.people)} 名立约之民穿越了红海、旷野、耶利哥高墙与王权更迭，最终登上锡安圣山。`,
            };
          }
        } else if (w.activeEvent.type === 'SPLIT_PATH' && w.activeEvent.branches) {
          w.distance += w.baseSpeed * 0.45 * dt;
          const gateDistance = w.activeEvent.distance + 135;
          if (w.distance >= gateDistance) {
            const chosenBranch =
              w.pillarY < height / 2 ? w.activeEvent.branches[0] : w.activeEvent.branches[1];
            w.faith = Math.max(5, Math.min(100, w.faith + chosenBranch.faithDelta));
            w.people = Math.max(0, w.people + chosenBranch.peopleDelta);
            w.food = Math.max(0, Math.min(100, w.food + chosenBranch.foodDelta));
            w.seals.push(chosenBranch.eraTag);
            w.triggeredDistances.add(w.activeEvent.distance);
            w.activeEvent = null;
            w.flashAlpha = 0.45;
            soundEngine.playShofar();
          }
        } else if (w.activeEvent.type === 'HOLD_STAFF_SIEGE') {
          if (w.isHoldingStaff && w.faith > 2) {
            w.siegeProgress += dt * 35;
            w.faith = Math.max(0, w.faith - dt * 7.5);
            w.shakeIntensity = 3;
            if (Math.random() < dt * 6) {
              soundEngine.playMiraclePulse(0.8 + w.siegeProgress / 150);
            }
          } else {
            w.siegeProgress = Math.max(0, w.siegeProgress - dt * 20);
            w.people = Math.max(0, w.people - dt * 3.0);
          }

          if (w.siegeProgress >= 100) {
            w.triggeredDistances.add(w.activeEvent.distance);
            w.seals.push(w.activeEvent.distance < 1500 ? '红海劈波者' : '举杖得胜者');
            w.activeEvent = null;
            w.flashAlpha = 0.85;
            w.shakeIntensity = 12;
            soundEngine.playShofar();
          }
        } else if (w.activeEvent.type === 'JERICHO_ORBIT') {
          // 耶利哥城墙机制：上下绕行积蓄共鸣，满 100% 后按住左键/空格震塌城墙！
          if (w.jerichoResonance < 100) {
            w.jerichoResonance = Math.min(100, w.jerichoResonance + verticalTravel * 0.14);
            if (verticalTravel > 3 && Math.random() < dt * 4) {
              soundEngine.playMiraclePulse(0.6 + w.jerichoResonance / 120);
            }
          } else if (w.isHoldingStaff) {
            // 城墙轰然倒塌，生成漫天巨石碎片！
            const wallX = width * 0.68;
            for (let i = 0; i < 65; i++) {
              w.debris.push({
                x: wallX + (Math.random() - 0.5) * 40,
                y: Math.random() * height,
                vx: (Math.random() - 0.3) * 380,
                vy: (Math.random() - 0.5) * 320,
                size: 6 + Math.random() * 14,
                alpha: 1,
              });
            }
            w.triggeredDistances.add(w.activeEvent.distance);
            w.seals.push('耶利哥号角手');
            w.activeEvent = null;
            w.flashAlpha = 0.95;
            w.shakeIntensity = 22;
            soundEngine.playShofar();
          }
        }

        // 更新障碍物位置与碰撞检测
        w.hazards.forEach((h) => {
          h.x -= currentSpeed * (h.type === 'FIERY_SERPENT' ? 1.35 : 1.0) * dt;
          h.hitCooldown = Math.max(0, h.hitCooldown - dt);
          if (h.type === 'FIERY_SERPENT') {
            h.y = h.baseY + Math.sin(now * 0.008 + h.phase) * 38;
            const dist = Math.hypot(h.x - playerX, h.y - w.pillarY);
            // 若玩家已有 2 个以上圣物印记，守护星辰会自动击退火蛇！
            if (dist < 42 && h.hitCooldown <= 0) {
              if (w.seals.length >= 2) {
                h.x = -100; // 被守护星辰净化
                soundEngine.playMiraclePulse(1.6);
              } else {
                h.hitCooldown = 1.2;
                w.people = Math.max(0, w.people - 4);
                w.shakeIntensity = 9;
                soundEngine.playWarDrum();
              }
            }
          }
        });
        w.hazards = w.hazards.filter((h) => h.x > -120);

        // 更新崩塌碎石
        w.debris.forEach((d) => {
          d.x += d.vx * dt;
          d.y += d.vy * dt;
          d.alpha -= dt * 0.7;
        });
        w.debris = w.debris.filter((d) => d.alpha > 0);

        // 更新并拾取吗哪光球
        w.mannaOrbs.forEach((orb) => {
          orb.x -= (w.activeEvent ? w.baseSpeed * 0.45 : currentSpeed) * dt;
          const distToPillar = Math.hypot(orb.x - playerX, orb.y - w.pillarY);
          if (!orb.collected && distToPillar < 65) {
            orb.collected = true;
            w.food = Math.min(100, w.food + 12);
            w.faith = Math.min(100, w.faith + 5);
            soundEngine.playMiraclePulse(1.4);
          }
        });
        w.mannaOrbs = w.mannaOrbs.filter((o) => !o.collected && o.x > -50);

        if (w.food <= 0) {
          w.people = Math.max(0, w.people - dt * 3.5);
        }
        if (w.people <= 0) {
          soundEngine.playWarDrum();
          w.gameOver = {
            victory: false,
            title: '立约中断 · 旷野迷失',
            desc: '在漫长的历史风沙中，最后一批跟随火柱的族人倒下了。应许之地仍在远方等待下一代开启者。',
          };
        }
      }

      w.shakeIntensity *= 0.9;
      w.flashAlpha = Math.max(0, w.flashAlpha - dt * 1.5);

      // ================= 渲染层 =================
      ctx.save();
      if (w.shakeIntensity > 0.2) {
        ctx.translate(
          (Math.random() - 0.5) * w.shakeIntensity,
          (Math.random() - 0.5) * w.shakeIntensity
        );
      }

      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      if (w.era === '创世星辰') {
        bgGrad.addColorStop(0, '#0c0a09');
        bgGrad.addColorStop(1, '#1c1917');
      } else if (w.era === '出埃及记') {
        bgGrad.addColorStop(0, '#090d16');
        bgGrad.addColorStop(1, '#1e1b18');
      } else if (w.era === '旷野试炼') {
        bgGrad.addColorStop(0, '#18110b');
        bgGrad.addColorStop(1, '#291d12');
      } else {
        bgGrad.addColorStop(0, '#17120c');
        bgGrad.addColorStop(1, '#2c1e12');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // 古地图经纬网格与沙丘等高线
      ctx.strokeStyle = 'rgba(217, 119, 6, 0.08)';
      ctx.lineWidth = 1;
      const gridOffset = -(w.distance % 120);
      for (let x = gridOffset; x < width; x += 120) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let row = 1; row <= 5; row++) {
        const baseY = (height / 6) * row;
        ctx.beginPath();
        for (let x = 0; x <= width; x += 30) {
          const waveY =
            baseY +
            Math.sin((x + w.distance * 0.8 + row * 100) * 0.008) * 18 +
            Math.cos((x - w.distance * 0.3) * 0.015) * 8;
          if (x === 0) ctx.moveTo(x, waveY);
          else ctx.lineTo(x, waveY);
        }
        ctx.stroke();
      }

      // 流动沙尘粒子
      w.particles.forEach((p) => {
        p.x -= p.speed * dt;
        if (p.x < 0) {
          p.x = width;
          p.y = Math.random() * height;
        }
        ctx.fillStyle = `rgba(245, 158, 11, ${p.alpha})`;
        ctx.fillRect(p.x, p.y, p.size * 2.5, p.size * 0.7);
      });

      // 渲染流沙漩涡与旷野火蛇
      w.hazards.forEach((h) => {
        if (h.type === 'QUICKSAND') {
          const sandGrad = ctx.createRadialGradient(h.x, h.y, 6, h.x, h.y, h.radius);
          sandGrad.addColorStop(0, 'rgba(120, 53, 15, 0.75)');
          sandGrad.addColorStop(0.7, 'rgba(146, 64, 14, 0.3)');
          sandGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = sandGrad;
          ctx.beginPath();
          ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = 'rgba(217, 119, 6, 0.35)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(h.x, h.y, h.radius * (0.4 + 0.3 * Math.sin(now * 0.005)), 0, Math.PI * 2);
          ctx.stroke();
        } else {
          // 赤红火蛇轨迹
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.9)';
          ctx.lineWidth = 4;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const sx = h.x + i * 9;
            const sy = h.y + Math.sin(now * 0.015 + i * 0.9) * 8;
            if (i === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
          ctx.stroke();
        }
      });

      // 晨露吗哪光球
      w.mannaOrbs.forEach((orb) => {
        const glow = ctx.createRadialGradient(orb.x, orb.y, 2, orb.x, orb.y, 22);
        glow.addColorStop(0, 'rgba(125, 211, 252, 0.95)');
        glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, 22, 0, Math.PI * 2);
        ctx.fill();
      });

      // 空间分岔抉择门
      if (w.activeEvent?.type === 'SPLIT_PATH' && w.activeEvent.branches) {
        const gateX = playerX + Math.max(60, (w.activeEvent.distance + 135 - w.distance) * 3.2);
        const isNorthSelected = w.pillarY < height / 2;

        ctx.setLineDash([8, 8]);
        ctx.strokeStyle = 'rgba(255,255,255,0.15)';
        ctx.beginPath();
        ctx.moveTo(playerX, height / 2);
        ctx.lineTo(width, height / 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = isNorthSelected ? 'rgba(245, 158, 11, 0.16)' : 'rgba(28, 25, 23, 0.4)';
        ctx.fillRect(gateX, 70, width - gateX, height / 2 - 75);
        ctx.strokeStyle = isNorthSelected ? '#f59e0b' : '#44403c';
        ctx.lineWidth = isNorthSelected ? 3 : 1;
        ctx.strokeRect(gateX, 70, width - gateX, height / 2 - 75);

        ctx.fillStyle = !isNorthSelected ? 'rgba(245, 158, 11, 0.16)' : 'rgba(28, 25, 23, 0.4)';
        ctx.fillRect(gateX, height / 2 + 5, width - gateX, height / 2 - 75);
        ctx.strokeStyle = !isNorthSelected ? '#f59e0b' : '#44403c';
        ctx.lineWidth = !isNorthSelected ? 3 : 1;
        ctx.strokeRect(gateX, height / 2 + 5, width - gateX, height / 2 - 75);

        ctx.font = 'bold 18px serif';
        ctx.fillStyle = isNorthSelected ? '#fcd34d' : '#a8a29e';
        ctx.fillText(w.activeEvent.branches[0].label, gateX + 24, height * 0.28);
        ctx.font = '13px serif';
        ctx.fillText(w.activeEvent.branches[0].subtext, gateX + 24, height * 0.28 + 26);

        ctx.font = 'bold 18px serif';
        ctx.fillStyle = !isNorthSelected ? '#fcd34d' : '#a8a29e';
        ctx.fillText(w.activeEvent.branches[1].label, gateX + 24, height * 0.72);
        ctx.font = '13px serif';
        ctx.fillText(w.activeEvent.branches[1].subtext, gateX + 24, height * 0.72 + 26);
      }

      // 长按举杖神迹对抗
      if (w.activeEvent?.type === 'HOLD_STAFF_SIEGE') {
        const wallX = playerX + 160 + (w.siegeProgress / 100) * (width * 0.45);
        const wallGrad = ctx.createLinearGradient(wallX - 40, 0, wallX + 80, 0);
        wallGrad.addColorStop(0, 'rgba(239, 68, 68, 0)');
        wallGrad.addColorStop(0.5, 'rgba(220, 38, 38, 0.45)');
        wallGrad.addColorStop(1, 'rgba(127, 29, 29, 0.85)');
        ctx.fillStyle = wallGrad;
        ctx.fillRect(wallX - 40, 0, width - wallX + 40, height);

        if (w.isHoldingStaff) {
          ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(playerX, w.pillarY);
          ctx.lineTo(wallX, w.pillarY - 40);
          ctx.moveTo(playerX, w.pillarY);
          ctx.lineTo(wallX, w.pillarY + 40);
          ctx.stroke();
        }
      }

      // 耶利哥巨石城墙 Boss 渲染
      if (w.activeEvent?.type === 'JERICHO_ORBIT') {
        const wallX = width * 0.68;
        ctx.fillStyle = '#292524';
        ctx.fillRect(wallX, 0, 56, height);
        ctx.strokeStyle = w.jerichoResonance >= 100 ? '#fbbf24' : '#78716c';
        ctx.lineWidth = w.jerichoResonance >= 100 ? 4 : 2;
        ctx.strokeRect(wallX, 0, 56, height);

        // 城墙石砖纹理
        for (let by = 0; by < height; by += 40) {
          ctx.beginPath();
          ctx.moveTo(wallX, by);
          ctx.lineTo(wallX + 56, by);
          ctx.stroke();
        }
      }

      // 渲染崩塌巨石碎片
      w.debris.forEach((d) => {
        ctx.fillStyle = `rgba(168, 162, 158, ${d.alpha})`;
        ctx.fillRect(d.x, d.y, d.size, d.size * 0.7);
      });

      // 绘制跟随着火柱迁徙的希伯来族人光点阵列
      const visibleCount = Math.ceil((w.people / 100) * w.followers.length);
      for (let i = 0; i < visibleCount; i++) {
        const f = w.followers[i];
        const fx = playerX + f.offsetX + Math.sin(now * 0.004 + f.phase) * 4;
        const fy = w.pillarY + f.offsetY + Math.cos(now * 0.005 + f.phase) * 3;
        ctx.fillStyle = 'rgba(254, 243, 199, 0.85)';
        ctx.beginPath();
        ctx.arc(fx, fy, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // 绘制已获得印记化作的“环绕守护星辰”
      w.seals.forEach((_, idx) => {
        const angle = now * 0.003 + (idx * Math.PI * 2) / w.seals.length;
        const sx = playerX + Math.cos(angle) * 46;
        const sy = w.pillarY + Math.sin(angle) * 46;
        ctx.fillStyle = '#fcd34d';
        ctx.beginPath();
        ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
        ctx.fill();
      });

      // 核心主角：【云柱与火柱】
      const lightRadius = 60 + w.faith * 1.4 + (w.isHoldingStaff ? 45 : 0) + Math.sin(now * 0.006) * 8;
      const fireGrad = ctx.createRadialGradient(playerX, w.pillarY, 4, playerX, w.pillarY, lightRadius);
      fireGrad.addColorStop(0, 'rgba(255, 251, 235, 1)');
      fireGrad.addColorStop(0.25, 'rgba(245, 158, 11, 0.7)');
      fireGrad.addColorStop(0.65, 'rgba(180, 83, 9, 0.2)');
      fireGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = fireGrad;
      ctx.beginPath();
      ctx.arc(playerX, w.pillarY, lightRadius, 0, Math.PI * 2);
      ctx.fill();

      if (w.flashAlpha > 0) {
        ctx.fillStyle = `rgba(254, 243, 199, ${w.flashAlpha})`;
        ctx.fillRect(0, 0, width, height);
      }

      ctx.restore();

      hudSyncTimer += dt;
      if (hudSyncTimer >= 0.1) {
        hudSyncTimer = 0;
        setHud({
          distance: Math.floor(w.distance),
          era: w.era,
          people: Math.ceil(w.people),
          food: Math.ceil(w.food),
          faith: Math.ceil(w.faith),
          seals: [...w.seals],
          activeEvent: w.activeEvent,
          siegeProgress: Math.min(100, Math.floor(w.siegeProgress)),
          jerichoResonance: Math.min(100, Math.floor(w.jerichoResonance)),
          isHoldingStaff: w.isHoldingStaff,
          gameOver: w.gameOver,
        });
      }

      animationId = requestAnimationFrame(loop);
    };

    animationId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-stone-950 select-none font-serif">
      <canvas ref={canvasRef} className="block w-full h-full cursor-crosshair" />

      <header className="absolute top-5 left-1/2 -translate-x-1/2 w-full max-w-3xl px-4 pointer-events-none">
        <div className="bg-stone-950/75 backdrop-blur-md border border-amber-900/40 rounded-full px-6 py-3 flex items-center justify-between shadow-2xl">
          <div className="flex items-center gap-2.5">
            <Compass className="w-5 h-5 text-amber-400 animate-spin" style={{ animationDuration: '18s' }} />
            <div>
              <div className="text-xs text-amber-400 font-bold tracking-widest">{hud.era}</div>
              <div className="text-[11px] text-stone-400">行进：{hud.distance} / {MAX_DISTANCE} 里</div>
            </div>
          </div>

          <div className="flex items-center gap-6 text-sm">
            <div className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-emerald-400" />
              <span className="text-stone-400 text-xs">族人</span>
              <span className={`font-bold ${hud.people <= 15 ? 'text-red-400' : 'text-stone-100'}`}>{hud.people}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Wheat className="w-4 h-4 text-amber-500" />
              <span className="text-stone-400 text-xs">粮草</span>
              <span className={`font-bold ${hud.food <= 15 ? 'text-red-400' : 'text-stone-100'}`}>{hud.food}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-orange-400" />
              <span className="text-stone-400 text-xs">信力</span>
              <span className={`font-bold ${hud.faith <= 15 ? 'text-red-400' : 'text-orange-300'}`}>{hud.faith}</span>
            </div>
          </div>
        </div>
      </header>

      {hud.activeEvent && !hud.gameOver && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 w-full max-w-xl px-4 pointer-events-none text-center space-y-2">
          <div className="inline-block px-4 py-1 rounded-full bg-amber-950/80 border border-amber-500/50 text-amber-300 text-xs tracking-widest">
            历史节点遭遇
          </div>
          <h2 className="text-2xl font-bold text-stone-100 drop-shadow-lg">{hud.activeEvent.title}</h2>
          <p className="text-sm text-amber-200/90 drop-shadow">{hud.activeEvent.subtitle}</p>

          {hud.activeEvent.type === 'HOLD_STAFF_SIEGE' && (
            <div className="pt-2 max-w-md mx-auto space-y-1.5">
              <div className="flex justify-between text-xs text-amber-300">
                <span>神迹突破进度（{hud.isHoldingStaff ? '正在高举木杖！' : '按住鼠标左键或空格！'}）</span>
                <span>{hud.siegeProgress}%</span>
              </div>
              <div className="w-full h-3 bg-stone-900/90 border border-amber-500/50 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-600 to-yellow-300 transition-all duration-75"
                  style={{ width: `${hud.siegeProgress}%` }}
                />
              </div>
            </div>
          )}

          {hud.activeEvent.type === 'JERICHO_ORBIT' && (
            <div className="pt-2 max-w-md mx-auto space-y-1.5">
              <div className="flex justify-between text-xs text-amber-300">
                <span>
                  {hud.jerichoResonance < 100
                    ? '上下移动火柱绕城行军积蓄共鸣...'
                    : '共鸣已满！立刻【按住鼠标左键 / 空格】吹响号角震碎城墙！'}
                </span>
                <span>{hud.jerichoResonance}%</span>
              </div>
              <div className="w-full h-3 bg-stone-900/90 border border-amber-500/50 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-sky-500 to-amber-300 transition-all duration-75"
                  style={{ width: `${hud.jerichoResonance}%` }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      <footer className="absolute bottom-5 left-1/2 -translate-x-1/2 w-full max-w-3xl px-4 flex items-center justify-between pointer-events-none text-xs text-stone-400">
        <div className="flex items-center gap-2 bg-stone-950/70 px-3.5 py-1.5 rounded-full border border-stone-800">
          <Volume2 className="w-3.5 h-3.5 text-amber-400" />
          <span>移动火柱拾取蓝光 · 躲避流沙与赤红火蛇 · 集齐两枚印记可自动净化火蛇</span>
        </div>

        {hud.seals.length > 0 && (
          <div className="flex items-center gap-1.5">
            {hud.seals.map((seal, i) => (
              <span
                key={i}
                className="px-2.5 py-1 rounded-full bg-amber-950/80 border border-amber-600/50 text-amber-300 flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3" /> {seal}
              </span>
            ))}
          </div>
        )}
      </footer>

      {hud.gameOver && (
        <div className="absolute inset-0 bg-stone-950/80 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="max-w-lg w-full border border-amber-700/60 bg-stone-900/95 p-8 rounded-2xl text-center space-y-6 shadow-2xl">
            <h2 className={`text-2xl font-bold ${hud.gameOver.victory ? 'text-amber-400' : 'text-red-400'}`}>
              {hud.gameOver.title}
            </h2>
            <p className="text-stone-300 text-sm leading-relaxed">{hud.gameOver.desc}</p>

            {hud.seals.length > 0 && (
              <div className="pt-3 border-t border-stone-800">
                <p className="text-xs text-stone-500 mb-2.5">本趟历史穿梭刻下的印记：</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {hud.seals.map((s, idx) => (
                    <span key={idx} className="px-3 py-1 text-xs bg-amber-950/70 border border-amber-700/50 text-amber-200 rounded-full">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={resetWorld}
              className="inline-flex items-center gap-2 px-6 py-3 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-sm rounded-full shadow-lg transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> 重新开启历史穿梭
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
