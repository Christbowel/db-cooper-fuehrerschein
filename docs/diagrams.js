// Schematic training illustrations, drawn in a shared coordinate system.
const white='#fafbf6',red='#da263a',blue='#105cb4',ink='#10191f'
const path=(d,c=ink,w=5,more='')=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" '+more+'/>'
const rect=(x,y,w,h,c,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>'
const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
const label=(s,y,size,c=ink)=>'<text x="50" y="'+y+'" font-size="'+size+'" text-anchor="middle" fill="'+c+'" font-family="Arial,sans-serif" font-weight="bold">'+s+'</text>'
const group=(g,x,y,a=0,s=1)=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+s+')">'+g+'</g>'
const svg=(body,w=100,h=100)=>'<svg aria-hidden="true" viewBox="0 0 '+w+' '+h+'" xmlns="http://www.w3.org/2000/svg">'+body.replace(/#([a-fA-F0-9]{6})([a-fA-F0-9]{2})(?=")/g,(_,rgb,a)=>'#'+rgb+'" opacity="'+parseInt(a,16)/255)+'</svg>'
const plate=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>'
const tri=plate('M50 4 99 92H1Z',red)+plate('M50 23 83 83H17Z',white)
const ring=circle(50,50,48,red)+circle(50,50,37,white)
const disk=circle(50,50,48,blue)
const diamond=plate('M50 1 99 50 50 99 1 50Z',ink)+plate('M50 3 97 50 50 97 3 50Z',white)+plate('M50 12 88 50 50 88 12 50Z','#ffcb0b')
const arrow=plate('M43 83V43H26L50 15 74 43H57V83Z',white)
const park=circle(50,50,48,red)+circle(50,50,39,blue)+path('M21 21 79 79',red,9)
const box=rect(6,5,88,90,white,5)+rect(8,7,84,86,blue,4)
function bike(color=white){
 return path('M17 53a14 14 0 1 0 0 28a14 14 0 1 0 0-28M83 53a14 14 0 1 0 0 28a14 14 0 1 0 0-28M28 34h13m-7 0 13 33H17l21-24h32L47 67m36 0L65 26h12',color,4)
}
const signs={
 101:tri+label('!',78,48),102:tri+path('M39 52 61 74M61 52 39 74',ink,7),
 123:tri+circle(48,41,5,ink)+path('M32 76 41 61 46 50 59 59M42 59 50 64 51 77',ink,6)+path('M35 54 68 75',ink,3)+plate('M55 78 68 66 79 78Z',ink),
 205:group(tri,100,100,180),206:plate('M31 2H69L98 31V69L69 98H31L2 69V31Z',white)+plate('M32 5H68L95 32V68L68 95H32L5 68V32Z',red)+label('STOP',60,26,white),
 209:disk+arrow,215:disk+[0,120,240].map(a=>group(path('M75 41Q63 16 39 25',white,9)+plate('M37 14 22 38 51 33Z',white),50,50,a).replace('><path','><g transform="translate(-50 -50)"><path').replace('</g>','</g></g>')).join(''),
 222:disk+'<g transform="rotate(135 50 50)">'+arrow+'</g>',237:disk+group(bike(),8,5,0,.84),
 250:ring,267:circle(50,50,48,red)+rect(13,42,74,16,white),274:ring+label('30',67,49),283:park+path('M21 79 79 21',red,9),286:park,306:diamond,307:diamond+path('M19 66 66 19M22 71 71 22M26 75 75 26M30 79 79 30',ink,3),
 314:box+label('P',80,81,white),330:box+plate('M25 81 39 18H48L43 81ZM57 81 52 18H61L75 81Z',white)+rect(12,40,76,9,blue)+rect(14,42,72,5,white)+path('M20 44V62M80 44V62',white,4)
}
const lights={
 oil:plate('M17 36H53L63 47 83 34 85 38 64 66H30Z',red)+path('M34 35V26M20 26H47M27 53 9 39V30H21M87 49Q77 68 87 68Q97 68 87 49',red,5),
 temp:path('M46 15V58a10 10 0 1 1-9 0V15ZM47 20H61M47 35H61M47 50H61M10 80q10-8 20 0t20 0t20 0t20 0',red,5),
 brake:path('M20 20Q-4 50 20 80M80 20Q104 50 80 80M50 22a28 28 0 1 0 .1 0',red,6)+label('!',65,44,red),
 abs:path('M20 20Q-4 50 20 80M80 20Q104 50 80 80M50 19a31 31 0 1 0 .1 0','#ffbb38',5)+label('ABS',58,24,'#ffbb38'),
 tyre:path('M27 18Q4 44 24 78H76Q96 44 73 18M30 79v7m10-7v7m10-7v7m10-7v7m10-7v7','#ffbb38',6)+label('!',66,48,'#ffbb38'),
 high:path('M48 23Q104 24 88 60Q85 79 48 77Q35 50 48 23ZM5 28H36M5 42H32M5 56H32M5 70H36','#53abff',6)
}
const muted='#797c7e',green='#4ee191',orange='#ffb82c',scarlet='#ff4846'
const person=(c=ink)=>circle(50,14,8,c)+path('M52 24L43 52 24 83 M43 52L63 63 65 84 M28 48L34 34 52 25 61 39 75 43',c,10)
const carFace=c=>plate('M8 52L20 40 29 18Q50 14 71 18L80 40 92 52V79H8Z M28 40H72L65 23H35Z',c).replace('fill=', 'fill-rule="evenodd" fill=')+rect(14,72,13,16,c,3)+rect(73,72,13,16,c,3)+rect(15,53,14,8,c===white?blue:white,3)+rect(71,53,14,8,c===white?blue:white,3)
const narrow=(x,clr,up)=>group(plate('M-4 23V-8H-11L0-27L11-8H4V23Z',clr),x,50,up?0:180)
const crossed=Array.from({length:5},(_,i)=>'<path d="M'+(12+4*i)+' '+(76+3*i)+' L'+(76+3*i)+' '+(12+4*i)+'" stroke="#26282a" stroke-width="2.6"/>').join('')
const endRound=circle(50,50,47,white)+circle(50,50,45,muted)+circle(50,50,40,white)
const zone=rect(9,1,82,98,ink,5)+rect(11,3,78,94,white,4)
const engine=path('M16 40H26L33 29H65L70 39H78V50H84L90 39H95V76H89L82 65H78V79H41L32 69H16ZM34 19H63M48 19V28M5 38V70M6 54H16',orange,5)
const beam=(c,slope=0,fog=false)=>path('M51 23Q92 20 93 50Q92 80 51 77Q39 50 51 23Z',c,5)+[29,43,57,71].map(y=>path('M5 '+(y+slope)+'L37 '+y,c,5)).join('')+(fog?path('M20 17Q12 28 20 42T20 69T20 87',c,4):'')
Object.assign(signs,{
 103:tri+path('M43 77V61Q43 48 58 48',ink,8),
 120:tri+path('M35 77V68L43 54V42M65 77V68L57 54V42',ink,5),
 125:tri+group(narrow(36,ink,false)+narrow(65,ink,true),21,31,0,.58),
 131:tri+rect(41,36,18,42,ink,7)+[red,'#f8c530','#43b45b'].map((c,i)=>circle(50,44+13*i,5.4,c)).join(''),
 133:tri+group(person(),22,34,0,.52),
 136:tri+group(person(),21,33,12,.49)+group(person(),48,52,-7,.31),
 138:tri+group(bike(ink),25,41,0,.5),
 151:tri+rect(39,44,22,26,ink,5)+rect(42,47,16,10,white,2)+circle(44,63,2,white)+circle(56,63,2,white)+path('M44 70L38 78M56 70L62 78M39 74H61',ink,3),
 201:path('M27 4L73 96M73 4L27 96',white,15)+path('M27 4L38 26M73 4L62 26M62 74L73 96M38 74L27 96',red,15),
 208:ring+narrow(38,ink,false)+narrow(63,red,true),
 301:tri+path('M50 76V51M31 62H69',ink,4)+plate('M44 77V52H38L50 35L62 52H56V77Z',ink),
 308:box+narrow(34,red,false)+narrow(65,white,true),
 254:ring+group(bike(ink),17,14,0,.66),
 '274.1':zone+group(signs[274],17,6,0,.66)+label('ZONE',90,20),
 '274.2':zone+group(endRound+label('30',67,49,muted),17,6,0,.66)+label('ZONE',90,20,muted)+crossed,
 276:ring+group(carFace(red),16,33,0,.35)+group(carFace(ink),50,33,0,.35),
 278:endRound+label('30',67,49,muted)+crossed,
 282:endRound+crossed,
 239:disk+group(person(white),7,12,0,.84)+group(person(white),48,41,0,.48),
 245:disk+rect(27,20,46,57,white,7)+rect(31,28,38,26,blue,4)+rect(31,72,8,10,white,2)+rect(61,72,8,10,white,2)+circle(35,65,4,blue)+circle(65,65,4,blue),
 275:disk+label('30',67,49,white),
 220:rect(1,33,98,34,white,3)+rect(3,35,94,30,blue,2)+plate('M8 42H76V37L94 50 76 63V58H8Z',white)+label('Einbahnstraße',53,9),
 224:circle(50,50,48,'#ffe33e')+circle(50,50,45,'#087339')+circle(50,50,40,'#ffe33e')+label('H',74,68,'#087339'),
 310:rect(1,16,98,68,'#ffcc37',4)+rect(3,18,94,64,ink,4)+rect(5,20,90,60,'#ffcc37',3)+label('Darmstadt',55,14),
 '325.1':rect(1,16,98,68,white,4)+rect(3,18,94,64,blue,3)+group(person(white),2,30,0,.51)+group(person(white),29,49,0,.26)+circle(50,73,3,white)+plate('M54 46V37L69 25L84 37V46H76V37H66V46Z',white)+group(carFace(white),55,40,0,.43),
 '330.2':signs[330]+path('M12 88L88 12',white,12)+path('M12 88L88 12',red,8),
 '331.1':box+group(carFace(white),6,9,0,.88),
 350:box+plate('M50 12 90 81H10Z',white)+group(person(),23,30,0,.55)+path('M20 76H31M37 76H47M53 76H63M69 76H79',ink,3)
})
for(const k of ['oil','temp','brake'])lights[k]=lights[k].replaceAll(red,scarlet)
Object.assign(lights,{
 high:beam('#51b0ff'),low:beam(green,12),frontFog:beam(green,11,true),
 rearFog:'<g transform="translate(100 0) scale(-1 1)">'+beam(orange,0,true)+'</g>',
 parkBrake:path('M20 20Q-4 50 20 80M80 20Q104 50 80 80M50 22a28 28 0 1 0 .1 0',scarlet,5)+label('P',65,41,scarlet),
 battery:path('M10 28H90V78H10ZM19 19H34M65 19H80M20 52H40M60 52H80M70 42V62',scarlet,6),
 door:rect(34,12,32,78,scarlet,9)+rect(39,29,22,39,ink,5)+path('M31 38L9 58M69 38L91 58',scarlet,6),
 seat:circle(50,18,10,scarlet)+rect(31,33,38,54,scarlet,8)+path('M76 22L20 72 78 79',ink,13)+path('M76 22L20 72 78 79',scarlet,6),
 engine,
 esp:group(carFace(orange),17,1,0,.66)+path('M31 60Q9 71 31 79T24 94M70 60Q49 71 70 79T63 94',orange,5),
 airbag:circle(68,18,9,orange)+circle(33,38,18,orange)+path('M68 33L59 63 32 67 22 86M84 26L71 76H40',orange,8),
 fuel:path('M12 83H68M20 83V19H56V83M20 46H55M55 50H67V70Q78 83 83 68V35L70 21M83 47H75V31',orange,5),
 indicator:plate('M53 20 11 50 53 80V62H90V38H53Z',green)
})

export function badge(k){return svg(signs[k]||lights[k]||'')}
function car(x,y,c='#ffca35',a=0,bus=false){
 const h=bus?72:41
 return group(rect(-10,4-h/2,24,h,'#0005',6)+rect(-12,-h/2,24,h,c,5)+rect(-10,-h/2+2,5,3,'#fffac9',1)+rect(5,-h/2+2,5,3,'#fffac9',1)+plate('M-10 -12H10L8 -4H-8Z M-8 9H8L10 15H-10Z M-8 -3V8L-11 12V-8Z M8 -3V8L11 12V-8Z','#142637')+rect(-7,-3,14,11,'#ffffff2b',3)+rect(-10,h/2-3,6,3,'#ed5b4b',1)+rect(4,h/2-3,6,3,'#ed5b4b',1),x,y,a)
}
const turf='#203f3c',asphalt='#404e5e',curb='#7b8d95',stripe='#dee6e6',mint='#66dbbf',gold='#ffd443',dash='stroke-dasharray="14 12"'
function tree(x,y){return group(circle(3,5,14,'#09171d55')+circle(0,0,14,'#236357')+circle(-3,-4,10,'#398371')+circle(-5,-6,5,'#4e9680'),x,y)}
function lamp(k){
 return rect(241,18,40,106,'#151d23',10)+['#ff4949',gold,'#5ff49f'].map((c,i)=>circle(261,40+31*i,12,([['ready','red','arrow'],['ready','amber'],['green','light']][i].includes(k))?c:'#333e44')).join('')+(k==='arrow'?rect(285,20,40,40,ink)+group(arrow.replace(white,'#5ff49f'),325,20,90,.4):'')
}
function scenery(k){
 // Keep each drawing neutral about the answer and specific to the case.
 if(k==='gapBrake')return scenery('gap')+path('M190 46H210','#ff3434',6)
 if(k==='rural')return rect(0,0,360,180,'#46684e')+rect(118,0,124,180,asphalt)+path('M124 0V180M236 0V180',white,2)+path('M180 0V180',white,3,dash)+car(210,133)+car(151,42,white,180)+tree(70,102)+tree(305,46)
 if(k==='crossingBlocked')return scenery('right')+lamp('green')+car(200,20,red)+car(200,64,white)
 if(k==='merge')return rect(0,0,360,180,turf)+rect(115,0,130,180,asphalt)+plate('M180 0H245V88Z',curb)+path('M180 68V180',white,3,dash)+car(145,86,mint)+car(145,151,white)+car(208,125)+path('M207 97L176 61M174 75L176 60 193 62',gold,4)
 if(k==='busPull')return scenery('bus')+path('M179 54L180 48',gold,6)
 if(k==='child')return scenery('parking')+circle(255,87,9,gold)+path('M242 88H220M229 80L220 88 229 96',gold,3)
 if(k==='obstacle')return scenery('road')+car(204,77,white)+path('M181 59L222 94M181 94L222 59',red,4)
 if(k==='tram')return scenery('bus')+path('M191 1V180M212 1V180','#c5ceda',1.8)+circle(241,77,7,gold)+circle(253,96,7,gold)
 if(k==='departure')return scenery('parking')+car(250,81,gold)+path('M245 59Q237 34 214 37M223 30L213 37 224 46',gold,3)
 if(k==='jam')return scenery('motorway')+car(117,115,white)+car(248,157,mint)+car(180,63,red)+car(248,16,red)+car(180,5,white)
 if(k==='trains')return scenery('rail')+car(200,24,white)
 if(k==='railLift')return scenery('rail').replace(/M176 107H235/g,'M199 68L235 107')
 if(k==='response')return detail('flash').replaceAll('#ee9021','#1960d3').replaceAll(gold,'#70caff')
 if(k==='firstAid')return rect(0,0,360,180,'#142733')+rect(118,38,124,112,'#c6303d',15)+path('M180 53V134M139 93H221',white,21)
 if(k==='warning')return scenery('road')+group(tri,231,77,0,.61)
 if(k==='crash')return scenery('right')+car(227,95,red,72)+car(196,88,white)
 if(k==='speedo')return rect(0,0,360,180,'#142733')+circle(180,99,77,ink)+path('M122 143A71 71 0 1 1 238 143',white,4)+Array.from({length:11},(_,i)=>group(rect(-1.5,-68,3,14,white),180,99,i*25-125)).join('')+path('M180 99L151 50',red,5)+circle(180,99,6,white)+group(label('km/h',65,24,white),146,84,0,.68)
 if(k==='mirror')return rect(0,0,360,180,ink)+rect(38,28,284,126,'#3b4959',36)+rect(47,37,266,108,'#8fbad4',28)+plate('M87 145L163 76H196L268 145Z',asphalt)+path('M180 80V145',white,3,dash)+group(carFace(white),179,77,0,.61)
 if(k==='load')return rect(0,0,360,180,'#152331')+rect(68,25,224,135,'#344657',12)+rect(119,28,127,30,ink,8)+rect(104,45,156,98,'#aa7444',6)+path('M86 34L274 149M274 34L86 149',gold,8)
 if(k==='chain')return scenery('snow')+circle(81,88,54,ink)+circle(81,88,30,'#67798b')+Array.from({length:12},(_,i)=>group(path('M-6 -55L6 -34',white,4),81,88,i*30)).join('')
 if(k==='frontFogOff'||k==='headBeam'||k==='rearMist'||k==='dipped')return scenery(k==='rearMist'?'fog':'night')+rect(28,38,88,92,ink,12)+group(lights[k==='headBeam'?'high':k==='rearMist'?'rearFog':'low'],39,49,0,.68)
 if(k==='vision')return detail('focus')
 if(k==='pullTrailer')return scenery('trailer')+path('M167 121L194 162M194 121L167 162',gold,3)
 if(k==='truck')return scenery('cycle')+rect(182,33,36,95,'#638294',4)+rect(184,21,32,28,white,4)+path('M202 17Q238 15 254 52M240 48L254 52 257 36',gold,3)
 if(k==='moto')return scenery('oncoming')+rect(146,24,21,53,ink,11)+circle(157,50,12,white)+circle(157,50,8,'#577288')
 if(k==='streetWalk')return scenery('right')+circle(261,77,8,gold)+path('M261 90V124M254 115L261 125 268 115',gold,3)
 if(k==='roof')return detail('loadRoof')
 if(k==='fatigue')return detail('focus')+path('M85 90Q180 140 275 90','#e8d396',8)


 let s=rect(0,0,360,180,turf)
 for(const x of [3,294])for(const y of [6,114])s+=rect(x+4,y+4,62,60,'#0c2229',6)+rect(x,y,62,60,'#3f5d61',5)+rect(x+5,y+5,52,50,'#344e56',3)+rect(x+12,y+13,22,12,'#587079')
 for(const x of [87,285])for(const y of [17,53,133,165])s+=tree(x,y)
 if(['right','left','oncoming','field','kerb','cycle','walk'].includes(k)){
  s+=rect(0,40,360,100,curb)+rect(0,51,360,78,asphalt)+path('M0 90H136 M224 90H360',stripe,2,dash)
 }
 s+=rect(130,-1,100,182,curb)+rect(140,-2,80,184,asphalt)+path('M180 0V'+(['right','left','oncoming','field','kerb','cycle','walk'].includes(k)?'52M180 133V180':'180'),k==='yellow'?gold:stripe,3,k==='solid'?'':dash)
 const motorway=['lane','jam','motorway','trailer'].includes(k)
 if(motorway){
  s+=rect(75,0,210,180,curb)+rect(81,0,198,180,asphalt)+path('M146 0V180M214 0V180',stripe,3,dash)+path('M88 0V180M272 0V180',white,2)+car(117,48,mint)+car(248,84,white)
  if(k==='jam')s+=car(117,115,white)+car(248,157,mint)+car(180,63,red)+car(248,16,red)+car(180,5,white)
  if(k==='trailer')s+=rect(178,93,4,36,white)+rect(164,117,32,55,white,4)+rect(167,121,26,47,'#778999',2)
  s+=car(180,k==='trailer'?79:137)
 }else s+=car(200,k==='gap'?154:145)
 if(k==='right'||k==='left')s+=k==='right'?car(293,71,mint,-90):car(66,109,mint,90)
 if(k==='oncoming'||k==='road')s+=car(159,32,mint,180)
 if(k==='cycle')s+=rect(221,0,18,180,'#b76756')+path('M221 0V180M239 0V180',white,2,dash)+group(bike(),214,122,0,.32)+plate('M230 80 223 97H237Z',white)
 if(k==='zebra'||k==='walk')s+=Array.from({length:6},(_,i)=>rect(143+13*i,66,8,41,white)).join('')+circle(234,84,9,gold)+circle(234,84,5,ink)
 if(k==='zebra')s+=group(signs[350],246,14,0,.5)
 if(k==='rail'||k==='railRed')s+=group(signs[201],235,67,0,.60)
 if(k==='railRed')s+=circle(266,48,13,ink)+circle(266,48,9,'#ff4846')
 if(k==='rail'||k==='railRed')s+=rect(0,50,360,39,'#544c48')+path('M0 55H360M0 84H360','#a8aba5',4)+path('M176 107H235',white,6)+path('M176 107H235',red,6,dash)
 if(k==='bus')s+=car(205,46,mint,0,true)+circle(198,84,5,gold)+circle(214,84,5,gold)+circle(252,60,14,gold)+group(label('H',66,48,'#167553'),237,45,0,.3)
 if(['parking','kerb','walk'].includes(k))s+=car(249,152,white)+car(249,27,mint)
 if(k==='kerb')s+=rect(130,56,10,69,'#566370')+rect(132,56,3,69,white)
 if(k==='parking')s+=path('M230 116H268V57H230',gold,3,dash)
 if(k==='hatch')s+=plate('M179 3 139 115H179Z',stripe)+path('M177 38 164 51M177 60 151 86M177 85 148 113',asphalt,6)
 if(k==='gap')s+=car(200,24,mint)+path('M228 48H246M237 48V131M228 131H246',gold,3)
 if(['stop','red','light','amber','green','ready','arrow'].includes(k))s+=rect(180,110,40,6,white)+lamp(k==='stop'?'red':k)
 if(['night','rain','fog','snow'].includes(k))s+=rect(0,0,360,180,k==='night'?'#00112cd4':'#b8ced05a')+plate('M191 127 141 0H253L209 127Z','#fff8c34a')+car(200,145)
 if(k==='rain'||k==='snow')for(let i=0;i<80;i++){const x=i*193%360,y=i*71%180;s+=k==='rain'?path('M'+x+' '+y+'l-6 10','#dbfaff99',1.8):circle(x,y,2,white)}
 if(k==='fog')s+=rect(0,0,360,94,'#fafdfdb0')+rect(0,94,360,21,'#fdffff70')
 if(k==='bus')s+=group(signs[224],236,44,0,.33)
 if(k==='busStop')s+=group(signs[224],237,18,0,.72)
 if(k==='field')s+=rect(140,126,80,54,'#947654')+car(200,153)
 if(k==='circleEntry')s+=group(signs[205],232,9,0,.75)+group(signs[215],232,81,0,.75)
 if(k==='autobahn')s+=group(signs[330],254,18,0,.79)
 if(k==='police')s+=lamp('green')+circle(179,62,11,white)+path('M179 74V110M147 83H211','#2552c5',11)+circle(146,83,10,white)+circle(146,83,6,red)
 if(k==='tyreDepth')s=rect(0,0,360,180,'#122331')+[88,127,166,205,244].map(x=>rect(x,-6,32,198,'#455361',9)+[0,40,80,120,160].map(y=>path('M'+x+' '+y+'l32 18','#0e1c2a',6)).join('')).join('')+path('M70 40H285M70 90H285',gold,3,dash)+path('M63 40V90M57 45L63 40 69 45M57 85L63 90 69 85',gold,3)
 if(k==='speed')s+=group(ring+label('50',67,49),238,20,0,.88)
 if(k==='eco')s+=circle(266,76,34,mint)+plate('M249 90Q233 57 286 52Q295 96 254 93L276 63Z',turf)
 if(k==='bend')s=rect(0,0,360,180,turf)+path('M-1 35H137Q224 35 224 137V185',curb,103)+path('M-1 35H137Q224 35 224 137V185',asphalt,82)+path('M0 35H137Q224 35 224 137V185',white,3,dash)+car(244,145)+car(55,56,mint,90)+tree(134,126)+tree(103,112)+tree(315,38)
 if(['belt','clutch','phone'].includes(k)){
  s=rect(0,0,360,180,'#1a2c39')
  if(k==='belt')s+=rect(139,44,82,124,'#4f6473',17)+circle(180,36,21,white)+rect(152,64,56,94,mint,24)+path('M225 47 139 149H223',gold,10)
  if(k==='phone')s+=rect(144,26,72,128,'#bfd0d4',9)+rect(148,35,64,108,ink,6)+path('M124 38 238 145',red,10)
  if(k==='clutch')for(let i=0;i<3;i++)s+=group(path('M0 -75V0','#8c9ca2',10)+rect(-23,-24,46,i===2?72:48,i?curb:gold,8)+path('M-15 -11H15M-15 0H15M-15 11H15',ink,4),105+i*75,101)
 }
 return s
}
function detail(k){
 const stage=rect(0,0,360,180,'#142733')+circle(180,90,116,'#19323e')+circle(180,90,84,'#213d49')
 const tyre=(x,y)=>circle(x,y,12,'#0e1920')+circle(x,y,6,'#a8b8ba')+circle(x,y,2,ink)
 const chassis=plate('M0 37L4 13 18 10 34 -9H78L101 12 123 18 128 37Z',gold)+plate('M25 10 38 -5H53V10ZM59 -5H76L92 10H59Z',ink)+rect(115,20,10,6,white,2)+rect(3,18,8,7,red,2)+tyre(25,36)+tyre(102,36)
 if(k==='loadRoof')return stage+group(chassis,90,81,0,1.35)+rect(131,44,74,18,'#8fa6b6',8)+path('M146 62V69M188 62V69',white,4)
 if(k==='focus')return stage+plate('M66 90Q180 -23 294 90Q180 203 66 90Z',white)+circle(180,90,49,mint)+circle(180,90,31,ink)+circle(168,76,10,white)+path('M73 63V33H103M257 33H287V63M73 117V147H103M257 147H287V117',gold,5)
 if(k==='papers')return stage+group(rect(-69,-45,138,90,'#6eb6b0',9)+rect(-59,-32,118,10,ink),171,80,-13)+group(rect(-69,-45,138,90,'#f3eddf',9)+rect(-58,-32,27,17,blue)+rect(-56,-10,40,44,'#b1cfcd',4)+circle(-36,4,8,ink)+plate('M-51 30Q-50 13 -36 15Q-22 13 -21 30Z',ink)+path('M-5 -2H55M-5 10H37M-5 22H46','#48677a',5)+group(label('DE',65,55,white),-58,-36,0,.26)+rect(33,-35,26,23,gold,4)+group(label('B',64,58),32,-37,0,.27),188,97,5)
 if(k==='points')return stage+rect(60,47,240,92,'#10202c',12)+Array.from({length:8},(_,j)=>rect(74+j*27,66,21,34,j<3?mint:j<5?gold:j<7?'#ff8b38':'#ff5650',3)+group(label(j+1,60,55,white),69+j*27,105,0,.32)).join('')+path('M74 57h211',curb,2)
 if(k==='disk')return stage+rect(126,19,108,142,blue,7)+circle(180,77,47,white)+Array.from({length:24},(_,j)=>group(rect(-1,-43,2,j%2?7:12,ink),180,77,j*15)).join('')+circle(180,77,17,'#e1e6e9')+plate('M180 21 171 38H189Z',red)+rect(126,90,108,52,blue)+group(label('P',80,72,white),155,101,0,.5)
 if(k==='flash')return stage+rect(116,124,128,16,ink,4)+plate('M130 124 134 76Q134 48 164 48H196Q226 48 226 76L230 124Z','#ee9021')+rect(145,66,70,47,gold,12)+path('M105 67 83 51M100 97H61M255 67 277 51M260 97H299M180 36V15M124 45 110 25M236 45 250 25',gold,7)
 if(k==='coupling'||k==='tow'){
  const hitch=path('M140 112H210',white,6)+circle(176,112,8,gold)+path('M176 44V88M165 76 176 91 187 76',mint,5)
  return stage+rect(0,132,360,4,curb)+group(chassis,199,83)+
   (k==='tow'?path('M133 108Q165 114 206 108',mint,4)+group(chassis,13,83):hitch+rect(33,64,111,51,white,6)+rect(38,70,100,36,'#6eb6b0',4)+tyre(84,119)+path('M33 115H144',ink,4))
 }
 if(k==='descent')return rect(0,0,360,180,'#284756')+circle(269,45,24,gold)+plate('M0 82 90 14 223 122 313 71 360 114V180H0Z','#3c786d')+plate('M0 56 360 160V180H0Z',asphalt)+path('M0 56 360 160',white,5)+group(chassis,132,41,16)+path('M290 117l38 11 -10 -17m10 17 -17 10',gold,5)
 if(k==='training')return rect(0,0,360,180,asphalt)+path('M0 18H360M0 162H360',white,3,dash)+path('M44 120C112 -64 219 237 317 61',mint,3,dash)+car(154,75,gold,124)+[65,129,193,257,321].map((x,i)=>group(plate('M-10 11 0 -16 10 11Z','#f97c3c')+path('M-5 0H5',white,5)+rect(-12,10,24,5,ink),x,i%2?125:55)).join('')
 if(k==='manoeuvre')return rect(0,0,360,180,asphalt)+path('M20 6V72H340V6M100 6V72M180 6V72M260 6V72',white,3)+car(60,39,white)+car(220,39,mint)+car(300,39,white)+car(230,133,gold,90)+path('M208 133Q140 133 140 44',gold,4,dash)+plate('M140 32 131 54H149Z',gold)
 return ''
}

export function diagram(k){
 const custom=detail(k);if(custom)return svg(custom,360,180)
 const symbol=signs[k]||lights[k]
 if(!symbol)return svg(scenery(k),360,180)
 return svg(rect(0,0,360,180,'#1a2a37')+circle(180,90,102,'#203342')+circle(180,90,84,lights[k]?ink:'#2b4250')+group(symbol,112,22,0,1.36),360,180)
}
