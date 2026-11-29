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
  // video: ID de YouTube (opcional); sin él, la actividad no muestra el espacio del video
  // imagen: (opcional) ruta a imagenes-actividades/<id>.webp, 1200×600 (2:1), máximo 300 KB, con su alt.
  //   Se ve en las cards y en la ficha PDF; sin ella, la card muestra el marcador ilustrado.
  // materiales: [{ nombre, alternativa }]; alternativa es la opción casera (opcional)
  // pasos: [{ titulo, texto }] para la checklist de la guía
  // beneficios: [{ icono, titulo, texto }]; icono: mano, idea, corazon, movimiento, palabras u hoja
  actividades: [
    {
      id: 'act-tesoro',
      imagen: 'imagenes-actividades/act-tesoro.webp',
      alt: 'Los tres personajes de Guikidd se asoman detrás de un sillón morado, junto a un puf, una caja y una planta.',
      titulo: 'Búsqueda del tesoro en casa',
      descripcion: 'Exploración de texturas con un mapa de pistas para reforzar la atención sostenida y el trabajo en equipo.',
      edad: [7, 10], duracion: 30, lugar: 'casa', enfoque: 'creatividad', acceso: 'gratis',
      color: 'verde', xp: 60,
      video: 'XV8-CXDR8mU',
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
      imagen: 'imagenes-actividades/act-circuito.webp',
      alt: 'Los personajes recorren un circuito con cojines de colores, una línea en el suelo y una silla para pasar por debajo.',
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
      imagen: 'imagenes-actividades/act-frasco.webp',
      alt: 'Un frasco con agua morada y escarcha, junto a los tres personajes de Guikidd.',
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
      imagen: 'imagenes-actividades/act-sombras.webp',
      alt: 'Una linterna proyecta la sombra de un gato sobre una sábana colgada, mientras los personajes miran.',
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
      imagen: 'imagenes-actividades/act-jardineria.webp',
      alt: 'Una regadera riega un brote en un macetero bajo el sol, junto a los personajes con los ojos felices.',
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
      imagen: 'imagenes-actividades/act-cuentacuentos.webp',
      alt: 'Los personajes junto a tres tarjetas con una corona, una casa y una llave, y un dado.',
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
      imagen: 'imagenes-actividades/act-caminata.webp',
      alt: 'Los personajes caminan por un sendero entre árboles, bajo íconos de los cinco sentidos.',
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
      imagen: 'imagenes-actividades/act-historias.webp',
      alt: 'Una carta con un dinosaurio verde y los personajes conversando, con globos de una ampolleta, un corazón y una estrella.',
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
      imagen: 'imagenes-actividades/act-plasticina.webp',
      alt: 'Figuras de plasticina sonrientes, una bola, un espiral y una flor, junto a los personajes felices.',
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
      imagen: 'imagenes-actividades/act-carrera.webp',
      alt: 'Los personajes corren entre conos naranjos y una cuerda sobre el pasto, con un cronómetro en el cielo.',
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
      imagen: 'imagenes-actividades/act-origami.webp',
      alt: 'Una caja de origami morada con papelitos, junto a figuras plegadas y los personajes.',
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
    munzer: { nombre: 'Dra. Tiffany Munzer', rol: 'Pediatra del desarrollo y comportamiento (Academia Americana de Pediatría)', iniciales: 'TM' },
    minifamily: { nombre: 'MINI Family', rol: '', iniciales: 'MF' },
    damour: { nombre: 'Dra. Lisa Damour', rol: 'Psicóloga y escritora (portal de crianza de UNICEF)', iniciales: 'LD' },
    huencheslao: { nombre: 'Sebastián Huencheslao', rol: 'Psicólogo de Fonoinfancia (Chile Crece Contigo)', iniciales: 'SH' },
    pucv: { nombre: 'Pontificia Universidad Católica de Valparaíso (PUCV)', rol: 'Investigación liderada por Jacqueline Páez Herrera, con Juan Hurtado, grupo eFiDac de la Escuela de Educación Física', iniciales: 'PUCV' },
    aap: { nombre: 'Academia Americana de Pediatría (AAP)', rol: '', iniciales: 'AAP' }
  },

  // Artículos: se crean SOLO aquí; articulo.html?id=… los muestra todos.
  // categorias: lista de claves de «categorias»; el artículo aparece en el filtro de cada una
  // validadoPor: (opcional) completa la frase «Validado por …»; sin él no se muestra ese sello
  // autor: clave de «autores» (rol puede venir vacío)
  // imagen: (opcional) ruta a imagenes-articulos/<id>.webp, 1200×600 (2:1), máximo 300 KB
  // alt: descripción breve de lo que muestra la imagen (obligatorio si hay imagen)
  // destacado: artículo principal de Inicio (solo uno)
  // contenido: lista de bloques, en orden. Tipos:
  //   { tipo: 'parrafo', texto: '…' }
  //   { tipo: 'subtitulo', texto: '…' }
  //   { tipo: 'lista', items: ['…', { resaltado: '…', texto: '…' }] }   (resaltado va en negrita, seguido de «:»)
  //   { tipo: 'cita', texto: '…', autor: '…' }   (autor es opcional)
  //   { tipo: 'destacado', titulo: '…', texto: '…' }   (recuadro, por ejemplo con datos de contacto)
  // fuentes: (opcional) [{ titulo, organizacion, url }], se muestran en «Para saber más»
  articulos: [
    {
      id: 'art-equilibrio',
      titulo: 'Equilibrio digital: señales de alerta y reglas que sí funcionan',
      descripcion: 'Cómo saber si las pantallas están desplazando el sueño, el juego o la familia, y qué acuerdos ayudan a recuperar el equilibrio.',
      categorias: ['equilibrio'], lectura: 3, color: 'verde', autor: 'minifamily',
      imagen: 'imagenes-articulos/art-equilibrio.webp',
      alt: 'Ilustración de una familia acostada en la cama bajo una frazada azul: dos adultos y dos niños se abrazan y ríen junto a un perro blanco.',
      contenido: [
        { tipo: 'parrafo', texto: 'El equilibrio digital no significa eliminar las pantallas. Significa que la tecnología no ocupe el lugar del sueño, el movimiento, los amigos y el juego creativo. Por eso, además de cuánto tiempo, conviene preguntarse para qué la usa tu hijo, en qué momento del día y qué deja de hacer por estar frente a ella.' },
        { tipo: 'subtitulo', texto: 'Preguntas para revisar en casa' },
        { tipo: 'lista', items: [
          '¿Duerme bien?',
          '¿Tiene tiempo para jugar de forma activa?',
          '¿Se junta con amigos en persona?',
          '¿Puede dejar la pantalla cuando se lo piden?',
          '¿Sigue disfrutando actividades sin pantallas?'
        ] },
        { tipo: 'subtitulo', texto: 'Señales de desequilibrio' },
        { tipo: 'lista', items: [
          'Le cuesta dormir o usa el teléfono a escondidas después de acostarse.',
          'Se enoja, llora o queda de mal humor por mucho rato al apagar la pantalla.',
          'Pierde interés por dibujar, jugar afuera o los juegos de mesa.',
          'Baja su concentración o su rendimiento en el colegio.'
        ] },
        { tipo: 'parrafo', texto: 'Una señal aislada no es motivo de alarma. Lo importante es si se repite durante varias semanas.' },
        { tipo: 'subtitulo', texto: 'Acuerdos familiares que ayudan' },
        { tipo: 'parrafo', texto: 'Las reglas funcionan mejor cuando son simples, se explican y valen para toda la familia, adultos incluidos.' },
        { tipo: 'lista', items: [
          'Sin pantallas en las comidas.',
          'Dormitorio sin pantallas: el cargador se queda en el living.',
          'Pantallas apagadas una hora antes de dormir.',
          'Un día a la semana sin pantallas, con un panorama alternativo.'
        ] },
        { tipo: 'subtitulo', texto: 'Si hay rabieta al apagar' },
        { tipo: 'parrafo', texto: 'Es una reacción esperable. Avisa cinco minutos antes, mantén la calma, cumple lo acordado y sé constante: con el tiempo, las reacciones suelen disminuir. Las aplicaciones de control parental pueden ayudar, pero funcionan mejor como apoyo a la conversación que como única estrategia.' },
        { tipo: 'parrafo', texto: 'Lo que más ayuda es tener alternativas atractivas: un niño con algo entretenido que hacer necesita menos la pantalla.' }
      ],
      fuentes: [
        { titulo: '¿Cuándo es demasiado tiempo de pantalla para los niños?', organizacion: 'Blog de MINI Family, 17 de junio de 2026', url: 'https://minifamily.eu/es/blogs/explorar/balance-de-tecnologia-born' }
      ]
    },
    {
      id: 'art-rutinas',
      titulo: '12 acuerdos para una rutina digital sana en familia',
      descripcion: 'Momentos sin pantallas, conversaciones frecuentes y señales de alerta: doce ideas para ordenar la tecnología en la rutina familiar.',
      categorias: ['sueno'], lectura: 4, color: 'morado', autor: 'aap',
      imagen: 'imagenes-articulos/art-rutinas.webp',
      alt: 'Ilustración de una mujer que usa un computador en el living mientras un niño la abraza por la espalda desde el sillón.',
      contenido: [
        { tipo: 'parrafo', texto: 'La tecnología es parte del día a día de cualquier familia. La clave está en que tenga su lugar dentro de la rutina, sin quitarle espacio al descanso, la comida o el tiempo juntos. Estas son doce ideas de la Academia Americana de Pediatría, ordenadas para llevarlas a la práctica.' },
        { tipo: 'subtitulo', texto: 'Ordenar la rutina' },
        { tipo: 'lista', items: [
          { resaltado: 'Hagan un plan familiar', texto: 'acuerden juntos las reglas y planifiquen actividades sin pantallas que quieran repetir.' },
          { resaltado: 'Definan momentos sin pantallas', texto: 'las comidas y la hora de dormir son los primeros candidatos. A los niños les ayudan las rutinas predecibles y los temporizadores para saber cuándo termina el tiempo.' },
          { resaltado: 'Den el ejemplo', texto: 'revisen sus propios hábitos. Si usan el celular frente a sus hijos, cuéntenles para qué.' },
          { resaltado: 'Elijan bien el contenido', texto: 'busquen programas y juegos de calidad para disfrutar en familia, y enseñen a reconocer cuándo algo no vale la pena.' }
        ] },
        { tipo: 'subtitulo', texto: 'Conversar en el camino' },
        { tipo: 'lista', items: [
          { resaltado: 'Hablen seguido de lo que hacen en internet', texto: 'lo entretenido que descubrieron y también lo difícil.' },
          { resaltado: 'Pregunten por las redes sociales desde temprano', texto: 'no hace falta ser experto, basta con preguntar cómo se sienten al usarlas.' },
          { resaltado: 'Estén disponibles', texto: 'que sepan que pueden contarles un problema en línea, aunque sientan vergüenza.' },
          { resaltado: 'Distingan lo real de lo editado', texto: 'ayúdenles a reconocer la publicidad y a los influencers que solo buscan atención.' },
          { resaltado: 'Conecten pantallas y emociones', texto: 'lo que vemos en línea cambia cómo nos sentimos, a niños y adultos.' }
        ] },
        { tipo: 'subtitulo', texto: 'Cuidar y estar atentos' },
        { tipo: 'lista', items: [
          { resaltado: 'Revisen la configuración', texto: 'al abrir una cuenta o un juego nuevo, activen la privacidad más segura y acuerden con quién puede chatear y si puede comprar.' },
          { resaltado: 'Atentos a las señales de alerta', texto: 'discusiones constantes por los dispositivos, desinterés por otras actividades o pantallas que interfieren con el juego, la comida o el sueño.' },
          { resaltado: 'Piensen bien el primer celular', texto: 'no hay una edad única. Consideren su madurez y cómo ha usado los dispositivos hasta ahora.' }
        ] },
        { tipo: 'subtitulo', texto: 'Para cuidar el sueño' },
        { tipo: 'parrafo', texto: 'De todas estas ideas, dos protegen directamente el descanso: dejar la hora de dormir como un momento sin pantallas y estar atentos si los dispositivos empiezan a quitarle horas de sueño.' }
      ],
      fuentes: [
        { titulo: 'Los niños y la tecnología: 12 consejos para padres en la era digital', organizacion: 'HealthyChildren.org, Academia Americana de Pediatría, actualizado el 13 de febrero de 2024', url: 'https://www.healthychildren.org/Spanish/family-life/Media/Paginas/Tips-for-Parents-Digital-Age.aspx' }
      ]
    },
    {
      id: 'art-mas-que-contar-minutos',
      titulo: 'Más que contar minutos: cómo acompañar a tus hijos en el mundo digital',
      descripcion: 'La Academia Americana de Pediatría propone dejar de mirar solo el reloj y fijarse en la calidad, el contexto y la conversación en familia.',
      categorias: ['equilibrio', 'sueno'], lectura: 4, color: 'verde', autor: 'munzer', destacado: true,
      imagen: 'imagenes-articulos/art-mas-que-contar-minutos.webp',
      alt: 'Ilustración de dos hombres que miran un libro ilustrado junto a un bebé, en un living con juguetes.',
      contenido: [
        { tipo: 'parrafo', texto: 'Durante años, la pregunta fue cuántas horas de pantalla son demasiadas. La Academia Americana de Pediatría (AAP) actualizó su mirada en 2026: el tiempo sigue importando, pero también importa qué ven nuestros hijos, en qué momento del día y si estamos con ellos.' },
        { tipo: 'subtitulo', texto: 'Las pantallas no son neutras' },
        { tipo: 'parrafo', texto: 'Muchas aplicaciones y plataformas están diseñadas para que sigamos mirando. La reproducción automática, el contenido que nunca se acaba y las recompensas por entrar cada día compiten directamente con el sueño, el juego y el tiempo en familia. Algunas incluso premian a los niños solo por iniciar sesión.' },
        { tipo: 'subtitulo', texto: 'Qué puede pasar entre los 6 y los 12 años' },
        { tipo: 'parrafo', texto: 'Según la AAP, el uso excesivo en la edad escolar se asocia con:' },
        { tipo: 'lista', items: [
          'Problemas para dormir y menor rendimiento escolar.',
          'Más dificultad para mantener la atención.',
          'Menos actividad física y menos tiempo con amigos y familia.',
          'Mayor riesgo de aumento de peso.'
        ] },
        { tipo: 'subtitulo', texto: 'No es solo tarea de la familia' },
        { tipo: 'parrafo', texto: 'La AAP reconoce que muchas familias tienen jornadas largas y pocos espacios seguros para jugar. Por eso plantea que proteger a los niños es una responsabilidad compartida entre familias, escuelas, profesionales de la salud, empresas tecnológicas y quienes hacen las leyes. Si te cuesta poner límites, no estás fallando: el entorno está diseñado para que cueste.' },
        { tipo: 'subtitulo', texto: 'Ideas para empezar en casa' },
        { tipo: 'lista', items: [
          { resaltado: 'Arma un plan familiar de pantallas', texto: 'acuerden juntos cuándo, dónde y para qué se usan.' },
          { resaltado: 'Vean y jueguen juntos', texto: 'es la mejor forma de saber qué consumen. Una tablet familiar compartida funciona mejor que una personal.' },
          { resaltado: 'Elijan contenido de calidad', texto: 'historias que enseñen a convivir, refuercen lo que aprenden en el colegio o inviten a jugar.' },
          { resaltado: 'Conversen seguido', texto: 'ayúdales a reconocer la publicidad y a cuidar sus datos personales.' },
          { resaltado: 'Da el ejemplo', texto: 'deja el teléfono durante las comidas y antes de dormir.' },
          { resaltado: 'Reserva espacios sin pantallas', texto: 'el dormitorio y la mesa son un buen punto de partida, sobre todo la hora antes de acostarse.' }
        ] },
        { tipo: 'parrafo', texto: 'La tecnología llegó para quedarse. Con conversación y acuerdos claros, puede sumar al bienestar de tus hijos en vez de restarle.' }
      ],
      fuentes: [
        { titulo: 'Cómo ayudar a los niños a crecer en un mundo digital: explicación de la política de la AAP', organizacion: 'HealthyChildren.org, Academia Americana de Pediatría, 20 de enero de 2026', url: 'https://www.healthychildren.org/Spanish/family-life/Media/Paginas/helping-kids-thrive-in-a-digital-world-AAP-policy-explained.aspx' }
      ]
    },
    {
      id: 'art-pantallas-y-bienestar',
      titulo: 'Pantallas y bienestar: tres formas de ayudar a tu hijo a encontrar el equilibrio',
      descripcion: 'Conversar con curiosidad, cuidar las otras actividades y dar el ejemplo ayuda más que prohibir.',
      categorias: ['emociones'], lectura: 3, color: 'morado', autor: 'damour',
      imagen: 'imagenes-articulos/art-pantallas-y-bienestar.webp',
      alt: 'Ilustración de una familia en la cocina: dos adultos y dos niños preparan juntos una comida en el mesón.',
      contenido: [
        { tipo: 'parrafo', texto: 'Las redes sociales y los videojuegos están hechos para captar la atención, y a los niños y jóvenes les cuesta mucho dejarlos. La psicóloga Lisa Damour propone tres caminos para ayudarles a lograr una relación más sana con las pantallas. Aunque los plantea pensando en adolescentes, sirven también para empezar a construir ese equilibrio desde la edad escolar.' },
        { tipo: 'subtitulo', texto: '1. Pregunta con curiosidad, no con juicio' },
        { tipo: 'parrafo', texto: 'En vez de partir con un reto, pregúntale qué le gusta y qué no le gusta de lo que hace en sus dispositivos, y cómo se siente después de cada actividad. Hay usos que le hacen bien, como aprender con videos o mantener contacto con amigos. Esa conversación genera confianza y hace más fácil acordar límites juntos.' },
        { tipo: 'subtitulo', texto: '2. Que la pantalla no ocupe el lugar de lo demás' },
        { tipo: 'parrafo', texto: 'Más que pelear contra la pantalla, conviene impulsar lo que le hace bien: el estudio, los encuentros en persona, ayudar en casa y moverse. Los niños que tienen espacio para esas actividades suelen tener una relación más equilibrada con la tecnología.' },
        { tipo: 'subtitulo', texto: '3. Da el ejemplo' },
        { tipo: 'parrafo', texto: 'Los hijos observan lo que hacemos casi tanto como escuchan lo que decimos. Si nuestros hábitos son sanos, será más fácil que acepten las normas. Una buena medida para toda la familia: dejar los dispositivos fuera del dormitorio en la noche, porque dormir bien es clave para la salud física y emocional.' },
        { tipo: 'parrafo', texto: 'Cuando las reglas valen para todos, los niños las viven como una forma de cuidado compartido y no como un castigo.' }
      ],
      fuentes: [
        { titulo: 'Cómo controlar el tiempo frente a las pantallas', organizacion: 'UNICEF, portal de crianza, sección Salud mental', url: 'https://www.unicef.org/parenting/es/salud-mental/como-controlar-tiempo-frente-pantallas' }
      ]
    },
    {
      id: 'art-la-mirada-que-la-pantalla-no-reemplaza',
      titulo: 'La mirada que la pantalla no reemplaza',
      descripcion: 'Los niños aprenden a regularse cuando un adulto los acompaña. Por qué el vínculo humano es la base de un uso sano de las pantallas.',
      categorias: ['emociones'], lectura: 3, color: 'morado', autor: 'huencheslao',
      imagen: 'imagenes-articulos/art-la-mirada-que-la-pantalla-no-reemplaza.webp',
      alt: 'Ilustración de una mujer y una niña que juntan sus narices con los ojos cerrados, mientras un niño dibuja a su lado en la mesa.',
      contenido: [
        { tipo: 'parrafo', texto: 'Para crecer seguros, los niños necesitan adultos que los miren, los cuiden y respondan a lo que sienten. Esa mirada les ayuda a entender el mundo y a reconocerse a sí mismos. Una pantalla, en cambio, solo devuelve lo que tiene enfrente: no conversa, no consuela y no se da cuenta de cómo está el niño.' },
        { tipo: 'subtitulo', texto: 'El vínculo va primero' },
        { tipo: 'parrafo', texto: 'UNICEF destaca que las interacciones sensibles con adultos disponibles favorecen el desarrollo emocional, social y cognitivo. Cuando la pantalla reemplaza ese vínculo, el niño pierde la oportunidad de aprender a calmarse y a regularse con la ayuda de otro.' },
        { tipo: 'subtitulo', texto: 'Normas claras y coherentes' },
        { tipo: 'parrafo', texto: 'El acceso a la tecnología no debería manejarse con reglas que cambian según el día. Cuando los adultos son constantes, los niños aprenden de a poco a tolerar los límites, y eso también es parte de su desarrollo emocional.' },
        { tipo: 'subtitulo', texto: 'En la edad escolar: acompañar y conversar' },
        { tipo: 'parrafo', texto: 'Al entrar al colegio, la tecnología abre nuevas posibilidades para comunicarse, aprender y entretenerse. Es el momento de conversar sobre:' },
        { tipo: 'lista', items: [
          'Por qué cuidar la información personal en internet.',
          'Quién es una persona confiable y quién no.',
          'Cómo distinguir lo real de lo inventado.',
          'Dónde buscar información confiable.'
        ] },
        { tipo: 'subtitulo', texto: 'Equilibrio entre la vida en línea y fuera de ella' },
        { tipo: 'parrafo', texto: 'No existe una cantidad de pantalla perfecta para todos. Es natural que el uso aumente con la edad, pero no debería impedir que tu hijo aprenda, converse y se divierta de otras maneras.' },
        { tipo: 'destacado', titulo: '¿Necesitas orientación?', texto: 'Fonoinfancia ofrece apoyo psicológico gratuito a familias y cuidadores, de lunes a viernes de 09:30 a 19:00, al 800 200 818 o por chat en fonoinfancia.cl.' }
      ],
      fuentes: [
        { titulo: 'Niñez y uso de pantallas, rol de la familia: acompañar, normas y corresponsabilidad', organizacion: 'Chile Crece Contigo, Ministerio de Desarrollo Social y Familia', url: 'https://www.crececontigo.gob.cl/columna/ninez-y-uso-de-pantallas-rol-de-la-familia-acompanar-normas-y-corresponsabilidad/' }
      ]
    },
    {
      id: 'art-menos-pantalla-mas-movimiento',
      titulo: 'Menos pantalla, más movimiento: lo que reveló un estudio en niños chilenos',
      descripcion: 'Un estudio de la PUCV en 206 niños de 8 a 10 años encontró que, a más tiempo de pantalla, menor desarrollo motor.',
      categorias: ['limites'], lectura: 3, color: 'ambar', autor: 'pucv',
      imagen: 'imagenes-articulos/art-menos-pantalla-mas-movimiento.webp',
      alt: 'Ilustración de una niña que aprende a andar en bicicleta con rueditas en un parque, acompañada por dos adultos.',
      contenido: [
        { tipo: 'parrafo', texto: 'Correr, saltar, lanzar y atrapar parecen juegos simples, pero son la base del desarrollo motor. Y ese desarrollo está ligado al aprendizaje, a la forma de relacionarse con otros y a las emociones. Un equipo de la Pontificia Universidad Católica de Valparaíso estudió cómo influyen las pantallas en estas habilidades.' },
        { tipo: 'subtitulo', texto: 'Lo que encontraron' },
        { tipo: 'lista', items: [
          'Evaluaron a 206 niños y niñas de 3.° y 4.° básico.',
          'El 52% quedó en niveles muy deficientes, deficientes o promedio bajo en locomoción y control de objetos. Ninguno alcanzó los niveles superiores.',
          'Quienes pasaban más tiempo frente al televisor, el computador y las consolas tenían menor desarrollo motor.',
          'El uso de pantallas aumentaba aún más los fines de semana.',
          'Las niñas mostraron mejor desarrollo motor, lo que los investigadores asocian a que pasaban menos tiempo sentadas frente a consolas y computadores.'
        ] },
        { tipo: 'subtitulo', texto: 'Poner límites sin pelear' },
        { tipo: 'parrafo', texto: 'Estos resultados no buscan asustar, sino dar una razón concreta para cuidar el equilibrio. Un límite funciona mejor cuando no se vive como castigo, sino como un cambio por algo que también entretiene:' },
        { tipo: 'lista', items: [
          { resaltado: 'Cambia en vez de quitar', texto: 'en lugar de “se acabó la tablet”, propone “vamos a jugar a la pelota antes de comer”.' },
          { resaltado: 'Explica el porqué', texto: 'cuéntale que moverse le ayuda a crecer fuerte, a concentrarse y a aprender.' },
          { resaltado: 'Cuida los fines de semana', texto: 'es cuando más aumenta el uso. Planifica un panorama activo, aunque sea corto.' },
          { resaltado: 'Juega con tu hijo', texto: 'lanzar una pelota, saltar la cuerda o hacer una carrera en el patio estimula justamente las habilidades que evalúa el estudio.' }
        ] },
        { tipo: 'parrafo', texto: 'Los investigadores llaman a promover el equilibrio entre pantallas y actividad física, y a crear recomendaciones propias para Chile, ya que la realidad de las familias del país es distinta a la de otros lugares.' }
      ],
      fuentes: [
        { titulo: 'Académicos advierten sobre impacto del uso reiterado de pantallas en el desarrollo motor de niños', organizacion: 'Pontificia Universidad Católica de Valparaíso. Estudio: “Relación entre el uso de pantallas y el desarrollo motor de niños y niñas de 8 a 10 años de edad”', url: 'https://www.pucv.cl/pucv/noticias/destacadas/academicos-advierten-sobre-impacto-del-uso-reiterado-de-pantallas-en-el' },
        { titulo: 'Reproducción de la nota en Radio Nuevo Mundo', organizacion: 'Radio Nuevo Mundo, septiembre de 2025', url: 'https://radionuevomundo.cl/2025/09/academicos-advierten-el-impacto-negativo-que-tiene-en-el-desarrollo-motor-de-los-ninos-el-uso-reiterado-de-pantallas/' }
      ]
    },
    {
      id: 'art-hablar-escuchar-y-ponerse-en-el-lugar-del-otro',
      titulo: 'Hablar, escuchar y ponerse en el lugar del otro: la comunicación se aprende en casa',
      descripcion: 'Tus hijos aprenden a comunicarse mirándote. Ideas prácticas para nombrar emociones, escuchar de verdad y enseñar empatía.',
      categorias: ['comunicacion'], lectura: 4, color: 'ambar', autor: 'aap',
      imagen: 'imagenes-articulos/art-hablar-escuchar-y-ponerse-en-el-lugar-del-otro.webp',
      alt: 'Ilustración de una mujer sentada en un sillón azul que conversa con dos niños sonrientes.',
      contenido: [
        { tipo: 'parrafo', texto: 'Todo lo que decimos y hacemos enseña a nuestros hijos cómo comunicarse, con palabras y también con gestos. Por eso, la mejor escuela de comunicación es la casa.' },
        { tipo: 'subtitulo', texto: 'Ponerle palabras a lo que sienten' },
        { tipo: 'parrafo', texto: 'A veces los niños no saben cómo nombrar lo que sienten. Ahí podemos ayudarles, eligiendo bien las palabras. Es importante que sepan que la frustración y el enojo son emociones normales.' },
        { tipo: 'lista', items: [
          { resaltado: 'Habla en primera persona', texto: '“Necesito más silencio mientras trabajo” invita a conversar; “Eres muy ruidoso” lo culpa.' },
          { resaltado: 'Corrige la conducta, no a la persona', texto: 'las instrucciones claras y concretas funcionan mejor.' },
          { resaltado: 'Pide perdón de forma completa', texto: 'cuando te equivoques, explica qué pasó y por qué te disculpas.' }
        ] },
        { tipo: 'subtitulo', texto: 'El cuerpo también habla' },
        { tipo: 'parrafo', texto: 'Algunos niños necesitan que les expliquemos los gestos: cruzar los brazos, poner los ojos en blanco o dar un portazo también dicen algo. Cuida tu propio lenguaje corporal, porque es su ejemplo para manejar las emociones intensas con calma.' },
        { tipo: 'subtitulo', texto: 'Escuchar para entender, no para responder' },
        { tipo: 'parrafo', texto: 'Los adultos solemos hablar más de lo que escuchamos. La escucha activa busca comprender qué siente, piensa o le preocupa a tu hijo, antes de responder. Un recurso útil es resumir lo que dijo y nombrar su emoción: “Parece que eso te dio bastante miedo”.' },
        { tipo: 'lista', items: [
          'Apaga el celular o pausa la tele cuando te hable.',
          'Siéntate a su altura y mantenlo a la vista.',
          'Busca un momento fijo para conversar, como la once o la hora de dormir.',
          'Después de dar una instrucción, pídele que la repita para confirmar que la entendió.'
        ] },
        { tipo: 'subtitulo', texto: 'Enseñar empatía' },
        { tipo: 'parrafo', texto: 'Para aprender a ponerse en el lugar del otro, primero tu hijo necesita sentirse comprendido. Valida lo que siente (“está bien estar triste”) y luego ayúdale a mirar la situación desde otro punto de vista: ¿cómo se habrá sentido su compañero? Los cuentos y el juego son grandes aliados: conversen sobre por qué un personaje está enojado o triste.' },
        { tipo: 'parrafo', texto: 'Los niños que se comunican bien hacen amigos con más facilidad, se relacionan mejor con sus profesores y enfrentan mejor los momentos difíciles.' }
      ],
      fuentes: [
        { titulo: 'Las destrezas de comunicación comienzan en casa', organizacion: 'HealthyChildren.org, Academia Americana de Pediatría, 1 de agosto de 2025 (adaptado de HealthyChildren Magazine, invierno de 2022)', url: 'https://www.healthychildren.org/Spanish/family-life/family-dynamics/communication-discipline/Paginas/Components-of-Good-Communication.aspx' }
      ]
    }
  ]
};
