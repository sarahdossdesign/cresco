import type { Path } from '../lib/paths';

const colours = ['#D5FF3F', '#B69CFF', '#FF7849'];

export function HeroArt() {
  return <svg className="hero-art" viewBox="0 0 680 600" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Parallel lines branch into three possible futures in lime, lilac and coral">
    <defs>
      <pattern id="grid" width="38" height="38" patternUnits="userSpaceOnUse">
        <path d="M38 0H0V38" fill="none" stroke="#f5f5f0" strokeOpacity=".065"/>
      </pattern>
    </defs>
    <rect width="680" height="600" fill="#191a15"/>
    <rect width="680" height="600" fill="url(#grid)"/>
    <circle cx="403" cy="310" r="164" fill="none" stroke="#35362e" strokeDasharray="3 6"/>
    <circle cx="403" cy="310" r="212" fill="none" stroke="#35362e"/>
    <path d="M0 310H680M403 0V600" stroke="#383a30" strokeDasharray="4 8"/>
    {colours.map((color, branch) => <g key={color} className="stream" style={{animationDelay: `${branch * 130}ms`}} fill="none" stroke={color}>
      {Array.from({length: 13}, (_, i) => {
        const start = 520 + (branch * 12 + i) * 4;
        const band = i * 5.4;
        const curves = [
          `M-50 ${start} C110 ${start - 5} 159 ${473 + band} 237 ${355 + band} C319 ${230 + band} 280 ${183 + band} 408 ${155 + band} S553 ${108 + band} 720 ${-12 + band}`,
          `M-50 ${start} C118 ${start - 6} 169 ${489 + band} 257 ${380 + band} C347 ${272 + band} 378 ${258 + band} 482 ${269 + band} S618 ${299 + band} 720 ${197 + band}`,
          `M-50 ${start} C124 ${start - 8} 196 ${508 + band} 276 ${418 + band} C363 ${322 + band} 419 ${352 + band} 501 ${386 + band} S611 ${442 + band} 720 ${381 + band}`,
        ];
        return <path key={i} d={curves[branch]} strokeWidth={i === 0 ? 2 : 1.35} opacity={1 - i * .025}/>;
      })}
    </g>)}
    <g fill="none" stroke="#f5f5f0" strokeOpacity=".55">
      <path d="M39 44h18m-9-9v18m583 499h18m-9-9v18"/>
      <circle cx="403" cy="310" r="5"/>
    </g>
  </svg>;
}

export function PathArt({path}: {path: Path}) {
  return <svg viewBox="0 0 320 208" aria-hidden="true" className="path-art" fill="none" stroke="currentColor">
    {Array.from({length: 15}, (_, i) => {
      if (path === 'freedom') return <ellipse key={i} cx={157+i*1.5} cy={128-i*4} rx={112-i*4} ry={50-i*1.4} transform={`rotate(${-29+i*3} 160 104)`}/>;
      if (path === 'home') return <path key={i} d={`M${41+i*5} ${164-i*2}V${106+i*2}L160 ${19+i*6}l${119-i*5} ${87-i*4}v${58-i*4}Z`}/>;
      return <path key={i} d={`M${54+i*2} ${154-i*3} Q${85+i*5} ${31+i*3} ${155+i*3} ${98-i*4} T${270-i*3} ${52+i*5} Q${239-i*2} ${205-i*3} ${145-i*2} ${148+i*2} T${54+i*2} ${154-i*3}Z`}/>;
    })}
  </svg>;
}

import type { Archetype, Universe } from '../lib/multiverse';

export function IdentityArt({kind}: {kind: Archetype | Universe}) {
  return <svg viewBox="0 0 360 250" className="identity-art" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.3">
    <path d="M25 125H335M180 18V232" strokeDasharray="3 6" opacity=".3"/>
    <circle cx="180" cy="125" r="103" opacity=".23"/>
    {Array.from({length: 16}, (_, i) => {
      switch (kind) {
        case 'builder':
        case 'architect':
          return <path key={i} d={`M${34+i*5} ${205-i*3}h${49+i*2}v-${22+i*2}h${51+i}v-${25+i*2}h${51+i}v-${35+i*2}h${63-i*2}`} transform={kind === 'architect' ? 'rotate(-13 180 125)' : undefined}/>;
        case 'balancer':
          return <g key={i}><ellipse cx={126+i*2.8} cy="125" rx={82-i*2.8} ry={82-i*2.8}/><ellipse cx={234-i*2.8} cy="125" rx={82-i*2.8} ry={82-i*2.8}/></g>;
        case 'free':
        case 'explorer':
          return <path key={i} d={`M${29+i*4} ${164+i*2} C${80+i*6} ${16+i*5} ${123+i*5} ${35+i*5} ${194+i*2} ${113+i*4} S${273+i*3} ${220-i*6} ${327-i} ${139-i*5}`} transform={kind === 'explorer' ? 'rotate(-13 180 125)' : undefined}/>;
        case 'strategist':
          return <ellipse key={i} cx="180" cy="125" rx={143-i*5} ry={35+i*2.4} transform={`rotate(${i*12} 180 125)`}/>;
        case 'guardian':
          return <path key={i} d={`M180 ${16+i*5} L${294-i*6} ${62+i*3} Q${285-i*5} ${183-i*2} 180 ${234-i*6} Q${75+i*5} ${183-i*2} ${66+i*6} ${62+i*3} Z`}/>;
        case 'dreamer':
          return <path key={i} d={`M180 ${8+i*6} Q${188+i*2} ${115-i*2} ${326-i*8} 125 Q${188+i*2} ${135+i*2} 180 ${242-i*6} Q${172-i*2} ${135+i*2} ${34+i*8} 125 Q${172-i*2} ${115-i*2} 180 ${8+i*6}Z`}/>;
        case 'alchemist':
          return <rect key={i} x={105+i*3} y={50+i*3} width={150-i*6} height={150-i*6} transform={`rotate(${i*13} 180 125)`}/>;
      }
    })}
  </svg>;
}
