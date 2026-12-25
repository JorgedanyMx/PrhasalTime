// verbo|IPA (EE. UU.)|otro significado|ejemplo|traducción
const rows = `put off|ˌpʊt ˈɔf|quitar las ganas, desagradar|The smell put me off.|El olor me quitó las ganas.
give up|ˌɡɪv ˈʌp|ceder (asiento, lugar)|He gave up his seat.|Cedió su asiento.
turn down|ˌtɝn ˈdaʊn|bajar (volumen)|Turn the radio down.|Baja la radio.
look after|ˌlʊk ˈæftɚ
put up with|ˌpʊt ˈʌp wɪð
carry out|ˌkæri ˈaʊt
run out of|ˌrʌn ˈaʊt əv
call off|ˌkɔl ˈɔf
bring up|ˌbrɪŋ ˈʌp|criar|They brought up three children.|Criaron tres hijos.
come across|ˌkʌm əˈkrɔs|dar cierta impresión|She comes across as shy.|Da la impresión de ser tímida.
look forward to|ˌlʊk ˈfɔrwɚd tə
get away with|ˌɡɛt əˈweɪ wɪð
live up to|ˌlɪv ˈʌp tə
turn off|ˌtɝn ˈɔf|salir de una carretera|Turn off at the next exit.|Sal en la próxima salida.
turn up|ˌtɝn ˈʌp|subir (volumen)|Turn the TV up.|Sube la tele.
pick up|ˌpɪk ˈʌp|aprender sin estudiar|I picked up some French.|Aprendí algo de francés.
break down|ˌbreɪk ˈdaʊn|desglosar|Let’s break down the costs.|Desglosemos los costos.
break up|ˌbreɪk ˈʌp|disolver, separar|Police broke up the fight.|La policía detuvo la pelea.
find out|ˌfaɪnd ˈaʊt
figure out|ˌfɪɡjɚ ˈaʊt
fill out|ˌfɪl ˈaʊt
set up|ˌsɛt ˈʌp|tender una trampa|They set him up.|Le tendieron una trampa.
take off|ˌteɪk ˈɔf|tener éxito de pronto|Her career took off.|Su carrera despegó.
take up|ˌteɪk ˈʌp|ocupar|It takes up too much time.|Ocupa demasiado tiempo.
take over|ˌteɪk ˈoʊvɚ|relevar|I’ll take over now.|Ahora te relevo.
look into|ˌlʊk ˈɪntu
get along with|ˌɡɛt əˈlɔŋ wɪð
come up with|ˌkʌm ˈʌp wɪð
go through|ˌɡoʊ ˈθru|revisar|Go through your notes.|Repasa tus apuntes.
point out|ˌpɔɪnt ˈaʊt
work out|ˌwɝk ˈaʊt|resultar bien|It all worked out.|Todo salió bien.
hold on|ˌhoʊld ˈɑn|agarrarse|Hold on to the rail.|Agárrate del pasamanos.
show up|ˌʃoʊ ˈʌp|dejar en evidencia|He showed me up.|Me dejó en evidencia.
cut down on|ˌkʌt ˈdaʊn ɑn
rely on|rɪˈlaɪ ɑn
drop off|ˌdrɑp ˈɔf|quedarse dormido|I dropped off on the sofa.|Me quedé dormido en el sofá.`;

export const extra = Object.fromEntries(rows.split('\n').map((r) => {
  const [lemma = '', ipa = '', meaning, en, es] = r.split('|');
  return [lemma, { ipa, meaning, en, es }];
}));
