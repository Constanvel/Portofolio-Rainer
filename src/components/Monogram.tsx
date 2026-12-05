import { useState } from 'react';

let swept = false; // sekali per kunjungan, juga setelah pindah tab

/** Monogram "r": diam saat dibaca; satu sapuan pantulan celadon saat pointer pertama kali menyentuhnya. */
export default function Monogram() {
  const [sweep, setSweep] = useState(false);
  return (
    <div className="mono">
      <img src="/ribbon-r.svg" alt="" width={360} height={440} />
      <span
        className="mono__glint"
        data-sweep={sweep || undefined}
        onPointerEnter={e => {
          if (swept || e.pointerType !== 'mouse') return;
          swept = true;
          setSweep(true);
        }}
        onAnimationEnd={() => setSweep(false)}
      />
    </div>
  );
}
