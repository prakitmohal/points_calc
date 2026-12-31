'use strict';
const $ = selector => document.querySelector(selector);
const key = 'points-tracker.inputs.v1';
const statusLabel = $('#status');
let data = structuredClone(initial), page = 'My Cards', expanded = new Set(['savor']);
try {
  data = JSON.parse(localStorage.getItem(key)) || data;
  if(!Object.hasOwn(data.categories,'default')){
    data.categories.default=initial.categories.default;
    localStorage.setItem(key,JSON.stringify(data));
  }
  if(data.spending.some(r=>!r.category)){
    for(const r of data.spending)if(!r.category)r.category='default';
    localStorage.setItem(key,JSON.stringify(data));
  }
  if (Object.hasOwn(data,'conversions')) {
    delete data.conversions;
    localStorage.setItem(key, JSON.stringify(data));
  }
  statusLabel.textContent = 'My Wallet';
} catch { statusLabel.textContent = 'Browser storage unavailable'; }

const dollars = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:2});
const money = dollars.format;
const entries = Object.entries;
const networks = ['Amex','Visa','Mastercard','Discover'];
const issuersByProgram = {amex:'American Express',chase:'Chase',capone:'Capital One',citi:'Citi'};
const themeButton=button('',()=>{
  const theme=document.documentElement.dataset.theme==='light'?'dark':'light';
  applyTheme(theme);
  try { localStorage.setItem(key+'.theme',theme); } catch {}
});
function applyTheme(theme){
  document.documentElement.dataset.theme=theme;
  themeButton.textContent=theme==='light'?'Dark mode':'Light mode';
}
applyTheme('dark');
try {applyTheme(localStorage.getItem(key+'.theme')||'dark')} catch {}
statusLabel.after(themeButton);
const lookup = items => Object.fromEntries(entries(items).map(([k,v])=>[k,v.name]));
const options = list => Object.fromEntries(list.map(v=>[v,v]));
const uid = () => crypto.randomUUID();
let watchers = [];
function el(tag, cls='', ...children) {
  const node = document.createElement(tag);
  node.className = cls;
  node.append(...children);
  return node;
}
const div = (...children) => el('div','',...children);
const line = (...children) => el('div','line',...children);
const field = (name,input) => el('label','',name,input);
function live(fn,tag='small') {
  const node=el(tag);
  watchers.push(()=>node.textContent=fn());
  return node;
}
function save(redraw=false) {
  try {
    localStorage.setItem(key,JSON.stringify(data));
    statusLabel.textContent='Saved in this browser';
  } catch { statusLabel.textContent='Not saved · use Save Wallet'; }
  if(redraw) render();
  else watchers.forEach(fn=>fn());
}
function button(text,action,cls='') {
  const b=el('button',cls,text);
  b.type='button';
  b.onclick=action;
  return b;
}
function input(obj,k,title,type='number') {
  const n=el('input');
  n.type=type;
  n.setAttribute('aria-label',title);
  if(type==='number'){n.min=0;n.step='any';}
  n.value=obj[k];
  n.required=true;
  n.oninput=()=>{
    if(!n.validity.valid || !n.value.trim()) return;
    obj[k]=type==='number'?n.valueAsNumber:n.value.trim();
    save();
  };
  n.onblur=()=>n.value=obj[k];
  return n;
}
function check(value,title,change,cls='') {
  const n=el('input',cls);
  n.type='checkbox';n.checked=value;n.setAttribute('aria-label',title);
  n.onchange=()=>{change(n.checked);save(true)};
  return n;
}
const toggle=(obj,title)=>check(obj.on,title,v=>obj.on=v,'switch');
function select(items,value,title,change) {
  const n=el('select');
  n.setAttribute('aria-label',title);
  for(const [id,label] of entries(items)) n.add(new Option(label,id));
  n.value=value;
  n.onchange=()=>{change(n.value);save(true)};
  return n;
}
function form(placeholder,action,caption='Add') {
  const n=el('input');n.placeholder=placeholder;n.required=true;n.setAttribute('aria-label',placeholder);
  const f=el('form','',n,el('button','primary',caption));
  f.onsubmit=e=>{
    e.preventDefault();
    if(n.value.trim()){action(n.value.trim());save(true)}
  };
  return f;
}
const main=$('main');
function heading(action,fn) {
  main.append(el('section','',el('h1','',page),button(action,fn,'primary')));
}
function stats(items) {
  main.append(el('aside','',...entries(items).map(([title,fn])=>div(title,live(fn,'b')))));
}
function row(labels,items,cls='') {
  return el('div','row '+cls,...items.map((item,i)=>{
    const box=div(item);box.dataset.title=labels[i];return box;
  }));
}
function remove(title,action) {
  return button('Remove',()=>{if(confirm('Remove '+title+'?')){action();save(true)}},'quiet danger');
}
function cardsPage() {
  const cards=data.cards;
  heading('＋ Add card',()=>{
    const id=uid();
    cards[id]={name:'New card',issuer:'New issuer',network:'Visa',currency:'cash',on:true,fee:0,benefits:0,base:1,rates:{},color:'216e68'};
    expanded.add(id);save(true);
    const n=document.getElementById(id);n.scrollIntoView({block:'center'});n.select();
  });
  const active=()=>Object.values(cards).filter(c=>c.on);
  const total=k=>active().reduce((a,c)=>a+c[k],0);
  stats({'Included':()=>active().length+' / '+Object.keys(cards).length,'Annual fees':()=>money(total('fee')),
    'Benefits':()=>money(total('benefits')),'Net cost':()=>money(total('fee')-total('benefits'))});
  const labels=['Card','Annual fee ($)','Benefits / yr ($)','Net cost','Include'];
  const issuers=new Set(['Capital One','Chase','American Express','Citi',...Object.values(cards).map(c=>c.issuer)]);
  for(const issuer of issuers){
    const group=entries(cards).filter(([,c])=>c.issuer===issuer);
    if(!group.length)continue;
    const panel=el('div','panel',el('h3','',issuer,'  ·  ',live(()=>money(group.reduce((a,[,c])=>a+(c.on?c.fee-c.benefits:0),0))+' net / yr')),el('div','row head',...labels.map(t=>div(t))));
    main.append(panel);
    for(const [id,c] of group){
      const open=expanded.has(id);
      const name=button('',()=>{open?expanded.delete(id):expanded.add(id);render()},'name');
      name.setAttribute('aria-expanded',open);
      const art=el('span','art');art.style.setProperty('--color','#'+c.color);
      name.append(art,div(live(()=>c.name+(open?'  ▴':'  ▾'),'b'),el('small','',c.network+' · '+(c.currency==='cash'?'Cash back':data.programs[c.currency].name))));
      panel.append(row(labels,[name,input(c,'fee',c.name+' fee'),input(c,'benefits',c.name+' benefits'),live(()=>money(c.fee-c.benefits),'b'),toggle(c,'Include '+c.name)]));
      if(open)panel.append(cardEditor(id,c));
    }
  }
}
function reorderKeys(obj,keys){
  for(const k of keys){const value=obj[k];delete obj[k];obj[k]=value}
}
function sortable(container,items,commit){
  const keys=new Map();
  const order=()=>Array.from(container.children).filter(node=>keys.has(node));
  return (node,key,label)=>{
    keys.set(node,key);
    node.classList.add('sortable');
    const grip=button('⠿',()=>{},'grip');
    grip.title='Drag to reorder or use ↑ and ↓';
    grip.setAttribute('aria-label','Move '+label);
    node.prepend(grip);
    function finish(){
      const sorted=order();
      commit(sorted.map(row=>keys.get(row)));
      save();
      statusLabel.textContent=statusLabel.textContent.startsWith('Saved')?
        'Saved · position '+(sorted.indexOf(node)+1)+' of '+items.length:statusLabel.textContent;
    }
    grip.onkeydown=e=>{
      if(!['ArrowUp','ArrowDown'].includes(e.key))return;
      e.preventDefault();
      const list=order(),up=e.key==='ArrowUp';
      const sibling=list[list.indexOf(node)+(up?-1:1)];
      if(!sibling)return;
      if(up)node.after(sibling);else node.before(sibling);
      finish();
    };
    grip.onpointerdown=e=>{
      if(e.button!==0||!e.isPrimary)return;
      container.setPointerCapture(e.pointerId);
      const original=order(),offset=e.clientY-node.getBoundingClientRect().top;
      let y=e.clientY,frame;
      node.classList.add('moving');
      function update(){
        const scroll=y<42?-10:y>innerHeight-42?10:0;
        if(scroll)window.scrollBy(0,scroll);
        node.style.transform='';
        const list=order(),index=list.indexOf(node);
        for(const [i,other] of list.entries()){
          if(other===node)continue;
          const rect=other.getBoundingClientRect();
          if(i<index&&y<rect.top+rect.height/2){other.before(node);break}
          if(i>index&&y>rect.top+rect.height/2)other.after(node);
        }
        node.style.transform='translateY('+(y-offset-node.getBoundingClientRect().top)+'px)';
        frame=requestAnimationFrame(update);
      }
      container.onpointermove=event=>{y=event.clientY};
      function stop(cancel){
        cancelAnimationFrame(frame);
        node.classList.remove('moving');node.style.transform='';
        container.onpointermove=container.onlostpointercapture=container.onpointerup=null;
        if(cancel){
          const end=order().at(-1).nextSibling;
          for(const row of original)container.insertBefore(row,end);
        }else finish();
      }
      container.onpointerup=event=>{
        y=event.clientY;cancelAnimationFrame(frame);update();stop(false);
      };
      container.onlostpointercapture=()=>stop(true);
      frame=requestAnimationFrame(update);
    };
  };
}
function cardEditor(id,c){
  const box=el('div','edit');
  const title=input(c,'name','Card name','text');title.id=id;
  const issuer=input(c,'issuer','Issuer','text');issuer.setAttribute('list','issuers');
  const currencies={cash:'Cash back',...lookup(data.programs)};
  box.append(line(field('Card name',title),field('Issuer',issuer),
    field('Network',select(options(networks),c.network,'Network',v=>c.network=v)),
    field('Rewards',select(currencies,c.currency,'Rewards',v=>{
      c.currency=v;
    })),button('Done',()=>{expanded.delete(id);render()})));
  const unit=c.currency==='cash'?'%':'×';
  box.append(el('b','','Earning rates'),el('small','',' · Annual spending from My Spending'));
  const free=entries(data.categories).filter(([k])=>!(k in c.rates));
  const sortRates=sortable(box,Object.keys(c.rates),keys=>{
    reorderKeys(c.rates,keys);
  });
  for(const k of Object.keys(c.rates)){
    const picker=select(Object.fromEntries(entries(data.categories).filter(([id])=>id===k||!(id in c.rates))),k,'Bonus category',v=>{
      c.rates[v]=c.rates[k];delete c.rates[k];
    });
    const spend=data.spending.filter(s=>s.on&&s.category===k);
    const sum=rows=>rows.reduce((a,r)=>a+r.amount,0);
    const all=sum(spend),excluded=sum(spend.filter(s=>s.excluded===c.network));
    box.append(line(picker,input(c.rates,k,data.categories[k]+' rate'),unit,
      el('small','',!all?'No spending tracked':money(all-excluded)+' eligible'+(excluded?' · '+money(excluded)+' excluded':'')),
      button('Remove',()=>{delete c.rates[k];save(true)},'quiet')));
    sortRates(box.lastElementChild,k,data.categories[k]);
  }
  box.append(line('All other purchases',input(c,'base','Default rate'),unit));
  const actions=line();
  if(free.length)actions.append(select({'':'＋ Add bonus category',...Object.fromEntries(free)},'','Add bonus category',k=>{if(k)c.rates[k]=c.base}));
  actions.append(remove(c.name+' and its linked rules',()=>{
    delete data.cards[id];
    for(const p of Object.values(data.programs))p.requires=p.requires.filter(k=>k!==id);
  }));
  box.append(actions);return box;
}
function removeCategory(id){
  if(id==='default')return;
  const categories=data.categories;
  const rows=data.spending.filter(r=>r.category===id);
  const cards=Object.values(data.cards).filter(c=>Object.hasOwn(c.rates,id));
  const dialog=el('dialog','category-dialog');
  const alternatives=Object.fromEntries(entries(categories).filter(([k])=>k!==id));
  const target=select(alternatives,'default','Move spending to',()=>{});
  const keep=el('input');
  keep.type='checkbox';
  const note=el('p','muted');
  function preview(){
    keep.disabled=!target.value;
    if(keep.disabled)keep.checked=false;
    const conflicts=cards.filter(c=>Object.hasOwn(c.rates,target.value));
    note.textContent=keep.checked
      ? 'Move bonuses to '+categories[target.value]+'. Existing rates take priority on '+conflicts.length+' cards.'
      : 'Remove '+cards.length+' linked card bonuses. Other rates stay unchanged.';
  }
  target.onchange=keep.onchange=preview;
  preview();
  dialog.append(el('h2','','Remove '+categories[id]+'?'));
  if(rows.length||cards.length)dialog.append(field('Move spending to',target));
  if(rows.length)dialog.append(el('p','','Annual spending and network exclusions will move with this category.'));
  if(cards.length)dialog.append(el('label','line',keep,'Move bonuses too'),note);
  dialog.append(line(button('Cancel',()=>dialog.close()),button('Remove category',()=>{
    for(const row of rows)row.category=target.value;
    for(const card of cards){
      if(keep.checked&&target.value&&!Object.hasOwn(card.rates,target.value))
        card.rates[target.value]=card.rates[id];
      delete card.rates[id];
    }
    delete categories[id];
    dialog.close();
    save(true);
  },'danger')));
  dialog.onclose=()=>dialog.remove();
  document.body.append(dialog);
  dialog.showModal();
}
// Retain original spending records, including disabled rows and other network exclusions.
const cents=value=>Math.round(value*100);
const totalCents=rows=>rows.reduce((sum,r)=>sum+cents(r.amount),0);
function setBucket(category,rows,excluded,amount,on){
  const bucket=rows.filter(r=>r.excluded===excluded);
  let delta=amount-totalCents(bucket);
  if(!delta)return;
  if(!bucket.length){
    const record={category,name:data.categories[category],amount:0,excluded,on};
    data.spending.push(record);
    rows.push(record);
    bucket.push(record);
  }
  for(const record of bucket){
    const current=cents(record.amount);
    const change=Math.max(-current,delta);
    record.amount=(current+change)/100;
    delta-=change;
    if(!delta)break;
  }
}
function spendingPage(){
  const cats=data.categories;
  heading('＋ Add category',()=>{
    const dialog=el('dialog','category-dialog',el('h2','','Add spending category'));
    const add=form('Category name',name=>{
      if(Object.values(cats).some(t=>t.toLowerCase()===name.toLowerCase()))return alert('Category already exists.');
      const id=uid();
      cats[id]=name;
      data.spending.push({name,category:id,amount:0,on:true,excluded:''});
      dialog.close();
      requestAnimationFrame(()=>document.getElementById('annual-'+id)?.select());
    });
    add.append(button('Cancel',()=>dialog.close(),'quiet'));
    dialog.append(add);dialog.onclose=()=>dialog.remove();
    document.body.append(dialog);dialog.showModal();
  });
  const sum=(test=()=>true)=>totalCents(data.spending.filter(r=>r.on&&test(r)))/100;
  stats({'Annual spend':()=>money(sum()),'Monthly average':()=>money(sum()/12),
    'Amex eligible':()=>money(sum(r=>r.excluded!=='Amex')),'No Amex / yr':()=>money(sum(r=>r.excluded==='Amex'))});
  main.append(el('p','muted','Enter the full annual amount, then the portion spent where Amex isn’t accepted. Each category is available on My Cards.'));
  const labels=['Category','Annual total ($)','Of which, no Amex ($)','Include',''];
  const panel=el('div','panel',el('div','row budget head',...labels.map(t=>div(t))));
  const sort=sortable(panel,Object.keys(cats),keys=>reorderKeys(cats,keys));
  main.append(panel);
  for(const [id,name] of entries(cats)){
    const records=data.spending.filter(r=>r.category===id);
    const enabled=records.filter(r=>r.on);
    const on=enabled.length>0;
    const active=on?enabled:records.slice();
    const other=active.filter(r=>r.excluded&&r.excluded!=='Amex');
    const locked=totalCents(other);
    const values={annual:totalCents(active)/100,noAmex:totalCents(active.filter(r=>r.excluded==='Amex'))/100};
    const annual=input(values,'annual',name+' annual total');
    annual.id='annual-'+id;
    const noAmex=input(values,'noAmex',name+' no Amex');
    const warning=el('small','danger');
    warning.setAttribute('role','alert');
    function edit(){
      const total=cents(annual.valueAsNumber),part=cents(noAmex.valueAsNumber);
      if(!annual.validity.valid||!noAmex.validity.valid||part+locked>total){
        warning.textContent='Annual total must cover all excluded spending.';
        return;
      }
      warning.textContent='';
      values.annual=total/100;values.noAmex=part/100;
      const include=on||!records.length;
      setBucket(id,active,'Amex',part,include);
      setBucket(id,active,'',total-part-locked,include);
      if(!records.length&&total)included.checked=true;
      save();
    }
    annual.oninput=noAmex.oninput=edit;
    const amounts=div(noAmex,warning);
    annual.onblur=noAmex.onblur=event=>{
      if(event.relatedTarget===annual||event.relatedTarget===noAmex)return;
      if(warning.textContent){
        annual.value=values.annual;noAmex.value=values.noAmex;warning.textContent='';
      }
    };
    const included=check(on,'Include '+name,value=>{
      const current=data.spending.filter(r=>r.category===id);
      if(!current.length)data.spending.push({category:id,name,amount:0,on:value,excluded:''});
      const restore=current.some(r=>r.resume);
      for(const r of current){
        if(!value)r.resume=r.on;
        r.on=value&&(!restore||!!r.resume);
        if(value)delete r.resume;
      }
    },'switch');
    const title=input(cats,id,'Category name','text');
    if(id==='default')title.readOnly=true;
    const rename=title.oninput;
    title.oninput=()=>{
      const duplicate=entries(cats).some(([k,t])=>k!==id&&t.toLowerCase()===title.value.trim().toLowerCase());
      title.setCustomValidity(duplicate?'Category already exists':'');
      if(duplicate)title.reportValidity();else rename();
    };
    title.onblur=()=>{title.setCustomValidity('');title.value=cats[id]};
    const category=div(title);
    if(records.some(r=>r.excluded&&r.excluded!=='Amex')||on&&enabled.length<records.length){
      const extra=el('details','',el('summary','','Spending details'));
      for(const record of records)extra.append(line(field(record.name+(record.excluded?' · no '+record.excluded:''),toggle(record,'Include '+record.name)),money(record.amount)));
      category.append(extra);
    }
    const action=id==='default'?'':button('Remove',()=>removeCategory(id),'quiet danger');
    const item=row(labels,[category,annual,amounts,included,action],'budget');
    panel.append(item);sort(item,id,name);
  }
}
function valuesPage(){
  const programs=data.programs, cards=data.cards;
  heading('＋ Add currency',()=>{
    const id=uid();programs[id]={name:'New currency',value:1,fallback:1,requires:[]};
    save(true);document.getElementById(id).select();
  });
  main.append(el('small','','Enter cents per point. Leave qualifying cards blank to always use the standard value.'));
  const grid=el('div','issuer-grid');
  main.append(grid);
  const groups=new Map();
  for(const id of [...Object.keys(issuersByProgram),...Object.keys(programs).filter(k=>!Object.hasOwn(issuersByProgram,k))]){
    const p=programs[id];
    if(!p)continue;
    const issuer=issuersByProgram[id]||p.issuer||'Other';
    if(!groups.has(issuer)){
      const panel=el('div','panel',el('h3','',issuer==='American Express'?'Amex':issuer));
      groups.set(issuer,panel);grid.append(panel);
    }
    const name=input(p,'name','Currency name','text');name.id=id;
    const top=line(field('Currency',name),field('Value (¢)',input(p,'value',p.name+' value')));
    if(!issuersByProgram[id]){
      const choices=[...new Set([...Object.values(issuersByProgram),...Object.values(cards).map(c=>c.issuer)])];
      top.prepend(field('Issuer',select({'':'Choose issuer',...options(choices)},p.issuer||'','Issuer',v=>p.issuer=v)));
    }
    if(p.requires.length)top.append(field('Fallback (¢)',input(p,'fallback',p.name+' fallback')));
    if(!Object.values(cards).some(c=>c.currency===id))
      top.append(remove(p.name,()=>delete programs[id]));
    const choices=el('div','checks');
    for(const [k,c] of entries(cards)){
      const issuerName=c.issuer.trim().toLowerCase();
      const matches=issuerName===issuer.toLowerCase()||(issuer==='American Express'&&issuerName==='amex');
      if(!matches&&!p.requires.includes(k))continue;
      choices.append(field(check(p.requires.includes(k),c.name,yes=>{
        p.requires=yes?[...p.requires,k]:p.requires.filter(v=>v!==k);
      }),matches?c.name:c.name+' (previous selection · '+c.issuer+')'));
    }
    if(!choices.children.length)choices.append(el('small','','No cards for this issuer yet.'));
    const summary=live(()=>p.requires.length?'Requires any of '+p.requires.map(k=>cards[k].name).join(', '):'No qualifying card required','span');
    const details=el('details','',el('summary','',summary),el('div','pad',choices));
    details.open=expanded.has(id);
    details.ontoggle=()=>{if(details.isConnected)details.open?expanded.add(id):expanded.delete(id)};
    groups.get(issuer).append(el('div','pad',top,details));
  }
}
function optimizerPage(){
  const progress=el('p','muted','Evaluating wallets…');
  progress.setAttribute('role','status');
  main.append(el('section','',el('h1','','Optimizer')),progress);
  if(!data.spending.some(r=>r.on&&r.amount>0)){
    progress.textContent='Include spending in My Spending to compare wallets.';
    return;
  }
  const run=optimizeWallet(data);
  function advance(){
    if(!progress.isConnected)return;
    const {done,value}=run.next();
    if(!done){
      progress.textContent='Checked '+value.checked.toLocaleString()+' of '+value.total.toLocaleString()+' wallets…';
      setTimeout(advance,0);
      return;
    }
    const {results,checked,feasible}=value;
    if(!results.length){
      progress.textContent=checked?'No wallet covers all spending. Check network exclusions and included cards.':'Include at least one card in My Cards.';
      return;
    }
    progress.textContent=checked.toLocaleString()+' wallets checked · '+feasible.toLocaleString()+' cover all spending · '+results.length+' shown after ties and ranking';
    const names=r=>r.ids.map(id=>data.cards[id].name).join(' · ');
    const report=div();
    const pick=el('select');
    pick.setAttribute('aria-label','Ranked wallets');
    results.forEach((r,i)=>pick.add(new Option((i+1)+'. '+money(r.net)+' — '+names(r),i)));
    function show(){
      const r=results[pick.selectedIndex];
      report.replaceChildren();
      const stat=(name,value)=>div(name,el('b','',money(value)));
      report.append(el('aside','',stat('Annual net value',r.net),stat('Rewards',r.rewards),stat('Fees less benefits',r.cost)));
      const panel=el('div','panel',el('h3','',names(r)));
      const formatPoints=n=>n.toLocaleString('en-US',{maximumFractionDigits:6});
      const labels=['Spending','Annual','Card','Points','Return','Rewards'];
      panel.append(el('div','row strategy head',...labels.map(t=>div(t))));
      for(const a of r.allocations){
        const category=data.categories[a.category]+(a.excluded?' · no '+a.excluded:'');
        const card=data.cards[a.id];
        const rate=a.rate+(card.currency==='cash'?'%':'×');
        panel.append(row(labels,[category,money(a.amount),div(card.name,el('small','',rate)),
          a.points===null?'—':formatPoints(a.points),+a.percent.toFixed(4)+'%',money(a.reward)],'strategy'));
      }
      report.append(panel);
      const labelsByProgram={amex:'Amex',capone:'Capital One',chase:'Chase',citi:'Citi'};
      const totals=el('aside','point-totals');
      for(const [id,points] of entries(r.points)){
        totals.append(div((labelsByProgram[id]||data.programs[id].name)+' points',
          el('b','',formatPoints(points))));
      }
      if(r.cashBack>0)totals.append(stat('Cash back',r.cashBack));
      report.append(totals);
      const unused=r.ids.filter(id=>!r.allocations.some(a=>a.id===id));
      if(unused.length)report.append(el('p','','Held without spending: '+unused.map(id=>data.cards[id].name).join(', ')));
      report.append(el('small','','Totals use unrounded rewards. Equal returns use the first eligible card in wallet order.'));
    }
    pick.onchange=show;
    main.append(field('Compare wallets by annual net value',pick),el('br'),report);
    show();
  }
  advance();
}
function render(){
  watchers=[];
  main.replaceChildren();
  const list=el('datalist');list.id='issuers';
  for(const issuer of new Set(Object.values(data.cards).map(c=>c.issuer)))list.append(new Option(issuer,issuer));
  main.append(list);
  const screens={'My Cards':cardsPage,'My Spending':spendingPage,'Point Values':valuesPage,'Optimizer':optimizerPage};
  $('nav').replaceChildren(...Object.keys(screens).map(title=>button(title,()=>{
    page=title;render();window.scrollTo(0,0);
  },title===page?'active':'')));
  screens[page]();
  watchers.forEach(fn=>fn());
}
function readBackup(text){
  const config=JSON.parse(text);
  const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  const dictionary=v=>object(v)&&Object.keys(v).every(k=>/^[a-z0-9_-]+$/i.test(k)&&!(k in Object.prototype));
  const name=v=>typeof v==='string'&&v.trim();
  const amount=v=>Number.isFinite(v)&&v>=0;
  const ref=(map,k)=>name(k)&&Object.hasOwn(map,k);
  function verify(valid,section){
    if(!valid)throw Error('Invalid '+section+' in this wallet file.');
  }
  verify(object(config),'configuration');
  const {categories,spending,cards,programs}=config;
  verify(dictionary(categories)&&Object.values(categories).every(name),'categories');
  categories.default??=initial.categories.default;
  verify(Array.isArray(spending),'spending list');
  for(const r of spending){
    verify(object(r)&&name(r.name)&&amount(r.amount)&&typeof r.on==='boolean'&&
      (r.excluded===''||networks.includes(r.excluded)),'spending row');
    if(r.category==='')r.category='default';
    verify(ref(categories,r.category),'spending category');
  }
  verify(dictionary(cards)&&dictionary(programs),'cards or currencies');
  for(const c of Object.values(cards)){
    verify(object(c)&&name(c.name)&&name(c.issuer)&&networks.includes(c.network)&&
      typeof c.on==='boolean'&&[c.fee,c.benefits,c.base].every(amount)&&
      typeof c.color==='string'&&/^[a-f0-9]{6}$/i.test(c.color)&&
      (c.currency==='cash'||ref(programs,c.currency)),'card');
    verify(dictionary(c.rates)&&entries(c.rates).every(([id,v])=>ref(categories,id)&&amount(v)),'bonus rates');
  }
  for(const p of Object.values(programs)){
    verify(object(p)&&name(p.name)&&amount(p.value)&&amount(p.fallback)&&
      (!p.issuer||name(p.issuer))&&Array.isArray(p.requires)&&p.requires.every(k=>ref(cards,k)),'point values');
  }
  return {categories,spending,cards,programs};
}
$('#import').onclick=()=>$('#backup').click();
$('#backup').onchange=async event=>{
  const file=event.target.files[0];
  event.target.value='';
  if(!file)return;
  let next;
  try { next=readBackup(await file.text()); }
  catch(error){alert('Could not load this file. Your wallet is unchanged.\n'+error.message);return}
  const count=obj=>Object.keys(obj).length;
  const annual=totalCents(next.spending.filter(r=>r.on))/100;
  const dialog=el('dialog','category-dialog',el('h2','','Load Wallet?'),
    el('p','',file.name),
    el('p','',count(next.cards)+' cards · '+count(next.categories)+' categories · '+count(next.programs)+' currencies'),
    el('b','',money(annual)+' annual spending'),
    el('p','','This replaces your current wallet in this browser. Save a copy first to keep it.'),
    line(button('Cancel',()=>dialog.close()),button('Save Current Wallet',()=>$('#export').click()),
      button('Load Wallet',()=>{
        try {localStorage.setItem(key,JSON.stringify(next))}
        catch {alert('Could not save this wallet in your browser. Your current wallet is unchanged.');return}
        data=next;expanded.clear();dialog.close();render();
        statusLabel.textContent='Wallet loaded and saved';window.scrollTo(0,0);
      },'primary')));
  dialog.onclose=()=>dialog.remove();
  document.body.append(dialog);dialog.showModal();
};
$('#export').onclick=()=>{
  const link=el('a');
  link.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  link.download='my-wallet.json';link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
$('#reset').onclick=()=>{
  if(confirm('Reset your wallet to its starting values? This replaces your current edits.')){
    data=structuredClone(initial);expanded=new Set(['savor']);save(true);
  }
};
render();
