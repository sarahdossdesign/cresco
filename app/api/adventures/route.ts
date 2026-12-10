import { NextResponse } from 'next/server';
import { calculate, validateDecisions } from '../../../lib/calculate';
import { database } from '../../../lib/database';
import { moneyArchetype } from '../../../lib/multiverse';

export async function POST(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return NextResponse.json({error:'Missing adventure.'}, {status:400});
  const decoder = new TextDecoder();
  let body = '';
  let size = 0;
  let payload;
  try {
    for (;;) {
      const {done,value} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 4096) {
        await reader.cancel();
        return NextResponse.json({error:'Adventure data is too large.'}, {status:413});
      }
      body += decoder.decode(value, {stream:true});
    }
    payload = JSON.parse(body + decoder.decode());
  } catch {
    return NextResponse.json({error:'Invalid adventure data.'}, {status:400});
  }
  const plan = validateDecisions(payload?.plan);
  const action = payload?.action;
  if (!plan || (action !== 'save' && action !== 'share')) return NextResponse.json({error:'Check your choices and try again.'}, {status:400});

  try {
    const client = database();
    if (!client) return NextResponse.json({error:'Saving and share links are unavailable until Supabase is connected.'}, {status:503});
    const result = calculate(plan);
    const archetype = moneyArchetype(plan);
    const id = crypto.randomUUID();
    const shareId = action === 'share' ? crypto.randomUUID() : null;
    const {error} = await client.from('adventures').insert({
      id, share_id:shareId, growth_path:plan.path, archetype,
      decisions:{move:plan.extra === 0 ? 'stay' : plan.extra < 100 ? 'small_change' : 'larger_change', turning_point:plan.event},
      summary:result.kind === 'portfolio'
        ? {outcome:'portfolio', change:Math.sign(result.chosen.balance - result.original.balance)}
        : {outcome:'timeline', reachable:result.chosen !== null, goal_reached:result.chosen === 0},
    });
    if (error) {
      console.error('Cresco adventure insert failed', error.code);
      return NextResponse.json({error:'Couldn’t save your adventure. Try again in a moment.'}, {status:502});
    }
    return NextResponse.json({id, ...(shareId ? {shareUrl:`/share/${shareId}`} : {})}, {status:201});
  } catch {
    return NextResponse.json({error:'Couldn’t connect to the save service. Try again in a moment.'}, {status:502});
  }
}
