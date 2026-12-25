// verbo|traducción del ejemplo base|inglés=español|inglés=español
const rows = `put off|Tuvimos que posponerlo.|Don’t put off your homework.=No pospongas tu tarea.|The game was put off until Friday.=El partido se pospuso hasta el viernes.
give up|No te rindas ahora.|He gave up smoking.=Dejó de fumar.|I give up, tell me the answer.=Me rindo, dime la respuesta.
turn down|Rechazaron la oferta.|She turned down the job.=Ella rechazó el empleo.|Please turn down the music.=Baja la música, por favor.
look after|¿Puedes cuidar a mi perro?|She looks after her grandmother.=Ella cuida a su abuela.|Look after yourself.=Cuídate.
put up with|No aguanto el ruido.|I put up with the heat.=Aguanto el calor.|Why do you put up with him?=¿Por qué lo toleras?
carry out|Realizamos una encuesta.|They carried out the plan.=Llevaron a cabo el plan.|Tests are carried out daily.=Las pruebas se realizan a diario.
run out of|Nos quedamos sin tiempo.|We’ve run out of milk.=Nos quedamos sin leche.|I’m running out of ideas.=Se me acaban las ideas.
call off|Cancelaron la reunión.|The strike was called off.=Se canceló la huelga.|They called off the wedding.=Cancelaron la boda.
bring up|Lo mencionó en el almuerzo.|Don’t bring up politics.=No saques el tema de la política.|She was brought up by her aunt.=La crio su tía.
come across|Encontré una foto antigua.|I came across this word today.=Hoy me topé con esta palabra.|Have you come across my keys?=¿Has visto por ahí mis llaves?
look forward to|Espero con ganas conocerte.|We look forward to the trip.=Esperamos el viaje con ilusión.|I’m looking forward to seeing you.=Tengo muchas ganas de verte.
get away with|Se salió con la suya haciendo trampa.|You won’t get away with this.=No te saldrás con la tuya.|He gets away with everything.=Siempre se sale con la suya.
live up to|La película estuvo a la altura.|He lived up to his promise.=Cumplió su promesa.|It’s hard to live up to expectations.=Es difícil cumplir las expectativas.
turn off|Apaga la tele.|Turn off the lights.=Apaga las luces.|I turned my phone off.=Apagué mi teléfono.
turn up|Llegó tarde.|Only five people turned up.=Solo aparecieron cinco personas.|Turn up the volume.=Sube el volumen.
pick up|La recogeré a las seis.|I picked up some Italian.=Aprendí algo de italiano.|Pick up your clothes.=Recoge tu ropa.
break down|Se me averió el coche.|The lift broke down again.=El ascensor volvió a averiarse.|She broke down in tears.=Se echó a llorar.
break up|Rompieron el año pasado.|He broke up with his girlfriend.=Rompió con su novia.|The band broke up in 2010.=La banda se separó en 2010.
find out|Averigüé la verdad.|Can you find out the price?=¿Puedes averiguar el precio?|We found out too late.=Nos enteramos demasiado tarde.
figure out|Lo resolvimos.|I can’t figure out this app.=No logro entender esta app.|Figure it out yourself.=Resuélvelo tú.
fill out|Rellena este formulario, por favor.|I filled out the application.=Rellené la solicitud.|Fill it out in capitals.=Rellénalo con mayúsculas.
set up|Ella montó una empresa.|Let’s set up a meeting.=Organicemos una reunión.|He set the tent up.=Montó la tienda de campaña.
take off|Quítate los zapatos.|The plane took off at noon.=El avión despegó al mediodía.|He took off his jacket.=Se quitó la chaqueta.
take up|Empecé yoga.|He took up the guitar.=Empezó a tocar la guitarra.|The bed takes up too much space.=La cama ocupa demasiado espacio.
take over|Un rival tomó el control de la empresa.|Can you take over for an hour?=¿Puedes relevarme una hora?|She took over as director.=Asumió como directora.
look into|Investigaremos la queja.|Police are looking into the case.=La policía investiga el caso.|I’ll look into it.=Lo voy a revisar.
get along with|Me llevo bien con mi jefe.|Do you get along with her?=¿Te llevas bien con ella?|He gets along with everyone.=Se lleva bien con todos.
come up with|Se le ocurrió un plan.|We need to come up with a name.=Tenemos que idear un nombre.|Who came up with that?=¿A quién se le ocurrió eso?
go through|Pasó por un momento difícil.|Let’s go through the report.=Revisemos el informe.|She went through a lot.=Ella pasó por mucho.
point out|Señaló un error.|He pointed out the risks.=Destacó los riesgos.|Can you point her out?=¿Puedes señalármela?
work out|Hago ejercicio cada mañana.|Things will work out.=Las cosas saldrán bien.|We worked out the total.=Calculamos el total.
hold on|Espera un momento.|Hold on, I’m coming.=Espera, ya voy.|Can you hold on, please?=¿Puede esperar, por favor?
show up|No se presentó nadie.|He showed up at midnight.=Apareció a medianoche.|She never shows up on time.=Nunca llega a tiempo.
cut down on|Estoy reduciendo el azúcar.|Cut down on coffee.=Reduce el café.|We cut down on expenses.=Redujimos los gastos.
rely on|Puedes contar conmigo.|I rely on my phone.=Dependo de mi teléfono.|Don’t rely on luck.=No te fíes de la suerte.
drop off|¿Puedes dejarme aquí?|I dropped the kids off at school.=Dejé a los niños en la escuela.|Drop off the package today.=Entrega el paquete hoy.`;

export const examples = Object.fromEntries(rows.split('\n').map((row) => {
  const [lemma = '', first = '', ...more] = row.split('|');
  return [lemma, { first, more: more.map((m) => m.split('=') as [string, string]) }];
}));
