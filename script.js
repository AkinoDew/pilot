
const atom=document.getElementById("atom"),plot=document.getElementById("plot"),field=document.getElementById("field");
// These panels and the topic map use the same zero-based study IDs.
const {mix,mix2,share,verdict,counts,headline,decomp,explain,covers,price,sens,pval,sval,profit,best,query,tabs,rows,modal,kind}=Object.fromEntries(Array.from(document.querySelectorAll('[id]'),el=>[el.id,el]));
const notes=[
["Pick an indicator such as the share of households below a poverty threshold. Compare the average across districts with an average weighted by household counts. The first describes a typical district. The second estimates the share among households, provided the denominators and periods match.","Large districts occupy more hexes. Averaging repeated district values across tiles gives geography a vote proportional to its area. Recompute from one record per district before making a claim about people. District averages also hide differences within a district."],
["Measure contribution per day before comparing total profits. With the illustrative lab assumptions, raising the price from RM 10 to RM 11 increases margin per cup from RM 6 to RM 7. Keeping daily contribution at RM 1,200 requires at least 172 whole cups. Losing 29 of the original 200 sales would erase the gain.","The slider assumes a straight demand curve and constant unit costs. Actual demand may jump at a round price or change during exams. Compare similar trading days and track repeat purchases before treating a short-run margin gain as durable."],
["Define a primary outcome before reviewing six KPIs. For each pilot store, subtract the change in its matched comparison store from its own change. Inspect several pre-pilot periods and repeat the calculation leaving out one matched pair at a time.","Matching only on starting sales can pair stores with different growth paths. A promotion confined to pilot stores could mimic a technology effect. If the sign reverses after removing one pair, investigate that pair before scaling. The homepage numbers are hypothetical."],
["Build a grid of entrant fares and incumbent responses. For each cell, calculate break-even load factor and months to cash exhaustion. Flag combinations that require more seats than the aircraft can carry.","A rival’s response may depend on the entrant’s fare. A fixed retaliation assumption can make a discount look safer than it is. Compare delayed, immediate and temporary price cuts before drawing a conclusion."],
["Train a small sequence model on a copying task. Compare predictions on held-out lengths with and without positional information, holding model size, data and training budget fixed. Report exact sequence accuracy across multiple seeds.","An attention map can suggest a dependency. To test whether the model uses it, change the relevant input token and compare the resulting prediction with changes to unrelated tokens. This tests one mechanism on a toy task."],
["Use one frozen question set and the same generator in three conditions. Give it no passages, retrieved passages or manually verified passages. Measure retrieval recall, answer accuracy and citation support separately.","If verified passages help but retrieved ones do not, inspect missed evidence and distractors before changing the generator. Keep unanswerable questions in the test set to measure whether the system knows when to abstain."],
["Replay identical extracts twice, then introduce a late correction and a duplicate key. Compare row-level balances by account and reporting date, along with record counts and exception logs.","Matching totals can conceal offsetting errors. A missing RM 500 credit and an extra RM 500 credit elsewhere can leave the total intact. Validate keys and lineage alongside aggregates."],
["Train on earlier weeks and reserve the most recent weeks for testing. Compare forecast error with a simple baseline that predicts the same weekday’s sales from the previous week.","A price coefficient may reflect management raising prices on busy days. Even strong forecasts do not establish how customers would react to a price change."],
["Break conversion rates down by customer segment. Recompute the overall rate using the same segment weights for both periods. Compare this standardised change with the original headline.","A greater share of returning customers can raise overall conversion while every segment declines. The right comparison depends on whether the decision concerns acquisition mix or performance within each segment."]
];

const data=[
['Hexlah','Projects','Does the map change the finding?','Explore 160 Malaysian districts through 41 lenses. Compare income, infrastructure and employment on an interactive hexagonal map.','Python · Geospatial · Open data','hexlah'],
['Coffee Shop Strategy','Case studies','What is a lost customer worth?','Compare 15 simulation runs to explore how pricing, capacity and demand affect the profitability of a campus café.','Simulation · Python · Strategy','coffee-strategy-app'],
['MyRasa SmartMart','Projects','Would sales have risen anyway?','Review six KPIs against matched comparison stores and four guardrails before deciding whether to expand a retail pilot.','SQL · Retail analytics · KPIs','myrasa-kpi-dashboard'],
['Ryanair’s market entry','Case studies','Would you enter the market?','Explore the 1986 Dublin–London decision by changing fares and testing the impact of competitor retaliation on cash runway.','Game theory · D3.js','RyanAir-dashboard'],
['Attention Is All You Need','AI research','How does a model decide what matters?','Start with a sentence, calculate query–key similarities and apply softmax. Visualise how different attention heads combine value vectors.','Sample outline · Transformers · NLP'],
['Retrieval-Augmented Generation','AI research','Can a model show its evidence?','Compare answers generated with and without retrieval. Evaluate citation support separately from fluency.','Sample outline · RAG · LLMs'],
['From legacy systems to lakehouses','Projects','How do you modernise without losing trust?','Preserve raw extracts, validate transformations and reconcile reporting tables against source totals.','Project concept · Databricks · PySpark'],
['The mathematics behind a prediction','Writing','What does a model learn?','Represent café sales records as a matrix and explore how coefficients affect estimated demand.','Sample essay · Linear algebra'],
['When dashboards mislead','Writing','Are we measuring the right thing?','Investigate seasonality, missing baselines and changing customer mix in a hypothetical retail pilot.','Sample essay · Decision science']];

const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
atom.innerHTML=seq(180,i=>'<circle cx="'+(240+Math.sqrt(i)*14*Math.cos(i*2.4))+'" cy="'+(210+Math.sqrt(i)*14*Math.sin(i*2.4))+'" r="1.1" fill="#b97446" opacity=".4"/>')+seq(5,i=>'<g transform="rotate('+i*36+' 240 210)"><ellipse cx="240" cy="210" rx="176" ry="70" fill="none" stroke="'+(i%2?'#398880':'#c07b45')+'" opacity=".42"/><circle r="4" fill="#bb653c"><animateMotion dur="'+(9+i*2)+'s" repeatCount="indefinite" path="M64 210a176 70 0 1 0 352 0a176 70 0 1 0 -352 0"/></circle></g>')+'<circle cx="240" cy="210" r="38" fill="#252620"/><text x="240" y="224" font-size="42" font-family="Georgia" font-style="italic" text-anchor="middle" fill="ivory">A</text>'+seq(6,i=>{let a=i*Math.PI/3-Math.PI/2,x=240+158*Math.cos(a),y=210+144*Math.sin(a);return '<a href="#library" onclick="event.preventDefault();showItem('+[4,3,1,6,7,0][i]+')"><circle cx="'+x+'" cy="'+y+'" r="14" fill="#b4683e33"/><circle cx="'+x+'" cy="'+y+'" r="5" fill="#b4683e"/><text x="'+x+'" y="'+(y+28)+'" fill="var(--fg)" font-family="Georgia" text-anchor="middle" stroke="var(--bg)" stroke-width="5" paint-order="stroke">'+['AI Research','Strategy','Simulation','Data Engineering','Mathematics','Geospatial'][i]+'</text></a>'});

const by=id=>document.getElementById(id);
let csv='';
// Retail mix experiment and CSV data.

function update(){
const s=Number(mix.value),a=s*10,b=1000-a,r=Math.round(.28*a),n=Math.round(.08*b),total=r+n,rate=total/10,delta=rate-14,mixEffect=delta+2;
const sign=x=>(x>0?'+':'')+x;
share.textContent=s+'%';mix2.value=s;
let dots='';
for(let j=0;j<1000;j++){
let angle=j*2.39996323,rad=Math.sqrt(j+.5)*5.03,x=167+rad*Math.cos(angle),y=168+rad*Math.sin(angle);
let order=Math.floor(j*373%1000),buy=order<total;
dots+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(buy?3.67:2.36)+'" fill="'+(order<r?'#ff8559':buy?'#a0e0e3':'#46515a')+'"/>'}
field.innerHTML=dots+'<g font-family="DMMono,monospace" fill="#b5c2c9" font-size="13"><text x="355" y="62">CONVERSION</text><text x="350" y="139" font-size="72" fill="#fff6e6" font-family="Fraunces">'+rate+'%</text><text x="355" y="174" fill="#ffac83" font-size="17">'+sign(delta)+' pp vs. before</text><path stroke="#75808b" d="M355 201 H536"/><text x="355" y="235">'+total+' purchases</text><text x="355" y="257">1,000 visits</text><text x="355" y="296">1 dot = 1 visit</text></g>';
verdict.textContent='Overall '+sign(delta)+' pp　 /　 Within each group −2 pp';
let rows=[['Returning',60,200,r,a],['New',80,800,n,b],['All visits',140,1000,total,1000]];
counts.innerHTML=rows.map(([g,c,d,e,f])=>'<tr><td>'+g+'</td><td>'+c+' / '+d+'</td><td>'+(f?e+' / '+f:'No visits')+'</td></tr>').join('');
csv=['Group,Before purchases,Before visits,After purchases,After visits',...rows.map(x=>x.join(','))].join('\n');
headline.textContent=delta>0?'Both groups decline. The average rises.':delta===0?'A flat average hides two declines.':'The overall rate falls to '+rate+'%.';
decomp.textContent=sign(delta)+' pp overall = −2 pp within groups '+(mixEffect<0?'−':'+')+' '+Math.abs(mixEffect)+' pp from the mix';
explain.textContent='At the original 20% returning share, the new rates yield 12% conversion. Changing that share to '+s+'% gives '+rate+'%. At exactly 30% returning visitors, the change in mix offsets both declines. Above that point the headline reverses.'+((s===0||s===100)?' For the absent group, the model assumes its rate. The sample cannot estimate it.':'');
}
mix.oninput=update;mix2.oninput=()=>{mix.value=mix2.value;update()};update();

function downloadData(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='AkinoDew-illustrative-counts.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
const topics=['Who counts when you average a map?','How much demand can a café afford to lose?','Would sales have risen anyway?','How long can a new airline survive a price war?','Can two attention maps tell the same story?','Did retrieval improve the answer or just the citations?','Can a pipeline balance and still be wrong?','Why a good forecast can make a bad pricing rule','When every segment falls and the average rises'];
const labels=['Spatial analysis','Pricing strategy','Retail pilot','Market entry','AI paper companion','Research plan','Engineering proposal','Essay outline','Interactive essay'];
const related=[8,3,8,1,5,4,0,1,2];
const summaries=['A map of Malaysia raises a sampling problem. Does each tile, each district or each household get a vote?','A worked example of how different attention patterns can yield exactly the same weighted sum.','A one-ringgit price increase buys room to lose customers. Calculate how many before the margin disappears.'];
// Published experiences, in study order.
const live=['hexlah','coffee-strategy-app','myrasa-kpi-dashboard','RyanAir-dashboard'].map(path=>'https://dewpoint-analytics.github.io/'+path+'/');
const calls=['Open atlas','Open strategy app','Open dashboard','Run scenario model'];
const movieDialog=by('film'),player=by('movie');

function trailer(){movieDialog.showModal();player.play().catch(()=>{})}
movieDialog.onclose=()=>{player.pause();player.currentTime=0};

function launch(i){return live[i]?`<a class="btn primary" target="_blank" rel="noopener" href="${live[i]}">${calls[i]} ↗</a>`+(i===0?'<button class="btn" onclick="trailer()">▶ Watch trailer · 1:24</button>':''):''}
covers.innerHTML=[0,4,1].map((i,j)=>{
const art=`<span class="art" style="background-position:${j*50}% center"><span>${i===4?'→':'↗'}</span></span>`;
const cover=live[i]?`<a href="${live[i]}" aria-label="${calls[i]}" target="_blank" rel="noopener">${art}</a>`:`<button style="width:100%" aria-label="Explore attention weights" onclick="showItem(4)">${art}</button>`;
return `<article class="tile">${cover}<div><small>0${j+1}　/　${['Hexlah','AI paper companion','Coffee Shop Strategy'][j]}</small><h3><button onclick="showItem(${i})">${topics[i]}</button></h3><p>${summaries[j]}</p><div class="actions">${launch(i).replaceAll('class="btn primary"','').replaceAll('class="btn"','')}<button onclick="showItem(${i})">${i===4?'Run attention experiment':'Read analysis'} →</button></div></div></article>`
}).join('');
// Attention-weight demonstration.

function heat(){
const w=Number(by('weight').value)/100, v=(1-w)/2;
by('boxes').innerHTML=[v,w,v].map((x,i)=>'<div style="flex:1;text-align:center;background:rgba(234,115,52,'+(.1+.65*x)+');padding:14px 0">v = '+i+'<br><b>'+x.toFixed(2)+'</b></div>').join('');
by('sum').textContent=v.toFixed(2)+' × 0 + '+w.toFixed(2)+' × 1 + '+v.toFixed(2)+' × 2 = '+(w+2*v).toFixed(2);
}
const attention='<p>Take one query and three scalar values, 0, 1 and 2. Keep the two outer weights equal. Any mass you remove from the middle value splits evenly between zero and two.</p><div id="boxes" style="display:flex;gap:4px"></div><label>Weight on the middle token<input type="range" id="weight" value="10" min="2" max="98" step="2" oninput="heat()"></label><div id="sum" class="formula"></div><div class="buttons"><button class="btn" onclick="by(\'weight\').value=10;heat()">10% on centre</button><button class="btn" onclick="by(\'weight\').value=80;heat()">80% on centre</button></div><h3>Why the output stays fixed</h3><p>The difference between the two weight vectors sums to zero and has zero dot product with the values. The weighted sum therefore cannot identify a unique attention pattern. This example depends on the chosen values. It does not establish that arbitrary weights are interchangeable in a trained Transformer.</p><p><a target="_blank" rel="noopener" href="https://arxiv.org/abs/1706.03762">Vaswani et al. (2017) · Attention Is All You Need ↗</a></p>';

function showItem(i){
const [title,cat,q,desc,tags,url]=data[i];
kind.textContent=labels[i];let next=related[i];
by('copy').innerHTML='<h2>'+topics[i]+'</h2><small>'+title+'</small>'+(live[i]?'<div class="buttons">'+launch(i)+'</div>':'')+(i===4?attention:'<p class="annotation">'+desc+'</p>')+'<h3>Proposed test</h3><p>'+notes[i][0]+'</p><h3>Where the argument could fail</h3><p>'+notes[i][1]+'</p>'+(i===5?'<a target="_blank" href="https://arxiv.org/abs/2005.11401">Lewis et al. (2020) · Retrieval-Augmented Generation ↗</a>':'')+'<div class="buttons">'+([1,2,8].includes(i)?'<a class="btn primary" onclick="modal.close()" href="#'+(i===1?'lab':'evidence')+'">Try the experiment ↓</a>':'')+'</div><hr style="margin:35px 0"><small>Read next</small><h3><button style="text-align:left" onclick="showItem('+next+')">'+topics[next]+' →</button></h3>';
if(i===4)heat();if(!modal.open)modal.showModal();modal.scrollTop=0}
let current='All';

function choose(c){current=c;query.value='';render();by('library').scrollIntoView()}

function render(){
tabs.innerHTML='';for(let c of ['All','Projects','Case studies','AI research','Writing']){let b=document.createElement('button');b.className='pill '+(current===c?'active':'');b.textContent=c;b.onclick=()=>choose(c);tabs.append(b)}
rows.innerHTML=data.map((w,i)=>(current==='All'||current===w[1])&&[...w,topics[i],labels[i]].join(' ').toLowerCase().includes(query.value.toLowerCase().trim())?'<button class="entry" onclick="showItem('+i+')"><small>'+labels[i]+'</small><b>'+topics[i]+'</b><span>'+w[0]+'</span><i>↗</i></button>':'').join('')||'No matches. Try another topic.'}
query.oninput=render;render();document.onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();modal.close();choose('All');query.focus()}};
// Monthly café contribution less fixed costs.

function calc(){let p=+price.value,s=+sens.value,d=x=>200-s*(x-10),f=x=>(x-4)*30*d(x)-15000,ys=Array.from({length:27},(_,i)=>f(5+i/2)),max=Math.max(...ys),min=Math.min(...ys),Y=v=>135-110*(v-min)/(max-min);pval.textContent='RM '+p.toFixed(2);sval.textContent=s+' cups per RM';profit.textContent='RM '+f(p).toLocaleString('en');best.textContent=d(p)+' cups a day · Peak at RM '+(5+ys.indexOf(max)/2).toFixed(2);document.getElementById('slope').textContent='At RM 10, a small price increase adds RM '+(200-6*s)+' to daily profit per RM of price change, locally. Each extra ringgit earns more on 200 cups but risks losing RM 6 of margin on each of '+s+' lost sales.'+(ys.indexOf(max)===26?' The best tested price is at the slider limit. The true model optimum could be higher.':'');plot.innerHTML='<path d="M18 '+Y(0)+'H382" stroke="#ffffff55" stroke-dasharray="4 4"/><polyline points="'+ys.map((v,i)=>(18+i*14)+','+Y(v)).join(' ')+'" stroke="#95e2c5" stroke-width="3" fill="none"/><circle cx="'+(18+(p-5)*28)+'" cy="'+Y(f(p))+'" r="6" fill="white"/><text x="15" y="155" fill="white" font-size="11">RM 5</text><text x="346" y="155" fill="white" font-size="11">RM 18</text>'}
price.oninput=sens.oninput=calc;calc();

if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)atom.pauseAnimations();
