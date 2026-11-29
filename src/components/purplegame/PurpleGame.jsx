import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { socket } from '../../lib/socket';
import { MIN_PLAYERS, ROOM_MAX_PLAYERS } from '../../config/gameRules';
import { PURPLE_ROUNDS, PLAYERS, initialScores, initialRoundMetrics } from './gameConfig';
import ArenaScreen from './ArenaScreen';
import RuleIntroScreen from './RuleIntroScreen';
import ResultScreen from './ResultScreen';
import CalculatingScreen from './CalculatingScreen';
import SummaryScreen from './SummaryScreen';
import IntroScreen from './IntroScreen';
import SettingsScreen from './SettingsScreen';

const MINIGAME_NUMBER = 1;
const SEMAPHORE_SLOTS = 2;
const EMPTY_PLAYERS = [];

function deepEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || a === null || typeof b !== 'object' || b === null) {
    return false;
  }
  const aKeys = Object.keys(a);
  const bKeys = Object.keys(b);
  if (aKeys.length !== bKeys.length) return false;
  return aKeys.every(
    (key) =>
      Object.prototype.hasOwnProperty.call(b, key) && deepEqual(a[key], b[key]),
  );
}

function initialSnapshotState() {
  return {
    phase: 'intro',
    roundIndex: 0,
    duration: PURPLE_ROUNDS[0].duration,
    timeLeft: PURPLE_ROUNDS[0].duration,
    scores: initialScores(),
    roundScores: initialRoundMetrics(),
    boomCount: 0,
    boomByRound: PURPLE_ROUNDS.map(() => 0),
    boomByPlayer: initialScores(),
    toast: '',
    inRing: [],
    boom: false,
    heldSlots: [],
    waiting: [],
    stunned: [],
    fighters: PLAYERS.reduce(
      (acc, player) => ({ ...acc, [player.key]: { step: 0, walking: true } }),
      {},
    ),
    walkFrame: 1,
    timeUpActive: false,
    eventLog: [],
    logStep: 0,
    disconnected: [],
  };
}

export default function PurpleGame({ roomCode, roomState, userId, onExit }) {
  const [snap, setSnap] = useState(initialSnapshotState);
  const [showSettings, setShowSettings] = useState(false);
  const [showLocalSummary, setShowLocalSummary] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [walkFrame, setWalkFrame] = useState(1);
  const [punchPending, setPunchPending] = useState(false);
  const [punchNotice, setPunchNotice] = useState('');
  const [socketConnected, setSocketConnected] = useState(socket.connected);

  const snapRef = useRef(initialSnapshotState());
  const pendingPunchRef = useRef(false);
  const punchPendingTimerRef = useRef(null);

  const roomPlayers = roomState?.players || EMPTY_PLAYERS;
  const meInfo = roomState?.me || {};
  const myId = meInfo.userId || userId;
  const me = roomPlayers.find((player) => player.userId === myId);
  const isHost = meInfo.isHost ?? Boolean(me?.isHost);

  useEffect(() => {
    if (!isStarting) return undefined;
    const id = setTimeout(() => setIsStarting(false), 3000);
    return () => clearTimeout(id);
  }, [isStarting]);

  const roster = useMemo(() => {
    if (!roomPlayers.length) return PLAYERS;
    return roomPlayers.map((player, index) => {
      const seat =
        PLAYERS.find((item) => item.key === player.avatarColor) || PLAYERS[0];
      return {
        ...seat,
        seat: index,
        userId: player.userId,
        name: player.name,
        avatarColor: player.avatarColor,
      };
    });
  }, [roomPlayers]);
  const myKey = me?.avatarColor || PLAYERS[0].key;
  const disconnectedKeys = useMemo(() => {
    const ids = new Set(snap.disconnected || []);
    return roster.filter((player) => ids.has(player.userId)).map((player) => player.key);
  }, [roster, snap.disconnected]);
  const hasEnoughPlayers = roomPlayers.length >= MIN_PLAYERS && roomPlayers.length <= ROOM_MAX_PLAYERS;

  const punchBaseReason = useMemo(() => {
    if (!socketConnected) return 'Koneksi terputus';
    if (!hasEnoughPlayers) return `Butuh ${MIN_PLAYERS}–${ROOM_MAX_PLAYERS} pemain`;
    if (snap.phase !== 'arena') return 'Ronde belum dimulai';
    if (snap.timeUpActive) return 'Waktu habis';
    const mine = snap.fighters?.[myKey];
    if (!mine) return 'Fighter belum siap';
    if (snap.stunned.includes(myKey)) return 'Sedang stun';
    if (!mine.walking) return 'Fighter sedang bergerak';
    if (mine.step !== 0) return 'Tunggu fighter kembali ke titik awal';
    if (punchPending) return 'Pukul dikirim, tunggu konfirmasi';
    return '';
  }, [
    hasEnoughPlayers,
    myKey,
    punchPending,
    snap.fighters,
    snap.phase,
    snap.stunned,
    snap.timeUpActive,
    socketConnected,
  ]);
  const punchBlockReason = punchNotice || punchBaseReason;

  const displayRound = useMemo(() => {
    const config = PURPLE_ROUNDS[snap.roundIndex];
    const duration = snap.duration || config.duration;
    return {
      ...config,
      duration,
      locks: snap.roundIndex === 2 ? SEMAPHORE_SLOTS : config.locks,
      rule: {
        ...config.rule,
        bullets: config.rule.bullets(duration),
      },
    };
  }, [snap.duration, snap.roundIndex]);

  const clearPunchPending = useCallback(() => {
    if (punchPendingTimerRef.current) clearTimeout(punchPendingTimerRef.current);
    punchPendingTimerRef.current = null;
    pendingPunchRef.current = false;
    setPunchPending(false);
    setPunchNotice('');
  }, []);

  const command = useCallback(
    (type, extra = {}) => {
      if (!socket.connected || !roomCode) return;
      socket.emit('minigame:command', {
        code: roomCode,
        minigame: MINIGAME_NUMBER,
        type,
        ...extra,
      });
    },
    [roomCode],
  );

  useEffect(() => {
    const applyState = (payload) => {
      if (
        payload?.code &&
        String(payload.code).toUpperCase() !== String(roomCode || '').toUpperCase()
      ) {
        return;
      }
      if (payload?.minigame && payload.minigame !== MINIGAME_NUMBER) return;
      const next = payload?.state;
      if (!next || typeof next.phase !== 'string') return;
      if (deepEqual(snapRef.current, next)) return;

      snapRef.current = next;
      setSnap(next);

      const authoritativeMine = myKey ? next.fighters?.[myKey] : null;
      if (
        pendingPunchRef.current &&
        authoritativeMine &&
        (authoritativeMine.step > 0 || !authoritativeMine.walking)
      ) {
        clearPunchPending();
      }
      if (next.phase !== 'arena') clearPunchPending();
    };

    const sync = () => {
      setSocketConnected(socket.connected);
      if (socket.connected && roomCode) {
        socket.emit('minigame:command', {
          code: roomCode,
          minigame: MINIGAME_NUMBER,
          type: 'sync',
        });
      }
    };
    const handleDisconnect = () => setSocketConnected(false);

    socket.on('minigame:state', applyState);
    socket.on('connect', sync);
    socket.on('disconnect', handleDisconnect);
    sync();
    return () => {
      socket.off('minigame:state', applyState);
      socket.off('connect', sync);
      socket.off('disconnect', handleDisconnect);
    };
  }, [clearPunchPending, myKey, roomCode]);

  useEffect(() => {
    if (snap.phase !== 'arena' && snap.phase !== 'rule') return undefined;
    const id = setInterval(() => setWalkFrame((frame) => (frame % 4) + 1), 320);
    return () => clearInterval(id);
  }, [snap.phase]);

  useEffect(
    () => () => {
      if (punchPendingTimerRef.current) clearTimeout(punchPendingTimerRef.current);
    },
    [],
  );

  const handlePunch = useCallback(() => {
    if (punchBaseReason) {
      setPunchNotice(punchBaseReason);
      return;
    }

    setPunchNotice('');
    pendingPunchRef.current = true;
    setPunchPending(true);
    if (punchPendingTimerRef.current) clearTimeout(punchPendingTimerRef.current);
    punchPendingTimerRef.current = setTimeout(() => {
      punchPendingTimerRef.current = null;
      pendingPunchRef.current = false;
      setPunchPending(false);
      setPunchNotice('Pukul belum dikonfirmasi server. Coba lagi.');
    }, 600);

    socket.emit('minigame:input', {
      code: roomCode,
      minigame: MINIGAME_NUMBER,
      type: 'punch',
      key: myKey,
      userId: myId,
    });
  }, [myId, myKey, punchBaseReason, roomCode]);

  const finalRanking = useMemo(() => {
    const trophy = (key) => snap.roundScores[key].filter((value) => value > 0).length;
    return [...roster]
      .map((player) => ({
        ...player,
        score: snap.scores[player.key] ?? 0,
        rounds: snap.roundScores[player.key] ?? [0, 0, 0],
        trophies: trophy(player.key),
      }))
      .sort((a, b) => b.score - a.score || b.trophies - a.trophies);
  }, [roster, snap.roundScores, snap.scores]);

  return (
    <div className="flex h-full min-h-0 w-full flex-col overflow-hidden font-['Lilita_One']">
      {snap.phase === 'intro' && !showSettings && (
        <IntroScreen
          onStart={() => {
            if (isHost) setShowSettings(true);
          }}
          isHost={isHost}
          isStarting={isStarting}
        />
      )}
      {snap.phase === 'intro' && showSettings && isHost && (
        <SettingsScreen
          onBack={() => setShowSettings(false)}
          onStart={({ duration }) => {
            setShowSettings(false);
            setIsStarting(true);
            command('start', { duration });
          }}
        />
      )}
      {snap.phase === 'rule' && (
        <RuleIntroScreen
          key={displayRound.round}
          round={displayRound}
          timeLeft={snap.timeLeft}
          scores={snap.scores}
          myKey={myKey}
          players={roster}
          onStart={() => command('begin_round')}
          isHost={isHost}
        />
      )}
      {snap.phase === 'arena' && (
        <ArenaScreen
          round={displayRound}
          timeLeft={snap.timeLeft}
          scores={snap.scores}
          myKey={myKey}
          players={roster}
          onPunch={handlePunch}
          toast={snap.toast}
          boom={snap.boom}
          heldSlots={snap.heldSlots}
          waiting={snap.waiting}
          stunned={snap.stunned}
          eventLog={snap.eventLog}
          logStep={snap.logStep}
          fighters={snap.fighters}
          walkFrame={walkFrame}
          speed={1}
          timeUp={snap.timeUpActive}
          punchPending={punchPending}
          punchSequence={0}
          punchBlockReason={punchBlockReason}
          predictLocal
          hasEnoughPlayers={hasEnoughPlayers}
          disconnectedKeys={disconnectedKeys}
        />
      )}
      {snap.phase === 'calculating' && (
        <CalculatingScreen onDone={() => command('calculated')} />
      )}
      {(snap.phase === 'result' || snap.phase === 'summary') && !showLocalSummary && (
        <ResultScreen
          ranking={finalRanking}
          boomCount={snap.boomCount}
          boomByPlayer={snap.boomByPlayer}
          isHost={isHost}
          onOpenSummary={() => setShowLocalSummary(true)}
          onExit={onExit}
        />
      )}
      {(snap.phase === 'result' || snap.phase === 'summary') && showLocalSummary && (
        <SummaryScreen
          rounds={PURPLE_ROUNDS}
          duration={snap.duration}
          boomByRound={snap.boomByRound}
          roundScores={snap.roundScores}
          playerCount={roomPlayers.length}
          onBack={() => setShowLocalSummary(false)}
        />
      )}
    </div>
  );
}
