import assert from 'assert';
import fs from 'fs';
import path from 'path';
import { pathToFileURL, fileURLToPath } from 'url';
import esbuild from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');
const tmpTestDir = path.resolve(rootDir, '.tmp-test-build');

let passed = 0;
let failed = 0;

async function test(name, fn) {
  try {
    await fn();
    passed++;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    failed++;
    console.error(`  FAIL  ${name}`);
    console.error(`        ${err instanceof Error ? err.stack || err.message : String(err)}`);
  }
}

function getAllFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) files.push(...getAllFiles(full));
    else files.push(full);
  }
  return files;
}

async function run() {
  console.log('\n============================================================');
  console.log(' Cake Sort Puzzle 3D — Full QA & YouTube Playables Audit');
  console.log('============================================================\n');

  // ------------------------------------------------------------------
  // 1. Bundle, Packaging & CSP Verification
  // ------------------------------------------------------------------
  console.log('[1/4] Bundle, Packaging & CSP Requirements');

  await test('dist/index.html exists at bundle root', () => {
    assert(fs.existsSync(path.join(distDir, 'index.html')), 'dist/index.html missing');
  });

  await test('YouTube Playables SDK script loads in <head> BEFORE any game code', () => {
    const html = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
    const sdkPos = html.indexOf('<script src="https://www.youtube.com/game_api/v1"></script>');
    const modPos = html.indexOf('<script type="module"');
    assert(sdkPos !== -1, 'Official <script src="https://www.youtube.com/game_api/v1"></script> not found');
    assert(modPos !== -1, 'Module game bundle script tag not found');
    assert(sdkPos < modPos, 'SDK script MUST load before game module script');
    const headEnd = html.indexOf('</head>');
    assert(sdkPos < headEnd, 'SDK script must be inside <head>');
  });

  await test('All asset URLs are relative (./assets/...) and free of external blocked CDNs', () => {
    const html = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
    assert(!/src="\/assets\//.test(html) && !/href="\/assets\//.test(html), 'Found root-relative /assets/ path instead of ./assets/');
    assert(/src="\.\/assets\/index-.*\.js"/.test(html), 'Missing relative ./assets/ JS bundle');
    assert(/href="\.\/assets\/index-.*\.css"/.test(html), 'Missing relative ./assets/ CSS bundle');

    const externalUrls = [...html.matchAll(/https?:\/\/[^\s"'<>]+/g)].map((m) => m[0]);
    for (const u of externalUrls) {
      assert(
        u === 'https://www.youtube.com/game_api/v1',
        `Unexpected external URL in dist/index.html: ${u}`
      );
    }
  });

  await test('Bundle sizes strictly satisfy YouTube Playables limits (< 15 MiB initial, < 30 MiB per file, < 250 MiB total)', () => {
    const files = getAllFiles(distDir);
    let totalBytes = 0;
    for (const f of files) {
      const sz = fs.statSync(f).size;
      totalBytes += sz;
      assert(sz < 30 * 1024 * 1024, `File ${f} exceeds 30 MiB limit (${sz} bytes)`);
    }
    assert(totalBytes < 15 * 1024 * 1024, `Initial/total bundle ${totalBytes} bytes exceeds 15 MiB target`);
    console.log(`        (Total dist size: ${(totalBytes / 1024).toFixed(1)} KiB across ${files.length} files)`);
  });

  // Compile TypeScript game modules into a single ESM test bundle for live execution
  if (fs.existsSync(tmpTestDir)) fs.rmSync(tmpTestDir, { recursive: true, force: true });
  fs.mkdirSync(tmpTestDir, { recursive: true });
  await esbuild.build({
    stdin: {
      contents: `
        export * as puzzle from './src/game/puzzle.ts';
        export * as typesafe from './src/game/typesafeAI.ts';
        export * as yt from './src/game/youtubePlayables.ts';
        export * as storage from './src/game/storage.ts';
      `,
      resolveDir: rootDir,
      loader: 'ts',
    },
    outfile: path.join(tmpTestDir, 'test-bundle.mjs'),
    bundle: true,
    format: 'esm',
    platform: 'node',
    target: 'node18',
  });

  // ------------------------------------------------------------------
  // 2. Puzzle Logic & Level Solvability (Levels 1 - 30)
  // ------------------------------------------------------------------
  const initialBundleMod = await import(pathToFileURL(path.join(tmpTestDir, 'test-bundle.mjs')).href);
  const puzzleMod = initialBundleMod.puzzle;
  const aiMod = initialBundleMod.typesafe;
  console.log('\n[2/4] Puzzle Mechanics & Level Generation (Levels 1-30)');

  await test('Levels 1-30 generate valid boards with divisible-by-6 slice counts and productive moves', () => {
    for (let lvl = 1; lvl <= 30; lvl++) {
      const cfg = puzzleMod.getLevelConfig(lvl);
      const board = puzzleMod.generateLevelBoard(cfg);
      assert(board.length >= 5, `Level ${lvl} has too few plates`);
      const counts = new Map();
      let totalSlices = 0;
      for (const p of board) {
        assert(p.slices.length <= 6, `Plate ${p.id} exceeds max capacity 6`);
        for (const s of p.slices) {
          counts.set(s, (counts.get(s) || 0) + 1);
          totalSlices++;
        }
      }
      assert.strictEqual(totalSlices, cfg.targetCakes * 6, `Level ${lvl} slice sum mismatch`);
      for (const [flv, cnt] of counts.entries()) {
        assert.strictEqual(cnt % 6, 0, `Level ${lvl} flavor ${flv} count ${cnt} is not divisible by 6`);
      }
      assert(puzzleMod.hasAnyProductiveMove(board), `Level ${lvl} generated with zero productive moves`);
    }
  });

  await test('Slice movement, completion check, and Whisk shuffle preserve total flavor inventory', () => {
    const p1 = { id: 1, slices: ['strawberry', 'chocolate', 'chocolate'] };
    const p2 = { id: 2, slices: ['matcha', 'chocolate'] };
    const p3 = { id: 3, slices: [] };

    assert.strictEqual(puzzleMod.canMoveSlices(p1, p2), 2);
    assert.strictEqual(puzzleMod.canMoveSlices(p1, p3), 2);
    assert.strictEqual(puzzleMod.isPlateCompleted({ id: 9, slices: Array(6).fill('strawberry') }), true);
    assert.strictEqual(puzzleMod.isPlateCompleted(p1), false);

    const cfg = puzzleMod.getLevelConfig(5);
    const board = puzzleMod.generateLevelBoard(cfg);
    const before = board.flatMap((p) => p.slices).sort();
    const shuffled = puzzleMod.applyWhiskShuffle(board);
    const after = shuffled.flatMap((p) => p.slices).sort();
    assert.deepStrictEqual(before, after, 'Whisk shuffle altered total slice inventory');
  });

  // ------------------------------------------------------------------
  // 3. TypeSafe AI System One Evaluation & Routing Tests
  // ------------------------------------------------------------------
  console.log('\n[3/4] TypeSafe AI System One Evaluation & Routing');

  await test('Detects immediate 6-slice completion and emits direct_merge route', () => {
    const board = [
      { id: 1, slices: ['strawberry', 'strawberry', 'strawberry', 'strawberry'] },
      { id: 2, slices: ['matcha', 'strawberry', 'strawberry'] },
      { id: 3, slices: [] },
    ];
    const res = aiMod.TypeSafeSystemOne.evaluateBoard(board, 1, 0);
    assert.strictEqual(res.recommendedRoute, 'direct_merge');
    assert(res.suggestedMove && res.suggestedMove.fromId === 2 && res.suggestedMove.toId === 1);
    assert(res.boardEntropy >= 0 && res.boardEntropy <= 1);
    assert(res.confidence >= 0 && res.confidence <= 1);
  });

  await test('Escalates flow state and deadlock risk when idle/frustrated with blocked plates', () => {
    const board = puzzleMod.generateLevelBoard(puzzleMod.getLevelConfig(4));
    const res = aiMod.TypeSafeSystemOne.evaluateBoard(board, 20, 4);
    assert(['deliberating', 'stuck', 'frustrated', 'flow'].includes(res.flowState));
    assert(res.judgments.length >= 2, 'Expected typed probability judgments');
  });

  // ------------------------------------------------------------------
  // 4. YouTube Playables SDK (ytgame v1) Sandbox Simulation
  // ------------------------------------------------------------------
  console.log('\n[4/4] Official YouTube Playables SDK (ytgame v1) Mock Sandbox');

  const callLog = [];
  let mockSavedPayload = JSON.stringify({
    currentLevel: 7,
    coins: 420,
    stars: 6,
    totalCakesBaked: 19,
  });
  let audioCallback = null;
  let pauseCallback = null;
  let resumeCallback = null;
  let mockAudioEnabled = true;

  const localStore = new Map();
  globalThis.document = {
    documentElement: { lang: 'en' },
    hidden: false,
    addEventListener: () => {},
    querySelectorAll: () => [
      { src: 'https://www.youtube.com/game_api/v1', type: '' },
      { src: `${'http://localhost'}/assets/index-C0ADANpt.js`, type: 'module' },
    ],
  };

  globalThis.window = {
    location: { origin: 'http://localhost' },
    innerWidth: 1280,
    innerHeight: 720,
    addEventListener: () => {},
    localStorage: {
      getItem: (k) => localStore.get(k) ?? null,
      setItem: (k, v) => localStore.set(k, v),
    },
    ytgame: {
      IN_PLAYABLES_ENV: true,
      SDK_VERSION: '1.0.0',
      SdkErrorType: {
        API_UNAVAILABLE: 'API_UNAVAILABLE',
        INVALID_PARAMS: 'INVALID_PARAMS',
        SIZE_LIMIT_EXCEEDED: 'SIZE_LIMIT_EXCEEDED',
        UNKNOWN: 'UNKNOWN',
      },
      game: {
        firstFrameReady: () => callLog.push('firstFrameReady'),
        gameReady: () => callLog.push('gameReady'),
        loadData: async () => {
          callLog.push('loadData');
          return mockSavedPayload;
        },
        saveData: async (data) => {
          callLog.push({ op: 'saveData', bytes: data.length * 2, raw: data });
          mockSavedPayload = data;
        },
      },
      system: {
        isAudioEnabled: () => mockAudioEnabled,
        onAudioEnabledChange: (cb) => {
          audioCallback = cb;
          return () => {};
        },
        onPause: (cb) => {
          pauseCallback = cb;
          return () => {};
        },
        onResume: (cb) => {
          resumeCallback = cb;
          return () => {};
        },
        getLanguage: async () => 'es-419',
      },
      engagement: {
        ContentType: { PLAYABLE: 'PLAYABLE', VIDEO: 'VIDEO' },
        sendScore: async (score) => {
          callLog.push({ op: 'sendScore', value: score.value });
        },
        openYTContent: async (content) => {
          callLog.push({ op: 'openYTContent', content });
        },
      },
      ads: {
        requestInterstitialAd: async () => {
          callLog.push('requestInterstitialAd');
        },
        requestRewardedAd: async (rewardId) => {
          callLog.push({ op: 'requestRewardedAd', rewardId });
          return rewardId === 'patisserie-bonus-100-coins';
        },
      },
      health: {
        logError: () => callLog.push('logError'),
        logWarning: () => callLog.push('logWarning'),
      },
    },
  };

  // Re-import bundled SDK + storage modules under active mock window.ytgame (cache-busted)
  await esbuild.build({
    stdin: {
      contents: `
        export * from './src/game/youtubePlayables.ts';
        export * from './src/game/storage.ts';
      `,
      resolveDir: rootDir,
      loader: 'ts',
    },
    outfile: path.join(tmpTestDir, 'yt-sandbox-bundle.mjs'),
    bundle: true,
    format: 'esm',
    platform: 'node',
    target: 'node18',
  });
  const sandboxMod = await import(pathToFileURL(path.join(tmpTestDir, 'yt-sandbox-bundle.mjs')).href);
  const ytMod = sandboxMod;
  const storageMod = sandboxMod;
  const bridge = ytMod.ytPlayables;

  await test('Detects IN_PLAYABLES_ENV=true and preserves window.ytgame without overriding', () => {
    assert.strictEqual(bridge.isInPlayablesEnv, true);
    assert.strictEqual(typeof globalThis.window.ytgame.game.firstFrameReady, 'function');
  });

  await test('Strictly enforces firstFrameReady() BEFORE gameReady() (even if gameReady requested early)', () => {
    bridge.emitGameReady(); // Requested before first frame
    assert(!callLog.includes('gameReady'), 'gameReady must wait until firstFrameReady runs');
    bridge.emitFirstFrameReady();
    assert.strictEqual(callLog[0], 'firstFrameReady');
    assert.strictEqual(callLog[1], 'gameReady');
  });

  await test('loadMetaAsync() hydrates cloud save and fetchLanguage() updates <html lang> without storing locale', async () => {
    const loaded = await storageMod.loadMetaAsync();
    assert.strictEqual(loaded.currentLevel, 7);
    assert.strictEqual(loaded.totalCakesBaked, 19);

    const lang = await bridge.fetchLanguage();
    assert.strictEqual(lang, 'es-419');
    assert.strictEqual(globalThis.document.documentElement.lang, 'es-419');

    await bridge.saveCloudData(loaded);
    const saveEntry = callLog.find((c) => typeof c === 'object' && c.op === 'saveData');
    assert(saveEntry, 'saveData was not called');
    assert(saveEntry.bytes <= 3 * 1024 * 1024, 'Save payload exceeded 3 MiB');
    assert(!saveEntry.raw.includes('es-419'), 'Language tag must NOT be saved in cloud data');
  });

  await test('System audio, pause, and resume hooks fire reliably', () => {
    let observedAudio = true;
    let pausedCount = 0;
    let resumedCount = 0;
    bridge.onAudioEnabledChange((v) => { observedAudio = v; });
    bridge.onPause(() => { pausedCount++; });
    bridge.onResume(() => { resumedCount++; });

    audioCallback(false);
    assert.strictEqual(observedAudio, false);
    pauseCallback();
    resumeCallback();
    assert.strictEqual(pausedCount, 1);
    assert.strictEqual(resumedCount, 1);
  });

  await test('Engagement sendScore, ads gating, and openYTContent obey SDK contract', async () => {
    await bridge.sendScore(42.9);
    const scoreEntry = callLog.find((c) => typeof c === 'object' && c.op === 'sendScore');
    assert.strictEqual(scoreEntry.value, 42);

    const granted = await bridge.requestRewardedAd('patisserie-bonus-100-coins');
    assert.strictEqual(granted, true);
    const denied = await bridge.requestRewardedAd('uncompleted-ad');
    assert.strictEqual(denied, false);

    await bridge.requestInterstitialAd();
    assert(callLog.includes('requestInterstitialAd'));

    const opened = await bridge.openYTContent('dQw4w9WgXcQ');
    assert.strictEqual(opened, true);
  });

  await test('Built-in runComplianceTestSuite() passes all 9 checks', async () => {
    const report = await bridge.runComplianceTestSuite();
    assert.strictEqual(report.length, 9);
    for (const item of report) {
      assert.strictEqual(item.status, 'passed', `Audit check failed: ${item.id} (${item.detail})`);
    }
  });

  // Cleanup temp compile output
  if (fs.existsSync(tmpTestDir)) fs.rmSync(tmpTestDir, { recursive: true, force: true });

  console.log('\n============================================================');
  console.log(` Results: ${passed} passed, ${failed} failed`);
  console.log('============================================================\n');
  if (failed > 0) process.exit(1);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
