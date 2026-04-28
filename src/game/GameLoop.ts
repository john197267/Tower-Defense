import { GAME_CONFIG } from './config';
import { useGameStore, type SelectedTowerInfo } from '../store/gameStore';
import { InputHandler } from './InputHandler';
import { gridCenter, gridToPixel, type GridCoord, type PixelCoord } from '../utils/grid';
import {
  CellType,
  createMap,
  isPlaceable,
  type CellTypeValue,
  type GameMap,
} from './map';
import { calculateScore } from './scoring';
import { setIfBetter, getBestScore } from '../utils/highScores';
import { DIFFICULTIES } from './difficulty';
import { getMetaEffect } from './metaProgression';
import { addGems } from '../utils/gems';
import { endlessHpScale } from './endless';
import {
  computeStars,
  setStarsIfBetter,
  getStars,
  setBestWaveIfBetter,
  getBestWave,
} from '../utils/stars';
import { AchievementTracker } from './AchievementTracker';
import {
  AIRSTRIKE_DAMAGE,
  AIRSTRIKE_RADIUS,
  LIFEBOOST_AMOUNT,
  MANA_PENALTY_PER_LEAK,
  MANA_PER_KILL,
  TIME_STOP_DURATION,
  getSkillDef,
  type SkillId,
} from './skills';
import { Enemy } from './entities/Enemy';
import { SpawnManager } from './SpawnManager';
import { type EnemyTypeValue } from './entities/enemyTypes';
import { Tower, MAX_LEVEL } from './entities/Tower';
import { Projectile } from './entities/Projectile';
import {
  TOWER_SPECS,
  type BuffKind,
  type TowerTypeValue,
} from './entities/towerTypes';
import { WaveManager } from './WaveManager';
import { ParticleSystem } from './Particles';
import { sound } from './Sound';
import type { SfxName } from './Sound';

const CELL_FILL: Record<CellTypeValue, string | null> = {
  [CellType.EMPTY]: '#1a3a1a',
  [CellType.PATH]: '#6b4a2b',
  [CellType.START]: '#2a7d4f',
  [CellType.END]: '#a23838',
  [CellType.BLOCKED]: '#3a3a3a',
};

const LEVEL_BUFF_MUL: Record<number, number> = {
  1: 1.0,
  2: 1.5,
  3: 1.5,
};

export class GameLoop {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private input: InputHandler;
  private map: GameMap;
  private spawn: SpawnManager;
  private wave: WaveManager;

  private enemies: Enemy[] = [];
  private towers: Tower[] = [];
  private projectiles: Projectile[] = [];
  private particles = new ParticleSystem();
  private achievements = new AchievementTracker();

  private rafId: number | null = null;
  private lastTime = 0;
  private frames = 0;
  private fpsTimer = 0;

  private prevGameOver = false;
  private prevVictory = false;

  private hoverCell: GridCoord | null = null;
  private hoverPixel: PixelCoord | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context not available');
    this.ctx = ctx;

    this.canvas.width = GAME_CONFIG.canvasWidth;
    this.canvas.height = GAME_CONFIG.canvasHeight;

    const state = useGameStore.getState();
    const mapId = state.currentMapId;
    const diff = DIFFICULTIES[state.currentDifficulty];
    const mode = state.currentMode;
    this.map = createMap(mapId);
    this.spawn = new SpawnManager(this.map.waypoints);
    this.spawn.hpMultiplier = diff.hpMul;
    this.wave = new WaveManager(
      this.spawn,
      {
        onWaveStart: (n) => {
          if (mode === 'endless') {
            this.spawn.hpMultiplier = diff.hpMul * endlessHpScale(n);
          }
          this.achievements.onWaveStart();
          useGameStore.getState().setCurrentWave(n);
          sound.play('waveStart');
        },
        onWaveCleared: (_n, reward) => {
          this.achievements.onWaveCleared();
          useGameStore.getState().addGold(reward);
          sound.play('waveCleared');
        },
        onAllCleared: () => useGameStore.getState().setVictory(true),
      },
      mode
    );

    this.input = new InputHandler(canvas, {
      onCellClick: (grid, pixel) => this.handleClick(grid, pixel),
      onCellHover: (grid, pixel) => {
        this.hoverCell = grid;
        this.hoverPixel = pixel;
      },
    });
  }

  start() {
    this.lastTime = performance.now();
    this.tick(this.lastTime);
  }

  stop() {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.rafId = null;
    this.input.destroy();
  }

  spawnEnemy(type: EnemyTypeValue) {
    this.enemies.push(this.spawn.spawnNow(type));
  }

  // ─────────────────────────────────────────────────────────
  // Input

  private handleClick(grid: GridCoord, _pixel: PixelCoord) {
    const store = useGameStore.getState();
    store.setLastClickedCell(grid);

    if (store.placementType) {
      this.tryPlaceTower(store.placementType, grid);
      return;
    }

    const towerHere = this.towerAt(grid);
    if (towerHere) {
      store.setSelectedTowerId(towerHere.id);
      return;
    }

    if (store.selectedTowerId !== null) store.setSelectedTowerId(null);
  }

  private tryPlaceTower(type: TowerTypeValue, grid: GridCoord) {
    const spec = TOWER_SPECS[type];
    const store = useGameStore.getState();
    const discountPct = getMetaEffect(store.metaUpgrades).discountPct;
    const costMul = 1 - discountPct / 100;
    const adjustedCost = Math.floor(spec.cost * costMul);

    if (!isPlaceable(this.map, grid)) return;
    if (this.towerAt(grid)) return;
    if (store.gold < adjustedCost) return;

    const tower = new Tower(spec, grid, costMul);
    this.towers.push(tower);
    store.addGold(-adjustedCost);
    store.setTowerCount(this.towers.length);
    this.achievements.onTowerPlaced();
    sound.play('place');
    this.particles.ring(tower.position, '#ffffff', tower.size + 14, 0.3, 2);
  }

  private towerAt(grid: GridCoord): Tower | undefined {
    return this.towers.find((t) => t.grid.x === grid.x && t.grid.y === grid.y);
  }

  private processInputRequests() {
    const store = useGameStore.getState();
    if (store.consumeNextWaveRequest()) this.wave.startNextWave();
    if (store.consumeUpgradeRequest()) this.handleUpgradeRequest();
    if (store.consumeSellRequest()) this.handleSellRequest();
    const targetingChange = store.consumeTargetingChange();
    if (targetingChange) {
      const tower = this.towers.find((t) => t.id === targetingChange.id);
      if (tower) tower.setTargetingMode(targetingChange.mode);
    }
    const skillId = store.consumeSkillRequest();
    if (skillId) {
      const stopped = store.isPaused || store.isGameOver || store.isVictory;
      if (!stopped) this.handleSkill(skillId);
    }
  }

  private handleSkill(id: SkillId) {
    const store = useGameStore.getState();
    const def = getSkillDef(id);
    if (store.mana < def.manaCost) return;

    switch (id) {
      case 'timeStop': {
        store.setTimeStopRemaining(TIME_STOP_DURATION);
        const center = {
          x: GAME_CONFIG.canvasWidth / 2,
          y: GAME_CONFIG.canvasHeight / 2,
        };
        this.particles.ring(center, '#80c0ff', 240, 0.6, 4);
        sound.play('shootMagic');
        break;
      }
      case 'airstrike': {
        const center = {
          x: GAME_CONFIG.canvasWidth / 2,
          y: GAME_CONFIG.canvasHeight / 2,
        };
        for (const e of this.enemies) {
          if (e.isDead || e.hasReachedEnd) continue;
          const dx = e.position.x - center.x;
          const dy = e.position.y - center.y;
          if (Math.hypot(dx, dy) <= AIRSTRIKE_RADIUS) {
            e.takeDamage(AIRSTRIKE_DAMAGE, true);
          }
        }
        this.particles.ring(center, '#ff9040', AIRSTRIKE_RADIUS, 0.6, 5);
        this.particles.burst(center, '#ff5050', 32, 220, 5, 0.7);
        sound.play('explosion');
        break;
      }
      case 'lifeBoost': {
        const next = Math.min(store.maxLives, store.lives + LIFEBOOST_AMOUNT);
        store.setLives(next);
        sound.play('upgrade');
        break;
      }
    }

    store.addMana(-def.manaCost);
  }

  private handleUpgradeRequest() {
    const store = useGameStore.getState();
    const id = store.selectedTowerId;
    if (id === null) return;
    const tower = this.towers.find((t) => t.id === id);
    if (!tower || !tower.canUpgrade()) return;
    const cost = tower.upgradeCost();
    if (store.gold < cost) return;
    store.addGold(-cost);
    tower.applyUpgrade(cost);
    sound.play('upgrade');
    this.particles.burst(tower.position, '#ffd060', 14, 100, 2.5, 0.4);
  }

  private handleSellRequest() {
    const store = useGameStore.getState();
    const id = store.selectedTowerId;
    if (id === null) return;
    const idx = this.towers.findIndex((t) => t.id === id);
    if (idx < 0) return;
    const tower = this.towers[idx];
    store.addGold(tower.sellValue());
    this.particles.burst(tower.position, '#c07040', 10, 80, 2.5, 0.4);
    this.towers.splice(idx, 1);
    store.setTowerCount(this.towers.length);
    store.setSelectedTowerId(null);
    sound.play('sell');
  }

  // ─────────────────────────────────────────────────────────
  // Main tick

  private tick = (now: number) => {
    const dtRaw = (now - this.lastTime) / 1000;
    this.lastTime = now;

    const state = useGameStore.getState();
    const stopped = state.isPaused || state.isGameOver || state.isVictory;
    const dt = stopped ? 0 : Math.min(dtRaw, 0.1) * state.gameSpeed;

    this.processInputRequests();
    if (dt > 0) this.update(dt);
    this.syncStore();
    this.render();
    this.updateFps(dtRaw);

    this.rafId = requestAnimationFrame(this.tick);
  };

  private update(dt: number) {
    const store = useGameStore.getState();

    let timeStopRemaining = store.timeStopRemaining;
    if (timeStopRemaining > 0) {
      timeStopRemaining = Math.max(0, timeStopRemaining - dt);
      store.setTimeStopRemaining(timeStopRemaining);
    }
    const enemyDt = timeStopRemaining > 0 ? 0 : dt;

    this.wave.update(enemyDt, this.enemies.length);

    const newcomers = this.spawn.update(enemyDt);
    if (newcomers.length > 0) this.enemies.push(...newcomers);

    for (const e of this.enemies) e.update(enemyDt);

    this.updateBuffs();

    for (const t of this.towers) {
      const fire = t.update(dt, this.enemies);
      if (fire) {
        this.projectiles.push(new Projectile(fire));
        this.particles.muzzleFlash(t.position, t.color, t.facingAngle);
        sound.play(this.shootSfx(t.spec.special, t.type), 50);
      }
    }

    for (const p of this.projectiles) {
      p.update(dt);
      if (p.hit) this.handleProjectileHit(p);
    }
    if (this.projectiles.some((p) => p.done)) {
      this.projectiles = this.projectiles.filter((p) => !p.done);
    }

    this.particles.update(dt);
    this.harvestDeadAndLeaked();
  }

  private shootSfx(special: string, type: string): SfxName {
    if (type === 'sniper') return 'shootSniper';
    if (special === 'pierceArmor') return 'shootMagic';
    if (special === 'slow') return 'shootFrost';
    return 'shoot';
  }

  private recordScore() {
    const store = useGameStore.getState();
    const diff = DIFFICULTIES[store.currentDifficulty];
    const mode = store.currentMode;
    const score = calculateScore(
      {
        currentWave: store.currentWave,
        maxWaves: store.maxWaves,
        lives: store.lives,
        enemiesKilled: store.enemiesKilled,
        enemiesLeaked: store.enemiesLeaked,
        isVictory: store.isVictory,
      },
      diff.scoreMul
    );

    let wasRecord = false;
    let best = 0;
    let stars: 0 | 1 | 2 | 3 = 0;
    let wasNewStars = false;
    let wasNewBestWave = false;
    let bestWave = 0;
    const wavesReached = store.currentWave;

    if (mode === 'campaign') {
      wasRecord = setIfBetter(store.currentMapId, score);
      best = getBestScore(store.currentMapId);
      stars = computeStars(store.lives, store.maxLives, store.isVictory);
      if (stars > 0) {
        wasNewStars = setStarsIfBetter(store.currentMapId, store.currentDifficulty, stars);
      }
      const prevStars = getStars(store.currentMapId, store.currentDifficulty);
      if (stars < prevStars) stars = prevStars;
    } else {
      wasNewBestWave = setBestWaveIfBetter(
        store.currentMapId,
        store.currentDifficulty,
        wavesReached
      );
      bestWave = getBestWave(store.currentMapId, store.currentDifficulty);
    }

    const gemsEarned = Math.floor(score / 100);
    if (gemsEarned > 0) addGems(gemsEarned);

    const unlocks = this.achievements.evaluate({
      isVictory: store.isVictory,
      isGameOver: store.isGameOver,
      difficulty: store.currentDifficulty,
      mode,
      wavesReached,
      livesLost: this.achievements.livesLost,
      towersBuilt: this.achievements.towersBuilt,
      bossSnipeAchieved: this.achievements.bossSnipeAchieved,
      perfectWavesThisRun: this.achievements.perfectWavesThisRun,
    });

    store.setLastResult({
      score,
      wasRecord,
      best,
      gemsEarned,
      stars,
      wasNewStars,
      wavesReached,
      bestWave,
      wasNewBestWave,
      mode,
    });
    store.setRecentUnlocks(unlocks);
    store.refreshGems();
  }

  private syncStore() {
    this.updateBuffs();

    const store = useGameStore.getState();
    if (store.enemyCount !== this.enemies.length) store.setEnemyCount(this.enemies.length);
    if (store.waveState !== this.wave.state) store.setWaveState(this.wave.state);
    const seconds = Math.ceil(this.wave.prepareTimer);
    if (store.prepareSeconds !== seconds) store.setPrepareSeconds(seconds);

    if (store.isGameOver && !this.prevGameOver) {
      sound.play('gameOver');
      this.recordScore();
    }
    if (store.isVictory && !this.prevVictory) {
      sound.play('victory');
      this.recordScore();
    }
    this.prevGameOver = store.isGameOver;
    this.prevVictory = store.isVictory;

    this.syncSelectedTowerInfo();
  }

  private harvestDeadAndLeaked() {
    const store = useGameStore.getState();
    let goldGained = 0;
    let livesLost = 0;
    let killed = 0;
    let leaked = 0;

    const surviving: Enemy[] = [];
    for (const e of this.enemies) {
      if (e.hasReachedEnd) {
        livesLost += e.livesCost;
        leaked++;
        this.particles.burst(e.position, '#ff4040', 10, 60, 2.5, 0.4);
      } else if (e.isDead) {
        goldGained += e.reward;
        killed++;
        const isBoss = e.type === 'boss';
        if (isBoss) {
          const elapsed = performance.now() / 1000 - e.spawnedAt;
          this.achievements.onBossKilled(elapsed);
        }
        this.particles.burst(
          e.position,
          e.color,
          isBoss ? 28 : 12,
          isBoss ? 130 : 90,
          isBoss ? 4 : 3,
          isBoss ? 0.7 : 0.5
        );
        if (isBoss) this.particles.ring(e.position, '#ff5050', 60, 0.6, 4);
        sound.play(isBoss ? 'bossDie' : 'enemyDie', isBoss ? 0 : 70);
      } else {
        surviving.push(e);
      }
    }
    this.enemies = surviving;

    if (goldGained > 0) store.addGold(goldGained);
    if (livesLost > 0) {
      store.damageLives(livesLost);
      this.achievements.onLivesLost(livesLost);
      sound.play('leak');
    }
    const manaDelta = killed * MANA_PER_KILL - leaked * MANA_PENALTY_PER_LEAK;
    if (manaDelta !== 0) store.addMana(manaDelta);
    for (let i = 0; i < killed; i++) store.incrementKilled();
    for (let i = 0; i < leaked; i++) store.incrementLeaked();
  }

  // ─────────────────────────────────────────────────────────
  // Buffs

  private updateBuffs() {
    for (const t of this.towers) t.resetBuffs();

    for (const buff of this.towers) {
      if (!buff.isBuffer) continue;
      const range = buff.effectiveRange;
      const kinds = this.activeBuffKinds(buff);
      const power = LEVEL_BUFF_MUL[buff.level];

      for (const t of this.towers) {
        if (t === buff || t.isBuffer) continue;
        const dx = t.position.x - buff.position.x;
        const dy = t.position.y - buff.position.y;
        if (Math.hypot(dx, dy) > range) continue;

        for (const k of kinds) {
          if (k === 'attackPower' && buff.spec.buffPower) {
            const v = buff.spec.buffPower * power;
            if (v > t.buffPowerBonus) t.buffPowerBonus = v;
          } else if (k === 'attackSpeed' && buff.spec.buffSpeed) {
            const v = buff.spec.buffSpeed * power;
            if (v > t.buffSpeedBonus) t.buffSpeedBonus = v;
          } else if (k === 'range' && buff.spec.buffRange) {
            const v = buff.spec.buffRange * power;
            if (v > t.buffRangeBonus) t.buffRangeBonus = v;
          }
        }
      }
    }
  }

  private activeBuffKinds(buff: Tower): BuffKind[] {
    const kinds: BuffKind[] = [];
    if (buff.spec.buffPrimaryKind) kinds.push(buff.spec.buffPrimaryKind);
    if (buff.level >= 3 && buff.spec.buffSecondaryKind) {
      kinds.push(buff.spec.buffSecondaryKind);
    }
    return kinds;
  }

  // ─────────────────────────────────────────────────────────
  // Projectile hit

  private handleProjectileHit(p: Projectile) {
    const { target, damage, ignoreArmor, splashRadius, splashFalloff, slowAmount, slowDuration, color } =
      p.spec;

    target.takeDamage(damage, ignoreArmor);
    if (slowAmount && slowDuration) target.applySlow(slowAmount, slowDuration);

    if (splashRadius && splashRadius > 0) {
      const falloff = splashFalloff ?? 0.7;
      const splashDmg = damage * falloff;
      for (const e of this.enemies) {
        if (e === target) continue;
        if (e.isDead || e.hasReachedEnd) continue;
        const dx = e.position.x - p.position.x;
        const dy = e.position.y - p.position.y;
        if (Math.hypot(dx, dy) <= splashRadius) {
          e.takeDamage(splashDmg, ignoreArmor);
        }
      }
      this.particles.ring(p.position, '#ff9040', splashRadius, 0.45, 3);
      this.particles.burst(p.position, '#ff9040', 18, 140, 3, 0.5);
      sound.play('explosion', 80);
    } else {
      this.particles.spark(p.position, color ?? '#fff8c0', 5);
      sound.play('hit', 60);
    }
  }

  // ─────────────────────────────────────────────────────────
  // Selected tower info sync

  private syncSelectedTowerInfo() {
    const store = useGameStore.getState();
    const id = store.selectedTowerId;
    if (id === null) {
      if (store.selectedTowerInfo !== null) store.setSelectedTowerInfo(null);
      return;
    }
    const tower = this.towers.find((t) => t.id === id);
    if (!tower) {
      store.setSelectedTowerInfo(null);
      store.setSelectedTowerId(null);
      return;
    }

    const info: SelectedTowerInfo = {
      id: tower.id,
      type: tower.type,
      label: tower.spec.label,
      level: tower.level,
      maxLevel: MAX_LEVEL,
      damage: Math.round(tower.effectiveDamage),
      range: Math.round(tower.effectiveRange),
      attackSpeed: Math.round(tower.effectiveAttackSpeed * 100) / 100,
      upgradeCost: tower.upgradeCost(),
      sellValue: tower.sellValue(),
      isBuffer: tower.isBuffer,
      buffActive:
        tower.buffPowerBonus + tower.buffSpeedBonus + tower.buffRangeBonus > 0,
      description: tower.spec.description,
      targetingMode: tower.targetingMode,
    };

    const old = store.selectedTowerInfo;
    if (!old || !towerInfoEqual(old, info)) store.setSelectedTowerInfo(info);
  }

  // ─────────────────────────────────────────────────────────
  // Render

  private render() {
    const { ctx, canvas } = this;
    ctx.fillStyle = '#0d0d0d';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    this.drawMap();
    this.drawPathOutline();

    if (useGameStore.getState().showGrid) this.drawGrid();

    this.drawBuffAuras();
    this.drawTowers();
    this.drawProjectiles();
    this.drawEnemies();
    this.particles.render(this.ctx);
    this.drawSelectionOrPlacement();
    this.drawTimeStopOverlay();
  }

  private drawTimeStopOverlay() {
    const remaining = useGameStore.getState().timeStopRemaining;
    if (remaining <= 0) return;
    const { ctx, canvas } = this;
    const grad = ctx.createRadialGradient(
      canvas.width / 2,
      canvas.height / 2,
      Math.min(canvas.width, canvas.height) * 0.3,
      canvas.width / 2,
      canvas.height / 2,
      Math.max(canvas.width, canvas.height) * 0.7
    );
    grad.addColorStop(0, 'rgba(128, 192, 255, 0)');
    grad.addColorStop(1, 'rgba(128, 192, 255, 0.32)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = 'rgba(128, 192, 255, 0.95)';
    ctx.font = '600 14px Consolas, "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      `시간 정지 ${remaining.toFixed(1)}s`,
      canvas.width / 2,
      28
    );
    ctx.textAlign = 'start';
  }

  private drawMap() {
    const { ctx } = this;
    const { cellSize } = GAME_CONFIG;

    for (let y = 0; y < this.map.rows; y++) {
      for (let x = 0; x < this.map.cols; x++) {
        const cell = this.map.cells[y][x];
        const fill = CELL_FILL[cell];
        if (!fill) continue;
        ctx.fillStyle = fill;
        ctx.fillRect(x * cellSize, y * cellSize, cellSize, cellSize);
      }
    }
  }

  private drawPathOutline() {
    const { waypoints } = this.map;
    if (waypoints.length < 2) return;

    const { ctx } = this;
    ctx.strokeStyle = 'rgba(255, 220, 120, 0.45)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();

    waypoints.forEach((wp, i) => {
      const p = gridCenter(wp);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();
  }

  private drawGrid() {
    const { ctx } = this;
    const { cellSize, gridCols, gridRows, canvasWidth, canvasHeight } = GAME_CONFIG;

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();

    for (let x = 0; x <= gridCols; x++) {
      const px = x * cellSize + 0.5;
      ctx.moveTo(px, 0);
      ctx.lineTo(px, canvasHeight);
    }
    for (let y = 0; y <= gridRows; y++) {
      const py = y * cellSize + 0.5;
      ctx.moveTo(0, py);
      ctx.lineTo(canvasWidth, py);
    }
    ctx.stroke();
  }

  private drawBuffAuras() {
    const { ctx } = this;
    for (const t of this.towers) {
      if (!t.isBuffer) continue;
      const grad = ctx.createRadialGradient(
        t.position.x,
        t.position.y,
        0,
        t.position.x,
        t.position.y,
        t.effectiveRange
      );
      grad.addColorStop(0, 'rgba(255, 235, 136, 0.18)');
      grad.addColorStop(1, 'rgba(255, 235, 136, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(t.position.x, t.position.y, t.effectiveRange, 0, Math.PI * 2);
      ctx.fill();
    }

    // 버프받는 타워에 빛 표시
    for (const t of this.towers) {
      if (t.isBuffer) continue;
      const total = t.buffPowerBonus + t.buffSpeedBonus + t.buffRangeBonus;
      if (total <= 0) continue;
      const r = t.size + 8;
      const grad = ctx.createRadialGradient(
        t.position.x,
        t.position.y,
        t.size,
        t.position.x,
        t.position.y,
        r
      );
      grad.addColorStop(0, 'rgba(255, 235, 136, 0.55)');
      grad.addColorStop(1, 'rgba(255, 235, 136, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(t.position.x, t.position.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawTowers() {
    for (const t of this.towers) {
      this.drawTowerBody(t);
    }
  }

  private drawTowerBody(t: Tower) {
    const { ctx } = this;
    const p = t.position;

    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(p.x, p.y, t.size + 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = t.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, t.size, 0, Math.PI * 2);
    ctx.fill();

    if (!t.isBuffer) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(t.facingAngle);
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, -2.5, t.size + 6, 5);
      ctx.restore();
    } else {
      ctx.fillStyle = '#5a4520';
      ctx.beginPath();
      ctx.arc(p.x, p.y, t.size * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }

    if (t.level > 1) this.drawLevelPips(t);
  }

  private drawLevelPips(t: Tower) {
    const { ctx } = this;
    const p = t.position;
    const yOff = -t.size - 4;
    const pipR = 2;
    const gap = 5;
    const total = t.level - 1;
    const startX = p.x - ((total - 1) * gap) / 2;

    ctx.fillStyle = '#ffd060';
    for (let i = 0; i < total; i++) {
      ctx.beginPath();
      ctx.arc(startX + i * gap, p.y + yOff, pipR, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawProjectiles() {
    const { ctx } = this;
    for (const p of this.projectiles) {
      const isSplash = !!p.spec.splashRadius;
      ctx.fillStyle = isSplash ? '#ff9040' : p.spec.color ?? '#fff8c0';
      ctx.beginPath();
      ctx.arc(p.position.x, p.position.y, isSplash ? 4 : 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawEnemies() {
    const { ctx } = this;

    for (const e of this.enemies) {
      ctx.fillStyle = e.color;
      ctx.beginPath();
      ctx.arc(e.position.x, e.position.y, e.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      if (e.slowAmount > 0) {
        ctx.strokeStyle = 'rgba(120, 220, 255, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(e.position.x, e.position.y, e.radius + 3, 0, Math.PI * 2);
        ctx.stroke();
      }

      this.drawHealthBar(e);
    }
  }

  private drawHealthBar(e: Enemy) {
    const { ctx } = this;
    const w = Math.max(20, e.radius * 2.4);
    const h = 4;
    const x = e.position.x - w / 2;
    const y = e.position.y - e.radius - 8;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(x - 1, y - 1, w + 2, h + 2);

    ctx.fillStyle = '#552020';
    ctx.fillRect(x, y, w, h);

    const ratio = Math.max(0, e.hp / e.maxHp);
    ctx.fillStyle = ratio > 0.5 ? '#3fbf3f' : ratio > 0.25 ? '#e0c040' : '#e04040';
    ctx.fillRect(x, y, w * ratio, h);
  }

  private drawSelectionOrPlacement() {
    const store = useGameStore.getState();

    if (store.placementType && this.hoverCell) {
      this.drawPlacementPreview(store.placementType, this.hoverCell);
      return;
    }

    if (store.selectedTowerId !== null) {
      const tower = this.towers.find((t) => t.id === store.selectedTowerId);
      if (tower) {
        const stroke = tower.isBuffer
          ? 'rgba(255, 235, 136, 0.85)'
          : 'rgba(180, 200, 255, 0.85)';
        this.drawRangeCircle(tower.position, tower.effectiveRange, stroke);
      }
    }

    if (this.hoverCell) this.drawHover(this.hoverCell);
  }

  private drawPlacementPreview(type: TowerTypeValue, grid: GridCoord) {
    const { ctx } = this;
    const { cellSize } = GAME_CONFIG;
    const spec = TOWER_SPECS[type];
    const store = useGameStore.getState();

    const occupied = !!this.towerAt(grid);
    const placeable = !occupied && isPlaceable(this.map, grid);
    const canAfford = store.gold >= spec.cost;
    const valid = placeable && canAfford;

    const center = gridCenter(grid);
    const cellPx = gridToPixel(grid);

    const fill = valid ? 'rgba(0, 255, 136, 0.15)' : 'rgba(255, 60, 60, 0.18)';
    const stroke = valid ? 'rgba(0, 255, 136, 0.7)' : 'rgba(255, 60, 60, 0.8)';
    ctx.fillStyle = fill;
    ctx.fillRect(cellPx.x, cellPx.y, cellSize, cellSize);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.strokeRect(cellPx.x + 1, cellPx.y + 1, cellSize - 2, cellSize - 2);

    this.drawRangeCircle(
      center,
      spec.range,
      valid ? 'rgba(0,255,136,0.5)' : 'rgba(255,60,60,0.5)'
    );

    ctx.globalAlpha = 0.7;
    const fakeTower = new Tower(spec, grid);
    this.drawTowerBody(fakeTower);
    ctx.globalAlpha = 1;
  }

  private drawRangeCircle(center: PixelCoord, radius: number, stroke: string) {
    const { ctx } = this;
    ctx.beginPath();
    ctx.arc(center.x, center.y, radius, 0, Math.PI * 2);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  private drawHover(grid: GridCoord) {
    const { ctx } = this;
    const { cellSize } = GAME_CONFIG;
    const { x, y } = gridToPixel(grid);

    const overEnemy = this.hoverPixel
      ? this.enemies.some((e) => e.hitTest(this.hoverPixel!))
      : false;
    const overTower = !!this.towerAt(grid);

    const placeable = !overEnemy && !overTower && isPlaceable(this.map, grid);
    const fill = placeable ? 'rgba(0, 255, 136, 0.18)' : 'rgba(255, 60, 60, 0.22)';
    const stroke = placeable ? 'rgba(0, 255, 136, 0.7)' : 'rgba(255, 60, 60, 0.8)';

    ctx.fillStyle = fill;
    ctx.fillRect(x, y, cellSize, cellSize);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, cellSize - 2, cellSize - 2);
  }

  private updateFps(dt: number) {
    this.frames++;
    this.fpsTimer += dt;
    if (this.fpsTimer >= 0.5) {
      const fps = Math.round(this.frames / this.fpsTimer);
      useGameStore.getState().setFps(fps);
      this.frames = 0;
      this.fpsTimer = 0;
    }
  }
}

function towerInfoEqual(a: SelectedTowerInfo, b: SelectedTowerInfo): boolean {
  return (
    a.id === b.id &&
    a.level === b.level &&
    a.damage === b.damage &&
    a.range === b.range &&
    a.attackSpeed === b.attackSpeed &&
    a.upgradeCost === b.upgradeCost &&
    a.sellValue === b.sellValue &&
    a.buffActive === b.buffActive &&
    a.targetingMode === b.targetingMode
  );
}
