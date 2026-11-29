
import { useEffect, useState } from 'react';
import ArenaScene from './ArenaScene';

export default function RuleIntroScreen({
  round,
  timeLeft,
  scores,
  myKey,
  players,
  onStart,
  isHost = false,
}) {
  const rule = round.rule || {};
  const bullets = rule.bullets || rule.paragraphs || [];
  const [secondsLeft, setSecondsLeft] = useState(6);

  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((value) => Math.max(0, value - 1));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden">
      <ArenaScene
        round={round}
        timeLeft={timeLeft}
        scores={scores}
        myKey={myKey}
        players={players}
        fighters={{}}
        walkFrame={1}
        showAllButtons
      />

      <div className="pointer-events-none absolute inset-0 z-20 bg-[rgba(15,5,40,0.86)]" />

      <div
        className="absolute z-30 flex flex-col items-center gap-[8px] overflow-hidden rounded-[24px] border-4 border-[#ffcf3a] bg-[#2b1660] p-[20px]"
        style={{ left: 22, top: 268, width: 346 }}
      >
        <p className="w-full text-center text-[34px] leading-normal text-[#ffcf3a] text-title-outline">
          {rule.cardTitle || `Ronde ${round.round}: ${round.title}`}
        </p>
        <div className="flex w-full flex-col gap-[6px]">
          {bullets.map((bullet) => (
            <div
              key={bullet}
              className="flex w-full items-start gap-[8px] text-left font-['Baloo_2'] text-[17px] font-semibold leading-normal text-white"
            >
              <span className="shrink-0 text-[#ffc83d]">•</span>
              <span>{bullet}</span>
            </div>
          ))}
        </div>
        {isHost ? (
          <button
            type="button"
            onClick={onStart}
            disabled={secondsLeft > 0}
            className="mt-[4px] h-[56px] w-full shrink-0 rounded-[10px] border-b-[5px] border-black bg-[#ff6262] text-[26px] leading-none text-white active:translate-y-[2px] active:border-b-[3px] disabled:cursor-not-allowed disabled:bg-[#7a4a72] disabled:text-white/70"
          >
            {secondsLeft > 0 ? `BACA ${secondsLeft}s` : 'MULAI!'}
          </button>
        ) : (
          <p className="mt-[8px] w-full text-center font-['Baloo_2'] text-[14px] font-semibold text-white/80">
            {secondsLeft > 0
              ? 'Menunggu host membaca aturan...'
              : 'Menunggu host memulai...'}
          </p>
        )}
      </div>
    </div>
  );
}
