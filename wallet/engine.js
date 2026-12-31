'use strict';

// Inputs use dollars, percentage points for cash back, and cents per point.
// Keep fractional cents until the whole wallet has been valued.
function evaluateWallet(data, ids, spending) {
  const cents = dollars => Math.round(dollars * 100 + 1e-8);
  const cards = ids.map(id => {
    const card = data.cards[id];
    const program = data.programs[card.currency];
    const unlocked = card.currency === 'cash' || !program.requires.length ||
      program.requires.some(required => ids.includes(required));
    const value = card.currency === 'cash' ? 1 : unlocked ? program.value : program.fallback;
    return {id, card, value};
  });
  const allocations = [];
  const points = Object.fromEntries(Object.keys(data.programs).map(id=>[id,0]));
  let cashBack = 0;
  let rewards = 0;
  for (const row of spending) {
    let best;
    for (const {id, card, value} of cards) {
      if (card.network === row.excluded) continue;
      const rate = card.rates[row.category] ?? card.base;
      const percent = rate * value;
      if (!best || percent > best.percent) {
        best = {id, rate, percent, reward:row.amount * percent / 100};
      }
    }
    if (!best) return null; // A wallet must cover every included dollar.
    const currency = data.cards[best.id].currency;
    const earned = currency === 'cash' ? null : row.amount * best.rate;
    if (earned === null) cashBack += best.reward;
    else points[currency] += earned;
    allocations.push({...best, points:earned, category:row.category, excluded:row.excluded, amount:row.amount});
    rewards += best.reward;
  }
  const feeCents = cards.reduce((sum,{card})=>sum+cents(card.fee)-cents(card.benefits),0);
  const rewardCents = cents(rewards);
  return {ids, allocations, points, cashBack, rewards:rewardCents/100, cost:feeCents/100, net:(rewardCents-feeCents)/100};
}

// Visit smaller wallets first. No bit masks or maximum wallet size.
function* combinations(ids, size, start=0, chosen=[]) {
  if (!size) { yield chosen.slice(); return; }
  for (let i=start; i<=ids.length-size; i++) {
    chosen.push(ids[i]);
    yield* combinations(ids,size-1,i+1,chosen);
    chosen.pop();
  }
}

// Yield periodically so browser callers can show progress and cancel by navigating away.
// The display limit affects retained results only, never the combinations evaluated.
function* optimizeWallet(data, limit=50) {
  const enabled=Object.keys(data.cards).filter(id=>data.cards[id].on);
  const spending=data.spending.filter(r=>r.on && r.amount>0);
  const results=[];
  let checked=0, feasible=0;
  const total=2**enabled.length-1;
  for (let size=1;size<=enabled.length;size++) {
    for (const ids of combinations(enabled,size)) {
      const result=evaluateWallet(data,ids,spending);
      if (result) {
        feasible++;
        // A discarded smaller wallet cannot outrank the retained list later.
        const competitive=results.length<limit || result.net>results.at(-1).net;
        if (competitive && !results.some(other=>other.net===result.net &&
            other.ids.every(id=>ids.includes(id)))) {
          const index=results.findIndex(other=>other.net<result.net);
          results.splice(index<0?results.length:index,0,result);
          if (results.length>limit) results.pop();
        }
      }
      if (++checked%512===0) yield {checked,total};
    }
  }
  return {results,checked,total,feasible};
}

if (typeof module!=='undefined') module.exports={optimizeWallet,evaluateWallet};
