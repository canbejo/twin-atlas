// Deterministic ?shot= state presets for reproducible screenshots & testing.
// Supported queries: ?shot=play|atlas|greenhouse|start&seed=7

import { ROOMS } from './room-catalog.js';
import { createDefaultCampaign, createRoomSession, markAt } from './difference-engine.js';

export function parseShotQuery(search) {
  const params = new URLSearchParams(search || '');
  const shot = (params.get('shot') || '').toLowerCase();
  const seedRaw = params.get('seed');
  const seed = seedRaw !== null && !Number.isNaN(Number(seedRaw)) ? Number(seedRaw) : 7;
  if (['play', 'atlas', 'greenhouse', 'start'].includes(shot)) {
    return { shot, seed };
  }
  return { shot: null, seed };
}

export function buildPresetState(shot, seed = 7) {
  const campaign = createDefaultCampaign();

  if (shot === 'start') {
    return {
      screen: 'start',
      campaign,
      session: createRoomSession('observatory', seed),
      magnifier: { enabled: false, activePanel: 'left', x: 300, y: 275 },
      showHowTo: false,
      seed,
    };
  }

  if (shot === 'atlas') {
    // Rich mid-campaign atlas showing completed rooms with stars, active unlocked room, and locked rooms.
    campaign.unlockedIndex = 4;
    const presetScores = [
      { stars: 3, bestScore: 3420, bestFound: 7, completed: true },
      { stars: 3, bestScore: 3185, bestFound: 7, completed: true },
      { stars: 2, bestScore: 2690, bestFound: 7, completed: true },
      { stars: 3, bestScore: 3310, bestFound: 7, completed: true },
      { stars: 0, bestScore: 0, bestFound: 0, completed: false },
      { stars: 0, bestScore: 0, bestFound: 0, completed: false },
      { stars: 0, bestScore: 0, bestFound: 0, completed: false },
      { stars: 0, bestScore: 0, bestFound: 0, completed: false },
    ];
    ROOMS.forEach((r, idx) => {
      campaign.rooms[r.id] = { ...presetScores[idx] };
    });
    return {
      screen: 'atlas',
      campaign,
      session: createRoomSession('cabin', seed),
      magnifier: { enabled: false, activePanel: 'left', x: 300, y: 275 },
      showHowTo: false,
      seed,
    };
  }

  if (shot === 'greenhouse') {
    campaign.unlockedIndex = 1;
    campaign.rooms.observatory = { stars: 3, bestScore: 3420, bestFound: 7, completed: true };
    const session = createRoomSession('greenhouse', seed);
    session.timeLeft = 118;
    // Mark first 2 differences -> 2 found, 5 remain, combo x2, Echo Clue Sigil lit with COUNT CHANGED
    const d0 = session.room.differences[0];
    const d1 = session.room.differences[1];
    markAt(session, d0.x, d0.y, 'left');
    markAt(session, d1.x, d1.y, 'right');
    session.timeLeft = 118;
    session.echo.ringProgress = 0.42;
    session.echo.arcAlpha = 0.95;
    session.feedbacks = [];
    return {
      screen: 'play',
      campaign,
      session,
      magnifier: { enabled: false, activePanel: 'right', x: 320, y: 260 },
      showHowTo: false,
      seed,
    };
  }

  // Default: 'play' (COVER shot — Observatory Dome mid-action)
  // 3 found, 4 remain, combo x3, Echo Lens ring & dotted arc active, Clue Sigil lit (type + quadrant SE),
  // 2x magnifier inset open over right panel highlighting cobalt flask cluster.
  const session = createRoomSession('observatory', seed);
  session.timeLeft = 112;
  const d0 = session.room.differences[0];
  const d1 = session.room.differences[1];
  const d2 = session.room.differences[2];
  markAt(session, d0.x, d0.y, 'left');
  markAt(session, d1.x, d1.y, 'right');
  markAt(session, d2.x, d2.y, 'left');
  session.timeLeft = 124;
  session.echo.ringProgress = 0.46;
  session.echo.arcAlpha = 1.0;
  session.feedbacks = [];

  return {
    screen: 'play',
    campaign,
    session,
    // Position compact 2x magnifier inspecting right-hand cobalt flask (unfound #4); loupe sits in bottom-right corner
    magnifier: { enabled: true, activePanel: 'right', x: 498, y: 410 },
    showHowTo: false,
    seed,
  };
}
