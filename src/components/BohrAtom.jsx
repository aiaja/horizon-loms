import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { getElectronShells } from '../utils/chemistry';

const GOLDEN_ANGLE = 2.39996323;
const MAX_CORE_RADIUS = 22;

function crescentShadowPath(r) {
  const k = (r * 0.7071).toFixed(2);
  const nk = (-r * 0.7071).toFixed(2);
  const rf = r.toFixed(2);
  const ri = (r * 1.05).toFixed(2);
  return `M ${k} ${k} A ${rf} ${rf} 0 0 1 ${nk} ${nk} A ${ri} ${ri} 0 0 0 ${k} ${k} Z`;
}

export function ShadedOrb({
  cx = 0,
  cy = 0,
  r,
  fill,
  shadow = 'rgba(0, 0, 0, 0.16)',
  stroke,
  strokeWidth,
  haloFill,
  label,
  labelColor = '#ffffff',
  labelSize = 10,
}) {
  return (
    <g transform={`translate(${cx}, ${cy})`}>
      {haloFill && <circle cx={0} cy={0} r={r + 4} fill={haloFill} />}
      <circle cx={0} cy={0} r={r} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
      <path d={crescentShadowPath(r)} fill={shadow} />
      {label && (
        <text x={0} y={labelSize * 0.36} textAnchor="middle" fill={labelColor} fontSize={labelSize} fontWeight="800">
          {label}
        </text>
      )}
    </g>
  );
}

function getNucleonCoords(idx, totalOfKind, isProton) {
  const tierSize = 18;
  const tier = Math.floor(idx / tierSize);
  const slot = idx % tierSize;
  const angleOffset = isProton ? 0.35 : Math.PI + 0.35;
  const angle = slot * GOLDEN_ANGLE + angleOffset + tier * 0.9;
  const radius =
    totalOfKind === 1 && tier === 0
      ? isProton
        ? 0
        : 4.5
      : Math.min(MAX_CORE_RADIUS, 3.8 + Math.sqrt(slot + tier * 0.35) * 4.35);
  const stackLift = tier * 0.85;
  return {
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius - stackLift,
  };
}

const NucleusCluster = memo(function NucleusCluster({ protons, neutrons, isUnstable, haloRadius }) {
  const total = protons + neutrons;
  const sphereR = total > 110 ? 4.6 : total > 40 ? 5.1 : 5.6;

  const nucleons = useMemo(() => {
    const items = [];
    const maxLen = Math.max(protons, neutrons);

    //urutannya diseling gini biar pas jumlah proton neutronnya udah numpuk banyak banget tetep keliatan rata merah sm birunya ga ketutup satu warna
    for (let i = 0; i < maxLen; i++) {
      if (i < protons) {
        const pos = getNucleonCoords(i, protons, true);
        items.push({
          key: `p-${i}`,
          kind: 'p',
          depth: (i + 0.52) / protons,
          x: pos.x,
          y: pos.y,
          fill: '#FC6E48',
          shadow: '#E35B37',
        });
      }
      if (i < neutrons) {
        const pos = getNucleonCoords(i, neutrons, false);
        items.push({
          key: `n-${i}`,
          kind: 'n',
          depth: (i + 0.48) / neutrons,
          x: pos.x,
          y: pos.y,
          fill: '#8BBFE7',
          shadow: '#70A8D3',
        });
      }
    }
    items.sort((a, b) => a.depth - b.depth);
    return items;
  }, [protons, neutrons]);

  const shadowD = useMemo(() => crescentShadowPath(sphereR), [sphereR]);

  return (
    <g className={isUnstable ? 'ua-nucleus-unstable' : ''}>
      <circle
        cx={0}
        cy={0}
        r={isUnstable ? haloRadius + 3 : haloRadius}
        fill={isUnstable ? '#F5C1C1' : '#FFE7B0'}
        stroke={isUnstable ? '#DE3838' : 'none'}
        strokeWidth={isUnstable ? 2 : 0}
      />

      {nucleons.map((n) => (
        <g
          key={n.key}
          data-nucleon={n.kind}
          transform={`translate(${n.x.toFixed(2)}, ${n.y.toFixed(2)})`}
        >
          <circle cx={0} cy={0} r={sphereR} fill={n.fill} />
          <path d={shadowD} fill={n.shadow} />
        </g>
      ))}
    </g>
  );
});

export function BohrAtom({
  protons = 12,
  neutrons = 12,
  electrons = 12,
  size = 285,
  animateOrbit = true,
  isUnstable = false,
  onElectronClick = null,
}) {
  const [anglePhase, setAnglePhase] = useState(0);
  const [rippleTick, setRippleTick] = useState(0);
  const prevElecRef = useRef(electrons);

  useEffect(() => {
    if (electrons !== prevElecRef.current) {
      prevElecRef.current = electrons;
      setRippleTick((r) => r + 1);
    }
  }, [electrons]);

  //loop orbit biar elektronnya muter halus pake rAF
  useEffect(() => {
    if (!animateOrbit) return undefined;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return undefined;

    let raf;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setAnglePhase((a) => (a + dt) % (Math.PI * 200));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [animateOrbit]);

  const shells = useMemo(() => getElectronShells(electrons, protons), [electrons, protons]);
  const totalNucleons = protons + neutrons;
  const haloRadius = Math.min(35, 27 + Math.floor(Math.min(totalNucleons, 120) / 16));

  const electronR = shells.length <= 3 ? 7.0 : shells.length <= 5 ? 6.2 : 5.8;
  const minRingGap = shells.length <= 3 ? 29 : shells.length <= 5 ? 23 : 21;
  const arcStep = electronR * 2.55;

  //ini buat ngatur jarak antar kulit biar kalo udah 6 atau 7 lapis yg elektronnya rame lingkaran luarnya otomatis agak dilebarin dikit jd ga dempet
  const shellRadii = useMemo(() => {
    const radii = [];
    let prevR = Math.max(46, haloRadius + 16);
    for (let i = 0; i < shells.length; i++) {
      const minByCount = (shells[i] * arcStep) / (Math.PI * 2);
      const r =
        i === 0
          ? Math.max(shells.length === 1 ? 68 : prevR, minByCount)
          : Math.max(prevR + minRingGap, minByCount);
      radii.push(r);
      prevR = r;
    }
    return radii;
  }, [shells, haloRadius, arcStep, minRingGap]);

  const outerRadius = shellRadii.length ? shellRadii[shellRadii.length - 1] : 68;
  const halfView = Math.max(142, Math.ceil(outerRadius + electronR + 12));
  const electronShadowD = useMemo(() => crescentShadowPath(electronR), [electronR]);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`${-halfView} ${-halfView} ${halfView * 2} ${halfView * 2}`}
      role="img"
      aria-label={`Diagram atom Bohr aktif dengan ${protons} proton, ${neutrons} neutron, dan ${electrons} elektron`}
      style={{ maxWidth: '100%', height: 'auto', overflow: 'visible' }}
    >
      {rippleTick > 0 && (
        <circle
          key={rippleTick}
          cx={0}
          cy={0}
          r={outerRadius}
          fill="none"
          stroke="#8885D2"
          strokeWidth="2.5"
          opacity="0"
        >
          <animate attributeName="r" from="38" to={outerRadius + 16} dur="0.45s" begin="0s" fill="freeze" />
          <animate attributeName="opacity" values="0.75;0" dur="0.45s" begin="0s" fill="freeze" />
        </circle>
      )}

      {shellRadii.map((radius, idx) => {
        const isValenceShell = idx === shellRadii.length - 1;
        return (
          <circle
            key={`ring-${idx}`}
            cx={0}
            cy={0}
            r={radius}
            fill="none"
            stroke={isValenceShell ? '#C8C7EA' : '#E2E1DF'}
            strokeWidth="2.2"
            data-shell-radius={Math.round(radius)}
          />
        );
      })}

      <NucleusCluster protons={protons} neutrons={neutrons} isUnstable={isUnstable} haloRadius={haloRadius} />

      {shells.map((count, sIdx) => {
        const radius = shellRadii[sIdx];
        const angularSpeed = (sIdx % 2 === 0 ? 1 : -1) * (0.95 / (sIdx + 0.8));
        const startOffset = -Math.PI / 2 + anglePhase * angularSpeed + sIdx * 0.4;
        const isValenceShell = sIdx === shells.length - 1;

        return Array.from({ length: count }).map((__, eIdx) => {
          const theta = startOffset + (eIdx * 2 * Math.PI) / count;
          const ex = Math.cos(theta) * radius;
          const ey = Math.sin(theta) * radius;
          const clickable = Boolean(onElectronClick && isValenceShell);

          return (
            <g
              key={`e-${sIdx}-${eIdx}`}
              transform={`translate(${ex.toFixed(2)}, ${ey.toFixed(2)})`}
              onClick={clickable ? onElectronClick : undefined}
              style={{ cursor: clickable ? 'pointer' : 'default' }}
            >
              {clickable && <circle cx={0} cy={0} r={13} fill="transparent" />}
              <circle cx={0} cy={0} r={electronR} fill="#8885D2" data-electron="true" />
              <path d={electronShadowD} fill="#716EB8" />
            </g>
          );
        });
      })}
    </svg>
  );
}
