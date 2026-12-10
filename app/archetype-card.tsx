'use client';

import { useRef, useState, type CSSProperties } from 'react';
import { Download } from 'lucide-react';
import { archetypes, type Archetype } from '../lib/multiverse';
import { paths, type Path } from '../lib/paths';
import { IdentityArt } from './art';

export function ArchetypeCard({identity,path,download = false}: {identity:Archetype;path:Path;download?:boolean}) {
  const card = useRef<HTMLDivElement>(null);
  const [error,setError] = useState('');
  const archetype = archetypes[identity];

  async function downloadCard() {
    try {
      setError('');
      const artwork = card.current?.querySelector('svg');
      if (!artwork) throw new Error();
      const svg = artwork.cloneNode(true) as SVGElement;
      svg.setAttribute('xmlns','http://www.w3.org/2000/svg');
      svg.setAttribute('color','#101010');
      svg.setAttribute('width','900');
      svg.setAttribute('height','625');
      const picture = new Image();
      picture.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg));
      await Promise.all([picture.decode(), document.fonts.ready]);
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1920;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error();
      ctx.fillStyle = archetype.accent;
      ctx.fillRect(0,0,1080,1920);
      ctx.fillStyle = '#101010';
      ctx.font = '700 100px "Space Grotesk Variable", sans-serif';
      ctx.fillText('cresco.',80,150);
      ctx.font = '650 29px "Inter Variable", sans-serif';
      ctx.fillText(`MY MONEY ARCHETYPE  /  ${paths[path].name.toUpperCase()}`,80,267);
      ctx.drawImage(picture,90,342,900,625);
      ctx.font = '650 151px "Space Grotesk Variable", sans-serif';
      ctx.fillText('The',80,1110);
      ctx.fillText(archetype.name.slice(4),80,1255,920);
      ctx.font = '600 53px "Space Grotesk Variable", sans-serif';
      ctx.fillText(archetype.line,80,1370,920);
      ctx.beginPath();
      ctx.moveTo(80,1610);
      ctx.lineTo(1000,1610);
      ctx.stroke();
      ctx.font = '650 47px "Space Grotesk Variable", sans-serif';
      ctx.fillText('Grow into your future.',80,1735);
      ctx.font = '500 33px "Inter Variable", sans-serif';
      ctx.fillText('Discover your own financial multiverse.',80,1810,920);
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve,'image/png'));
      if (!blob) throw new Error();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `cresco-${identity}.png`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url),1000);
    } catch {
      setError('Couldn’t download the card. Please try again.');
    }
  }

  return <div className="share-card-group">
    <div className="share-card" ref={card} style={{'--identity':archetype.accent} as CSSProperties}>
      <span className="wordmark">cresco.</span>
      <p className="stat-label">MY MONEY ARCHETYPE / {paths[path].name.toUpperCase()}</p>
      <IdentityArt kind={identity}/>
      <p className="card-name">{archetype.name.replace('The ','The\n')}</p>
      <p className="card-line">{archetype.line}</p>
      <footer><strong>Grow into your future.</strong><p>Discover your own financial multiverse.</p></footer>
    </div>
    {download && <button className="secondary" onClick={downloadCard}><Download size={17}/> Download card</button>}
    {error && <p role="status" className="status">{error}</p>}
  </div>;
}
