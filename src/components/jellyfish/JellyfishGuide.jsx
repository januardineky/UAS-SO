import { useState } from 'react';

const GUIDES = {
  1: {
    title: 'Ronde 1: TANPA PENCEGAHAN',
    bullets: [
      'Tangkap 6 ubur-ubur sesuai nomor di panelmu.',
      'Bebas rebut, termasuk resource yang dipegang pemain lain.',
      'Saling menunggu = DEADLOCK, gerak freeze 2 detik.',
      'Tekan LEPAS untuk recovery, lalu lari ke EXIT.',
    ],
  },
  2: {
    title: 'Ronde 2: URUTAN RESOURCE',
    bullets: [
      'Tangkap resource dari nomor terkecil dulu.',
      'Kalau urutannya salah, permintaan ditolak.',
      'Lingkaran putus-putus = resource yang harus diambil berikutnya.',
      'Kumpulkan 6 resource, lalu lari ke EXIT.',
    ],
  },
  3: {
    title: 'Ronde 3: BANKER',
    bullets: [
      'Sebelum menangkap, sistem cek apakah masih aman.',
      'Permintaan yang bisa bikin semua macet ditolak sementara.',
      'Cari giliran aman sampai 6 resource terkumpul.',
      'Lari ke EXIT untuk menyelesaikan ronde.',
    ],
  },
};

export default function JellyfishGuide({ round = 1 }) {
  const [open, setOpen] = useState(false);
  const guide = GUIDES[round] || GUIDES[1];

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="absolute right-[10px] top-[86px] z-40 rounded-[8px] border-2 border-white bg-[#ffc83d] px-[8px] py-[4px] text-[11px] font-black leading-none text-[#0d3b73] active:translate-y-[1px]"
      >
        Panduan
      </button>
      {open && (
        <div
          className="absolute inset-0 z-[60] flex items-center justify-center bg-[rgba(5,20,60,0.9)] p-[18px]"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-[346px] rounded-[20px] border-4 border-[#ffd447] bg-[#0d3b73] p-[18px]"
            onClick={(event) => event.stopPropagation()}
          >
            <p className="mb-[12px] text-center text-[19px] font-black leading-tight text-[#ffd447]">
              {guide.title}
            </p>
            <div className="flex flex-col gap-[9px]">
              {guide.bullets.map((bullet) => (
                <div
                  key={bullet}
                  className="flex items-start gap-[8px] text-left text-[13px] font-bold leading-normal text-white"
                >
                  <span className="shrink-0 text-[#ffd447]">•</span>
                  <span>{bullet}</span>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="mt-[16px] h-[46px] w-full rounded-[10px] border-b-[4px] border-black bg-[#3ddc84] text-[18px] font-black leading-none text-[#06241a] active:translate-y-[1px] active:border-b-[2px]"
            >
              TUTUP
            </button>
          </div>
        </div>
      )}
    </>
  );
}
