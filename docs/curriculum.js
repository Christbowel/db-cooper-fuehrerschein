import {program} from './questions.js'
// One unit for each lettered subdivision. Part 5 of the general syllabus
// has no letters, so the complete intersection topic is one unit.
// Case references use stable one-based module.case numbers, never variants.
const rows=`1a 19.1,19.2,19.3 Vue et forme physique|Sight and fitness|Sehen und Fitness
1b 15.1,15.3,15.5,15.6,19.3,19.8 Attention, fatigue et substances|Attention, fatigue and substances|Aufmerksamkeit, Müdigkeit und Substanzen
1c 19.6,27.1 Valeurs et modèles de conduite|Values and role models|Werte und Vorbilder
2a 19.4,19.5,19.6,27.5 Stress, émotions et agressivité|Stress, emotions and aggression|Stress, Emotionen und Aggression
2b 19.7,27.2,27.5 Juger ses propres capacités|Judging your abilities|Selbsteinschätzung
2c 19.6,27.1 Rôle du conducteur et pression du groupe|Driver roles and peer pressure|Fahrerrolle und Gruppendruck
3a 18.1,18.3,20.1,26.1,26.2 Catégories et permis probatoire|Licence classes and probation|Klassen und Probezeit
3b 20.2,20.3,20.8 Immatriculation et autorisation du véhicule|Registration and vehicle approval|Zulassung und Betriebserlaubnis
3c 20.4,28.4 Contrôles périodiques|Vehicle inspections|Fahrzeuguntersuchungen
3d 20.5,21.8 Assurances|Insurance|Versicherungen~Assurance des occupants et protection juridique à approfondir.|Passenger accident and legal expenses cover need more work.|Insassenunfall- und Rechtsschutzversicherung fehlen im Detail.
3e 20.6,20.4,20.3 Papiers du véhicule et permis|Vehicle papers and licence|Fahrzeugpapiere und Führerschein~Justificatifs de transformations, d’émissions et d’assurance à compléter.|Additional proof for modifications, emissions and insurance still needed.|Nachweise für Umbau, Abgasuntersuchung und Versicherung vertiefen.
3f 20.7 Passage des frontières|International driving|Grenzüberschreitendes Fahren
4a 1.1,1.4,2.12,11.2,23.8 Types de routes et de voies|Road and lane types|Straßen und Fahrstreifen
4b 1.6,22.4,23.2 Prudence et égards mutuels|Care and consideration|Vorsicht und Rücksicht
4c 1.4,9.5,11.4,24.3 Détection des risques et bouchons|Spotting hazards and queues|Gefahren und Stau
5 4.1,4.4,4.8,5.5,22.1,22.2,22.3,22.4,22.7 Priorités, régulation et décision au carrefour|Priority, control and junction decisions|Vorfahrt, Regelung und Verhalten an Kreuzungen
6a 2.1,2.3,2.13,3.3,28.7 Familles de panneaux et équipements|Sign families and traffic devices|Zeichen und Verkehrseinrichtungen
6b 5.6,5.7,22.8 Passages à niveau|Level crossings|Bahnübergänge
7a 8.1,8.5,8.6,23.1,23.2,23.3,23.4,23.5 Usagers et vulnérabilités|Road users and vulnerabilities|Andere Verkehrsteilnehmer
7b 3.6,8.4,23.6 Traversées piétonnes|Pedestrian crossings|Überwege und Furten
7c 6.5,23.7 Zones apaisées et aménagements|Traffic calming|Verkehrsberuhigung
8a 6.1,6.4,7.2,25.8,28.8 Vitesse, risque et émissions|Speed, risks and emissions|Tempo, Risiken und Emissionen
8b 17.3,22.7 Anticipation|Anticipation|Voraussicht
8c 7.3,7.5,9.1,9.2 Distances de sécurité|Safe distances|Sicherheitsabstände
8d 6.3,6.4,12.7,25.2 Adapter l’allure aux conditions|Speed for the conditions|Angepasste Geschwindigkeit
8e 17.1,17.2 Réduction du bruit|Reducing noise|Lärmschutz
8f 6.1,6.2,6.7,18.5 Limites réglementaires|Speed rules|Geschwindigkeitsvorschriften
8g 22.5,22.6 Avertisseurs|Warning signals|Warnzeichen
9a 1.3,1.5,4.6 S’engager et démarrer|Starting and joining|Einfahren und Anfahren
9b 9.1,9.3,9.6,9.7 Dépasser, contourner et éviter|Overtaking and avoiding obstacles|Überholen und Ausweichen
9c 24.3,9.5 Circulation en parallèle|Driving side by side|Nebeneinanderfahren
9d 4.4,4.5,23.6 Tourner|Turning|Abbiegen
9e 24.1 Demi-tour|U-turns|Wenden
9f 24.2,26.6 Marche arrière|Reversing|Rückwärtsfahren
9g 9.5,24.1,24.2 Observer et renoncer à une manœuvre|Observation and cancelling a manoeuvre|Beobachtung und Abbruch eines Manövers
10a 10.1,10.2,10.5,24.4 Arrêt et stationnement réglementé|Stopping and regulated parking|Halten und Parkraumüberwachung
10b 8.7,10.7,24.8 Accès et immobilisation du véhicule|Doors and securing vehicles|Einsteigen, Aussteigen und Sichern
10c 16.4 Signaler une panne|Securing a breakdown|Pannenstelle sichern
10d 24.5,24.6,24.7 Remorquage et démarrage par traction|Towing and tow-starting|Abschleppen, Anschleppen und Schleppen~Le démarrage par traction ne fait pas l’objet d’un exercice dédié.|Tow-starting has no dedicated exercise.|Keine eigene Aufgabe zum Anschleppen.
11a 12.1,12.3,12.4,12.5 Utilisation des feux|Using lights|Beleuchtung
11b 16.5,28.1,28.2 Véhicules spéciaux et gyrophares|Special vehicles and beacons|Einsatzfahrzeuge und Warnleuchten
11c 16.1,16.2,16.3,16.6 Accident, obligations et secours|Crashes, duties and assistance|Unfallpflichten und Hilfe
11d 21.1,21.2,21.5 Sanctions|Penalties|Sanktionen
11e 21.3,21.4 Registre et points|Driver register and points|Register und Punkte
11f 21.6 Retrait du permis|Licence revocation|Entziehung der Fahrerlaubnis
11g 21.8 Indemnisation et recours de l’assureur|Compensation and insurer recourse|Schadensersatz und Regress
11h 21.7 Évaluation médico-psychologique|Medical and psychological assessment|Medizinisch-psychologische Untersuchung
12a 27.1,27.2,19.7 Risques selon l’âge et l’expérience|Risks by age and experience|Alter und Erfahrung
12b 27.3,27.4,27.8 Séminaires et accompagnement|Seminars and support|Seminare und Beratung~Les consultations de psychologie routière et groupes de débutants sont peu développés.|Limited material on traffic psychology counselling and peer groups.|Verkehrspsychologische Beratung und Erfahrungsaustausch vertiefen.
12c 22.3,23.5,24.2 Risques de mauvaise communication|Communication gaps|Verständigung und Informationslücken
12d 27.5 Formation continue|Continuing education|Weiterbildung
12e 27.6 Stages de sécurité|Safety courses|Sicherheitstraining
12f 27.7 Cours d’écoconduite|Eco-driving courses|Spritsparkurse
B1a 13.1,13.2,14.3,25.1,28.4 Technique, entretien et physique|Mechanics, maintenance and physics|Technik, Wartung und Physik
B1b 8.8,13.3,18.6,28.3 Personnes et chargement|Passengers and loads|Personen und Ladung
B1c 17.3,17.5,28.5,28.8 Économiser l’énergie et éviter des trajets|Saving energy and avoiding trips|Energiesparen und Fahrvermeidung
B2a 6.2,18.5 Vitesses avec et sans remorque|Speeds with and without trailers|Tempo mit und ohne Anhänger
B2b 1.4,9.5,11.6 Utilisation des voies|Using lanes|Fahrstreifennutzung
B2c 12.6,12.7,25.2,26.8 Météo, revêtement et vent|Weather, surface and wind|Wetter, Fahrbahn und Wind
B2d 12.3,12.5,18.7 Éclairage et signalisation|Vehicle and trailer lights|Fahrzeug- und Anhängerlicht
B2e 25.1,25.2,25.3,25.4 Virages, montées et descentes|Bends and gradients|Kurven, Steigungen und Gefälle
B2f 25.3,25.5,25.6,25.7,26.7 Systèmes et techniques de freinage|Braking systems and techniques|Bremssysteme und Bremstechniken
B2g 26.3,26.4,26.5,26.6,18.7 Atteler, contrôler et manœuvrer|Coupling, checks and reversing|Ankuppeln, Prüfen und Rangieren
B2h 28.6,28.7 Règles sociales et restrictions|Social rules and restrictions|Sozialvorschriften und Verkehrsverbote~Les exceptions et durées applicables au transport professionnel restent à détailler.|Detailed professional driving times and exemptions remain to be covered.|Lenkzeiten und Ausnahmen im gewerblichen Verkehr fehlen im Detail.
B2i 18.3,26.1,26.2 Distinguer B, B96 et BE|B, B96 and BE|B, B96 und BE unterscheiden`
export const outline=rows.split('\n').map(line=>{
 const [body,gap]=line.split('~'),[code,ids,...label]=body.split(' ')
 const items=ids.split(',').map(s=>{
  const [m,c]=s.split('.').map(Number)
  const q=program[m-1]?.items[c-1]
  if(!q||q.type!=='one')throw Error('Missing course reference '+s)
  return q
 })
 return {code,items,topic:label.join(' '),gap,group:code.match(/^B?\d+/)[0]}
})
export const covered=outline.filter(r=>!r.gap)
export const percentage=(100*covered.length/outline.length).toFixed(1)
export const framework=['https://www.gesetze-im-internet.de/fahrschausbo_2012/anlage_1.html','https://www.gesetze-im-internet.de/fahrschausbo_2012/anlage_2_2.html']
