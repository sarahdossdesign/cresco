import { ArrowDown, ArrowRight, ArrowUpRight, Asterisk, GitBranch, Globe2 } from 'lucide-react';
import { paths, type Path } from '../lib/paths';
import { HeroArt, PathArt } from './art';

export function Landing({onStart}: {onStart: () => void}) {
  return <main className="landing shell">
    <div className="masthead"><span><Globe2 size={15}/> AN INTERACTIVE MONEY STORY</span><span>EST. 2 MIN <i/></span></div>
    <section className="hero">
      <div className="hero-copy">
        <p className="eyebrow"><span className="signal"/> THE FINANCIAL ADVENTURE</p>
        <h1>Your future<br className="desktop-break"/> isn’t written<br className="desktop-break"/> <em>yet.</em></h1>
        <p className="lede">One life. Different choices. Endless possibilities. Discover where your money could take you.</p>
        <button className="primary hero-cta" onClick={onStart}>Find your future <ArrowUpRight size={21}/></button>
      </div>
      <figure className="hero-figure">
        <HeroArt/>
        <figcaption className="figure-top"><span>FIG. 01</span><span>THE SHAPE OF POSSIBILITY</span></figcaption>
        <div className="figure-key" aria-hidden="true"><span>FREEDOM</span><span>HOME</span><span>EXPLORER</span></div>
        <div className="figure-bottom"><GitBranch size={15}/> ONE LIFE. MANY FUTURES.</div>
      </figure>
    </section>
    <footer className="land-footer"><p><Asterisk size={21}/> No jargon. No judgment. Just possibilities.</p><button onClick={onStart}>EXPLORE THE PATHS <ArrowDown size={15}/></button></footer>
  </main>;
}

export function SelectPath({onSelect}: {onSelect: (path: Path) => void}) {
  return <main className="shell selection">
    <p className="eyebrow"><span className="signal"/> CHOOSE YOUR PATH</p>
    <h1 tabIndex={-1}>What are you<br/> growing towards?</h1>
    <div className="path-grid">
      {(Object.keys(paths) as Path[]).map(key => {
        const path = paths[key];
        return <button key={key} className="path-card" onClick={() => onSelect(key)} style={{'--path': path.accent} as React.CSSProperties}>
          <span className="path-index">PATH {path.number} / {path.name.toUpperCase()}</span>
          <PathArt path={key}/>
          <span className="path-title">{path.title}</span>
          <span className="path-description">{path.description}</span>
          <span className="path-arrow"><ArrowRight size={23}/></span>
        </button>;
      })}
    </div>
  </main>;
}
