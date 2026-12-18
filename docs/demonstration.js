import {guides,inputs,starts} from './lessons.js'
const gold='#ffd443',pale='#e9eef1',gray='#56616d'
const label=(x,y,s,size=15,color=pale)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="700" text-anchor="middle">${s}</text>`
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const path=(d,w=3,c=gray,extra='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none" ${extra}/>`
const car=`<g transform="rotate(90)"><rect x="-13" y="-25" width="26" height="50" rx="8" fill="#171c24" opacity=".6" transform="translate(2 2)"/><rect x="-12" y="-24" width="24" height="48" rx="7" fill="${gold}"/><path d="M-10-10Q0-14 10-10L8-4H-8ZM-8 9H8L10 15H-10Z" fill="#262b31"/><path d="M-10-7V12M10-7V12" stroke="#573a16" stroke-width="2"/><path d="M-9 20H-5M9 20H5" stroke="#d9391b" stroke-width="3"/><path d="M-8-20H-5M8-20H5" stroke="white" stroke-width="3"/></g>`
function gear(key,max){
 const keys=['1','3','5','2','4','6','R','N']
 const xy=[[88,43],[180,43],[272,43],[88,167],[180,167],[272,167],[88,105],[180,105]]
 let out=path('M88 43V167M180 43V167M272 43V167M88 105H272',13,'#0c1118')+path('M88 43V167M180 43V167M272 43V167M88 105H272',5,'#4e5864')
 const [x,y]=xy[keys.indexOf(key)]
 const route='M180 105H'+x+'V'+y
 out+=path(route,5,gold,'class="trace" pathLength="100"')
 keys.forEach((v,j)=>{
  let [u,b]=xy[j],on=v===key
  if(v==='6'&&max===5)return
  out+=dot(u,b,21,on?gold:'#313a47')+label(u,b+7,v,21,on?'#14181d':pale)
 })
 return out+`<circle class="beacon" cx="${x}" cy="${y}" r="26" stroke="${gold}" stroke-width="2" fill="none"/>`
}
function dial(v,rpm){
 const num=rpm?8:120,theta=t=>(t/num*246+147)*Math.PI/180
 const pt=(t,r)=>[180+r*Math.cos(theta(t)),115+r*Math.sin(theta(t))]
 let out='<circle cx="180" cy="115" r="87" fill="#121821" stroke="#57616c" stroke-width="3"/>'
 for(let i=0;i<=24;i++){
  const t=num*i/24
  out+=path('M'+pt(t,80)+'L'+pt(t,i%3?74:68),i%3?1.8:3,rpm&&i>=20?'#ff795c':i%3?gray:pale)
  if(i%6===0){let [x,y]=pt(t,57);out+=label(x,y+4,Math.round(t),12)}
 }
 const a=246*v/num
 out+=`<g class="needle" style="--sweep:${a}deg">${path('M180 115L'+pt(0,66),4,gold)}</g>`+dot(180,115,8,gold)+dot(180,115,4,'#191e25')
 return out+label(180,149,rpm?'850':v,27,gold)+label(180,166,rpm?'tr/min':'km/h',13)
}
function pedals(half){
 let out=''
 for(let i=0;i<3;i++){
  const x=88+i*92,y=i===2?60:55,on=i===0||i===(half?2:1)
  const tint=on?gold:'#818996'
  out+=path('M'+x+' 32V93',11,gray)+`<rect x="${x-25}" y="${y}" width="50" height="80" rx="10" stroke="${tint}" stroke-width="2" fill="#101620"/>`
  out+=`<rect class="${on?'pressFoot':''}" style="--travel:${half?(i===0?37:24):70}px" x="${x-20}" y="${y+5}" width="40" height="${on?70:0}" rx="6" fill="${tint}" opacity=".72"/>`
  for(let n=0;n<6;n++)out+=path('M'+(x-12)+' '+(y+12+n*11)+'h24',3,'#ffffff55')
  if(half&&i===0)out+=path('M54 95H61M115 95H122',4,gold)
  out+=label(x,171,['Embrayage','Frein','Gaz'][i],14,tint)
 }
 return out
}
function symbol(type){
 const frame=dot(180,104,75,'#0e141b')+'<circle cx="180" cy="104" r="68" stroke="#5b6673" stroke-width="3" fill="none"/>'
 if(type==='park')return frame+label(180,124,'P',62,gold)+path('M141 75Q121 104 141 133M219 75Q239 104 219 133',5,gold)
 if(type==='key')return frame+`<g class="keyTurn">${dot(157,111,21,gold)+dot(151,111,7,'#16202a')+path('M171 111H220M204 111V125M218 111V120',9,gold)}</g>`
 if(type==='wheel')return frame+`<g class="steerDemo">${path('M118 91L180 107L242 91M180 107V167',13,gold)+dot(180,105,22,gray)+dot(180,105,17,'#171c24')+label(180,111,'DB',16,gold)}</g>`
 const right=['right','lookR'].includes(type),mirror=type.startsWith('look')
 const arrow=path('M239 105H135M168 73L135 105L168 137',10,gold,'class="beacon"')
 const mirrorBody='<path d="M94 133L67 145V159H39Q24 159 24 141V91Q24 61 54 55L108 47H219Q264 49 265 108L252 139Z" fill="#323f4e" stroke="#91a2ae" stroke-width="3"/>'+path('M173 65L66 130M179 65L245 126',2,'#90a1b2')+dot(199,95,13,'#bec9d5')
 return `<g transform="${right?'translate(360 0) scale(-1 1)':''}">${mirror?mirrorBody:frame}${arrow}</g>`
}
function road(type,reduced){
 if(type==='hill')return path('M26 162L334 64',35,'#454e58')+path('M26 144L334 46',2,pale)+`<g transform="translate(174 81) rotate(-17)">${car}</g>`+path('M229 65L272 51M254 43L272 51L263 68',4,gold)
 const turn=type==='turnL'||type==='turnR',park=type==='reverse',signal=['red','green','stop'].includes(type)
 let out='<path d="M102 0H258V210H102Z" fill="#444d59"/>'+path('M107 0V210M253 0V210',2,pale)+path('M180 0V210',2,pale,'stroke-dasharray="11 10"')
 let route='M217 181V32'
 if(turn){
  out+='<rect y="38" width="360" height="107" fill="#444d59"/>'+path('M0 92H103M258 92H360',2,pale,'stroke-dasharray="10 10"')
  route=type==='turnR'?'M217 181V156Q217 118 258 118H319':'M217 181V105Q217 65 168 65H40'
 }
 if(type==='lane')route='M217 181C217 80 143 130 143 31'
 if(type==='exit')route='M143 181C143 80 217 130 217 31'
 if(signal){
  const go=type==='green'
  out+=path('M183 73H248',5,pale)
  if(!go)route='M217 181V107'
  if(type==='stop')out+='<path d="M282 37H302L317 52V72L302 87H282L267 72V52Z" fill="#bf302b" stroke="white" stroke-width="2"/>'+label(292,67,'STOP',14)
  else out+='<rect x="273" y="12" width="32" height="87" rx="11" fill="#0c121a"/>'+[0,1,2].map(j=>dot(289,29+j*26,9,(go?2:0)===j?go?'#60efae':'#ff655b':'#303844')).join('')
 }
 if(park){out+=path('M187 100V198H247V100',3,'#65e4a5')+dot(186,102,5,'#fa7639')+dot(248,102,5,'#fa7639');route='M217 36V151'}
 out+=path(route,4,gold,'stroke-dasharray="6 7"')
 const start=route.match(/M(\d+) (\d+)/)
 const motion=reduced?'':`<animateMotion path="${route}" dur="3.6s" keyPoints="0;0;1;1" keyTimes="0;.13;.82;1" calcMode="linear" rotate="${park?'auto-reverse':'auto'}" repeatCount="indefinite"/>`
 return out+`<g ${reduced?'transform="translate('+start[1]+' '+start[2]+') rotate(-90)"':''}>${motion}${car}</g>`
}
export function illustration(id,max,reduced=false){
 let body
 if(id.startsWith('gear'))body=gear(id.slice(-1),max)
 else if(id==='rpm'||id.startsWith('speed'))body=dial(id==='rpm'?.85:Number(id.slice(5)),id==='rpm')
 else if(['brake','emergency','bite'].includes(id))body=pedals(id==='bite')
 else if(['wheel','park','key','look','lookR','left','right'].includes(id))body=symbol(id)
 else body=road(id,reduced)
 return '<svg class="demoDrawing" viewBox="0 0 360 210" aria-hidden="true">'+body+'</svg>'
}
export function tutorSheet(n,step,car,sky,coarse,replay,reduced){
 const list=guides[n-1],s=list[step],last=step===list.length-1
 const count=list.map((_,j)=>'<i class="'+(j<=step?'passed':'')+'"></i>').join('')
 const practice=Array.from(s[3],(k,i)=>{
  const [cap,name]=inputs[k]
  return `<button data-try="${i}" aria-label="${name} · ${cap}"><kbd>${cap}</kbd><span>${name}</span></button>`
 }).join('')
 const foot=coarse?'Touche les commandes pour les essayer.':'Essaie au clavier ou clique sur les commandes.'
 const caption=coarse&&s[3].includes('e')?'Sur mobile, touche Embrayage pour le maintenir, puis à nouveau pour le relâcher.':foot
 return `<div class="lessonMeta"><span>${car.title}</span><span>${starts[n-1]}</span></div>
 <div class="demoSteps" aria-hidden="true">${count}</div>
 <div class="tutorGrid">
  <div class="demoStage">${illustration(s[2],car.max,reduced)}</div>
  <div class="tutorText" aria-live="polite">
   <div class="stepNumber">ÉTAPE ${step+1} / ${list.length}</div><h3>${s[0]}</h3>
   <p>${s[1]}</p>
   <div class="practice">${practice}</div><small class="trialNote" role="status">${practice?caption:'Observe le schéma avant de continuer.'}</small>
  </div>
 </div>
 <div class="tutorBar">
  <button data-prev>${step?'Précédent':replay?'Retour':'Toutes les leçons'}</button>
  <button data-next>${last?replay?'Reprendre':'Commencer la leçon':'Étape suivante'} <span aria-hidden="true">→</span></button>
 </div>
 <div class="tutorOptions">${replay?'':'<button data-car>Changer de véhicule</button><button data-sky>Lumière · '+(sky?'Heure dorée':'Jour')+'</button>'}
 ${last?'':'<button data-skip>'+(replay?'Reprendre':'Passer le tutoriel')+'</button>'}</div>`
}
