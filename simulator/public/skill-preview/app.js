const data=window.previewData;
const $=s=>document.querySelector(s);
const appBase=location.protocol==='file:'?'http://localhost:3000':'';
const fmt=n=>n.toLocaleString('ja-JP');
const sign=n=>n===0?'変化なし':(n>0?'＋':'−')+fmt(Math.abs(n));
const areas=['初回体験','評価比較','制度設計'];
const pages=[
 ['work',0,'2人の配分','新人に教えた2時間を、<wbr>どう評価しますか？','12,000点のうち、指導に回す分を動かしてみましょう。'],
 ['later',0,'半年後の記録','新人は3回のうち2回、<wbr>一人で合格しました。','半年後、現場責任者が新人の作業を3回確認しました。'],
 ['records',1,'3人の記録','指導の何を<wbr>重視しますか？','ここからは別の3人の記録です。2人の試算は引き継ぎません。'],
 ['compare',1,'3人の配分','基準を変えると、<wbr>3人の取り分は？','同じ3人の記録を使い、合計12,000点の分け方を比べます。'],
 ['policy',2,'5人の報酬','活動と成果を、<wbr>どう配分しますか？','ここでは別の5人の半年後の記録を使い、活動費を引いた後の金額を円で比べます。']
];
const axes=['指導','自立','品質','波及','継続'];
const descriptions=['作業手順を教えた','新人が一人で作業できた','仕上がりの基準を守った','新人が次の人に教えた','無理なく指導を続けた'];
let points=0,base=null,target=null,ratio=50,current=0;
const action=(id,text,cls='link',extra='')=>`<button class="${cls}" data-do="${id}" ${extra}>${text}</button>`;
const go=(i,text,cls='link')=>`<a class="${cls}" href="#${pages[i][0]}">${text}</a>`;
const more=(title,body)=>`<details><summary>${title}</summary>${body}</details>`;
const end=(back,forward)=>`<footer>${back}${forward}</footer>`;
const heading=(title,sub='')=>`<h2>${title}</h2>${sub?`<p class="sub">${sub}</p>`:''}`;
const slider=(label,max,step,value,start,last)=>`<div class="slider"><label for="range">${label}</label><output id="value" for="range"></output></div><div class="rail"><input type="range" aria-label="${label}" id="range" min="0" max="${max}" step="${step}" value="${value}"></div><div class="spread sub"><span>${start}</span><span>${last}</span></div>`;
function split(t){
 const a=Math.round((12000-t)*60/140)+t;
 return [a,12000-a];
}
function shift(name,production){
 return `<div class="shift"><b>${name}</b><div class="time"><span style="flex:${production}">生産 ${production}時間</span>${production===6?'<span class="gold" style="flex:2">指導 2時間</span>':''}</div><b>${production*10}個</b></div>`
}
function work(){
 return `<div class="grid">
 <section>${heading('2人とも、働いたのは8時間','今日の仕事と生産数は変わりません。')}
 <div class="timeline">${shift('青木さん',6)}${shift('佐藤さん',8)}</div>
 <p class="sub">青木さんは新人に教えた分、作った部品が20個少なくなりました。</p></section>
 <section class="control">${slider('指導に回す点数',3000,500,points,'0点','3,000点')}
 <div class="tools">${action('equal','同額になる例を試す（1,500点）') }${action('reset','生産数だけに戻す')}</div>
 <p id="rest" class="sub"></p></section></div>
 <div class="grid result payout"><section><span class="tag">2人の取り分　合計12,000点</span><h2 id="message" aria-live="polite"></h2><p id="why"></p>
 ${more('どう計算した？','<p id="formula"></p>')}</section><section aria-label="2人の配分"><div id="bars"></div><div class="key">生産分 <span>指導分</span>　増減は生産だけの場合との比較</div></section></div>
 ${end('<small>半年後の記録を見ても、今日の配分は変わりません。</small>',go(1,'半年後の作業記録を見る','primary'))}`
}
function drawWork(){
 const t=points,[a,b]=split(t);
 $('#value').textContent=fmt(t)+'点';
 $('#rest').textContent='残りの'+fmt(12000-t)+'点は、生産数に応じて分けます。';
 $('#message').textContent=a===b?'2人とも6,000点です。':(a>b?'青木さん':'佐藤さん')+'が'+fmt(Math.abs(a-b))+'点多く受け取ります。';
 $('#why').textContent=t?'生産だけのときより青木さんは'+fmt(a-5143)+'点増え、佐藤さんは同額減ります。':'生産数だけで分けると、指導の2時間は評価に入りません。';
 $('#formula').textContent=`青木さんの生産分は${fmt(12000-t)}点 × 60個 ÷ 140個を四捨五入した${fmt(a-t)}点。指導分の${fmt(t)}点を加え、残りを佐藤さんに配ります。`;
 $('#bars').innerHTML=[a,b].map((n,i)=>`<div class="amount"><b>${i?'佐藤':'青木'}さん</b><strong>${fmt(n)}点</strong><b>${t?sign(n-(i?6857:5143))+'点':'基準'}</b></div><div class="track"><i style="width:${(i?n:n-t)/80}%"></i><i class="gold" style="width:${(i?0:t)/80}%"></i></div>`).join('');
}
function quote(){
 const [a,b]=split(points);
 return `2人の仕事は同じまま、指導に${fmt(points)}点を回すと、青木さんは${fmt(a)}点、佐藤さんは${fmt(b)}点です。半年後、新人は3回中2回、一人で合格しました。指導がどれだけ役立ったかは、この記録だけでは分かりません。`
}
function later(){
 return `<div class="grid"><section>${heading('現場責任者のチェック表')}<ol class="proof">${[1,2,3].map(i=>`<li><span>${i}回目</span><b>${i===2?'助言あり':'一人で'}</b>合格</li>`).join('')}</ol>
 <p>3回とも品質の基準を満たしました。2回目だけ、助言が必要でした。</p></section>
 <section class="note">${heading('合格の理由は、まだ分かりません。')}<p>本人の練習や、ほかの人の助けも考えられます。今回の配分に使ったのは当日の仕事だけです。</p></section></div>
 <div class="grid result"><section>${heading('次の会議で話し合うこと')}<p class="question">教えた時間を評価しますか？<br>新人の成長も見ますか？</p></section>
 <section>${heading('同僚に伝えるなら')}<p id="quote" tabindex="-1">${quote()}</p>${action('copy','説明文をコピーする','primary copy')}<p role="status"></p></section></div>
 ${end(go(0,'← 2人の配分を見直す'),go(2,'3人分の記録で詳しく試す →'))}`
}
function records(){
 return `<div class="grid"><section>${heading('3人の記録','各項目は6点満点。0点も確認済みの記録です。')}
 <table class="matrix"><caption>技能継承の比較用データ</caption><thead><tr><th>担当者</th>${axes.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${data.people.map(p=>`<tr><th>${p.name}</th>${p.scores.map(n=>`<td>${n}</td>`).join('')}</tr>`).join('')}</tbody></table>
 <p class="note">選んだ項目だけを2倍にして、3人の合計に占める割合で12,000点を分けます。</p></section>
 <fieldset><legend>最初の基準を1つ選んでください</legend>${descriptions.map((d,i)=>`<label class="choice"><input type="radio" name="base" value="${i}" ${i===base?'checked':''}><b>${axes[i]}</b><span>${d}</span></label>`).join('')}</fieldset></div>
 ${end(go(1,'← 2人の事例に戻る'),action('compare','この基準で3人の配分を見る','primary',base===null?'disabled':''))}`
}
const select=(id,text,selected,exclude)=>`<label class="select">${text}<select id="${id}"><option value="">選んでください</option>${axes.map((x,i)=>i===exclude?'':`<option value="${i}" ${i===selected?'selected':''}>${x}｜${descriptions[i]}</option>`).join('')}</select></label>`;
function compare(){
 if(base===null)return `<p>比較するには、まず3人の記録から最初の基準を選びます。</p>${go(2,'3人の記録を見る','primary')}`;
 return `<div class="grid criteria"><div>${heading('最初の基準　'+axes[base])}${go(2,'記録を見て選び直す')}</div>${select('target','比較する基準',target,base)}</div><div id="comparison" aria-live="polite"></div>
 ${more('配分の計算方法','各人の5項目の合計に、重視する項目の点数をもう一度足します。3人の得点に比例して配り、端数の大きい人から残りを1点ずつ配ります。')}
 ${end('<small>次は別の5人の報酬を試算します。点数は引き継ぎません。</small>',go(4,'5人の報酬を円で試す →'))}`
}
function resultTable(rows,unit,headers,show=true){
 const row=(name,x,y)=>`<tr><th>${name}</th><td>${fmt(x)}</td>${show?`<td>${fmt(y)}</td><td>${sign(y-x)}</td>`:''}</tr>`;
 return `<table><caption>${unit}</caption><thead><tr><th>担当者</th><th>${headers[0]}</th>${show?`<th>${headers[1]}</th><th>増減</th>`:''}</tr></thead><tbody>${rows.map(r=>row(...r)).join('')}</tbody><tfoot>${row('合計',...([1,2].map(i=>rows.reduce((n,r)=>n+(r[i]??0),0))))}</tfoot></table>`
}
function drawCompare(){
 if(base===null)return;
 const ready=target!==null;
 const rows=data.people.map((p,i)=>[p.name,data.allocations[base][i],data.allocations[target]?.[i]]);
 const diff=ready?rows[0][2]-rows[0][1]:0;
 $('#comparison').innerHTML=`<div class="grid result"><section><span class="tag">${ready?'青木さんの取り分の変化':'最初の基準での試算'}</span><h2>${ready?(diff?fmt(Math.abs(diff))+'点'+(diff>0?'増えます。':'減ります。'):'変わりません。'):'比較する基準を選ぶと、3人の増減が分かります。'}</h2>${ready?`<div class="pair">${[base,target].map((k,i)=>`<div><span>${axes[k]}</span><i><b style="width:${rows[0][i+1]/50}%"></b></i><strong>${fmt(rows[0][i+1])}点</strong></div>`).join("")}</div><p>青木さんの記録は、${axes[base]}が${data.people[0].scores[base]}点、${axes[target]}が${data.people[0].scores[target]}点です。取り分はほかの2人の得点にも左右されます。</p>${action('clear','比較先だけを解除する')}`:''}</section>${resultTable(rows,'3人の配分（点）',[axes[base],axes[target]],ready)}</div>`
}
function policy(){
 return `<div class="grid"><section>${heading('評価の割合','活動の割合を上げると、成果の割合が下がります。')}
 ${slider('活動の割合',100,5,ratio,'成果だけ','活動だけ')}<div class="mix"></div>${action('restore','活動100%に戻す')}</section>
 <section id="money" aria-live="polite"></section></div>
 ${more('何を比べていますか？','架空の5人の半年後の記録を使い、活動の点数に上限を設けずに試算しています。活動費を引いた金額なので、合計は一定とは限りません。保存済みの設定には影響しません。')}
 ${end((base===null?go(2,'3人の記録を見る'):go(3,'← 3人の比較に戻る')),action('review','変更前後を確認する','primary confirm'))}
 <dialog id="review" aria-labelledby="review-title"><h2 id="review-title">報酬の試算を確認</h2><div id="recap"></div><p>この見本では保存も支払いも行いません。</p><form method="dialog"><button class="link">割合の調整に戻る</button></form></dialog>`
}
function drawPolicy(){
 $('#value').textContent=ratio+'%';
 $('.mix').innerHTML=`<div class="track"><i style="width:${ratio}%"></i><i class="gold" style="width:${100-ratio}%"></i></div><div class="spread"><b>活動 ${ratio}%</b><b>成果 ${100-ratio}%</b></div>`;
 const rows=data.policy[ratio/5].map(([id,y],i)=>[id+'さん',data.policy[20][i][1],y]);
 $('#money').innerHTML=resultTable(rows,'活動費を引いた金額（円）',['活動だけ','変更後']);
 $('#recap').innerHTML=`<p>活動100%から、活動${ratio}%・成果${100-ratio}%にした場合</p>`+$('#money').innerHTML;
}
function update(){
 if(current===0)drawWork();
 if(current===3)drawCompare();
 if(current===4)drawPolicy();
 if($('#range')){
 const r=$('#range');r.parentElement.style.setProperty('--fill',r.value/r.max*100+'%');r.setAttribute('aria-valuetext',$('#value').textContent)
 }
 if(current===2){
 $('.primary').disabled=base===null;
 document.querySelectorAll('.matrix tr').forEach(row=>Array.from(row.cells).forEach((c,i)=>c.classList.toggle('chosen',base!==null&&i===base+1)));
 }
}
function render(){
 current=Math.max(0,pages.findIndex(x=>x[0]===location.hash.slice(1)));
 const [,area,title,h,lead]=pages[current];
 document.title=title+'｜貢献の見える化';
 $('nav').innerHTML=areas.map((name,i)=>`<a href="#${pages[[0,2,4][i]][0]}" ${i===area?'aria-current="page"':''}>${name}</a>`).join('');
 $('#map').innerHTML=areas.map((name,i)=>`<h3>${name}</h3>${pages.map((p,j)=>p[1]===i?go(j,p[2]+(current===j?'　現在地':'')):'').join('')}`).join('')+'<h3>案内</h3><p>旧デモの画面はアーカイブへ移しました。見本の値は引き継ぎません。</p><a href="'+appBase+'/" target="_blank" rel="noopener">準備中の案内 ↗</a>';
 $('main').innerHTML=`<div class="location"><b>技能継承</b><span>／</span>${title}<small>${area===2?'試算のみ':(current%2+1)+' / 2'}</small></div><h1 tabindex="-1">${h}</h1><p class="lead">${lead}</p>${[work,later,records,compare,policy][current]()}<p class="legal">架空の事例を使った見本です。実際の報酬や権利は変わりません。</p>`;
 update();$('h1').focus({preventScroll:true});window.scrollTo(0,0)
}
$('#menu').onclick=()=>$('#drawer').showModal();
$('#drawer').onclick=e=>{if(e.target.closest('a'))$('#drawer').close()};
document.oninput=e=>{
 const el=e.target;
 if(el.id==='range'){if(current===0)points=+el.value;else ratio=+el.value}
 else if(el.name==='base'){base=+el.value;if(base===target)target=null}
 else if(el.id==='target')target=el.value===''?null:+el.value;
 else return;
 update();
};
document.onclick=async e=>{
 const id=e.target.closest('[data-do]')?.dataset.do;
 if(!id)return;
 if(id==='compare'){location.hash='compare';return}
 if(id==='equal'||id==='reset'){points=id==='equal'?1500:0;$('#range').value=points}
 if(id==='restore'){ratio=100;$('#range').value=100}
 if(id==='clear'){target=null;$('#target').value='';$('#target').focus()}
 if(id==='review')$('#review').showModal();
 if(id==='copy'){
 const status=$('[role=status]'),q=$('#quote');
 try{await navigator.clipboard.writeText(quote());status.textContent='説明文をコピーしました。'}
 catch{if(!q.isConnected)return;q.focus();getSelection().selectAllChildren(q);status.textContent='説明文を選択しました。端末のコピー操作を使ってください。'}
 }
 update();
};
window.onhashchange=()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());render()};
render();
