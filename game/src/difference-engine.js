// Pure headless game state machine for The Twin Atlas.
// Handles room sessions, hit detection, Echo Lens clue chaining, combo scoring,
// hint quadrant pulses, timer rules, star rating, and localStorage campaign persistence.

import { ROOMS, getRoomById, PANEL_W, PANEL_H } from './room-catalog.js';

export const STORAGE_KEY = 'twin-atlas-campaign-v1';
export const ECHO_BONUS_SECONDS = 5;
export const WRONG_PENALTY_SECONDS = 3;
export const HINTS_PER_ROOM = 3;
export const QUADRANT_COMBO_THRESHOLD = 3;

export function createDefaultCampaign() {
  return {
    unlockedIndex: 0,
    rooms: Object.fromEntries(
      ROOMS.map((r) => [r.id, { stars: 0, bestScore: 0, bestFound: 0, completed: false }])
    ),
  };
}

export function loadCampaign(storage) {
  const base = createDefaultCampaign();
  if (!storage) return base;
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    if (typeof parsed.unlockedIndex === 'number') {
      base.unlockedIndex = Math.max(0, Math.min(ROOMS.length - 1, Math.floor(parsed.unlockedIndex)));
    }
    if (parsed.rooms && typeof parsed.rooms === 'object') {
      for (const r of ROOMS) {
        const saved = parsed.rooms[r.id];
        if (saved && typeof saved === 'object') {
          base.rooms[r.id] = {
            stars: Math.max(0, Math.min(3, Number(saved.stars) || 0)),
            bestScore: Math.max(0, Number(saved.bestScore) || 0),
            bestFound: Math.max(0, Math.min(r.differences.length, Number(saved.bestFound) || 0)),
            completed: Boolean(saved.completed),
          };
        }
      }
    }
  } catch {
    // Corrupted storage falls back safely to defaults.
  }
  return base;
}

export function saveCampaign(storage, campaign) {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(campaign));
  } catch {
    // Ignore storage quota errors in private contexts.
  }
}

export function computeStars(foundCount, totalCount, mistakes, timeLeft) {
  if (foundCount < totalCount) return 0;
  if (mistakes <= 1 && timeLeft >= 45) return 3;
  if (mistakes <= 3 && timeLeft >= 15) return 2;
  return 1;
}

export function createRoomSession(roomId, seed = 7) {
  const room = getRoomById(roomId);
  return {
    roomId: room.id,
    room,
    seed: Number(seed) || 7,
    status: 'playing', // 'playing' | 'paused' | 'complete' | 'timeout'
    timeLimit: room.timeLimit,
    timeLeft: room.timeLimit,
    elapsed: 0,
    score: 0,
    combo: 0,
    maxCombo: 0,
    mistakes: 0,
    hintsLeft: HINTS_PER_ROOM,
    foundIds: [],
    foundOrder: [],
    echo: {
      charge: 0, // 0..3
      active: false,
      lastFoundId: null,
      lastFoundPanel: 'left',
      targetDiffId: room.differences[0]?.id ?? null,
      targetType: null,
      targetQuadrant: null,
      quadrantUnlocked: false,
      ringProgress: 0, // 0..1 visual animation timer
      arcAlpha: 0,
    },
    hintPulse: {
      active: false,
      quadrant: null,
      timer: 0,
    },
    feedbacks: [], // floating texts & wrong click ripples
    starsEarned: 0,
  };
}

export function getUnfoundDifferences(session) {
  const foundSet = new Set(session.foundIds);
  return session.room.differences.filter((d) => !foundSet.has(d.id));
}

export function distSq(ax, ay, bx, by) {
  const dx = ax - bx;
  const dy = ay - by;
  return dx * dx + dy * dy;
}

export function hitTestDifference(diff, x, y) {
  const r2 = diff.radius * diff.radius;
  if (distSq(x, y, diff.x, diff.y) <= r2) return true;
  if (diff.type === 'moved' && typeof diff.x2 === 'number' && typeof diff.y2 === 'number') {
    if (distSq(x, y, diff.x2, diff.y2) <= r2) return true;
  }
  return false;
}

/**
 * Process a click/mark at (x, y) inside panel coordinate space (0..600, 0..550).
 * panel is 'left' or 'right'.
 */
export function markAt(session, x, y, panel = 'left', campaign = null, storage = null) {
  if (session.status !== 'playing') {
    return { outcome: 'ignored', reason: session.status };
  }
  if (x < 0 || x > PANEL_W || y < 0 || y > PANEL_H) {
    return { outcome: 'ignored', reason: 'out_of_bounds' };
  }

  const foundSet = new Set(session.foundIds);

  // Check unfound differences first (nearest hit wins if ever close).
  let hit = null;
  let bestD2 = Infinity;
  for (const d of session.room.differences) {
    if (foundSet.has(d.id)) continue;
    if (hitTestDifference(d, x, y)) {
      const d1 = distSq(x, y, d.x, d.y);
      const d2 = d.type === 'moved' && typeof d.x2 === 'number' ? distSq(x, y, d.x2, d.y2) : Infinity;
      const m = Math.min(d1, d2);
      if (m < bestD2) {
        bestD2 = m;
        hit = d;
      }
    }
  }

  if (hit) {
    session.foundIds.push(hit.id);
    session.foundOrder.push({ id: hit.id, index: session.foundIds.length, panel });
    session.combo += 1;
    if (session.combo > session.maxCombo) session.maxCombo = session.combo;

    const gainedScore = 200 + session.combo * 75 + Math.floor(session.timeLeft * 2);
    session.score += gainedScore;
    session.timeLeft = Math.min(session.timeLimit + 35, session.timeLeft + ECHO_BONUS_SECONDS);

    // Clear hint pulse if the hinted quadrant was just solved
    if (session.hintPulse.active && session.hintPulse.quadrant === hit.quadrant) {
      session.hintPulse.active = false;
      session.hintPulse.timer = 0;
    }

    const remaining = getUnfoundDifferences(session);
    const charge = Math.min(QUADRANT_COMBO_THRESHOLD, session.combo);
    const nextTarget = remaining.length > 0 ? remaining[0] : null;
    const quadrantUnlocked = charge >= QUADRANT_COMBO_THRESHOLD && nextTarget !== null;

    session.echo = {
      charge,
      active: nextTarget !== null,
      lastFoundId: hit.id,
      lastFoundPanel: panel,
      targetDiffId: nextTarget ? nextTarget.id : null,
      targetType: nextTarget ? nextTarget.type : null,
      targetQuadrant: quadrantUnlocked ? nextTarget.quadrant : null,
      quadrantUnlocked,
      ringProgress: 0.01,
      arcAlpha: 1,
    };

    session.feedbacks.push({
      kind: 'found',
      panel,
      x: hit.x,
      y: hit.y,
      text: `+${gainedScore}  +${ECHO_BONUS_SECONDS}s`,
      timer: 1.5,
      maxTimer: 1.5,
    });

    if (remaining.length === 0) {
      session.status = 'complete';
      session.starsEarned = computeStars(
        session.foundIds.length,
        session.room.differences.length,
        session.mistakes,
        session.timeLeft
      );
      if (campaign) {
        const rec = campaign.rooms[session.roomId];
        if (rec) {
          rec.completed = true;
          rec.bestFound = session.room.differences.length;
          rec.stars = Math.max(rec.stars, session.starsEarned);
          rec.bestScore = Math.max(rec.bestScore, session.score);
        }
        if (session.room.index + 1 < ROOMS.length) {
          campaign.unlockedIndex = Math.max(campaign.unlockedIndex, session.room.index + 1);
        }
        saveCampaign(storage, campaign);
      }
      return {
        outcome: 'complete',
        diff: hit,
        scoreDelta: gainedScore,
        combo: session.combo,
        stars: session.starsEarned,
      };
    }

    return {
      outcome: 'found',
      diff: hit,
      scoreDelta: gainedScore,
      combo: session.combo,
      echo: { ...session.echo },
    };
  }

  // Clicking an already-found difference does not penalize the player.
  for (const d of session.room.differences) {
    if (foundSet.has(d.id) && hitTestDifference(d, x, y)) {
      return { outcome: 'already_found', diff: d };
    }
  }

  // Wrong click: -3s penalty and breaks combo streak.
  session.mistakes += 1;
  session.combo = 0;
  session.timeLeft = Math.max(0, session.timeLeft - WRONG_PENALTY_SECONDS);
  session.echo.charge = 0;
  session.echo.quadrantUnlocked = false;
  session.echo.targetQuadrant = null;

  session.feedbacks.push({
    kind: 'wrong',
    panel,
    x,
    y,
    text: `-${WRONG_PENALTY_SECONDS}s`,
    timer: 0.95,
    maxTimer: 0.95,
  });

  if (session.timeLeft <= 0) {
    session.status = 'timeout';
    if (campaign) {
      const rec = campaign.rooms[session.roomId];
      if (rec) {
        rec.bestFound = Math.max(rec.bestFound, session.foundIds.length);
        rec.bestScore = Math.max(rec.bestScore, session.score);
      }
      saveCampaign(storage, campaign);
    }
    return { outcome: 'timeout' };
  }

  return { outcome: 'wrong', penalty: WRONG_PENALTY_SECONDS };
}

/**
 * Consume a hint token to pulse the quadrant of the next unfound difference (never exact spot).
 */
export function useHint(session) {
  if (session.status !== 'playing') return { ok: false, reason: 'not_playing' };
  if (session.hintsLeft <= 0) return { ok: false, reason: 'no_hints' };
  const remaining = getUnfoundDifferences(session);
  if (remaining.length === 0) return { ok: false, reason: 'none_left' };

  const target =
    remaining.find((d) => d.id === session.echo.targetDiffId) ?? remaining[0];
  session.hintsLeft -= 1;
  session.hintPulse = {
    active: true,
    quadrant: target.quadrant,
    timer: 3.6,
  };
  return { ok: true, quadrant: target.quadrant, hintsLeft: session.hintsLeft };
}

export function stepSession(session, dt) {
  if (session.status !== 'playing') return { tickedLow: false, timedOut: false };
  const prevSec = Math.ceil(session.timeLeft);
  session.elapsed += dt;
  session.timeLeft = Math.max(0, session.timeLeft - dt);
  const nextSec = Math.ceil(session.timeLeft);

  if (session.echo.ringProgress > 0 && session.echo.ringProgress < 1) {
    session.echo.ringProgress = Math.min(1, session.echo.ringProgress + dt * 0.72);
  }
  if (session.hintPulse.active) {
    session.hintPulse.timer = Math.max(0, session.hintPulse.timer - dt);
    if (session.hintPulse.timer <= 0) {
      session.hintPulse.active = false;
      session.hintPulse.quadrant = null;
    }
  }
  for (let i = session.feedbacks.length - 1; i >= 0; i--) {
    session.feedbacks[i].timer -= dt;
    if (session.feedbacks[i].timer <= 0) session.feedbacks.splice(i, 1);
  }

  if (session.timeLeft <= 0) {
    session.status = 'timeout';
    return { tickedLow: false, timedOut: true };
  }

  const tickedLow = nextSec < prevSec && nextSec <= 15 && nextSec > 0;
  return { tickedLow, timedOut: false };
}
