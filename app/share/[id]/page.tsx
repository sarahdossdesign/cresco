import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { ArchetypeCard } from '../../archetype-card';
import { database } from '../../../lib/database';
import { archetypes, type Archetype } from '../../../lib/multiverse';
import { paths, type Path } from '../../../lib/paths';

export const metadata = {
  title:'A Cresco money archetype',
  description:'Discover your own financial multiverse.',
  robots:{index:false,follow:false},
};

export default async function SharedArchetype({params}: {params:Promise<{id:string}>}) {
  const {id} = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) notFound();
  const client = database();
  if (!client) notFound();
  const {data,error} = await client.from('adventures').select('archetype,growth_path').eq('share_id',id).maybeSingle();
  if (error) throw new Error('Could not load this shared archetype.');
  if (!data || !Object.hasOwn(archetypes,data.archetype) || !Object.hasOwn(paths,data.growth_path)) notFound();
  return <main className="shell shared-page">
    <ArchetypeCard identity={data.archetype as Archetype} path={data.growth_path as Path}/>
    <Link className="primary" href="/">Discover your future self <ArrowUpRight size={19}/></Link>
  </main>;
}
