const {test}=require('node:test');
const assert=require('node:assert/strict');
const {optimizeWallet}=require('./engine');
const card=(extra={})=>({on:true,network:'Visa',fee:0,benefits:0,base:1,rates:{},currency:'cash',...extra});
const spend=(amount,excluded='')=>({on:true,category:'food',amount,excluded});
function run(cards,spending=[spend(100)],programs={}){
  const engine=optimizeWallet({cards,spending,programs});
  let step;
  do step=engine.next();while(!step.done);
  return step.value;
}
test('split network spending, pay each fee once and use base rates',()=>{
  const cards={a:card({network:'Amex',rates:{food:4},fee:30,benefits:29}),v:card({base:2})};
  const r=run(cards,[spend(100),spend(100),spend(20,'Amex'),{...spend(999),on:false}]);
  assert.equal(r.feasible,2);
  assert.equal(r.results[0].net,7.4);
  assert.deepEqual(r.results[0].allocations.map(a=>a.id),['a','a','v']);
});
test('hold a card to unlock points, otherwise use fallback',()=>{
  const cards={free:card({currency:'pts',base:5}),unlock:card({fee:95})};
  const programs={pts:{requires:['unlock'],value:1.7,fallback:1}};
  const r=run(cards,[spend(4000)],programs);
  assert.equal(r.results[0].net,245);
  assert.equal(r.results[0].points.pts,20000);
  assert.equal(r.results[0].cashBack,0);
  assert.equal(r.results[0].allocations[0].id,'free');
  cards.unlock.on=false;
  assert.equal(run(cards,[spend(4000)],programs).results[0].net,200);
});
test('separate raw points by program from cash back',()=>{
  const cards={a:card({network:'Amex',currency:'amex',base:4}),b:card({base:3})};
  const program={value:1.7,fallback:1,requires:[]};
  const r=run(cards,[spend(100),spend(20,'Amex')],{amex:program,citi:program});
  assert.deepEqual(r.results[0].points,{amex:400,citi:0});
  assert.deepEqual(r.results[0].allocations.map(a=>a.points),[400,null]);
  assert.equal(r.results[0].cashBack,0.6);
});
test('keep equal alternatives but remove redundant supersets',()=>{
  const r=run({a:card(),b:card()});
  assert.deepEqual(r.results.map(x=>x.ids),[['a'],['b']]);
});
test('no eligible cards',()=>{
  assert.equal(run({}).checked,0);
  assert.equal(run({a:card()},[spend(99,'Visa')]).results.length,0);
});
test('include benefits even without spending, round at wallet level',()=>{
  const r=run({a:card({base:2}),b:card({benefits:10})},[spend(.25),spend(.25)]);
  assert.equal(r.results[0].net,10.01);
});
test('evaluate past the first progress batch',()=>{
  const cards=Object.fromEntries(Array.from({length:11},(_,i)=>[i,card({benefits:1})]));
  const r=run(cards);
  assert.equal(r.checked,2047);
  assert.equal(r.results[0].ids.length,11);
});
