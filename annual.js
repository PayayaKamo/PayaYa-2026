'use strict';
(()=>{
const Y=window.PAYAYA_YEAR,P=Y.posts,T=Y.total,V=Y.talk,archive=window.MY_ARCHIVE;
const root=archive?'../public/':'./', $=q=>document.querySelector(q), leaf=$('#leaf'),pop=$('#pop');
const html=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>n.toLocaleString('zh-CN',{maximumFractionDigits:1}), pc=(a,b)=>b?(100*a/b).toFixed(1)+'%':'—';
const pad=i=>String(i).padStart(2,'0'), date=s=>Number(s.slice(0,2))+' 月 '+Number(s.slice(3))+' 日',short=s=>s.replace('-','.');
const icon=(k,cl='')=>`<svg aria-hidden="true" class="ico ${cl}"><use href="#${k}"/></svg>`,arrow=icon('arrow');
const labels={n:'篇数',l:'点赞',s:'收藏',m:'读者留言',p:'留言人数',r:'留言获赞',a:'作者发言'};
const units={n:'篇',l:'赞',s:'次收藏',m:'条留言',p:'位读者',r:'个赞',a:'条发言'};
const sum=(a,k)=>k==='n'?a.length:a.reduce((s,x)=>s+(x[k]||0),0);
const mean=(a,k)=>a.length?sum(a,k)/a.length:0;
const median=(a,k)=>{const b=a.map(x=>x[k]).sort((u,v)=>u-v);return b.length?(b[(b.length-1)>>1]+b[b.length>>1])/2:0};
const val=(a,k,avg=false)=>avg&&k!=='n'?mean(a,k):sum(a,k);
const seq=new Map(P.map((p,i)=>[p,i]));
const order=(a,k)=>a.slice().sort((x,y)=>k==='new'?seq.get(y)-seq.get(x):k==='old'?seq.get(x)-seq.get(y):y[k]-x[k]||y.l-x.l||seq.get(x)-seq.get(y));
const top=(a,k)=>order(a,k)[0];
const group=(a,f)=>{const m=new Map();for(const x of a){const k=f(x);if(!m.has(k))m.set(k,[]);m.get(k).push(x)}return [...m]};
const groupBy=(a,k)=>group(a,x=>x[k]).sort((u,v)=>v[1].length-u[1].length);
const months=Array.from({length:12},(_,i)=>P.filter(x=>x.d.startsWith(pad(i+1)+'-')));
const dates=group(P,x=>x.d),diaries=P.filter(x=>x.j), comics=P.filter(x=>x.k==='漫画连载');
const typeRows=groupBy(P,'k'),series=['摇曳百合','点兔','大室家'],tagged=g=>P.filter(x=>x.g.includes(g));
const sample=name=>P.find(x=>x.i==='covers/'+name+'.jpg');
const art=(name,cl='')=>`<img class="${cl}" src="${root}covers/${name}.jpg" alt="">`;
const link=(target,caption,cls='textlink')=>`<button class="${cls}" data-goto="${target}">${caption} ${arrow}</button>`;
const atlas=(label='去看完整绘日记图鉴')=>`<a class="textlink" href="https://payayakamo.github.io/namoridane/" target="_blank" rel="noopener noreferrer">${label} ${icon('fold')}</a>`;
const diaryLink=(caption='翻开绘日记报告',hash='')=>`<a href="${root}diary.html${hash}" class="cta">${caption} ${arrow}</a>`;
const openBtn=(act,label,cls='textlink')=>`<button class="${cls}" data-open="${act}">${label} ${arrow}</button>`;
const strip=(a,keys=['n','l','s','m'])=>`<div class="strip">${keys.map(k=>`<div><b>${fmt(sum(a,k))}</b><small>${labels[k]}</small></div>`).join('')}</div>`;
const figures=items=>`<div class="figs">${items.map(([v,l])=>`<div><b>${fmt(v)}</b><small>${l}</small></div>`).join('')}</div>`;
const tagIcon={l:'heart',s:'star',m:'bubble',n:'book',r:'heart',p:'bubble'};
const metrics=x=>`<span class="inlineNumbers">${['l','s','m'].map(k=>`<span title="${labels[k]}">${icon(tagIcon[k])} ${fmt(x[k])}<span class="sr">${labels[k]}</span></span>`).join('')}</span>`;
const sq=(p,big=false)=>p.i?`<img loading="${big?'eager':'lazy'}" src="${root}${p.i}" alt="">`:`<span class="noPic theme${seq.get(p)%5}">${icon(p.k==='漫画连载'?'book':'calendar')}<small>${short(p.d)}</small></span>`;
const noteButton=(p,inner,cl)=>`<button class="${cl}" data-post="${seq.get(p)}" aria-label="查看 ${html(p.t)}">${inner}</button>`;
const note=(p,k,no)=>noteButton(p,`${no?`<em class="rankNo">${pad(no)}</em>`:''}<span class="thumb">${sq(p)}</span><span class="nText"><strong>${html(p.t)}</strong><small>${short(p.d)} · ${html(p.b)} · ${p.k}</small></span>${k?`<span class="rankVal">${fmt(p[k])}<small>${units[k]}</small></span>`:metrics(p)}`,'note');
const sticker=(key,cls,caption='')=>noteButton(sample(key),art(key)+(caption?`<span>${caption}</span>`:''),'snapshot '+cls);
const coverTag=(p,txt)=>noteButton(p,`<span class="print">${sq(p,true)}</span><span class="photoLabel">${txt}</span>`,'printLink');
const chapters=[
 ['cover','封面','A YEAR IN NOTES',front],['overview','这一年的数字','BY THE NUMBERS',overview],['shelf','内容书架','THE BOOKSHELF',shelf],
 ['months','十二个月','MONTH BY MONTH',monthly],['days','分享日历','ON THIS DAY',daybook],['compare','系列对比','SIDE BY SIDE',compare],
 ['manga','漫画连载','SERIAL MANGA',serial],['yuru','摇曳百合','YURU YURI',()=>seriesPage(0)],['rabbit','点兔','GOCHIUSA',()=>seriesPage(1)],
 ['omuro','大室家','OMURO-KE',()=>seriesPage(2)],['other','更多相遇','OFF THE SHELF',other],['diary','绘日记','PICTURE DIARY',diary],
 ['charts','人气榜','THE FAVOURITES',charts],['saved','收藏夹','SAVED FOR LATER',saved],
 ['comments','留言与回复','IN THE COMMENTS',conversation],['readers','常来的读者','OUR READERS',readers],
 ['guess','猜猜谁的赞更多','PICK A FAVOURITE',quiz],['name','名字里的鸭子','BEHIND THE NAME',namesake],['end','年度回执','WITH LOVE',ending]
];
const indexOf=id=>chapters.findIndex(c=>c[0]===id);
let current=-1,searchState=null,activeSource=[],commands=new Map();
const mode={kind:typeRows[0][0],metric:'n',avg:0,month:7,date:'07-07',comp:'l',which:'sum',language:'全部',yuru:'other',rabbit:'all',omuro:'all',more:0,chart:'l',rankGroup:'全年',saved:'s',talk:'words',readers:'freq',period:'all',scope:'全年',score:'posts'};
const tabs=(name,items,cl='')=>`<div class="tabs ${cl}" role="group">${items.map(item=>{let [v,label]=Array.isArray(item)?item:[item,labels[item]||item];return `<button data-key="${name}" data-set="${html(v)}" aria-pressed="${String(mode[name])===String(v)}">${label}</button>`}).join('')}</div>`;
const browse=(a,text='查看这些笔记',title=text,order='l',cl='textlink')=>{
 const id=commands.size;commands.set(id,{a,title,order});
 return `<button class="${cl}" data-list="${id}">${text} ${arrow}</button>`;
};
const h=(title,description='')=>`<div class="intro"><div class="eyebrow">${pad(current+1)} <i></i> ${chapters[current][2]}</div><h1>${title}</h1>${description?`<p>${description}</p>`:''}</div>`;

const insight=t=>`<div class="insight">${icon('spark')}<p>${t}</p></div>`;
const select=(label,key,pairs)=>`<select aria-label="${label}" data-select="${key}">${pairs.map(([k,v])=>`<option value="${html(k)}" ${String(mode[key])===String(k)?'selected':''}>${html(v)}</option>`).join('')}</select>`;
const gradient=['rose','aqua','lemon','lilac','sky','melon','aqua','lemon'];
const chartColor=['red','teal','blue','purple','gold','teal','red','blue'];
function front(){
 return `<div class="front"><div class="frontCopy"><div class="edition">${icon('spark')} PAYAYA’S YEARBOOK ${icon('spark')}</div><h1 aria-label="PayaYa2026年度报告"><b>2026</b><span>年度报告<svg viewBox="0 0 445 22" aria-hidden="true"><path d="M4 18Q140 -3 440 11 M115 15Q246 6 383 17" stroke="#ffcc7f" stroke-width="6" fill="none" stroke-linecap="round"/></svg></span></h1><p>从元旦到 12 月 30 日，<br>和你一起翻过 <strong>${fmt(P.length)}</strong> 篇笔记。</p><div class="actions">${link('overview','翻开年报','cta')}<button class="duckPrompt" data-goto="name"><img src="${root}icon.svg" alt="">为什么叫 PayaYa？</button></div></div>
 <div class="collage"> <div class="checkpaper"></div>${sticker('atre','pol-1','点兔') }${sticker('sisters','pol-2','大室家')}${sticker('circle','pol-3','摇曳百合 · 七森中')}<span class="seal">PayaYa<b>364</b>天都在更新</span>${icon('spark','sp1')}${icon('spark','sp2')}<svg viewBox="0 0 100 95" class="curl" aria-hidden="true"><path d="M1 2C1 50 50 50 53 21S9 48 87 77L67 59M87 77 64 80" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></div></div>`;
}
function overview(){
 const ones=dates.filter(([d,a])=>a.length===1).length;
 return h('364 天，<em>一天也没落下。</em>','有时是一篇绘日记，有时是一整排漫画。从元旦起，平均每天分享 '+fmt(P.length/T.days)+' 篇。<span class="postscript">咦，12 月 31 日呢？我就是这天来数笔记的！今天还没过完，先让它放个假吧～</span>')+
 `<div class="duo receiptPage"><div class="receipt"><div class="receiptHead"><b>PAYAYA / 2026</b><span>01.01 — 12.30</span></div>
 ${[['book','公开笔记',P.length],['heart','笔记获赞',T.likes],['star','收藏次数',T.saves],['bubble','读者留言',T.messages]].map(([i,s,v])=>`<div class="line">${icon(i)}${s}<b>${fmt(v)}</b></div>`).join('')}
 <div class="receiptBottom"><span class="barcode"></span><b>谢谢翻阅 ♡</b></div></div>
 <div class="introSide">${coverTag(P[0],'01.01 · 从这一篇开始')}<div><h3>元旦的第一声「喵」</h3><p>开年的《${html(P[0].t)}》收到了 ${P[0].l} 个赞。全年有 ${ones} 天只发了一篇笔记，每天都能找到绘日记。</p>${figures([[T.people,'位留言读者'],[T.median,'单篇赞中位数']])}${atlas()}</div></div></div>`;
}
function shelf(){
 const [k,a]=typeRows.find(([k])=>k===mode.kind)||typeRows[0];
 const orderByCount=groupBy(a,'b');
 const peeks=order(a,'l').filter(p=>p.i);
 return h('这一年<em>发了些什么？</em>','点击查看每一类信息。')+
 `<div class="duo shelves"><div class="spines">${typeRows.map(([kind,rows],i)=>`<button data-key="kind" data-set="${kind}" aria-pressed="${kind===k}" class="${gradient[i]}"><small>${pad(i+1)}</small><strong>${kind}</strong><span>${fmt(rows.length)} 篇</span>${arrow}</button>`).join('')}</div>
 <div class="topic"><div class="categoryHead"><h2>${k}</h2><b>占 ${pc(a.length,P.length)}</b></div>${strip(a)}
 <p>${({'漫画连载':'有按卷整理的日文与英文连载，也有每月新话。','绘日记':'从一年一度的生日贺图，到放学路上的闲聊，每天至少有一页。','随笔翻译':'翻译なもり老师的自由日记本，聊工作、吃食和休息日。','插画与片段':'单幅画、画集、作画片段，还有画风变化的对比。','短篇与特典':'在正篇以外，翻一翻短篇合集、附赠小册子与特典。','导读与资讯':'作品目录、更新消息和绘日记图鉴的使用指南。','日常闲谈':'一些途中遇见的小事，也成了这一年的一部分。','周边与展览':'从年初的日历，到玩偶、巡礼和年末的联动。'})[k]||''}</p>
 <div class="labels">${orderByCount.slice(0,3).map(([l,b])=>browse(b,html(l)+' · '+b.length,k+' / '+l,'l','tag')).join('')}</div>
 <div class="example">${note(peeks[0]||top(a,'l'),'l')}</div>${browse(a,'查看全部 '+fmt(a.length)+' 篇',k)}</div></div>`;
}


const stories=[
 '从一声「喵」开年。顺手翻开摇曳百合日历，点兔也在第一个月登场了 25 篇。','这个月几乎每天只发一篇。挤成一团的提比却冲到了月榜第一。','大室家和摇曳百合出现在同一张图里。绘日记里，一通电话最引人注意。','4 月 5 日到 9 日，连着翻了 140 篇自由日记本，还有布丁部的第一次食评。','最后一天翻出了迷你 FAN BOOK 和なもり画集。光这一天，大家就写下了 86 条留言。','带有点兔标签的有 254 篇。百合姬 20 周年合集在 7 日登场，这一天攒了 1,246 次收藏。','发得最多的一个月。7 日到 13 日，每天 49 篇连载加 1 篇绘日记，正好 350 篇。','节奏慢下来，除了每日一画，还有摇曳百合 237 话、大室家 137 话和点兔 14 卷封面。','追到了摇曳百合 238 话和点兔 190 话，月底还遇上了なもり老师画的黄金拼图。','摇曳百合 25 卷、大室家 9 卷和小册子一起上架。还有 14 篇青梅竹马百合合集。','月初三天发了 96 篇孤独摇滚！连载。18 日，绘日记图鉴上线，日更开始提速。','点兔的 atre 联动、摇曳百合 241 话，以及 5 篇画画过程，陪着绘日记一起收尾。'
];
function monthly(){
 const m=mode.month,a=months[m-1],k=mode.metric,avg=mode.avg&&k!=='n',values=months.map(b=>val(b,k,avg)),max=Math.max(...values),r=V.months[m-1];
 const unit=(avg?'篇均':'')+labels[k],peak=values.indexOf(max)+1;
 return h('十二个月，<em>各有各的高光。</em>','7 月发得最多，6 月收获最多赞与收藏，留言最多的却是 5 月。')+
 `<div class="duo wide"><div><div class="row">${tabs('metric',['n','l','s','m'])}${k==='n'?'':tabs('avg',[[0,'合计'],[1,'篇均']])}</div>
 <div class="plotLabel">${unit} <span>最高 · ${peak} 月　${fmt(max)}</span></div>
 <div class="plot">${values.map((v,i)=>`<button data-key="month" data-set="${i+1}" style="--v:${100*v/max}%" aria-label="${i+1}月${unit}${fmt(v)}" aria-pressed="${m===i+1}"><i><b>${fmt(v)}</b></i><span>${i+1}月</span></button>`).join('')}</div>
 <div class="fine">选择月份查看当月故事 · 互动数归入笔记发布月</div></div>
 <div class="memo"><h2>${pad(m)} 月 <em> / </em> ${avg?'篇均 ':''}${fmt(values[m-1])} ${units[k]}</h2><p>${stories[m-1]}</p>${strip(a)}
 <p class="fine">${r.people} 位读者留言，${r.first} 位首次出现，${r.returning} 位之前也来过。留言获赞 ${fmt(r.likes)} 次。</p></div></div>`;
}
const days=new Map(dates),dayPick=(d,t)=>`<button class="tag" data-key="date" data-set="${d}" aria-pressed="${mode.date===d}">${t}</button>`;
function daybook(){
 const d=mode.date,m=+d.slice(0,2),a=days.get(d),md=dates.filter(([k])=>k.startsWith(pad(m)+'-')),offset=(new Date(2026,m-1,1).getDay()+6)%7;
 mode.dateMonth=m;
 return h('有 8 天，<em>一天发了 50 篇。</em>')+
 `<div class="duo daybook"><div><div class="row"><button class="circle" data-key="date" data-set="${pad(m===1?12:m-1)}-01" aria-label="上个月">${icon('arrow','reverse')}</button>
 ${select('选择月份','dateMonth',months.map((_,i)=>[i+1,'2026 年 '+(i+1)+' 月']))}<button class="circle" data-key="date" data-set="${pad(m===12?1:m+1)}-01" aria-label="下个月">${arrow}</button></div>
 <div class="cal">${[...'一二三四五六日'].map(t=>`<small>${t}</small>`).join('')}${md.map(([k,b],i)=>`<button data-key="date" data-set="${k}" aria-pressed="${d===k}" title="${b.length} 篇" class="heat${b.length===1?0:b.length<=3?1:b.length<20?2:3}" ${i?'':'style="grid-column:'+(offset+1)+'"'}>${i+1}<sup>${b.length}</sup></button>`).join('')}</div><div class="fine">右上角是当天篇数，色块越深发得越多。</div></div>
 <div><div class="labels">${dayPick('07-07','连发七天的起点')}${dayPick('06-07','赞藏最高')}${dayPick('05-31','留言最多')}</div><h2>${date(d)} <em> / </em> ${a.length} 篇</h2>
 ${strip(a,['l','s','m','r'])}<div class="labels">${groupBy(a,'k').map(([k,b])=>browse(b,k+' × '+b.length,date(d)+' · '+k,'old','tag')).join('')}</div><h4>这天赞最多的一篇</h4>${note(top(a,'l'),'l')}${browse(a,'翻看这一天',date(d),'old')}</div></div>`;
}
const amount=(a,k,way)=>way==='median'?median(a,k):val(a,k,way==='avg');
function bars(rows,k,way='sum',title=''){
 const list=rows.map(([t,a])=>[t,a,amount(a,k,way)]).sort((x,y)=>y[2]-x[2]);
 return `<div class="bars">${list.map(([t,a,v],i)=>{
 const id=commands.size;commands.set(id,{a,title:title+t,order:k==='n'?'old':k});
 return `<button data-list="${id}" class="${chartColor[i]}"><strong>${html(t)}</strong><span class="rail"><i style="width:${100*v/(list[0][2]||1)}%"></i></span><b>${fmt(v)}</b>${arrow}</button>`}).join('')}</div>`;
}
const compareRows=[...series,'绘日记'].map(t=>[t,tagged(t)]);
function compare(){
 const k=mode.comp,w=k==='n'?'sum':mode.which;
 return h('同一排书，<em>换个角度看。</em>','按作品标签统计。一篇可以同时属于多个系列，绘日记也收在摇曳百合里。')+
 `<div class="duo wide"><div><div class="row">${tabs('comp',['n','l','s','m','r'])}${k==='n'?'':select('统计方式','which',[['sum','总数'],['avg','篇均'],['median','中位数']])}</div>${bars(compareRows,k,w)}<div class="fine">点横条查看笔记 · 中位数取排在中间的单篇数值</div></div>
 <div class="memo"><h3>有多少人来过？</h3><p class="fine">按留言账号计，同一系列只算一次。</p><div class="attend"><b>系列</b><b>留言人数</b><b>多篇留言</b>${compareRows.map(([g],i)=>`<button data-goto="${['yuru','rabbit','omuro','diary'][i]}">${g} ${arrow}</button><span>${Y.groups[g].people}</span><span>${Y.groups[g].regular}</span>`).join('')}</div>${link('readers','看看谁在串门')}</div></div>`;
}
function serial(){
 const langs=groupBy(comics,'lang'),a=mode.language==='全部'?comics:comics.filter(x=>x.lang===mode.language);
 return h('今年追的漫画，<em>发了 '+fmt(comics.length)+' 篇。</em>','从点兔、摇曳百合、大室家，一路追到孤独摇滚！还有《恋人ごっこ》和《Slow Start》。日语生肉吃得香，英语版也很美味哦，来尝一话？')+
 `<div class="duo wide"><div>${tabs('language',[['全部','全部'],...langs.map(([s,b])=>[s,s+' '+b.length])])}${bars(groupBy(a,'b'),'n','sum','漫画连载 · ')}${browse(a,'按点赞看这 '+fmt(a.length)+' 篇连载','连载 / '+mode.language,'l')}</div>
 <div class="memo"><h2>${mode.language}连载</h2>${strip(a)}<p>${fmt(new Set(a.map(x=>x.d)).size)} 天发过这些连载。其中 6 月和 7 月占 ${pc(a.filter(x=>['06','07'].includes(x.d.slice(0,2))).length,a.length)}。</p><h4>其中收藏最多的笔记</h4>${note(top(a,'s'),'s')}</div></div>`;
}
const editions=[
 ['放学后，去娱乐部翻翻书吧！','nanamori','fanbook','绘日记之外还有 463 篇。五月翻出迷你 FAN BOOK 和なもり画集，七月补连载，十二月追到第 241 话。还有布丁部的食评！','七森中のとある日常','yuri241'],
 ['从木结构小镇出发，下一站是……','travel','atre','法国！这回跟着大家一起翻开旅行篇，去科尔马的街角找找熟悉的风景吧。六七月发了 381 篇连载，最后聊得最热闹的，居然是 Koi 老师的画风变化史。','旅行篇 · 法国科尔马','koi'],
 ['三姐妹的日常，翻到第九卷','sisters','promise','7 月一口气发了 123 篇连载。10 月有第 9 卷封面、特装小册子，11 月 18 日又追到了 140 话。','十月 · 第 9 卷小册子','omuro140']
];
function seriesPage(i){
 const g=series[i],id=chapters[current][0],b=tagged(g),[title,key,small,copy,cap,ex]=editions[i];
 const a=b.filter(x=>({all:true,serial:x.k==='漫画连载',extra:!x.j&&x.k!=='漫画连载',other:!x.j})[mode[id]]);
 const feature=mode[id]==='all'||mode[id]==='other'?sample(ex):top(a,'l');
 return `<div class="duo feature"><div class="portraits tint${i}">${sticker(small,'under')}${sticker(key,'main',cap)}${icon('spark','sp1')}<span class="issue">VOL.<b>0${i+1}</b></span></div>
 <div>${h(g,title)}<p>${copy}</p>
 ${tabs(id,[...(!i?[['other','绘日记之外']]:[]),['serial',i?'漫画连载':'连载'],['extra',i?'番外与其他':'番外等'],['all',i?'全部':'含绘日记']])}
 ${strip(a)}${note(feature,'l')}${browse(a,'查看这 '+a.length+' 篇',g+' · '+a.length+' 篇')}</div></div>`;
}
const sideBooks=[
 ['namori 自由日记本','notebook','四月连着五天，我都在翻なもり老师的日记。挑了 123 篇随笔译给大家看，旁边还夹着画稿和导读。'],
 ['孤独摇滚！','','11 月 1 日到 3 日，96 篇连载陆续登场。加上介绍，一共 97 篇。'],
 ['百合姬20周年合集','yrhm','20 周年合集里，单篇收藏最高的一篇就攒了 951 次，拿下全年收藏第一。'],
 ['青梅竹马百合合集','needle','十月的另一套短篇。翻一翻「やさしい針」，看看哪一篇最受欢迎。'],
 ['namori 画集','namori','5 月最后一天，画集和展览也挤上了书架。'],
 ['满溢的水果挞','fruit','6 月遇见了浜弓場双老师笔下的偶像们。'],
 ['Slow Start','slow','十一月，新话和作品介绍一起登场。'],
 ['黄金拼图','mosaic','有些作品只出现了一次。なもり老师的一张同人感谢图，也给它留了一个位置。']
];

function other(){
 const [t,key,copy]=sideBooks[mode.more],a=P.filter(x=>x.b===t),ex=key?sample(key):top(a,'l');
 return h('书架的另一侧，<em>还藏着什么？</em>','把大部头挪一挪，后面还藏着我发过的这些！抽一本看看，没准也有你的心头好。')+
 `<div class="duo"><div><div class="bindings">${sideBooks.map(([s,k],i)=>`<button data-key="more" data-set="${i}" class="${gradient[i]}" aria-pressed="${i===mode.more}">${k?art(k):'<span class="strings">♪</span>'}<strong>${s}</strong><small>${Y.books[s].count} 篇</small></button>`).join('')}</div>${openBtn('allbooks','全部 '+Object.keys(Y.books).length+' 个题材')}</div>
 <div class="memo"><h2>${t}</h2><p>${copy}</p>${strip(a)}${note(ex,'l')}${browse(a,'展开这 '+a.length+' 篇',t)}</div></div>`;
}
function diary(){
 const before=diaries.filter(x=>x.d<'11-18'),after=diaries.filter(x=>x.d>='11-18');
 const a=({all:diaries,before,after})[mode.period],n=new Set(a.map(x=>x.d)).size,p=top(a,'l');
 return `<div class="duo feature diary"><div class="portraits tint3">${coverTag(p,'赞最多的一画 · '+short(p.d))}${icon('spark','sp1')}<span class="issue">DAY<b>${n}</b></span></div>
 <div>${h('绘日记，<em>天天见。</em>')}<p>从元旦那声「喵」到 11 月 18 日的图鉴上线，日更的节奏变了。之后的 43 天里，有 42 天发了三篇，12 月 19 日发了两篇。</p>
 ${tabs('period',[['all','全年'],['before','图鉴上线前'],['after','11.18 起']])}${strip(a)}
 <p>${n} 天里，日均 ${fmt(a.length/n)} 篇，篇均 ${fmt(mean(a,'l'))} 个赞、${fmt(mean(a,'s'))} 次收藏。${mode.period==='all'?'全年每 100 个赞中，有约 '+Math.round(sum(a,'l')/T.likes*100)+' 个给了绘日记。':'这一阶段占绘日记全年获赞的 '+pc(sum(a,'l'),sum(diaries,'l'))+'。'}</p>
 <div class="actions">${diaryLink()}${diaryLink('角色研究室','#roleLab').replace('class="cta"','class="textlink"')}</div></div></div>`;
}
function charts(){
 const g=mode.rankGroup,k=mode.chart,a=g==='全年'?P:series.includes(g)?tagged(g):P.filter(x=>x.k===g),b=order(a,k),x=b[0];
 return h('大家最喜欢的，<em>是哪一篇？</em>')+
 `<div class="row filter">${tabs('chart',['l','s','m','p','r'])}${select('按系列或类型筛选','rankGroup',['全年',...series,...typeRows.map(a=>a[0])].map(x=>[x,x]))}</div>
 <div class="duo podium"><div class="winner">${x.i?coverTag(x,short(x.d)+' · '+x.b):noteButton(x,`<span class="medal">${icon('star')}<b>01</b>PAYAYA / 2026</span>`,'prize')}<div><small>NO. 01　${labels[k]}</small><h3>${html(x.t)}</h3><b class="heroVal">${fmt(x[k])} <small>${units[k]}</small></b></div></div>
 <div class="ranking">${b.slice(0,5).map((x,i)=>note(x,k,i+1)).join('')}${browse(g==='全年'?b.slice(0,50):a,g==='全年'?'查看'+labels[k]+'前 50 篇':'展开这份榜单',g+' · '+labels[k]+'榜'+(g==='全年'?'前 50 篇':''),k)}</div></div>`;
}
function saved(){
 const b=typeRows.find(([g])=>g==='短篇与特典')[1],x=top(b,'s'),single=P.filter(x=>x.s>0);
 return h('被放进收藏夹的，<em>还有这些。</em>',fmt(single.length)+' 篇至少被收藏过一次，其中 '+P.filter(p=>p.s>=50).length+' 篇收到了 50 次以上收藏。')+
 `<div class="duo wide"><div>${tabs('saved',[['s','收藏总数'],['avg','篇均收藏'],['median','收藏中位数']])}${bars(typeRows,'s',mode.saved,'收藏 · ')}</div>
 <div class="memo"><h3>一篇就占了 ${pc(x.s,sum(b,'s'))}</h3><p>短篇与特典共收获 ${fmt(sum(b,'s'))} 次收藏。下面这一篇就有 ${x.s} 次，去掉它，篇均收藏会从 ${fmt(mean(b,'s'))} 降到 ${fmt(mean(b.filter(y=>y!==x),'s'))}。</p>${note(x,'s')}
 ${insight('按单篇收藏中位数看，绘日记是 '+median(diaries,'s')+' 次，短篇与特典是 '+median(b,'s')+' 次，漫画连载是 '+median(comics,'s')+' 次。')}${browse(single,'翻开年度收藏夹','被收藏的笔记','s')}</div></div>`;
}
const words=Object.entries(V.words);
mode.word=words[0][0];
function conversation(){
 const set=mode.talk,w=mode.word;
 return h('在评论区，<em>大家聊了起来。</em>','共读到 '+fmt(T.visible)+' 条发言。读者写下 '+fmt(V.messages)+' 条，PayaYa 写下 '+fmt(V.authorRoots+V.authorReplies)+' 条。')+
 `<div class="duo wide"><div>${tabs('talk',[['words','留言热词'],['thread','回复往来'],['likes','留言获赞']])}
 ${set==='words'?`<div class="words">${words.map(([s,n],i)=>`<button style="--size:${Math.round(15+22*Math.sqrt(n/words[0][1]))}px" class="${chartColor[i%8]}" data-key="word" data-set="${s}" aria-pressed="${w===s}">${s}</button>`).join('')}</div>
 ${insight(`有 <b>${V.words[w]}</b> 条读者留言提到「${w}」，占全部读者留言的 ${pc(V.words[w],V.messages)}。`)}<div class="fine">选取常见词逐条匹配，同一句里重复提到也只计一次。</div>`:
 set==='thread'?`<div class="thread"><p>读者发了 <b>${fmt(V.readerRoots)}</b> 条主评论，还有 <b>${V.readerReplies}</b> 条回复。</p><p>PayaYa 写下 <b>${V.authorRoots}</b> 条主评论，发出 <b>${V.authorReplies}</b> 条回复，其中 <b>${V.toReaders}</b> 条回复了读者。</p><p>读者回复作者 <b>${V.toAuthor}</b> 次，读者之间相互回复 <b>${V.betweenReaders}</b> 次。</p></div><p class="fine">有 ${V.threads} 串讨论出现过回复，最长一串有 ${V.maxThread} 条回复。</p>`:
 `${figures([[V.likes,'次留言获赞'],[V.liked,'条获赞留言']])}<p>有 ${pc(V.liked,V.messages)} 的读者留言收到了赞。下面三篇笔记的读者留言合计获赞最多。</p>${order(P,'r').slice(0,3).map((x,i)=>note(x,'r',i+1)).join('')}`}</div>
 <div class="memo"><h3>最多人一起聊的一篇</h3>${note(top(P,'p'),'p')}<p>从画风的变化聊起，大家在这篇下面留下了 22 条留言，留言本身收到了 162 个赞。</p>
 ${figures([[V.posts,'篇收到留言'],[V.answered,'人收到作者回复']])}${browse(P.filter(x=>x.m),'按留言数翻阅笔记','收到留言的笔记','m')}</div></div>`;
}
function readers(){
 const r=mode.readers,c=V.cross,rows=Y.boards[mode.scope][mode.score],ids=archive?.indices[mode.scope][mode.score];
 const cols=[['posts','篇数'],['messages','留言'],['likes','获赞'],['months','月份']];
 return h('从第一条留言，<em>到第 '+V.top[0].posts+' 篇。</em>','有 '+V.people+' 个账号留下过文字或表情。按篇数统计时，同一篇里聊再久也只算一篇。')+
 `<div class="duo wide"><div>${tabs('readers',[['freq','来过几次'],['cross','跨系列串门'],['month','月月相见']])}
 ${r==='freq'?`<div class="bands">${V.bands.map((n,i)=>`<div class="${gradient[i]}"><small>${['1 篇','2 至 4 篇','5 至 9 篇','至少 10 篇'][i]}</small><strong>${n}</strong> 人</div>`).join('')}</div>${insight('有 '+T.regular+' 位读者在至少两篇笔记下说过话，其中 '+V.multiMonth+' 位跨月出现，'+V.sixMonths+' 位在至少六个月的笔记下都留下过足迹。')}`:r==='cross'?`<div class="cross">${[['绘日记','摇曳百合',c.diaryYuru],['绘日记','大室家',c.diaryOmuro],['摇曳百合','大室家',c.yuruOmuro],['绘日记','点兔',c.diaryRabbit],['摇曳百合','点兔',c.yuruRabbit],['点兔','大室家',c.rabbitOmuro]].map(([x,y,n])=>`<span>${x} × ${y} <b>${n} 人</b></span>`).join('')}</div><p>${c.any} 位读者在至少两个系列的不同笔记里出现。此处摇曳百合单独剔除绘日记，各组可能重叠。</p>`:
 `<div class="monthFans">${V.months.map((x,i)=>`<button data-goto="months" data-month="${i+1}"><small>${i+1} 月</small><b>${x.people} 人</b><span>再来 ${x.returning}</span></button>`).join('')}</div><p class="fine">按笔记月份统计。「再来」指之前月份也留言过，点月份看详情。</p>`}</div>
 <div class="memo"><h3>留言常客 · 前五位</h3>
 <div class="boardMenu">${select('读者榜范围','scope',Object.keys(Y.boards).map(x=>[x,x]))}${select('读者榜排序','score',[['posts','参与篇数最多'],['messages','留言最多'],['likes','留言获赞最多'],['months','跨月最多']])}</div>
 <div class="fans"><small>${archive?'昵称':'名次'}</small>${cols.map(([key,t])=>`<small>${t}</small>`).join('')}
 ${rows.map((x,i)=>`${archive?`<button data-fan="${ids[i]}" title="${html(archive.names[ids[i]-1])}">${html(archive.names[ids[i]-1])}</button>`:`<strong>第 ${i+1} 位</strong>`}${cols.map(([k])=>mode.score===k?`<b>${x[k]}</b>`:`<span>${x[k]}</span>`).join('')}`).join('')}</div>
 ${archive?`<small>点昵称看这位读者的留言</small><br><a class="textlink" href="${archive.leaderboard}">完整名单与留言 ${arrow}</a>`:'<p class="fine">按留言账号统计，无法判断是否关注。名次仅对应当前榜单。</p>'}</div></div>`;
}
// Every comparison uses two different saved images, with no tied scores.
const rounds=5;
let pairs=[],answers=[],qIndex=0;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const score=()=>answers.filter((v,i)=>pairs[i][v].l>pairs[i][1-v].l).length;
function draw(){
 const old=new Set(pairs.flat().map(x=>x.i));
 const pool=new Map(P.filter(x=>x.i&&!old.has(x.i)).map(x=>[x.i,x]));
 pairs=[];answers=[];qIndex=0;
 for(let r=0;r<rounds;r++){
  const available=[...pool.values()],same=available.filter(x=>r===0||r===2?!x.j:x.j);
  const a=pick(same),candidates=same.filter(x=>x.i!==a.i&&x.l!==a.l).sort((x,y)=>Math.abs(x.l-a.l)-Math.abs(y.l-a.l));
  const b=pick(candidates.slice(0,Math.max(2,Math.ceil(candidates.length*[.95,.8,.45,.25,.13][r]))));
  pool.delete(a.i);pool.delete(b.i);pairs.push(Math.random()<.5?[a,b]:[b,a]);
 }
}
function quiz(){
 if(!pairs.length)draw();
 const points=score(),summary=qIndex===rounds,done=answers.length>qIndex;
 const track=`<div class="dots" aria-label="已答对 ${points} 题">${pairs.map(([a,b],i)=>`<span class="${i===qIndex?'now ':''}${i<answers.length?(pairs[i][answers[i]].l>pairs[i][1-answers[i]].l?'yes':'no'):''}">${i<answers.length?(pairs[i][answers[i]].l>pairs[i][1-answers[i]].l?'✓':'×'):i+1}</span>`).join('')}</div>`;
 if(summary)return `<div class="duo recap"><div>${h('这一轮猜对 <em>'+points+' / 5</em> 题！')}${track}
 <p>${['五次都选中了另一篇……你的心头好，大家还没发现呢！','抓住一个啦，鸭子的直觉正在热身。','已经摸到一点规律啦，再猜一轮？','猜中三篇！看来咱们常逛同一排书架。','只差一题就全对了！','全中！你是不是偷偷住在我的评论区呀？'][points]}</p>
 <button class="cta" data-replay>${icon('dice')} 再玩一次</button></div>
 <div class="memo"><h3>这五篇赢了，点开看看</h3>${pairs.map(([a,b],i)=>note(a.l>b.l?a:b,'l',i+1)).join('')}</div></div>`;
 const pair=pairs[qIndex],correct=pair[0].l>pair[1].l?0:1;
 return `<div class="duel"><div class="row">${h('猜猜谁的<em>赞更多？</em>')}${track}</div>
 <div class="duelGrid">${pair.map((x,i)=>`<button data-answer="${i}" data-id="${seq.get(x)}" ${done?'disabled':''} class="duelCard ${done?(correct===i?'winnerCard':'otherCard'):''}"><span class="letter">${'AB'[i]}</span>${sq(x,true)}<span class="duelText">${html(x.t)}</span>
 <span class="duelScore">${done?icon('heart')+' '+fmt(x.l)+' 赞'+(i===correct?' ✓':''):html(x.b)+' · '+short(x.d)}</span></button>`).join('')}<b class="versus">VS</b></div>
 <div class="duelFoot" aria-live="polite">${done?`<span>${answers[qIndex]===correct?'猜中啦！':'差一点点！'}两篇相差 <em>${fmt(Math.abs(pair[0].l-pair[1].l))}</em> 个赞</span><button class="cta" data-advance>${qIndex+1===rounds?'看小结':'下一题'} ${arrow}</button>`:`第 ${qIndex+1} / 5 题　·　点一张图，猜猜大家更喜欢哪篇。`}</div></div>`;
}
const quacks=['我是 PayaYa……かも？','呀，鸭，Ya！','潜水中。留言我都有看哦！','＼ﾍﾟｯｺﾘ~ﾝ／'];
let quack=0;
function namesake(){
 return `<div class="duo namesake"><div class="duckCard">
 <div class="duckTalk" aria-live="polite">${quacks[quack]}</div>
 <button class="bigDuck" data-quack aria-label="戳戳鸭子，换一句话"><img src="${root}icon.svg" alt="Paya鸭">${icon('spark','sp1')}${icon('spark','sp2')}</button>
 <span>戳戳我 ↑</span><b>Payaya<em>Kamo</em></b><small>Ya ＝ 鸭 ＝ かも</small></div>
 <div>${h('为什么叫 <em>PayaYa？</em>')}
 <p>看《大室家》电影时，我特别喜欢片头曲《My Dear SiSTERS!》开头那声「パヤパヤ」。念着念着，就变成了 <b>PayaYa</b>。起名时还想到了《黄金拼图》里小路绫的昵称「Ayaya」。</p>
 <p>那 <b>Kamo</b> 是从哪儿冒出来的？Ya 念起来像「鸭」，鸭子用日语说就是「鴨（かも）」。巧了，日语里「かも」还有「也许」的意思。</p>
 <div class="duckAside">水母老师是 <b>namoridane</b>，なもりだね，「是なもり呀」。<br>轮到我嘛……<b>PayayaKamo</b>，PayaYa かも？<br><em>可能是 PayaYa 吧，也可能是只鸭呀。</em></div>
 </div></div>`;
}
function ending(){
 return `<div class="duo ending"><div>${h('合上这一册，<br><em>下一篇见。</em>')}<p>谢谢每一位来翻漫画、看绘日记、留下一句「可爱」的你。<br>从元旦到 12 月 30 日，364 天，每一天都有人可以一起分享。</p>
 <div class="actions"><button class="cta" data-print>打印回执 ${icon('fold')}</button>${link('cover','从头再看')}</div>${diaryLink('再去看看绘日记报告').replace('class="cta"','class="textlink"')}</div>
 <div class="receipt"><div class="receiptHead">PAYAYA / 2026 <span>年度回执</span></div><h2>一起走过 ${T.days} 天 ♡</h2>
 ${[['全年笔记',P.length],['绘日记',diaries.length],['漫画连载',comics.length],['笔记获赞',T.likes],['笔记收藏',T.saves],['读者留言',T.messages],['留言获赞',V.likes],...(answers.length===rounds?[['小测答对',score()+' / 5']]:[])].map(([t,v])=>`<div class="line">${t}<b>${fmt(v)}</b></div>`).join('')}
 <div class="receiptBottom"><span class="barcode"></span>01.01 — 12.30</div></div></div>`;
}
function fitPage(){
 const tooTall=()=>document.documentElement.scrollHeight>window.innerHeight;
 leaf.classList.remove('dense','folded');
 leaf.querySelector('.unfold')?.remove();
 if(!tooTall())return;
 leaf.classList.add('dense');
 if(!tooTall())return;
 const id=leaf.dataset.scene;
 const summaries={manga:'连载统计与收藏第一名',other:sideBooks[mode.more][0]+' · 互动统计',readers:'留言常客排行榜',saved:'收藏第一名与篇均分析',compare:'各系列留言人数',days:date(mode.date)+' · 查看当天',months:mode.month+' 月的故事与数据',comments:'最热闹的评论区',overview:'元旦的第一声「喵」',shelf:mode.kind+' · 互动统计'};
 if(!summaries[id])return;
 const details=leaf.querySelector('.duo > div:last-child');
 if(!details)return;
 leaf.classList.add('folded');
 leaf.insertAdjacentHTML('beforeend',`<button class="unfold" data-open="unfold">${summaries[id]} ${arrow}</button>`);
}
function render(animate=false){
 const [id,name,,fn]=chapters[current];
 commands.clear();
 const focus=document.activeElement,ref=leaf.contains(focus)&&focus.dataset;
 leaf.dataset.scene=id;
 leaf.innerHTML=fn();
 if(animate){
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)leaf.animate([{opacity:.18,transform:`translateY(${animate*34}px) scale(.984)`},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:440,easing:'cubic-bezier(.19,1,.28,1)'});
  window.scrollTo(0,0);
 }else if(ref){
  const same=Array.from(leaf.querySelectorAll('button:not(:disabled),select')).find(b=>(ref.key&&ref.key===b.dataset.key&&ref.set===b.dataset.set)||(ref.select&&ref.select===b.dataset.select));
  same?.focus({preventScroll:true});
 }
 document.title=`${name} · PayaYa2026年度报告${archive?'（本地）':''}`;
 $('#steps').innerHTML=chapters.map(([key,name],i)=>`<button data-goto="${key}" title="${name}" aria-label="第 ${i+1} 页 ${name}" ${i===current?'aria-current="page"':''} class="${i<current?'past':''}"></button>`).join('');
 $('#position').textContent=pad(current+1)+' / '+chapters.length;
 $('#prev').disabled=!current;
 $('#next').disabled=current===chapters.length-1;
 fitPage();
}
function turn(i){
 if(i<0||i>=chapters.length)return;
 if(pop.open)pop.close();
 if(current===i)return;
 const dir=Math.sign(i-current);
 current=i;
 const hash='#'+chapters[i][0];
 if(location.hash!==hash)history.pushState(null,'',hash);
 render(dir);
}
const fromHash=()=>turn(Math.max(0,indexOf(location.hash.slice(1))));
function modal(body){
 $('#inside').innerHTML=body;
 if(!pop.open)pop.showModal();
 pop.scrollTop=0;
 $('#popTitle')?.focus({preventScroll:true});
}
const heading=t=>`<h2 tabindex="-1" id="popTitle">${html(t)}</h2>`;
const options=(rows,key)=>rows.map(([k,t])=>`<option value="${html(k)}" ${k===key?'selected':''}>${html(t)}</option>`).join('');
const perPage=8;
function library(a,title,sort='new',fan=0){
 if(!archive&&a.length===P.length)return;
 searchState={a,title,sort,fan,page:0,q:'',kind:'',work:'',scroll:0};
 showLibrary();
}
function showLibrary(){
 const s=searchState;
 modal(heading(s.title)+`<div class="search"><label>${icon('search')}<input id="query" type="search" autocomplete="off" aria-label="查找笔记" placeholder="标题、日期、题材${archive?'、留言或昵称':''}" value="${html(s.q)}"></label>
 <select id="work" aria-label="系列">${options([['','所有系列'],...series.map(g=>[g,g]),['绘日记','绘日记']],s.work)}</select>
 <select id="kind" aria-label="类型">${options([['','所有类型'],...typeRows.map(([g])=>[g,g])],s.kind)}</select>
 <select id="sort" aria-label="排序方式">${options([['new','最新在前'],['old','最早在前'],...['l','s','m','p','r'].map(k=>[k,labels[k]+'最多'])],s.sort)}</select></div><div id="matches"></div>`);
 results();
 pop.scrollTop=s.scroll;
}
function results(){
 const s=searchState,q=s.q.trim().toLowerCase();
 activeSource=order(s.a.filter(x=>(!s.kind||s.kind===x.k)&&(!s.work||x.g.includes(s.work))&&(!q||[x.d,short(x.d),x.t,x.k,x.lang,x.b,...x.g].join(' ').toLowerCase().includes(q)||archive&&archive.threads[seq.get(x)].some(([n,t])=>(n+' '+t).toLowerCase().includes(q)))),s.sort);
 const max=Math.ceil(activeSource.length/perPage);
 $('#matches').innerHTML=`<div class="searchSummary">${strip(activeSource)}</div>${activeSource.slice(s.page*perPage,(s.page+1)*perPage).map((x,i)=>note(x,['old','new'].includes(s.sort)?null:s.sort,s.page*perPage+i+1)).join('')||'<p>没找到，换个关键词或筛选条件试试。</p>'}
 ${max>1?`<div class="pager"><button data-page="-1" ${!s.page?'disabled':''}>上一页</button><span>${s.page+1} / ${max}</span><button data-page="1" ${s.page+1===max?'disabled':''}>下一页</button></div>`:''}`;
}
function pictureFor(x){
 if(x.i)return `<img class="bigpic" src="${root+x.i}" alt="${html(x.t)}">`;
 const match=P.find(y=>y.b===x.b&&y.i&&!y.j);
 if(match)return `<figure class="seriesPic"><img src="${root+match.i}" alt="${html(x.b)}系列配图"><figcaption>同系列配图 · ${html(x.b)}</figcaption></figure>`;
 return `<div class="dateCard theme${seq.get(x)%5}"><img alt="" src="${root}icon.svg"><b>${short(x.d)}</b><span>${x.k}</span></div>`;
}
function detail(x){
 const i=seq.get(x),j=activeSource.indexOf(x),s=searchState,c=archive?.threads[i];
 $('#inside').dataset.post=i;const back=s?`<button class="textlink" data-back>${icon('arrow','reverse')} 返回列表</button>`:'';
 modal(`${back}<div class="details">${pictureFor(x)}<div>
 <div class="eyebrow">2026.${short(x.d)}　${x.e?'日期推算':''}</div>${heading(x.t)}<p class="fine">${html(x.b)} · ${x.k} ${x.lang?' / 标题语言 '+x.lang:''}</p>
 <div class="labels">${x.g.map(g=>`<span class="tag">${g}</span>`).join('')}${x.f?'<small>含推定标签</small>':''}</div>
 ${strip([x],['l','s','m','p'])}${figures([[x.r,'次读者留言获赞'],[x.a,'条作者发言'],[x.c,'条页面标注评论']])}
 ${x.c!==x.m+x.a?`<p>实际可见 ${x.m+x.a} 条，另有 ${x.c-x.m-x.a} 条未读到，未计入留言。</p>`:''}
 <div class="actions">${x.j?diaryLink('去看这篇绘日记','#note-'+x.j):''}${archive?`<a class="textlink" href="${archive.library+archive.links[i]}">在本地查看对话 ${arrow}</a>`:''}</div></div></div>
 ${s&&activeSource.length>1?`<div class="pager"><button data-step="-1" ${j<=0?'disabled':''}>上一篇</button><span>${j+1} / ${activeSource.length}</span><button data-step="1" ${j+1>=activeSource.length?'disabled':''}>下一篇</button></div>`:''}
 ${c?.length?`<div class="originals"><h3>本地留言 · ${c.length}</h3>${c.map(([n,t,l,a,rank,reply])=>`<div class="${rank&&rank===s?.fan?'highlight ':''}${reply?'reply':''}"><b>${html(n)}${a?' · 作者':''}</b><small>♡ ${l}</small><p>${html(t)}</p></div>`).join('')}</div>`:''}`);
}
function openPanel(act){
 searchState=null;
 if(act==='search'&&archive)library(P,'本地笔记与留言');
 if(act==='unfold')modal(heading(leaf.querySelector('.unfold').textContent.trim())+`<div class="expanded">${leaf.querySelector('.duo > div:last-child').innerHTML}</div>`);
 if(act==='toc')modal(heading('翻到哪一页？')+`<div class="toc">${chapters.map(([id,n],i)=>`<button data-goto="${id}" class="${current===i?'chosen':''}"><b>${pad(i+1)}</b>${n}</button>`).join('')}</div>${diaryLink('PayaYa2026绘日记报告')}`);
 if(act==='allbooks')modal(heading('全部题材索引')+`<div class="toc">${groupBy(P,'b').map(([t,b])=>browse(b,html(t)+' · '+b.length,t,'old','bookTag')).join('')}</div>`);
 if(act==='method')modal(heading('这本年报怎么算？')+`<div class="method">
 <h3>这一年的范围</h3><p>2026 年 1 月 1 日至 ${Y.end.slice(5).replace('-',' 月 ')} 日，PayaYa 小红书页面可见且已记录详情的 ${fmt(T.posts)} 篇公开笔记。互动数为采集时的累计值，按笔记日期归档，最近一次更新于 ${Y.updated}。不含往年和受限笔记。</p>
 <p>日期结合页面与笔记编号整理，${P.filter(x=>x.e).length} 篇因编辑时间等原因使用推算日期。内容按标题、封面、作者说明和相邻连载分组，${P.filter(x=>x.f).length} 篇含推定系列，个别分类可能有误。主要内容、主要题材各取一个，系列标签可交叉。连载按发帖篇数统计，分篇与不同语言版本各计一篇，语言按标题判断。</p>
 <h3>留言和读者</h3><p>页面标注 ${fmt(T.comments)} 条评论，实际可见 ${fmt(T.visible)} 条。读者留言包含主评论和回复，不含作者。留言获赞只加总读者发言的赞。按账号去重，无法推断关注关系。首次出现、回访和跨月都以留言所在笔记的发布月份为准。</p>
 <p>热词按预选词逐条检索，忽略作者、链接、提及与表情标记。篇均含零值，中位数为排序后的中点。笔记榜同值时按点赞和归档顺序。读者榜同值时依次参考篇数、留言、留言获赞、月份。</p>
 <h3>图与文字</h3><p>笔记标题与选用的封面缩略图来自 PayaYa 的小红书笔记。绘日记原画来自なもり老师。作品权利归原作者及出版方。没有收录原封面的笔记会标明同系列配图，或显示日期签。${archive?'当前是本地版，含真实留言，请勿公开此文件。':'公开版仅展示匿名互动统计。'}</p></div>`);
}
function change(k,v){
 if(k==='dateMonth')mode.date=pad(v)+'-01';
 else mode[k]=typeof mode[k]==='number'?Number(v):v;
 const wasExpanded=!!$('#pop[open] .expanded');
 render();
 if(leaf.classList.contains('folded')&&(wasExpanded||['kind','more','month','date'].includes(k)))openPanel('unfold');
 else if(wasExpanded)pop.close();
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const d=b.dataset;
 if(b.id==='prev')turn(current-1);
 else if(b.id==='next')turn(current+1);
 else if(d.goto){if(d.month)mode.month=+d.month;turn(indexOf(d.goto))}
 else if(d.open)openPanel(d.open);
 else if(d.key)change(d.key,d.set);
 else if(d.fan)library(P.filter((x,i)=>(mode.scope==='全年'||x.k===mode.scope||x.g.includes(mode.scope))&&archive.threads[i].some(c=>c[4]===+d.fan)),archive.names[d.fan-1]+' · '+mode.scope+'留言','new',+d.fan);
 else if(d.list!=null){const {a,title,order}=commands.get(+d.list);library(a,title,order)}
 else if(d.post!=null){
  if(!pop.open||$('#pop .expanded')){searchState=null;activeSource=[P[+d.post]]}
  if(searchState)searchState.scroll=pop.scrollTop;
  detail(P[+d.post]);
 }else if(d.page){searchState.page+=+d.page;results();pop.scrollTop=0}
 else if('back' in d)showLibrary();
 else if(d.step){const i=activeSource.indexOf(P[+$('#inside').dataset.post]);if(activeSource[i+ +d.step])detail(activeSource[i+ +d.step])}
 else if(d.answer!=null&&answers.length===qIndex&&qIndex<rounds){answers.push(+d.answer);render();leaf.querySelector('[data-advance]')?.focus({preventScroll:true})}
 else if('advance'in d&&answers.length>qIndex){qIndex++;render();leaf.querySelector('[data-answer],[data-replay]')?.focus({preventScroll:true})}
 else if('replay'in d){draw();render();leaf.querySelector('[data-answer]')?.focus({preventScroll:true})}
 else if('quack'in d){quack=(quack+1)%quacks.length;$('.duckTalk').textContent=quacks[quack];if(!matchMedia('(prefers-reduced-motion: reduce)').matches)b.animate([{transform:'rotate(-7deg)'},{transform:'rotate(12deg) scale(1.08)'},{transform:'rotate(-7deg)'}],{duration:380,easing:'ease-out'})}
 else if('print'in d)window.print();
});
document.addEventListener('change',e=>{
 const k=e.target.dataset.select,id=e.target.id;
 if(k)change(k,e.target.value);
 else if(['sort','work','kind'].includes(id)){searchState[id]=e.target.value;searchState.page=0;results()}
});
pop.addEventListener('input',e=>{if(e.target.id==='query'){searchState.q=e.target.value;searchState.page=0;results()}});
pop.addEventListener('click',e=>{if(e.target===pop){const r=pop.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)pop.close()}});
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest('select,input,textarea'))return;
 const dir=e.key==='ArrowRight'||(!pop.open&&['PageDown','ArrowDown'].includes(e.key))?1:e.key==='ArrowLeft'||(!pop.open&&['PageUp','ArrowUp'].includes(e.key))?-1:0;
 if(!dir)return;
 e.preventDefault();
 if(pop.open)pop.querySelector(`[data-step="${dir}"],[data-page="${dir}"]`)?.click();
 else turn(current+dir);
});
window.bindPageTurns({area:document.body,visual:()=>leaf,horizontal:true,move:dir=>turn(current+dir)});
if(archive){$('#asof').insertAdjacentHTML('afterend','<button class="privateSearch" data-open="search">本地检索</button>');$('#brandTag').textContent='本地私享版';document.body.classList.add('private')}
$('#asof').textContent=(archive?'本地私享版 · ':'')+'2026.01.01 — '+Y.end.replaceAll('-','.');
window.addEventListener('hashchange',fromHash);
window.addEventListener('resize',()=>{if(!pop.open)fitPage()});
document.fonts.ready.then(fitPage);
pop.addEventListener('close',fitPage);
leaf.addEventListener('load',e=>{if(e.target.tagName==='IMG'&&!pop.open)fitPage()},true);
fromHash();
})();

