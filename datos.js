/* ==========================================================
   Guikidd — contenido del prototipo
   Cada actividad y artículo tiene un id único: es la llave que
   usa app.js para recordar guardados, descargas y completadas.
   No cambies un id ya publicado (se perderían los guardados).
   ========================================================== */

window.GUIKIDD_DATOS = {

  categorias: {
    equilibrio: 'Equilibrio digital',
    emociones: 'Emociones',
    limites: 'Límites sin castigo',
    comunicacion: 'Comunicación familiar',
    sueno: 'Sueño y rutinas'
  },

  enfoques: {
    emociones: 'Emociones',
    movimiento: 'Movimiento',
    creatividad: 'Creatividad',
    naturaleza: 'Naturaleza',
    lenguaje: 'Lenguaje'
  },

  lugares: {
    casa: 'Dentro de la casa',
    'aire-libre': 'Al aire libre'
  },

  accesos: {
    gratis: 'Gratis',
    suscripcion: 'Suscripción',
    pago: 'Pago por descarga'
  },

  // Actividades: se crean SOLO aquí; actividad.html?id=… muestra la guía de cada una.
  // color: tono de la ilustración de la card (verde, morado o ambar)
  // inicio: aparece en la columna de actividades de Inicio
  // xp: puntos al marcarla como realizada (si falta, vale 50)
  // materiales: [{ nombre, alternativa }]; alternativa es la opción casera (opcional)
  // pasos: [{ titulo, texto }] para la checklist de la guía
  // beneficios: [{ icono, titulo, texto }]; icono: mano, idea, corazon, movimiento, palabras u hoja
  actividades: [
    {
      id: 'act-tesoro',
      titulo: 'Búsqueda del tesoro en casa',
      descripcion: 'Exploración de texturas con un mapa de pistas para reforzar la atención sostenida y el trabajo en equipo.',
      edad: [7, 10], duracion: 30, lugar: 'casa', enfoque: 'creatividad', acceso: 'gratis',
      color: 'verde', xp: 60,
      materiales: [
        { nombre: 'Retazos de tela', alternativa: 'Usa calcetines, toallas o servilletas en lugar de telas.' },
        { nombre: 'Cajas pequeñas', alternativa: 'Sirven potes de helado, vasos o fuentes de la cocina.' },
        { nombre: 'Objetos de la naturaleza', alternativa: 'Elige objetos de la casa con texturas distintas: una esponja, una cuchara de palo o un cojín.' },
        { nombre: 'Papel para el mapa', alternativa: 'Sirve el reverso de una hoja usada o el cartón de una caja de cereal.' },
        { nombre: 'Lápices de colores', alternativa: 'Un lápiz grafito basta; pueden dibujar símbolos en vez de colorear.' }
      ],
      pasos: [
        { titulo: 'Preparar el terreno', texto: 'Esconde objetos con distintas texturas en la pieza que elijan. Procura que algunos sean fáciles de encontrar y otros pidan un poco más de exploración.' },
        { titulo: 'Entregar el mapa', texto: 'Dale a tu hijo o hija una lista de las texturas que debe buscar (algo suave, algo rugoso, algo frío). Si todavía no lee con fluidez, usen dibujos.' },
        { titulo: 'La búsqueda', texto: 'Anímale a explorar usando las manos para sentir cada superficie antes de recoger los objetos.' },
        { titulo: 'Clasificación', texto: 'Cuando los encuentre todos, pídele que los agrupe según su textura en las cajas o espacios que prepararon.' }
      ],
      beneficios: [
        { icono: 'mano', titulo: 'Integración sensorial', texto: 'Ayuda a procesar y ordenar la información que llega por el tacto.' },
        { icono: 'idea', titulo: 'Resolución de problemas', texto: 'Fomenta el pensamiento crítico al buscar elementos específicos en un espacio conocido.' },
        { icono: 'corazon', titulo: 'Regulación emocional', texto: 'Concentrarse en el tacto funciona como un ancla que ayuda a calmar el cuerpo.' }
      ]
    },
    {
      id: 'act-circuito',
      titulo: 'Circuito de obstáculos sensorial',
      descripcion: 'Actividad física para el living o el patio que ayuda a descargar energía, mejorar el equilibrio y concentrarse.',
      edad: [6, 9], duracion: 25, lugar: 'casa', enfoque: 'movimiento', acceso: 'gratis',
      color: 'morado',
      materiales: [
        { nombre: 'Cojines y mantas', alternativa: 'Toallas dobladas o almohadas también sirven como superficies blandas.' },
        { nombre: 'Cinta de papel', alternativa: 'Marca el recorrido con lanas, calcetines en fila o tapitas de botella.' },
        { nombre: 'Sillas firmes', alternativa: 'Un piso o una mesa baja sirven para pasar por debajo.' }
      ],
      pasos: [
        { titulo: 'Despejar el espacio', texto: 'Muevan los muebles frágiles y dejen un pasillo libre. Revisen juntos que no haya esquinas peligrosas.' },
        { titulo: 'Armar estaciones', texto: 'Creen tres o cuatro estaciones: saltar entre cojines, gatear bajo una silla, caminar sobre una línea de cinta.' },
        { titulo: 'Recorrerlo con calma', texto: 'Hagan una primera vuelta lenta, poniendo atención a cómo se siente cada superficie bajo los pies.' },
        { titulo: 'Inventar variaciones', texto: 'Propongan cambios: hacerlo en puntas de pie, como un animal o de espaldas. Que tu hijo o hija invente la última.' }
      ],
      beneficios: [
        { icono: 'movimiento', titulo: 'Equilibrio y coordinación', texto: 'Cada estación desafía el control del cuerpo y la planificación de movimientos.' },
        { icono: 'corazon', titulo: 'Descarga de energía', texto: 'El movimiento intenso ayuda a regular la inquietud después de mucho tiempo sentados.' },
        { icono: 'idea', titulo: 'Creatividad', texto: 'Inventar variaciones del circuito estimula el pensamiento flexible.' }
      ]
    },
    {
      id: 'act-frasco',
      titulo: 'Frasco de la calma y las emociones',
      descripcion: 'Un frasco con agua y escarcha para observar en silencio y ponerle nombre a lo que se siente.',
      edad: [6, 12], duracion: 20, lugar: 'casa', enfoque: 'emociones', acceso: 'gratis',
      color: 'ambar', inicio: true,
      materiales: [
        { nombre: 'Frasco con tapa', alternativa: 'Una botella plástica transparente bien cerrada funciona igual.' },
        { nombre: 'Agua tibia' },
        { nombre: 'Escarcha', alternativa: 'Pueden usar mostacillas pequeñas o papel picado muy fino.' },
        { nombre: 'Colorante', alternativa: 'Unas gotas de témpera diluida dan color al agua.' }
      ],
      pasos: [
        { titulo: 'Llenar el frasco', texto: 'Llenen tres cuartos del frasco con agua tibia. Un adulto puede ayudar a no derramar.' },
        { titulo: 'Agregar la escarcha', texto: 'Pongan una cucharada de escarcha y unas gotas de colorante. Cierren bien la tapa.' },
        { titulo: 'Agitar y observar', texto: 'Agiten el frasco y miren en silencio cómo la escarcha baja de a poco, como los pensamientos cuando se calman.' },
        { titulo: 'Ponerle nombre', texto: 'Mientras la escarcha cae, pregunten: «¿cómo te sientes ahora?». Acuerden usar el frasco cuando las emociones estén muy revueltas.' }
      ],
      beneficios: [
        { icono: 'corazon', titulo: 'Autorregulación', texto: 'Observar el movimiento lento ayuda a bajar el ritmo y respirar más tranquilo.' },
        { icono: 'palabras', titulo: 'Vocabulario emocional', texto: 'Practicar ponerle nombre a lo que se siente facilita pedir ayuda.' },
        { icono: 'idea', titulo: 'Atención sostenida', texto: 'Seguir la escarcha con la mirada entrena la concentración sin pantallas.' }
      ]
    },
    {
      id: 'act-sombras',
      titulo: 'Teatro de sombras chinescas',
      descripcion: 'Inventar personajes con cartulina y una linterna para contar historias en familia.',
      edad: [7, 12], duracion: 40, lugar: 'casa', enfoque: 'lenguaje', acceso: 'gratis',
      color: 'morado', xp: 70,
      materiales: [
        { nombre: 'Cartulina negra', alternativa: 'Cualquier cartón pintado con plumón oscuro sirve.' },
        { nombre: 'Palitos', alternativa: 'Bombillas o palitos de brocheta sin punta.' },
        { nombre: 'Linterna', alternativa: 'La linterna del celular o una lámpara de escritorio.' },
        { nombre: 'Sábana clara', alternativa: 'Una pared blanca también funciona como pantalla.' }
      ],
      pasos: [
        { titulo: 'Diseñar personajes', texto: 'Dibujen y recorten dos o tres personajes en la cartulina. Pueden ser animales, personas o criaturas inventadas.' },
        { titulo: 'Montar el escenario', texto: 'Cuelguen la sábana y pongan la linterna detrás de los personajes, apuntando hacia la tela.' },
        { titulo: 'Inventar la historia', texto: 'Acuerden un inicio, un problema y un final. No tiene que ser perfecta: lo importante es crearla juntos.' },
        { titulo: 'Presentar la función', texto: 'Apaguen la luz y presenten la obra. Después, conversen sobre qué personaje les gustó más y por qué.' }
      ],
      beneficios: [
        { icono: 'palabras', titulo: 'Lenguaje y narración', texto: 'Crear una historia con estructura fortalece la expresión oral.' },
        { icono: 'idea', titulo: 'Imaginación', texto: 'Diseñar personajes y escenas estimula el pensamiento creativo.' },
        { icono: 'corazon', titulo: 'Vínculo familiar', texto: 'Crear y presentar juntos genera un recuerdo compartido.' }
      ]
    },
    {
      id: 'act-jardineria',
      titulo: 'Jardinería consciente en maceteros',
      descripcion: 'Sembrar y cuidar una planta para practicar la paciencia y la atención a los detalles.',
      edad: [8, 12], duracion: 45, lugar: 'aire-libre', enfoque: 'naturaleza', acceso: 'gratis',
      color: 'verde', xp: 70,
      materiales: [
        { nombre: 'Macetero', alternativa: 'Un envase de yogur o una caja de leche cortada, con hoyitos abajo.' },
        { nombre: 'Tierra de hojas' },
        { nombre: 'Semillas', alternativa: 'Semillas de porotos, lentejas o de una palta de la cocina.' },
        { nombre: 'Agua' }
      ],
      pasos: [
        { titulo: 'Preparar el macetero', texto: 'Llenen el macetero con tierra hasta un par de dedos antes del borde, sin apretarla demasiado.' },
        { titulo: 'Sembrar', texto: 'Hagan un hoyito con el dedo, pongan dos o tres semillas y cúbranlas con una capa fina de tierra.' },
        { titulo: 'Regar con atención', texto: 'Rieguen despacio, observando cómo el agua se absorbe. Conversen sobre lo que necesita una planta para crecer.' },
        { titulo: 'Crear un diario', texto: 'Elijan un lugar con luz y comiencen un diario: cada día anoten o dibujen qué cambió.' }
      ],
      beneficios: [
        { icono: 'hoja', titulo: 'Conexión con la naturaleza', texto: 'Cuidar un ser vivo acerca a los niños al ciclo natural.' },
        { icono: 'corazon', titulo: 'Paciencia', texto: 'Esperar a que la semilla germine enseña a tolerar la espera.' },
        { icono: 'idea', titulo: 'Observación', texto: 'Registrar los cambios diarios entrena la atención a los detalles.' }
      ]
    },
    {
      id: 'act-cuentacuentos',
      titulo: 'Cuentacuentos con tarjetas',
      descripcion: 'Tarjetas con personajes y lugares para armar historias por turnos.',
      edad: [6, 11], duracion: 35, lugar: 'casa', enfoque: 'lenguaje', acceso: 'gratis',
      color: 'ambar',
      materiales: [
        { nombre: 'Tarjetas imprimibles', alternativa: 'Recorten tarjetas de papel y dibujen personajes, lugares y objetos.' },
        { nombre: 'Dados', alternativa: 'Escriban números en papelitos y sáquenlos de una bolsa.' }
      ],
      pasos: [
        { titulo: 'Preparar las tarjetas', texto: 'Separen las tarjetas en tres montones: personajes, lugares y objetos.' },
        { titulo: 'Sacar el inicio', texto: 'Cada persona saca una tarjeta de cada montón. Con ellas se arma el comienzo de la historia.' },
        { titulo: 'Contar por turnos', texto: 'Lancen el dado: el número indica cuántas frases agrega cada uno antes de pasar el turno.' },
        { titulo: 'Cerrar la historia', texto: 'Cuando se acaben las tarjetas, busquen juntos un final. Pueden escribirla o dibujarla para guardarla.' }
      ],
      beneficios: [
        { icono: 'palabras', titulo: 'Expresión oral', texto: 'Contar por turnos ayuda a ordenar ideas y ampliar el vocabulario.' },
        { icono: 'corazon', titulo: 'Escucha activa', texto: 'Para continuar la historia hay que escuchar con atención al resto.' },
        { icono: 'idea', titulo: 'Flexibilidad', texto: 'Adaptarse a lo que inventan los demás estimula el pensamiento flexible.' }
      ]
    },
    {
      id: 'act-caminata',
      titulo: 'Caminata sensorial 5-4-3-2-1',
      descripcion: 'Técnica de atención plena al aire libre para bajar la sobreestimulación digital y reencontrar la calma.',
      edad: [7, 11], duracion: 15, lugar: 'aire-libre', enfoque: 'emociones', acceso: 'gratis',
      color: 'verde', inicio: true, xp: 40,
      materiales: [
        { nombre: 'Ropa cómoda' },
        { nombre: 'Un lugar para caminar', alternativa: 'Si no pueden salir, háganla junto a una ventana o en el patio.' }
      ],
      pasos: [
        { titulo: 'Cinco cosas que ves', texto: 'Caminen despacio y nombren cinco cosas que vean a su alrededor.' },
        { titulo: 'Cuatro cosas que tocas', texto: 'Busquen cuatro texturas para tocar: una hoja, una pared, una baranda, la propia ropa.' },
        { titulo: 'Tres cosas que escuchas', texto: 'Deténganse un momento y nombren tres sonidos que puedan reconocer.' },
        { titulo: 'Dos olores y un sabor', texto: 'Identifiquen dos olores y un sabor (puede ser un sorbo de agua). Terminen con tres respiraciones lentas.' }
      ],
      beneficios: [
        { icono: 'corazon', titulo: 'Calma', texto: 'Enfocarse en los sentidos ayuda a salir de la sobreestimulación.' },
        { icono: 'hoja', titulo: 'Atención plena', texto: 'Practicar el aquí y ahora entrena la concentración.' },
        { icono: 'movimiento', titulo: 'Movimiento suave', texto: 'Caminar despacio activa el cuerpo sin agitarlo.' }
      ]
    },
    {
      id: 'act-historias',
      titulo: 'Historias cooperativas con cartas',
      descripcion: 'Dinámica en familia para construir historias improvisadas que potencian la empatía y la resolución compartida.',
      edad: [6, 12], duracion: 30, lugar: 'casa', enfoque: 'lenguaje', acceso: 'gratis',
      color: 'morado', inicio: true,
      materiales: [
        { nombre: 'Naipe o tarjetas', alternativa: 'Papelitos con palabras sueltas sacados de una bolsa.' },
        { nombre: 'Papel y lápiz' }
      ],
      pasos: [
        { titulo: 'Elegir un personaje', texto: 'Saquen una carta: su número o figura define al personaje principal (por ejemplo, el rey es un dragón tímido).' },
        { titulo: 'Plantear un problema', texto: 'La siguiente carta trae un problema que el personaje debe resolver.' },
        { titulo: 'Resolver en equipo', texto: 'Por turnos, cada uno propone una idea para ayudar al personaje. Todas las ideas se escuchan.' },
        { titulo: 'Conversar el final', texto: 'Al terminar, pregunten: «¿cómo se habrá sentido el personaje?». Así practican ponerse en el lugar del otro.' }
      ],
      beneficios: [
        { icono: 'corazon', titulo: 'Empatía', texto: 'Pensar en cómo se siente el personaje ayuda a reconocer emociones ajenas.' },
        { icono: 'idea', titulo: 'Resolución compartida', texto: 'Buscar soluciones en equipo fortalece la colaboración.' },
        { icono: 'palabras', titulo: 'Narración', texto: 'Improvisar historias amplía el vocabulario y la expresión.' }
      ]
    },
    {
      id: 'act-plasticina',
      titulo: 'Taller de plasticina emocional',
      descripcion: 'Modelar figuras que representen cómo se sienten y conversar sobre ellas.',
      edad: [8, 12], duracion: 40, lugar: 'casa', enfoque: 'emociones', acceso: 'pago',
      color: 'ambar', xp: 70,
      materiales: [
        { nombre: 'Plasticina', alternativa: 'Masa casera: dos tazas de harina, una de sal y agua de a poco.' },
        { nombre: 'Palitos de helado', alternativa: 'Un tenedor de plástico o una cuchara sirven para dar forma.' }
      ],
      pasos: [
        { titulo: 'Calentar las manos', texto: 'Amasen la plasticina un par de minutos, sintiendo cómo cambia de dura a blanda.' },
        { titulo: 'Modelar una emoción', texto: 'Cada uno modela una figura que muestre cómo se siente hoy. No tiene que parecerse a nada en particular.' },
        { titulo: 'Presentar la figura', texto: 'Por turnos, cuenten qué representa su figura y por qué eligieron esa forma o color.' },
        { titulo: 'Transformarla', texto: 'Si la emoción era incómoda, transformen la figura en algo que les dé calma o alegría.' }
      ],
      beneficios: [
        { icono: 'mano', titulo: 'Motricidad fina', texto: 'Amasar y modelar fortalece las manos y la precisión.' },
        { icono: 'palabras', titulo: 'Expresión emocional', texto: 'Una figura da un punto de partida concreto para hablar de lo que se siente.' },
        { icono: 'corazon', titulo: 'Autorregulación', texto: 'Transformar la figura muestra que las emociones pueden cambiar.' }
      ]
    },
    {
      id: 'act-carrera',
      titulo: 'Carrera de obstáculos en el patio',
      descripcion: 'Un recorrido con desafíos simples para moverse, turnarse y celebrar los logros de cada uno.',
      edad: [7, 12], duracion: 45, lugar: 'aire-libre', enfoque: 'movimiento', acceso: 'gratis',
      color: 'morado', xp: 70,
      materiales: [
        { nombre: 'Botellas o conos', alternativa: 'Zapatos, piedras grandes o mochilas marcan bien el recorrido.' },
        { nombre: 'Cuerda', alternativa: 'Una manguera o una tiza para dibujar líneas en el suelo.' },
        { nombre: 'Reloj o cronómetro', alternativa: 'Contar en voz alta también sirve.' }
      ],
      pasos: [
        { titulo: 'Diseñar el recorrido', texto: 'Dibujen juntos un mapa del recorrido con cuatro o cinco desafíos: zigzag, saltos, equilibrio sobre la cuerda.' },
        { titulo: 'Armarlo en el patio', texto: 'Ubiquen los objetos según el mapa y prueben cada desafío caminando.' },
        { titulo: 'Correr por turnos', texto: 'Cada persona hace el recorrido mientras el resto anima. El tiempo es opcional: lo importante es superarse.' },
        { titulo: 'Celebrar los logros', texto: 'Al final, cada uno cuenta qué desafío le costó más y cómo lo logró.' }
      ],
      beneficios: [
        { icono: 'movimiento', titulo: 'Habilidades motoras', texto: 'Saltar, girar y equilibrarse desarrolla la coordinación global.' },
        { icono: 'corazon', titulo: 'Tolerancia a la frustración', texto: 'Repetir un desafío difícil enseña a perseverar.' },
        { icono: 'palabras', titulo: 'Turnos y reglas', texto: 'Esperar el turno y animar a otros practica la convivencia.' }
      ]
    },
    {
      id: 'act-origami',
      titulo: 'Caja de respiración con origami',
      descripcion: 'Plegar papel con calma para practicar la autorregulación y la motricidad fina.',
      edad: [7, 12], duracion: 45, lugar: 'casa', enfoque: 'emociones', acceso: 'suscripcion',
      color: 'verde', xp: 70,
      materiales: [
        { nombre: 'Papel lustre', alternativa: 'Hojas de cuaderno cortadas en cuadrado o papel de revista.' },
        { nombre: 'Lápices', alternativa: 'Plumones o crayones para decorar la caja.' }
      ],
      pasos: [
        { titulo: 'Respirar antes de empezar', texto: 'Hagan tres respiraciones lentas: inhalar contando hasta cuatro y exhalar contando hasta cuatro.' },
        { titulo: 'Plegar la caja', texto: 'Sigan los pliegues paso a paso, sin apuro. Cada doblez es una respiración tranquila.' },
        { titulo: 'Decorarla', texto: 'Dibujen en la caja cosas que les den calma: un lugar, una persona, un color.' },
        { titulo: 'Llenarla de ideas', texto: 'Escriban en papelitos qué pueden hacer cuando se sienten agobiados y guárdenlos en la caja.' }
      ],
      beneficios: [
        { icono: 'mano', titulo: 'Motricidad fina', texto: 'Plegar con precisión fortalece la coordinación de las manos.' },
        { icono: 'corazon', titulo: 'Autorregulación', texto: 'Asociar cada pliegue a una respiración ayuda a bajar la activación.' },
        { icono: 'idea', titulo: 'Recursos propios', texto: 'La caja queda como una herramienta concreta para momentos difíciles.' }
      ]
    }
  ],

  // Autores reutilizables de los artículos
  autores: {
    morales: { nombre: 'Dr. Vicente Morales', rol: 'Psicólogo infanto-juvenil', iniciales: 'VM' },
    fuentes: { nombre: 'Ps. Camila Fuentes', rol: 'Psicóloga educacional', iniciales: 'CF' },
    soto: { nombre: 'Ps. Andrés Soto', rol: 'Especialista en sueño infantil', iniciales: 'AS' }
  },

  // Artículos: se crean SOLO aquí; articulo.html?id=… los muestra todos.
  // validadoPor: completa la frase «Validado por …»
  // autor: clave de «autores»
  // destacado: artículo principal de Inicio (solo uno)
  // contenido: lista de bloques, en orden. Tipos:
  //   { tipo: 'parrafo', texto: '…' }
  //   { tipo: 'subtitulo', texto: '…' }
  //   { tipo: 'lista', items: ['…', '…'] }
  //   { tipo: 'cita', texto: '…', autor: '…' }   (autor es opcional)
  articulos: [
    {
      id: 'art-grandes-emociones',
      titulo: 'Navegando las grandes emociones en la infancia media',
      descripcion: 'Comprendiendo los cambios emocionales repentinos en niños de 6 a 12 años. Aprende a dar espacio a sus sentimientos sin absorberlos, fomentando la resiliencia a través de la observación tranquila.',
      categoria: 'emociones', lectura: 3, validadoPor: 'psicólogo infantil',
      color: 'morado', autor: 'morales', destacado: true,
      contenido: [
        { tipo: 'parrafo', texto: 'Entre los 6 y los 12 años, niños y niñas viven emociones intensas que todavía no saben nombrar del todo. Un día están felices con un juego y, minutos después, lloran porque algo no resultó como esperaban. No es un retroceso: es parte de cómo el cerebro aprende a regularse.' },
        { tipo: 'subtitulo', texto: 'Acompañar sin absorber' },
        { tipo: 'parrafo', texto: 'Acompañar una emoción grande no significa resolverla de inmediato ni contagiarse de ella. Se trata de quedarse cerca, con calma, para que tu hijo o hija sienta que lo que le pasa se puede sostener.' },
        { tipo: 'lista', items: [
          'Ponle nombre a lo que ves: «parece que estás muy frustrado».',
          'Baja tu tono de voz y tu postura antes de hablar.',
          'Espera a que pase el peak de la emoción para conversar sobre lo ocurrido.',
          'Valida lo que siente, aunque no estés de acuerdo con lo que hizo.'
        ] },
        { tipo: 'cita', texto: 'Un niño que se siente acompañado en su emoción aprende, con el tiempo, a acompañarse a sí mismo.', autor: 'Dr. Vicente Morales' },
        { tipo: 'subtitulo', texto: 'Observar con tranquilidad' },
        { tipo: 'parrafo', texto: 'Llevar un registro sencillo de cuándo aparecen las emociones más fuertes (cansancio, hambre, cambios de rutina) ayuda a anticiparlas. Con esa información, la familia puede preparar el terreno antes de que el desborde llegue.' }
      ]
    },
    {
      id: 'art-equilibrio',
      titulo: 'Equilibrio digital en la infancia',
      descripcion: 'Estrategias prácticas para gestionar el tiempo de pantalla y fomentar el juego imaginativo en casa, sin estrés.',
      categoria: 'equilibrio', lectura: 5, validadoPor: 'psicólogo infantil', color: 'verde', autor: 'fuentes',
      contenido: [
        { tipo: 'parrafo', texto: 'Las pantallas son parte de la vida familiar y no se trata de eliminarlas. El desafío es que convivan con el juego libre, el movimiento y el descanso, sin que una actividad desplace a las demás.' },
        { tipo: 'subtitulo', texto: 'Más que contar minutos' },
        { tipo: 'parrafo', texto: 'El tiempo frente a la pantalla importa, pero también importa qué se ve, con quién y en qué momento del día. Media hora de un video compartido y conversado no es lo mismo que media hora de contenido sin fin antes de dormir.' },
        { tipo: 'lista', items: [
          'Definan juntos momentos sin pantallas, como las comidas o la última hora antes de dormir.',
          'Tengan a mano materiales simples para jugar: papel, lápices, bloques o disfraces.',
          'Usen un aviso amable cinco minutos antes de apagar, en lugar de un corte brusco.',
          'Revisen en familia qué contenidos les hacen bien y cuáles los dejan inquietos.'
        ] },
        { tipo: 'subtitulo', texto: 'El aburrimiento también es valioso' },
        { tipo: 'parrafo', texto: 'Cuando no hay una pantalla disponible, es normal que aparezca el «estoy aburrido». Ese momento incómodo suele ser la antesala de un juego inventado. Resiste la tentación de resolverlo de inmediato.' },
        { tipo: 'cita', texto: 'El objetivo no es la pantalla cero, sino que la pantalla no sea la única opción.' }
      ]
    },
    {
      id: 'art-rabietas',
      titulo: 'Rabietas y regulación emocional',
      descripcion: 'Herramientas respetuosas para acompañar desbordes emocionales sin recurrir a premios ni castigos.',
      categoria: 'emociones', lectura: 4, validadoPor: 'psicólogo infantil', color: 'morado', autor: 'morales',
      contenido: [
        { tipo: 'parrafo', texto: 'Una rabieta no es un desafío a la autoridad: es la señal de que la emoción superó la capacidad de manejarla en ese momento. Premiar el fin del llanto o castigar el desborde puede cortar la conducta, pero no enseña a regularse.' },
        { tipo: 'subtitulo', texto: 'Durante la rabieta' },
        { tipo: 'lista', items: [
          'Asegura que nadie se haga daño y retira objetos peligrosos.',
          'Usa pocas palabras; en pleno desborde, las explicaciones largas no se escuchan.',
          'Ofrece tu presencia: «estoy aquí, te espero».',
          'Respira lento y de forma visible: la calma también se contagia.'
        ] },
        { tipo: 'subtitulo', texto: 'Después, cuando vuelve la calma' },
        { tipo: 'parrafo', texto: 'Ese es el momento para conversar. Pregunta qué sintió, ayúdale a ponerle nombre y busquen juntos qué podría hacer la próxima vez: apretar un cojín, pedir un abrazo o ir a un rincón tranquilo.' },
        { tipo: 'cita', texto: 'Los límites se mantienen; lo que cambia es la forma de sostenerlos.', autor: 'Dr. Vicente Morales' }
      ]
    },
    {
      id: 'art-pantallas',
      titulo: 'Cómo hablar de pantallas sin pelear',
      descripcion: 'Pautas de comunicación asertiva para acordar normas claras y compartidas en el uso de dispositivos.',
      categoria: 'comunicacion', lectura: 3, validadoPor: 'psicólogo infantil', color: 'ambar', autor: 'fuentes',
      contenido: [
        { tipo: 'parrafo', texto: 'Muchas peleas por las pantallas parten igual: un adulto pide apagar y un niño que está en medio de algo importante para él. Cambiar el momento y la forma de la conversación hace una gran diferencia.' },
        { tipo: 'subtitulo', texto: 'Conversar antes, no durante' },
        { tipo: 'parrafo', texto: 'Las reglas se acuerdan en un momento tranquilo, no cuando el juego está en su mejor parte. Pregunta qué le gusta de lo que ve o juega: mostrar interés abre la puerta a negociar.' },
        { tipo: 'lista', items: [
          'Describe lo que observas sin juzgar: «llevas un buen rato con la tablet».',
          'Explica el motivo del límite en una frase corta.',
          'Ofrece alternativas concretas: «¿terminas este nivel y salimos a la plaza?».',
          'Cumple lo acordado también como adulto.'
        ] },
        { tipo: 'cita', texto: 'Cuando los niños participan en crear una regla, es mucho más probable que la respeten.' }
      ]
    },
    {
      id: 'art-rutinas',
      titulo: 'Rutinas nocturnas y desconexión tecnológica',
      descripcion: 'Cómo la luz de las pantallas afecta el descanso infantil y hábitos prácticos para una transición tranquila hacia el sueño.',
      categoria: 'sueno', lectura: 6, validadoPor: 'especialista en sueño', color: 'morado', autor: 'soto',
      contenido: [
        { tipo: 'parrafo', texto: 'Dormir bien es la base de la atención, el ánimo y el aprendizaje. Las pantallas en la noche dificultan el descanso por dos razones: la luz que emiten y la activación que generan sus contenidos.' },
        { tipo: 'subtitulo', texto: 'Una hora de transición' },
        { tipo: 'parrafo', texto: 'Apagar los dispositivos alrededor de una hora antes de dormir le da tiempo al cuerpo para prepararse. Esa hora puede tener su propio ritual, siempre en el mismo orden.' },
        { tipo: 'lista', items: [
          'Baño o lavado de cara y dientes.',
          'Luz tenue en la pieza.',
          'Un cuento, una conversación o un juego tranquilo.',
          'Los dispositivos cargan fuera del dormitorio.'
        ] },
        { tipo: 'subtitulo', texto: 'Constancia antes que perfección' },
        { tipo: 'parrafo', texto: 'Habrá noches en que la rutina no resulte. Lo importante es volver a ella al día siguiente; la repetición es lo que convierte el ritual en una señal de que llegó la hora de descansar.' },
        { tipo: 'cita', texto: 'La rutina nocturna no empieza en la cama, empieza cuando se apaga la última pantalla.', autor: 'Ps. Andrés Soto' }
      ]
    },
    {
      id: 'art-acuerdos',
      titulo: 'Acuerdos digitales colaborativos',
      descripcion: 'Metodologías participativas para que niños de 6 a 12 años se involucren en sus propios límites de uso.',
      categoria: 'limites', lectura: 5, validadoPor: 'psicólogo infantil', color: 'ambar', autor: 'fuentes',
      contenido: [
        { tipo: 'parrafo', texto: 'Un acuerdo digital es una lista breve de reglas que la familia crea en conjunto y deja a la vista. A diferencia de una prohibición impuesta, invita a niños y niñas a pensar en su propio uso.' },
        { tipo: 'subtitulo', texto: 'Cómo armarlo en familia' },
        { tipo: 'lista', items: [
          'Elijan un momento tranquilo y con tiempo para conversar.',
          'Pregunten qué les gusta de las pantallas y qué les molesta.',
          'Escriban pocas reglas, en positivo: «usamos la tablet en el living».',
          'Acuerden qué pasa si no se cumple, sin castigos desproporcionados.',
          'Firmen el acuerdo y péguenlo en un lugar visible.'
        ] },
        { tipo: 'subtitulo', texto: 'Revisarlo cada cierto tiempo' },
        { tipo: 'parrafo', texto: 'Las necesidades cambian con la edad y con el calendario escolar. Revisar el acuerdo cada uno o dos meses permite ajustarlo y reconocer los avances.' },
        { tipo: 'cita', texto: 'Un límite que se entiende es un límite que se puede sostener.' }
      ]
    },
    {
      id: 'art-juego-libre',
      titulo: 'Juego no estructurado frente a estímulos digitales',
      descripcion: 'El valor del aburrimiento creativo y cómo propiciar espacios sin pantallas para el desarrollo cognitivo autónomo.',
      categoria: 'equilibrio', lectura: 7, validadoPor: 'psicólogo infantil', color: 'verde', autor: 'morales',
      contenido: [
        { tipo: 'parrafo', texto: 'El juego no estructurado es el que inventan los propios niños, sin reglas impuestas por un adulto ni por una aplicación. En él practican la creatividad, la negociación y la resolución de problemas.' },
        { tipo: 'subtitulo', texto: 'Por qué importa' },
        { tipo: 'parrafo', texto: 'Los estímulos digitales suelen ofrecer recompensas rápidas y caminos ya definidos. El juego libre, en cambio, obliga a decidir qué hacer, con qué y cómo, lo que fortalece la autonomía y la tolerancia a la frustración.' },
        { tipo: 'lista', items: [
          'Cajas de cartón, telas y cojines para construir refugios.',
          'Materiales de arte sin una instrucción fija.',
          'Tiempo al aire libre, aunque sea en el patio o la plaza más cercana.',
          'Espacios donde se pueda desordenar sin retos inmediatos.'
        ] },
        { tipo: 'cita', texto: 'Cuando un niño dice «no tengo nada que hacer», está a punto de inventar algo.', autor: 'Dr. Vicente Morales' }
      ]
    },
    {
      id: 'art-frustracion',
      titulo: 'Cómo conversar cuando aparece la frustración',
      descripcion: 'Herramientas para acompañar desbordes emocionales sin recurrir a las pantallas.',
      categoria: 'emociones', lectura: 5, validadoPor: 'psicólogo infantil', color: 'morado', autor: 'fuentes',
      contenido: [
        { tipo: 'parrafo', texto: 'Frente a un niño frustrado, la pantalla suele ser una salida rápida: lo calma en minutos. Pero si se vuelve la única herramienta, se pierde la oportunidad de que aprenda a atravesar la frustración.' },
        { tipo: 'subtitulo', texto: 'Tres pasos para conversar' },
        { tipo: 'lista', items: [
          'Reconocer: «esto te está costando mucho».',
          'Preguntar: «¿qué parte es la más difícil?».',
          'Proponer: «¿lo intentamos de otra forma o hacemos una pausa?».'
        ] },
        { tipo: 'parrafo', texto: 'No siempre habrá una solución inmediata, y está bien. Lo importante es que tu hijo o hija sepa que puede sentirse frustrado y seguir intentándolo con tu apoyo.' },
        { tipo: 'cita', texto: 'La frustración bien acompañada se transforma en perseverancia.' }
      ]
    }
  ]
};
