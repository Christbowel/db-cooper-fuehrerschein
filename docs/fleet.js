// Profils de jeu, volontairement distincts des fiches constructeur.
// marque, modèle, carrosserie, couleur, masse, couple relatif, pont, régime limite,
// cylindres, longueur, largeur, hauteur, empattement, rapport max
const entries=[
 ['Volkswagen','Golf','Compacte','#164781',1280,1,4.05,6400,4,4.26,1.79,1.46,2.63,6],
 ['Opel','Corsa','Citadine','#ef7321',1060,.79,4.19,6250,3,4.06,1.75,1.44,2.54,5],
 ['Toyota','Corolla','Compacte','#ecebe6',1330,1.04,4.12,6300,4,4.37,1.79,1.44,2.64,6],
 ['Toyota','GR Yaris','Sportive','#d12c1c',1280,1.68,4.33,7100,3,4.00,1.8,1.45,2.56,6],
 ['Audi','A3 Sportback','Compacte','#afb6c0',1395,1.25,3.98,6400,4,4.31,1.79,1.43,2.64,6],
 ['Mercedes-Benz','Classe C','Berline','#192c4b',1530,1.36,3.74,6200,4,4.59,1.77,1.45,2.76,6],
 ['BMW','320i','Berline','#6b777f',1460,1.38,3.82,6700,4,4.62,1.81,1.43,2.81,6],
 ['BMW','M3','Sportive','#08614b',1700,2.47,3.54,7350,6,4.79,1.9,1.43,2.86,6],
 ['Mercedes-Benz','SLK 200','Roadster','#c8cacf',1420,1.43,3.88,6650,4,4.13,1.81,1.3,2.43,6],
 ['Audi','R8','Supercar','#4b535d',1570,2.32,3.78,8050,8,4.43,1.9,1.25,2.65,6],
 ['Porsche','911 Carrera','Sportive','#ffc31c',1460,2.08,3.64,7450,6,4.44,1.81,1.31,2.35,6],
 ['Ferrari','F430','Supercar','#df1711',1450,2.65,3.78,8400,8,4.51,1.92,1.22,2.6,6]
]
export const fleet=entries.map(([make,name,body,color,mass,power,final,line,cyl,length,width,high,base,max],id)=>({make,name,body,color,mass,power,final,line,cyl,length,width,high,base,max,id,title:make+' '+name}))
export function issue(c){
 if(c.stall)return 'Moteur calé · Contact maintenu'
 if(c.heat>155)return 'Embrayage en surchauffe · Arrête-toi au point mort et laisse refroidir.'
 if(!c.run)return ''
 if(c.driveWarn>1.16)return c.gear?'Tu accélères en débrayant. Les roues ne sont pas entraînées.':'Point mort · Le moteur monte dans les tours, sans entraîner les roues.'
 if(c.rpm>=c.car.line*.94)return 'Rupteur · Relâche les gaz et passe le rapport supérieur.'
 if(c.brake>.28&&c.gas>.22)return 'Frein et accélérateur en même temps.'
 if(c.hand&&c.gas>.14&&c.gear&&c.clutch<.35)return 'Le frein à main retient la voiture.'
 if(c.heat>95)return 'L’embrayage chauffe. Évite de le garder à mi-course.'
 if(c.lug>.6)return 'Sous-régime · Le moteur broute, rétrograde.'
 if(c.rough>.4)return 'À-coup · Accompagne la remontée de l’embrayage.'
 if(c.clutch>.41&&c.clutch<.55&&c.gear)return 'Point de patinage'
 if(c.i===3&&c.v<-.08)return 'Attention, tu recules !'
 return ''
}
