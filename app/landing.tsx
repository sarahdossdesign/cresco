import { ArrowRight, ArrowUpRight, GitBranch } from 'lucide-react';
import { paths, type Path } from '../lib/paths';
import { HeroArt, PathArt } from './art';

export function Landing({onStart,onExplore}: {onStart: () => void;onExplore:()=>void}) {
  return <main className="landing shell companion-landing">
    <section className="hero">
      <div className="hero-copy">
        <p className="eyebrow"><span className="signal"/> DREAM IT. PLAN IT. LIVE IT.</p>
        <h1 tabIndex={-1}>A wishlist<br/> for your <em>life.</em></h1>
        <p className="lede">Everything you want. Everything you’re working towards. Every possibility in between.</p>
        <div className="landing-actions">
          <button className="primary" onClick={onStart}>Start building your future <ArrowUpRight size={20}/></button>
          <button className="text-button" onClick={onExplore}>Explore the multiverse <ArrowUpRight size={16}/></button>
        </div>
      </div>
      <figure className="hero-figure">
        <HeroArt/>
        <figcaption className="figure-top"><span>FIG. 01</span><span>THE SHAPE OF POSSIBILITY</span></figcaption>
        <div className="figure-bottom"><GitBranch size={15}/> ONE LIFE. INFINITE POSSIBILITIES.</div>
      </figure>
    </section>
    <p className="landing-note">Make room for the life you actually want.</p>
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
