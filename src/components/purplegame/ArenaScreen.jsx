import { useState } from 'react';
import ArenaScene from './ArenaScene';

export default function ArenaScreen({
  round,
  timeLeft,
  scores,
  myKey,
  players,
  onPunch,
  toast,
  boom,
  heldSlots,
  waiting,
  stunned,
  eventLog = [],
  logStep = 0,
  fighters,
  walkFrame,
  speed,
  timeUp = false,
  fadeDuration = 650,
  punchPending = false,
  punchSequence = 0,
  punchBlockReason = '',
  predictLocal = false,
  seatByKey = {},
  hasEnoughPlayers = true,
  disconnectedKeys = [],
}) {
  const [showRules, setShowRules] = useState(false);
  const bullets = round?.rule?.bullets || round?.rule?.paragraphs || [];

  return (
    <ArenaScene
      round={round}
      timeLeft={timeLeft}
      scores={scores}
      myKey={myKey}
      players={players}
      fighters={fighters}
      walkFrame={walkFrame}
      speed={speed}
      timeUp={timeUp}
      fadeDuration={fadeDuration}
      punchPending={punchPending}
      punchSequence={punchSequence}
      punchBlockReason={punchBlockReason}
      predictLocal={predictLocal}
      seatByKey={seatByKey}
      hasEnoughPlayers={hasEnoughPlayers}
      disconnectedKeys={disconnectedKeys}
      onPunch={onPunch}
      toast={toast}
      boom={boom}
      heldSlots={heldSlots}
      waiting={waiting}
      stunned={stunned}
      eventLog={eventLog}
      logStep={logStep}
    >
      <button
        type="button"
        onClick={() => setShowRules(true)}
        className="absolute z-40 rounded-[8px] border-2 border-black bg-[#ffc83d] text-[13px] font-black leading-none text-[#230063] active:translate-y-[1px]"
        style={{ left: 300, top: 776, width: 78, height: 32 }}
      >
        Aturan
      </button>
      {showRules && (
        <div
          className="absolute inset-0 z-50 flex items-center justify-center bg-[rgba(15,5,40,0.9)] p-[18px]"
          onClick={() => setShowRules(false)}
        >
          <div
            className="w-full max-w-[346px] rounded-[20px] border-4 border-[#ffcf3a] bg-[#2b1660] p-[18px]"
            onClick={(event) => event.stopPropagation()}
          >
            <p className="mb-[10px] text-center text-[26px] leading-normal text-[#ffcf3a] text-title-outline">
              {round?.rule?.cardTitle || `Ronde ${round?.round}: ${round?.title}`}
            </p>
            <div className="flex flex-col gap-[8px]">
              {bullets.map((bullet) => (
                <div
                  key={bullet}
                  className="flex items-start gap-[8px] text-left font-['Baloo_2'] text-[15px] font-semibold leading-normal text-white"
                >
                  <span className="shrink-0 text-[#ffc83d]">•</span>
                  <span>{bullet}</span>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowRules(false)}
              className="mt-[14px] h-[48px] w-full rounded-[10px] border-b-[4px] border-black bg-[#ff6262] text-[20px] font-black leading-none text-white active:translate-y-[1px] active:border-b-[2px]"
            >
              TUTUP
            </button>
          </div>
        </div>
      )}
    </ArenaScene>
  );
}
