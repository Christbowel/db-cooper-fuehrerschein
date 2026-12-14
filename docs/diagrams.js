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
 101:tri+label('!',78,48),102:tri+path('M35 48 65 77M65 48 35 77',ink,7),
 123:tri+circle(48,41,5,ink)+path('M32 76 41 61 46 50 59 59M42 59 50 64 51 77',ink,6)+path('M35 54 68 75',ink,3)+plate('M55 78 68 66 79 78Z',ink),
 205:group(tri,100,100,180),206:plate('M31 2H69L98 31V69L69 98H31L2 69V31Z',white)+plate('M32 5H68L95 32V68L68 95H32L5 68V32Z',red)+label('STOP',60,29,white),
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
 if(k==='rail')s+=rect(0,50,360,39,'#544c48')+path('M0 55H360M0 84H360','#a8aba5',4)+path('M176 107H235',white,6)+path('M176 107H235',red,6,dash)
 if(k==='bus')s+=car(205,46,mint,0,true)+circle(198,84,5,gold)+circle(214,84,5,gold)+circle(252,60,14,gold)+group(label('H',66,48,'#167553'),237,45,0,.3)
 if(['parking','kerb','walk'].includes(k))s+=car(249,152,white)+car(249,27,mint)
 if(k==='kerb')s+=rect(130,56,10,69,'#566370')+rect(132,56,3,69,white)
 if(k==='parking')s+=path('M230 116H268V57H230',gold,3,dash)
 if(k==='hatch')s+=plate('M179 3 139 115H179Z',stripe)+path('M177 38 164 51M177 60 151 86M177 85 148 113',asphalt,6)
 if(k==='gap')s+=car(200,24,mint)+path('M228 48H246M237 48V131M228 131H246',gold,3)
 if(['stop','red','light','amber','green','ready','arrow'].includes(k))s+=rect(180,110,40,6,white)+(k==='stop'?'':lamp(k))
 if(['night','rain','fog','snow'].includes(k))s+=rect(0,0,360,180,k==='night'?'#00112cd4':'#b8ced05a')+plate('M191 127 141 0H253L209 127Z','#fff8c34a')+car(200,145)
 if(k==='rain'||k==='snow')for(let i=0;i<80;i++){const x=i*193%360,y=i*71%180;s+=k==='rain'?path('M'+x+' '+y+'l-6 10','#dbfaff99',1.8):circle(x,y,2,white)}
 if(k==='fog')s+=rect(0,0,360,94,'#fafdfdb0')+rect(0,94,360,21,'#fdffff70')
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
