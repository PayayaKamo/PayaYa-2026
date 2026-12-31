'use strict';
// Games and charts use the same public diary entries as the calendar.
window.diaryFun = (() => {
 const unique=differentArt(pics);
 const button=(text,action,style='plain')=>`<button class="${style}" data-game="${action}">${text}</button>`;
 const rankOf=(a,k)=>1+entries.filter(b=>b[k]!=null&&b[k]>a[k]).length;
 function decorate(a,back){
  const info=$('.detail article');
  const metricBox=info.querySelector('.metrics');
  const ranks=[2,3,4].filter(k=>a[k]>0).map(k=>[k,rankOf(a,k)]).sort((x,y)=>x[1]-y[1]);
  const note=ranks.length&&ranks[0][1]<=20?'年度'+['','','点赞','收藏','留言'][ranks[0][0]]+'榜第 '+ranks[0][1]+' 名':'全年第 '+(ids.get(a)+1)+' 篇';
  metricBox.insertAdjacentHTML('beforebegin',`<small class="detailRank">${note}</small>`);
  if(back){
   const b=document.createElement('button');b.className='returnTo';b.textContent='← '+back.label;b.onclick=back.run;
   info.append(b);
  }
 }
 function pop(html){
  selected=null;returnTo=null;
  openDialog(html);
 }
 function room(name,title,body,extra=''){
  pop(`<div class="room ${extra}"><span class="chapter">${name}</span><h2 id="dialogTitle">${title}</h2>${body}</div>`);
 }
 put('#coupons',[
  ['pick','crown','选出年度最爱','8 张原画，7 次二选一','开选',byId('CmWciqWPkb-')||unique[0]],
  ['date','book','那天画了什么？','挑一个纪念日，翻到那一页','挑日子',best(unique,5)],
  ['guess','heart','猜猜谁的赞更多','随机 5 题，揭晓人气之选','开猜',best(unique,3)]
 ].map(([action,symbol,name,desc,verb,a],i)=>`<button class="coupon" data-game="${action}"><span class="ticketTag">${icon(symbol)} NO. 0${i+1}</span><strong>${name}</strong><span>${desc}</span><b>${verb} ${icon('arrow')}</b><span class="ticketArt">${pic(a)}</span></button>`).join(''));
 // Eight distinct illustrations enter a single-elimination bracket.
 let contenders=[],next=[],matchNo=0,champion=null;
 function startPicks(){
  const pool=unique.slice();
  for(let i=pool.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];
  }
  contenders=pool.slice(0,8);next=[];matchNo=0;champion=null;
  duel();
 }
 function duel(){
  const round=matchNo<4?'八进四':matchNo<6?'四进二':'最后一选';
  const cards=contenders.slice(0,2).map((a,i)=>`<button data-vote="${i}">${pic(a,true)}<strong>${esc(a[1])}</strong><span>${icon('heart')} 选这张</span></button>`).join('');
  pop(`<div class="quiz duel"><span class="chapter">MY FAVOURITE · ${matchNo+1} / 7</span><h2 id="dialogTitle">更喜欢哪一张？</h2><p>${round} · 凭第一眼的喜欢来选吧</p><div>${cards}</div><small>${Array.from({length:7},(_,i)=>`<i class="${i===matchNo?'here':i<matchNo?'past':''}"></i>`).join('')}</small></div>`);
 }
 function vote(i){
  if(contenders.length<2)return;
  next.push(contenders[i]);contenders.splice(0,2);matchNo++;
  if(!contenders.length){contenders=next;next=[]}
  if(contenders.length===1){champion=contenders[0];trophy()}
  else duel();
 }
 function trophy(){
  const a=champion;
  room('MY FAVOURITE · 07 / 07','你的年度最爱',`<button class="winnerPrint" data-game="chosen">${pic(a,true)}<strong>${esc(a[1])}</strong><span>${day(a[0])} · ${num(a[2])} 赞 · ${num(a[3])} 次收藏</span><i>${icon('crown')}</i></button>
  <div class="actions">${button('查看这幅画','chosen','solid')}${button('再选一轮','pick')}</div>`,'award');
 }
 // Day-of-year lookup, based solely on dates present in this report.
 let occasion=dates.has('07-24')?'07-24':span[0];
 function specialDate(){
  room('A DAY TO REMEMBER','那天画了什么？',`<p>选个生日或值得纪念的日子，看看当天的分享。</p><div class="dateSelect">
  <button data-shift="-1" aria-label="前一个分享日">←</button><select aria-label="纪念日月份" id="occasionM"></select><select aria-label="纪念日日期" id="occasionD"></select><button data-shift="1" aria-label="后一个分享日">→</button></div>
  <div id="dateSlip" aria-live="polite"></div>`,'occasion');
  put('#occasionM',Array.from(new Set(span.map(d=>d.slice(0,2))),m=>opt(m,Number(m)+' 月')).join(''));
  $('#occasionM').onchange=()=>{
   const m=$('#occasionM').value;
   const days=span.filter(d=>d.slice(0,2)===m);
   const exact=m+occasion.slice(2);
   occasion=dates.has(exact)?exact:days.find(d=>d>exact)||days.at(-1);fillDate();
  };
  $('#occasionD').onchange=()=>{occasion=$('#occasionD').value;fillDate()};
  fillDate();
 }
 function fillDate(){
  const mm=occasion.slice(0,2), group=dates.get(occasion);
  $('#occasionM').value=mm;
  put('#occasionD',span.filter(d=>d.startsWith(mm+'-')).map(d=>opt(d,Number(d.slice(3))+' 日')).join(''));
  $('#occasionD').value=occasion;
  const stamp=Date.parse('2026-'+occasion);
  const ordinal=(stamp-Date.UTC(2026,0,1))/86400000+1;
  const notice=mm==='12'&&D.asOf<'2026-12-31'?'<small>本次报告收录至 '+day(last)+'。</small>':'';
  put('#dateSlip',`<div class="dayStamp">2026 年的第 ${ordinal} 天 · 星期${'日一二三四五六'[new Date(stamp).getUTCDay()]}</div>${group.map(a=>`<button class="specialNote" data-occasion="${ids.get(a)}">${pic(a,true)}<span><strong>${esc(a[1])}</strong><small>${esc(a[8].join(' · '))}</small><span class="metrics">${[2,3,4].map(k=>meta(a,k)).join('')}</span></span></button>`).join('')}${notice}`);
 }
 const games={pick:startPicks,date:specialDate,guess:()=>play(),chosen:()=>show(champion,[champion],{label:'回到年度最爱',run:trophy})};
 document.addEventListener('click',e=>{
  const node=e.target.closest('button');if(!node)return;
  const v=node.dataset;
  if(v.game)games[v.game]?.();
  else if(v.vote!=null)vote(+v.vote);
  else if(v.shift){
   occasion=span[(span.indexOf(occasion)+span.length+Number(v.shift))%span.length];fillDate();
  }else if(v.occasion!=null)show(entries[+v.occasion],dates.get(occasion),{label:'回到纪念日',run:specialDate});
 });

 // On small screens the chart keeps all twelve labels; the exact value is in the detail slip.
 const months=Array.from({length:12},(_,i)=>entries.filter(a=>a[0].startsWith(pad(i+1)+'-')));
 const labels={2:'点赞',3:'收藏',4:'读者留言'};
 let measure=2,perPost=1,chosenMonth=null,monthPinned=false;
 function monthly(){
  const values=months.map(group=>{
   const rows=group.filter(a=>a[measure]!=null);
   const sum=rows.reduce((n,a)=>n+a[measure],0);
   return rows.length?(perPost?sum/rows.length:sum):null;
  });
  const high=Math.max(...values.filter(v=>v!=null));
  const peakMonth=values.indexOf(high);
  if(peakMonth<0){put('#barChart','暂无可比较的记录');put('#monthPick','');return}
  if(!monthPinned||values[chosenMonth]==null)chosenMonth=peakMonth;
  const how=perPost?'篇均':'合计';
  const fmt=v=>v==null?'—':perPost?v.toFixed(1):num(v);
  const digit=measure===2?'赞':unit[measure];
  const peaks=values.flatMap((v,i)=>v!=null&&v===high?[i+1+' 月']:[]).join('、');
  $('#barUnit').textContent=labels[measure]+' · '+how;
  $('#trendNote').textContent=peaks+'的'+(perPost?'篇均':'')+labels[measure]+(perPost?'数':'总数')+'最高，达到 '+fmt(high)+' '+digit+'。点月份看当月的人气作品。';
  put('#barChart',values.map((v,i)=>`<button data-bar="${i}" aria-pressed="${chosenMonth===i}" ${v==null?'disabled':''} aria-label="${i+1}月，${how}${labels[measure]} ${fmt(v)}"><span class="rail"><b style="height:${v==null?0:Math.max(1,100*v/(high||1))}%"><em>${v===high?icon("crown"):""}${fmt(v)}</em></b></span><span class="monthNum">${i+1}</span></button>`).join(''));
  const group=months[chosenMonth];
  const a=best(group.filter(r=>r[measure]!=null),measure);
  const equal=group.filter(r=>r[measure]===a[measure]).length;
  const audience=D.readership?.months[chosenMonth];
  const people=audience?`<p>${audience.people} 位读者留言，其中 ${audience.returning} 位也聊过更早月份的绘日记。</p>`:'';
  put('#monthPick',`<div class="trendTop"><b>${chosenMonth+1} 月</b><span>${group.length} 篇 · ${how} ${fmt(values[chosenMonth])} ${digit}</span></div>
   <button class="trendNote" ${btnId(a)}>${pic(a,true)}<span><small>${labels[measure]}${equal>1?'并列第一':'第一'} · ${a[measure]} ${digit}</small><strong>${esc(a[1])}</strong><small>${day(a[0])}　↗</small></span></button>
   ${people}<button id="seeMonth" class="returnTo">翻看 ${chosenMonth+1} 月的绘日记 →</button>`);
  $('#seeMonth').onclick=()=>{calendar(chosenMonth+1,a[0]);goFragment('byDay',true)};
 }
 $('#barChart').onclick=e=>{
  const b=e.target.closest('[data-bar]');if(!b||b.disabled)return;
  monthPinned=true;chosenMonth=+b.dataset.bar;monthly();
  $('#barChart [aria-pressed=true]').focus({preventScroll:true});
 };
 tabs('#barMetric',[[2,'点赞'],[3,'收藏'],[4,'留言']],measure,k=>{measure=k;monthly()});
 tabs('#barHow',[[1,'篇均'],[0,'总数']],perPost,k=>{perPost=k;monthly()});
 monthly();
 const r=D.readership;
 if(r){
  const groups=['1 篇','2–4 篇','5–9 篇','10 篇及以上'];
  const labels=r.bands.map((count,i)=>`<div><b>${num(count)}<small> 人</small></b><span><i style="width:${100*count/(total.people||1)}%"></i></span><small>${groups[i]} · ${(100*count/(total.people||1)).toFixed(1)}%</small></div>`);
  put('#visitors',`<div class="returnTitle"><span class="stamp">${icon('chat')}</span><div><h3>一位读者，聊过几篇？</h3><p class="hint">同一篇下的多次留言算一次。每位读者只在一组里出现。</p></div></div><div class="returnBars">${labels.join('')}</div>
   <p class="returnNote">${icon('heart')} <b>${r.both} 位</b>读者在图鉴上线前后发布的绘日记里都留过言。分界日为 11 月 18 日。</p>`);
 }
 return {decorate};
})();
