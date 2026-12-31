'use strict';
const D=window.PAYAYA, entries=D.entries, total=D.diary, C=D.coverage;
const $=s=>document.querySelector(s), put=(id,html)=>$(id).innerHTML=html;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=id=>'<svg class="ico" aria-hidden="true"><use href="#'+id+'"/></svg>';
const num=n=>n==null?'—':n.toLocaleString('zh-CN'), avg=(n,d)=>d?Math.round(n/d*10)/10:'—';
const day=d=>+d.slice(0,2)+' 月 '+Number(d.slice(3))+' 日', pad=n=>('0'+n).slice(-2);
const metric=['日期','标题','点赞','收藏','读者留言','留言读者'], unit=['','','赞','次收藏','条留言','位读者'];
const sorted=(arr,k)=>[...arr].sort((a,b)=>b[k]-a[k]||b[2]-a[2]||a[0].localeCompare(b[0]));
const best=(arr,k)=>sorted(arr,k)[0], ids=new Map(entries.map((a,i)=>[a,i]));
const byId=key=>entries.find(e=>e[6]===key), pics=entries.filter(e=>e[6]);
const pic=(a,eager=false)=>a[6]?'<img '+(eager?'':'loading="lazy"')+' decoding="async" alt="" src="./art/'+a[6]+'.webp">':'<span class="missing">'+icon('book')+' '+esc(a[0])+'</span>';
const btnId=a=>' data-id="'+ids.get(a)+'"';
const meta=(a,k)=>a[k]==null?'':'<span class="stat m'+k+'">'+icon(['','','heart','save','chat'][k])+num(a[k])+'<span class="sr">'+metric[k]+'</span></span>';
const noteLine=a=>'<button class="noteLine"'+btnId(a)+'>'+pic(a)+'<span>'+esc(a[1])+'<small>'+esc(a[8].join(' · '))+'</small></span>'+meta(a,2)+'</button>';
const last=D.asOf.slice(5);
const estimated=new Set(D.inferredArt||entries.map((a,i)=>!a[9]&&a[6]?i:-1).filter(i=>i>=0));
if(!entries.length)throw Error('尚无绘日记');
$('#intro').textContent='从 1 月 1 日到 '+day(last)+'，分享了 '+num(total.posts)+' 篇绘日记。';
put('#numbers',[[total.days,'分享日','book'],[total.likes,'点赞','heart'],[total.saves,'收藏','save'],[total.messages,'读者留言','chat']].map(([n,t,i])=>'<div><b>'+num(n)+'</b><span>'+icon(i)+t+'</span></div>').join(''));
put('#scope','截至 '+D.asOf.replaceAll('-','.')+' · '+(total.read===total.posts?'收录 '+total.posts+' 篇绘日记':'收藏和留言涵盖 '+total.read+' 篇')+'　<a href="#method">统计说明 ↘</a>');
// Entries are arrays themselves. Keep each entry intact even when two charts have the same winner.
function differentArt(list){
 const seen=new Set();
 return list.filter(a=>{
  if(!Array.isArray(a)||!a[6]||seen.has(a[6]))return false;
  seen.add(a[6]);return true;
 });
}
const coverPool=differentArt([
 ...['CmWciqWPkb-','DEPDwzYT61n','DDooA_qTpLn','CYJFmNilrxU','DC6LKu8TUfL'].map(byId),
 ...[2,3,4,5].map(k=>best(pics,k)),pics[0],...pics
]);
const covers=coverPool.splice(0,8);
let coverN=0;
function cover(i){
 if(!covers.length){$('.stack').hidden=true;return}
 coverN=(i+covers.length)%covers.length;const a=covers[coverN];
 $('#cover').src='./art/'+a[6]+'.webp';$('#caption').textContent=a[1];$('#photo').dataset.id=ids.get(a);
 $('#cover').alt=a[8].join('、')||a[1];
 $('#photo').setAttribute('aria-label','查看封面绘日记，'+a[1]);$('#page').textContent=pad(coverN+1)+' / '+pad(covers.length);
}
$('#cover').addEventListener('error',()=>{
 if(coverPool.length)covers[coverN]=coverPool.shift();else covers.splice(coverN,1);
 cover(coverN);
});
cover(0);
$('.stack').addEventListener('keydown',e=>{
 if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
 e.preventDefault();cover(coverN+(e.key==='ArrowRight'?1:-1));
});
let swipeStart=null, suppressTap=false;
$('#photo').addEventListener('pointerdown',e=>{
 suppressTap=false;
 if(e.pointerType==='touch'&&e.isPrimary)swipeStart=[e.clientX,e.clientY];
});
$('#photo').addEventListener('pointercancel',()=>swipeStart=null);
$('#photo').addEventListener('pointerup',e=>{
 if(!swipeStart||!e.isPrimary)return;
 const dx=e.clientX-swipeStart[0],dy=e.clientY-swipeStart[1];swipeStart=null;
 if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.5){suppressTap=true;cover(coverN+(dx<0?1:-1))}
});
$('#photo').addEventListener('click',e=>{if(suppressTap&&e.detail){e.stopPropagation();suppressTap=false}});
function tabs(selector,choices,selected,fn){
 const el=$(selector);el.innerHTML=choices.map(([k,v])=>'<button aria-pressed="'+(selected===k)+'" data-sort="'+k+'">'+v+'</button>').join('');
 el.onclick=e=>{const b=e.target.closest('[data-sort]');if(!b)return;
 for(const t of el.children)t.setAttribute('aria-pressed',t===b);fn(Number(b.dataset.sort))};
}
let rank=2,extended=false,rankCards=[];
function ranks(){
 const arr=sorted(entries.filter(a=>a[rank]!=null),rank), a=arr[0];
 if(!a)return;
 const hitNames=arr.slice(0,3).map(x=>x[8]), common=(hitNames[0]||[]).filter(n=>hitNames.every(set=>set.includes(n)));
 $('#winner').textContent=rank===2?(common.length?'点赞前三的画里都能找到'+common.join('、')+'！':'共 '+arr.length+' 篇，按笔记点赞数排列。'):'仅比较已读详情的 '+arr.length+' 篇绘日记。'+['','','','按收藏次数排序。','按读者留言和回复条数排序，已排除作者。','同一位读者在一篇里只计一次。'][rank];
 rankCards=arr.slice(extended?3:0,extended?10:3);
 $('#ranks').classList.toggle('compact',extended);
 put('#ranks',rankCards.map((r,i)=>'<button class="card"'+btnId(r)+'><span class="art">'+pic(r,i<3)+'<b class="ordinal">'+pad(arr.findIndex(z=>z[rank]===r[rank])+1)+'</b></span><span class="label"><time>'+r[0].replace('-',' / ')+'</time><strong>'+esc(r[1])+'</strong><span class="metrics">'+(rank===5?'<b>'+num(r[5])+' 位读者</b>':meta(r,rank))+[2,3,4].filter(k=>k!==rank).map(k=>meta(r,k)).join('')+'</span></span></button>').join(''));
 $('#more').textContent=extended?'← 返回前三名':'看第 4–10 名 →';$('#more').hidden=arr.length<=3;
}
tabs('#metrics',[[2,'点赞'],[3,'收藏'],[4,'留言'],[5,'人数']],2,k=>{rank=k;extended=false;ranks()});ranks();
$('#more').onclick=()=>{extended=!extended;ranks();$('#diaryView').scrollTop=0};
const dates=new Map(), roles=new Map();
for(const a of entries){
 if(!dates.has(a[0]))dates.set(a[0],[]);dates.get(a[0]).push(a);
 for(const c of a[8]){if(!roles.has(c))roles.set(c,[]);roles.get(c).push(a)}
}
const span=[...dates.keys()].sort();
let run=0,streak=0,prev=0,start='',end='';
for(const d of span){const time=Date.parse('2026-'+d);run=time-prev===86400000?run+1:1;
 if(run>streak){streak=run;end=d;start=span[span.indexOf(d)-run+1]}prev=time}
$('#streak').textContent='最长连续分享 '+streak+' 天（'+start.replace('-','.')+' — '+end.replace('-','.')+'）。';
let chosen=span.at(-1);
put('#week','一二三四五六日'.split('').map(d=>'<span>'+d+'</span>').join(''));
function calendar(m,d){
 const mm=pad(m), month=entries.filter(a=>a[0].startsWith(mm+'-'));
 if(!d||!d.startsWith(mm+'-'))d=month.at(-1)?.[0]||mm+'-01';
 chosen=d;
 put('#months',Array.from({length:12},(_,i)=>'<button data-month="'+(i+1)+'" aria-pressed="'+(i+1===m)+'">'+(i+1)+'月</button>').join(''));
 const offset=(new Date(2026,m-1,1).getDay()+6)%7;
 put('#month','<i></i>'.repeat(offset)+Array.from({length:new Date(2026,m,0).getDate()},(_,i)=>{
 const key=mm+'-'+pad(i+1),ct=dates.get(key)?.length||0;
 return '<button data-date="'+key+'" class="c'+Math.min(3,ct)+'" aria-pressed="'+(d===key)+'" aria-label="'+day(key)+'，已收录 '+ct+' 篇" '+(ct?'':'disabled')+'>'+(i+1)+'</button>'}).join(''));
 const arr=dates.get(d)||[],saved=arr.filter(a=>a[3]!=null);
 put('#picked','<div class="calTop"><h3>'+day(d)+'</h3><span>'+m+' 月共 '+month.length+' 篇</span></div>'+(arr.map(noteLine).join('')||'<p>这个月暂时没有收录绘日记。</p>')+(arr.length?'<p>当天共获 '+num(arr.reduce((n,a)=>n+a[2],0))+' 个赞'+(saved.length===arr.length?'、'+num(arr.reduce((n,a)=>n+a[3],0))+' 次收藏。':'。')+'</p>':''));
}
calendar(+chosen.slice(0,2),chosen);
const period=(x,title)=>'<div><b>'+title+'</b><p>'+x.posts+' 篇 · '+x.days+' 个分享日</p><div><strong>'+avg(x.posts,x.days)+'</strong> 篇 / 分享日</div><small>篇均 '+avg(x.likes,x.posts)+' 赞 · 中位数 '+num(x.median)+' 赞</small></div>';
const dailyLikes=x=>avg(x.likes,x.days);
put('#change','<h3>11 月 18 日起，一天几篇？</h3><p>绘日记图鉴上线后，有 '+[...dates].filter(([k,v])=>k>="11-18"&&v.length>=3).length+' 天分享了至少三篇绘日记。按分享日算，平均每天发出的笔记合计获赞从 '+dailyLikes(D.before)+' 变成了 '+dailyLikes(D.after)+'。单篇获赞则从 '+avg(D.before.likes,D.before.posts)+' 变成了 '+avg(D.after.likes,D.after.posts)+'。</p><div class="period">'+period(D.before,'01.01 — 11.17')+period(D.after,'11.18 — '+last.replace('-','.'))+'</div><p class="hint">按分享日归组，使用采集时的累计获赞。年末笔记积累点赞的时间较短。</p>');
const opt=(n,t)=>'<option value="'+esc(n)+'">'+esc(t)+'</option>';
// Namoridane character covers: source path, crop centre percentages and zoom.
const portraits={
 '岁纳京子':["avatars/C7TXruWyLyV", 66.26982915969123, 51.19047619047619, 1.45],
 '赤座灯里':["avatars/C8oYU5RSYhC", 93.88891310918899, 81.3492184593564, 1.65],
 '船见结衣':["avatars/C6nsrpWSCUt", 41.26986549014136, 41.26982915969122, 1.8],
 '吉川千夏':["avatars/C7BboA6yn8k", 44.04761904761905, 51.19047619047619, 1.85],
 '杉浦绫乃':["avatars/C5Aef9uS7xR", 47.61904761904762, 45.23809523809524, 2],
 '池田千岁':["avatars/C6dxU4cyycm", 50.3968011765253, 44.44443838936942, 1.95],
 '大室樱子':["avatars/CneKVP9PZHl", 53.17462739490328, 43.6507815406436, 2.3],
 '古谷向日葵':["avatars/CnWb_wvvSfK", 69.84129406156994, 47.22222827729725, 2.1],
 '大室抚子':["art/ChFKeM0vJTm", 50.793638683500745, 37.30158124651228, 2.3],
 '大室花子':["avatars/CS9VRzNl37_", 7.142857142857141, 76.1904580252511, 2.3],
 '松本理世':["art/ChJyLANPMLz", 48.80952380952381, 54.76190476190476, 2.2],
 '西垣奈奈':["avatars/CraX6k8vIzK", 34.92061070033483, 54.365067254929315, 1.95],
 '南野翼':["art/CYJAM2LPF-3", 46.42857142857143, 43.65079970586868, 1.8],
 '东志帆子':["art/Cbkd1mZvAkt", 81.7460196358817, 68.65081787109375, 2.1],
 '北宫初美':["art/CaUwTRzvRAn", 52.38095238095238, 38.88887677873884, 2.2],
 '古谷枫':["avatars/Cr0TdvRPWP4", 53.57142857142857, 55.95238095238095, 2.2],
 '赤座茜':["avatars/Cq2dnoFP9sk", 63.88891310918899, 45.23809523809524, 2.1],
 '吉川友子':["avatars/Crs0NQGPUnm", 42.063504173642116, 49.603162493024556, 2.1],
 '池田千鹤':["avatars/Cq5A4_KvWKS", 55.95238095238095, 51.587313697451634, 1.85],
 '船见真理':["avatars/CriKSkFvWT3", 58.73017084030878, 61.904761904761905, 2.1]
};
function portrait(name){
 const data=portraits[name];
 if(!data)return '';
 const [path,x,y,zoom]=data;
 return `<span class="castImg"><img src="./${path}.webp" alt="" loading="lazy" style="object-position:${x}% ${y}%;transform-origin:${x}% ${y}%;transform:scale(${zoom})"></span>`;
}
const cast=[...roles].map(([name,list])=>{
 const likes=list.reduce((n,a)=>n+a[2],0);
 return [name,list.length,likes,avg(likes,list.length),list.reduce((n,a)=>n+(a[4]||0),0),list.some(a=>a[9])];
});
let castOrder=1,castPage=0;
const castSize=8;
function castList(k=castOrder){
 if(castOrder!==k){castPage=0;castOrder=k}
 const arr=cast.filter(r=>(k!==3||r[1]>=5)&&(k!==4||r[5])).sort((a,b)=>b[k]-a[k]||b[1]-a[1]);
 $('#castIntro').textContent='按原画标签统计，同框各计一次。'+(k===3?'限出场至少 5 篇。':k===4?'留言仅统计读者发言。':'')+'点名字看作品。';
 const offset=castPage*castSize,group=arr.slice(offset,offset+castSize);
 put('#cast',group.map(a=>`<button data-person="${esc(a[0])}">${portrait(a[0])}<span class="person"><b>${esc(a[0])}</b><span><i style="width:${Math.max(2,100*a[k]/(arr[0][k]||1))}%"></i></span></span><strong>${num(a[k])}<small>${['','篇','赞','赞 / 篇','条'][k]}</small></strong></button>`).join(''));
 $('#castRange').textContent=`${offset+1}–${offset+group.length} / ${arr.length} 位`;
 $('#castPrev').disabled=castPage===0;
 $('#castNext').disabled=offset+group.length>=arr.length;
}
$('#castPrev').onclick=()=>{castPage--;castList()};
$('#castNext').onclick=()=>{castPage++;castList()};
tabs('#roleSort',[[1,'出场'],[2,'总赞'],[3,'篇均赞'],[4,'留言']],1,castList);castList();
const pairs=[];
for(const [x,notes] of roles)for(const [y] of roles){
 if(y<=x)continue;
 const match=notes.filter(a=>a[8].includes(y));
 if(match.length<5)continue;
 const likes=match.map(a=>a[2]).sort((a,b)=>a-b),i=likes.length/2;
 pairs.push({x,y,match,count:match.length,median:(likes[Math.floor(i)]+likes[Math.ceil(i)-1])/2});
}
pairs.sort((a,b)=>b.median-a.median||b.count-a.count);
put('#pairList',pairs.slice(0,3).map((p,i)=>`<button data-pair="${i}"><span>${pad(i+1)}</span><div class="pairFaces">${portrait(p.x)}${portrait(p.y)}</div><strong>${esc(p.x)} × ${esc(p.y)}</strong><small>${p.count} 篇 · 点赞中位数 ${p.median}</small></button>`).join(''));
const most=best(entries.filter(a=>a[9]),5);
put('#letters','<div class="mail"><p>给翻开绘日记的你</p><p>在读过详情的 '+total.read+' 篇绘日记里，<b>'+num(total.people)+'</b> 位读者留下了 <b>'+num(total.messages)+'</b> 条留言。其中有 <b>'+num(total.regular)+'</b> 位在不同的绘日记下再次出现，最常来的那位参与了 <b>'+num(total.peak)+'</b> 篇。</p><p>在「'+esc(most[1])+'」这篇里，有 '+num(most[5])+' 位读者一起聊过天。谢谢你们，让画里的故事又多了一页。</p><strong>— PayaYa</strong></div><button class="postcard"'+btnId(most)+'>'+pic(most)+'<span>翻看这一天 ↗</span></button>');
put('#series',Object.entries(D.groups).map(([name,s])=>'<article><h4>'+esc(name)+'</h4><b>'+num(s.posts)+' <small>篇</small></b><div>'+num(s.likes)+' 赞 · 篇均 '+avg(s.likes,s.posts)+' 赞</div><div class="sample">已读详情 '+s.read+' 篇</div><div>'+num(s.saves)+' 收藏 · '+num(s.messages)+' 条留言</div><div>'+num(s.people)+' 位留言读者</div></article>').join(''));
const readEntries=entries.filter(a=>a[9]),unknownArt=entries.filter(a=>!a[6]).length;
put('#method',[
 '截至 '+D.asOf+'，按北京时间归入 2026 年的公开笔记共 '+num(C.indexed)+' 篇，已查看 '+num(C.read)+' 篇详情。已排除主页标记为非公开或违规的条目。置顶只计一次，同图的不同笔记分开计。缺少发布时间或只显示编辑时间时按笔记编号估计。',
 '报告收录 '+total.posts+' 篇绘日记，覆盖 '+total.days+' 个分享日。原画优先按作者附的链接和封面识别。'+(estimated.size?'另有 '+estimated.size+' 篇按标题、日期与本地画面或台词推定。':'')+(unknownArt?unknownArt+' 篇尚待匹配原画。':'')+'多图笔记以主图为准，角色统计使用已配图作品的图鉴标签。',
 '赞数优先采用详情，其余取主页卡片。详情更新至 '+(D.detailAsOf||D.asOf)+'。'+(total.read===total.posts?'全部绘日记均已查看详情。':'收藏与留言取自 '+day(readEntries[0][0])+' 至 '+day(readEntries.at(-1)[0])+' 期间已查看的 '+total.read+' 篇绘日记，其余留空。')+'这些绘日记标注 '+num(total.comments)+' 条评论，实际可读 '+num(total.visible)+' 条，其中 '+num(total.messages)+' 条来自读者。留言含回复，按账号去重计算人数，无法判断关注关系。',
 '系列按标题、标签、画面或卷话归类，允许交叉。'+['摇曳百合','点兔','大室家'].filter(g=>D.groups[g].inferred).map(g=>g+'有 '+D.groups[g].inferred+' 篇由角色词或连续卷话推定。').join('')+'原画 © なもり，缩略图与角色标注来自 <a href="https://payayakamo.github.io/namoridane/" rel="noopener noreferrer" target="_blank">绘日记图鉴</a>。本站不公开留言原文、昵称或读者账号。'
].map(t=>'<p>'+t+'</p>').join(''));
const modal=$('#modal');
let selected=null,deck=[],returnTo=null,deckTitle="";
function openDialog(html){put('#inside',html);if(!modal.open)modal.showModal();modal.scrollTop=0}
function show(a,list=[a],back=null,title=""){
 if(!a)return;
 selected=a;deck=list;returnTo=back;deckTitle=title;
 const extra=a[9]?'<p>'+(a[4]===0?'未读到读者留言。':a[5]+' 位读者留下 '+a[4]+' 条留言。')+'</p>':'<p>只有主页点赞记录，未采集收藏和留言。</p>';
 const origin=a[6]?'<p>'+(estimated.has(ids.get(a))?'据标题推定对应原画 ':'原画日期 ')+a[7].replaceAll('-','.')+'</p><a href="https://payayakamo.github.io/namoridane/item/'+a[6]+'/" target="_blank" rel="noopener noreferrer">在绘日记图鉴中打开 ↗</a>':'<p>标题注明绘日记，原画待核对。</p>';
 openDialog('<div class="detail"><div>'+pic(a,true)+'</div><article>'+(title?'<b class="deckTitle">'+esc(title)+' · '+(list.indexOf(a)+1)+' / '+list.length+'</b>':'')+'<span class="chapter">2026 / '+a[0].replace('-',' / ')+'</span><h2 id="dialogTitle">'+esc(a[1])+'</h2><p>'+esc(a[8].join(' · '))+'</p><div class="metrics">'+[2,3,4].map(k=>meta(a,k)).join('')+'</div>'+extra+origin+(list.length>1?'<div class="detailnav"><button data-turn="-1">← 上一篇</button><button data-turn="1">下一篇 →</button></div>':'')+'</article></div>');
 window.diaryFun?.decorate(a,back);
}
function turn(d){
 if(!selected||deck.length<=1)return;
 show(deck[(deck.indexOf(selected)+d+deck.length)%deck.length],deck,returnTo,deckTitle);
}
function randomOf(a){return a[Math.floor(Math.random()*a.length)]}
let rounds=[],score=0,guess=null,quizMetric=2,answers=[];
function summary(){
 const title=score===5?'全中！你和读者想到一块儿了。':score>=3?'好眼光！看看哪些画最有人气。':'有些结果出乎意料，再猜一轮吧。';
 const list=rounds.map(([a,b],i)=>{
  const winner=a[quizMetric]>b[quizMetric]?a:b;
  return `<button data-review="${i}">${pic(winner,true)}<span>第 ${i+1} 题</span><strong class="${answers[i]===winner?'correct':'miss'}">${answers[i]===winner?'猜中':'猜错'}</strong><small>${num(winner[quizMetric])} ${unit[quizMetric]}</small></button>`;
 }).join('');
 openDialog(`<div class="result"><span class="chapter">${metric[quizMetric]}挑战 · 本轮小结</span><h2 id="dialogTitle">猜中 ${score} / ${rounds.length} 题</h2><p>${title}</p><div class="quizSummary">${list}</div>
  <small>点开图片，回顾每题${metric[quizMetric]}更多的那一篇。</small>
  <div class="actions"><button class="solid" id="again">再来一轮</button><button class="plain" data-game="pick">选我的年度最爱</button></div></div>`);
}

function play(k=2){
 quizMetric=k;rounds=[];answers=[];score=0;guess=null;selected=null;let pool=differentArt(pics.filter(a=>a[k]!=null));
 for(let i=0;i<5;i++){
  if(pool.length<2)break;
  let l=randomOf(pool),choices=pool.filter(a=>a[k]!==l[k]);
  if(!choices.length)break;
  let r=randomOf(choices);rounds.push([l,r]);pool=pool.filter(a=>a!==l&&a!==r);
 }
 quiz(0);
}
function quiz(i){
 const pair=rounds[i];
 if(!pair){summary();return}
 guess=i;
 const modes=i===0?'<nav class="switch quizSwitch" aria-label="猜哪一项">'+[2,3,4].map(k=>'<button data-quiz="'+k+'" aria-pressed="'+(k===quizMetric)+'">'+['','','点赞','收藏','留言'][k]+'</button>').join('')+'</nav>':'';
 openDialog('<div class="quiz"><span class="chapter">ROUND '+(i+1)+' / '+rounds.length+'</span><h2 id="dialogTitle">'+['','','哪篇收到的赞更多？','哪篇被收藏得更多？','哪篇的读者留言更多？'][quizMetric]+'</h2>'+modes+'<div>'+pair.map((a,k)=>'<button data-choice="'+k+'">'+pic(a,true)+'<strong>'+esc(a[1])+'</strong><span>选这篇</span></button>').join('')+'</div><p aria-live="polite" id="feedback">选一张图片，揭晓真实'+['','','点赞数','收藏数','读者留言数'][quizMetric]+'。</p><button class="solid" id="nextQ" hidden>'+(i+1===rounds.length?'看结果':'下一组 →')+'</button></div>');
}
function answer(k){
 if(!$('#nextQ').hidden)return;
 const q=quizMetric,arr=rounds[guess],win=arr[k][q]>arr[1-k][q];score+=Number(win);answers.push(arr[k]);
 document.querySelectorAll('[data-quiz]').forEach(b=>b.disabled=true);
 for(const b of modal.querySelectorAll('[data-choice]')){
  const id=+b.dataset.choice;b.disabled=true;b.classList.toggle('win',arr[id][q]>arr[1-id][q]);
  b.querySelector('span').textContent=arr[id][q]+' '+unit[q];
 }
 $('#feedback').textContent=(win?'猜对啦！':'这次没有猜中。')+' 两篇相差 '+num(Math.abs(arr[0][q]-arr[1][q]))+' '+(q===2?'个赞':unit[q])+'。';
 $('#nextQ').hidden=false;$('#nextQ').focus();
}
$('#challenge').onclick=()=>play();
modal.addEventListener('click',e=>{if(e.target===modal&&e.clientX!==0){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
modal.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')turn(-1);if(e.key==='ArrowRight')turn(1)});
document.addEventListener('click',e=>{
 let b=e.target.closest('button');if(!b)return;const v=b.dataset;
 if(v.step)cover(coverN+Number(v.step));
 else if(v.id!=null){
  const item=entries[+v.id];
  if(b.closest('#ranks'))show(item,rankCards,null,metric[rank]+'榜');
  else if(b.closest('#picked'))show(item,dates.get(item[0]));
  else if(b.id==='photo')show(item,covers);
  else show(item);
 }
 else if(v.turn)turn(+v.turn);
 else if(v.date)calendar(+v.date.slice(0,2),v.date);
 else if(v.month)calendar(+v.month);
 else if(v.pair!=null){
  const p=pairs[+v.pair],list=sorted(p.match,2);
  show(list[0],list,null,p.x+' × '+p.y);
 }else if(v.person){
  const list=sorted(roles.get(v.person).filter(a=>castOrder!==4||a[4]!=null),castOrder===4?4:2);
  show(list[0],list,null,v.person+'的出场');
 }

 else if(v.quiz!=null){if(quizMetric!==+v.quiz)play(+v.quiz)}
 else if(v.choice!=null)answer(+v.choice);
 else if(b.id==='nextQ')quiz(guess+1);
 else if(b.id==='again')play(quizMetric);
 else if(v.review!=null)show(best(rounds[+v.review],quizMetric),undefined,{label:'回到本轮小结',run:summary});
});

// A chapter fits in the available space where possible. Longer content retains natural scrolling.
const view=$('#diaryView'),sheets=[...view.querySelectorAll('[data-page]')];
const jumpButtons=[...view.querySelectorAll('[data-pane]')];
let pageIndex=0,linkedNote=false;
put('#leaves',sheets.map((p,i)=>`<a href="#${p.id}" aria-label="第 ${i+1} 页，${p.dataset.page}"></a>`).join(''));
function choosePane(key){
 const selectedButton=jumpButtons.find(el=>el.dataset.pane===key);
 if(!selectedButton)return;
 for(const button of selectedButton.parentElement.children){
  const on=button===selectedButton;
  button.setAttribute('aria-pressed',on);
  button.setAttribute('aria-controls',button.dataset.pane);
  document.getElementById(button.dataset.pane).hidden=!on;
 }
}
for(const navbar of document.querySelectorAll('.paneNav'))choosePane(navbar.firstElementChild.dataset.pane);
function moveTo(sheet,updateUrl=true,pane='',explain=false){
 if(!sheet)return false;
 const index=sheets.indexOf(sheet);
 const prev=sheets[pageIndex],moved=prev!==sheet;
 if(pane)choosePane(pane);
 if(moved){prev.classList.remove('active');prev.hidden=true}
 sheet.hidden=false;sheet.classList.add('active');
 if(explain)$('details').open=true;
 view.scrollTop=0;
 if(moved&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
  const y=index>pageIndex?28:-28;
  sheet.animate([{opacity:.15,transform:'translateY('+y+'px)'},{opacity:1,transform:'translateY(0)'}],{duration:340,easing:'cubic-bezier(.17,.82,.22,1)'});
 }
 pageIndex=index;
 for(const a of document.querySelectorAll('.header nav a,#leaves a')){
  if(a.hash==='#'+sheet.id)a.setAttribute('aria-current','page');
  else a.removeAttribute('aria-current');
 }
 $('[data-leaf="-1"]').disabled=index===0;
 $('[data-leaf="1"]').textContent=index===sheets.length-1?'回到封面 ↑':'下一页 →';
 $('#leafCount').textContent=pad(index+1)+' / '+pad(sheets.length);
 if(updateUrl)history.replaceState(history.state,'','#'+(explain?'method':pane||sheet.id));
 if(explain)$('details').scrollIntoView({block:'nearest'});
 return true;
}
function goFragment(key,updateUrl){
 const target=document.getElementById(key||'start');
 const sheet=target?.closest('[data-page]');
 if(!sheet)return false;
 const pane=jumpButtons.find(b=>b.dataset.pane===key||document.getElementById(b.dataset.pane).contains(target));
 return moveTo(sheet,updateUrl,pane?.dataset.pane,key==='method');
}
const advance=direction=>moveTo(sheets[pageIndex+direction]);
document.addEventListener('click',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.defaultPrevented)return;
 const jump=e.target.closest('a[href^="#"],[data-pane],[data-leaf]');
 if(!jump)return;
 if(jump.dataset.leaf){
  const dir=+jump.dataset.leaf;
  if(!advance(dir)&&dir===1)moveTo(sheets[0]);
 }else if(goFragment(jump.dataset.pane||jump.hash.slice(1),true))e.preventDefault();
});
document.addEventListener('keydown',e=>{
 if(modal.open||e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||e.target.closest('select,input,textarea,summary,[contenteditable]'))return;
 const dir={PageDown:1,PageUp:-1,ArrowDown:1,ArrowUp:-1}[e.key];
 if(!dir)return;
 const inPage=dir>0?view.scrollHeight>view.clientHeight+view.scrollTop+2:view.scrollTop>2;
 if(!inPage){e.preventDefault();if(!e.repeat)advance(dir)}
});
window.bindPageTurns?.({area:view,move:advance,visual:()=>sheets[pageIndex]});
document.addEventListener('DOMContentLoaded',()=>{
 function followLink(){
  const key=location.hash.slice(1),match=/^note-([1-9]\d*)$/.exec(key);
  const entry=match&&entries[Number(match[1])-1];
  if(entry){linkedNote=true;show(entry);return}
  linkedNote=false;
  if(modal.open)modal.close();
  goFragment(key,false);
 }
 window.addEventListener('hashchange',followLink);
 modal.addEventListener('close',()=>{
  if(!linkedNote||modal.open)return;
  linkedNote=false;
  history.replaceState(history.state,'',location.href.split('#')[0]+(pageIndex?'#'+sheets[pageIndex].id:''));
 });
 moveTo(sheets[0],false);
 followLink();
});
