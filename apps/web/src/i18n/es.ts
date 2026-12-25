import type { Dictionary } from './en.ts';

export const es: Dictionary = {
  'app.title': 'Categorical TypeScript',

  'nav.dashboard': 'Inicio',
  'nav.curriculum': 'Plan de estudios',
  'nav.workbench': 'Mesa de trabajo',
  'nav.excel': 'Traducción a Excel',
  'nav.glossary': 'Glosario',
  'nav.sources': 'Fuentes',
  'nav.settings': 'Ajustes',
  'nav.menu': 'Menú',
  'nav.close': 'Cerrar menú',
  'nav.language': 'Idioma',
  'nav.theme': 'Tema',
  'nav.theme.system': 'Sistema',
  'nav.theme.dark': 'Oscuro',
  'nav.theme.light': 'Claro',

  'status.ROADMAP': 'Previsto',
  'status.LOCKED': 'Bloqueado',
  'status.AVAILABLE': 'Disponible',
  'status.IN_PROGRESS': 'En curso',
  'status.REVIEW_REQUIRED': 'Revisión pendiente',
  'status.PASSED': 'Aprobado',

  'dash.subtitle': 'Del lenguaje natural al código ejecutable mediante la teoría de categorías',
  'dash.lead':
    'Vas a convertir reglas de negocio escritas en código con tipos y pruebas. La teoría de categorías es tu herramienta de diseño. Avanza lección a lección.',
  'dash.idea': 'La idea del curso',
  'dash.progress': 'Módulos aprobados',
  'dash.progressValue': '{passed} de {total}',
  'path.phase': '{title}: {passed} de {total} módulos aprobados',
  'path.identity': 'Estás en el inicio. En este curso eso es la flecha identidad: no cambia nada, y cada camino puede empezar con ella.',
  'path.partial': 'Tu camino ya empezó. Módulos que faltan para que la fase {phase} sea tu primera flecha completa: {left}.',
  'path.one': 'Tu camino ya es una flecha: `{path}`.',
  'path.composite': 'Tu camino es ahora `{path}`. Léelo de derecha a izquierda: {first} fue la primera y {last} fue la última.',
  'path.all': 'Compusiste las ocho fases en una sola flecha: `{path}`.',
  'notFound.page': 'Esa página no existe',
  'notFound.module': 'Ese módulo no existe',
  'notFound.lesson': 'Esa lección no existe',
  'notFound.capstone': 'Ese proyecto final no existe',
  'notFound.body': 'Revisa la dirección o elige una lección en el plan de estudios.',
  'recap.title': 'Ahora puedes',
  'recap.part': 'Tu camino en este módulo es `{path}`. La flecha siguiente empieza donde termina esta.',
  'recap.all': 'Las lecciones de {module} son ahora un solo camino: `{path}`. Léelo de derecha a izquierda.',
  'recap.gap': 'La flecha {lesson} todavía no puede unirse a tu camino. Completa primero {missing}.',
  'recap.arrowDone': '{lesson} {title}: completa',
  'recap.arrowOpen': '{lesson} {title}: no completa',
  'assessment.opened': 'Ya puedes abrir estas evaluaciones:',
  'dash.start': 'Empieza aquí',
  'dash.continue': 'Continúa donde lo dejaste',
  'dash.lessonNext': 'Tu próxima lección: {title}.',
  'dash.openLesson': 'Abrir la lección {lesson} →',
  'dash.assessmentNext':
    'Completaste todas las lecciones de este módulo. Ahora sigue la evaluación.',
  'dash.openAssessment': 'Abrir la evaluación {module} →',
  'dash.noWrittenTitle': 'Aprobaste todos los módulos',
  'dash.noWrittenBody':
    'Buen trabajo. Los proyectos finales están abajo, y puedes volver a leer cada lección cuando quieras.',
  'dash.completeTitle': 'Curso completado',
  'dash.completeBody':
    'Aprobaste todos los módulos y los seis proyectos finales obligatorios. En los proyectos finales, el curso comprobó tus respuestas, pero no verificó tu código. El curso no da ningún certificado.',
  'dash.openCurriculum': 'Ver el plan de estudios',
  'dash.notice.body':
    'Todas las lecciones están abiertas, así que puedes mirar lo que quieras. Te recomendamos empezar en M01 y seguir el orden, porque las lecciones posteriores usan las anteriores. Para aprobar un módulo, completa sus lecciones y aprueba su evaluación. La evaluación se abre cuando apruebas el módulo anterior.',
  'dash.runsTitle': 'Ejecuciones del curso',
  'dash.runNone': 'Aún no hay ninguna ejecución guardada.',
  'dash.runActiveLead': 'Ejecución activa {id}, iniciada el',
  'dash.runLineStarted': 'iniciada el',
  'dash.runLineActiveSuffix': ', activa',
  'dash.runLineArchivedSuffix': ', archivada el',
  'dash.runLineOpenSuffix': ', no activa',
  'dash.runsBody':
    'Cuando empiezas el curso otra vez, empiezas una ejecución nueva con preguntas nuevas. Puedes reiniciar el curso y exportar tu progreso en Ajustes.',
  'dash.openSettings': 'Abrir Ajustes',
  'dash.archiveTitle': 'Progreso archivado',
  'dash.archiveNone':
    'Aún no hay progreso archivado. Reinicia el curso o un capítulo para guardar sus resultados aquí.',
  'dash.archiveAtLabel': 'Archivado el',
  'dash.archiveChapterReset': 'Reinicio de capítulo',
  'dash.archiveCourseRestart': 'Reinicio del curso',
  'dash.archiveRun': 'Ejecución {run}',
  'dash.archiveRunPrefix': 'Ejecución',
  'dash.archiveChapter': 'Capítulo: {chapter}',
  'dash.archiveChapterPrefix': 'Capítulo:',
  'dash.runTimeZone':
    'Las fechas y horas de este historial usan la zona horaria de este dispositivo ({zone}).',
  'dash.archiveNoneAfterRestart':
    'No hay progreso archivado porque el reinicio anterior no tenía resultados de módulos ni proyectos finales que guardar. Aparece una entrada de archivo cuando un reinicio o un reinicio de capítulo guarda resultados de módulos o proyectos finales.',
  'dash.archiveModules': 'Módulos',
  'dash.archiveCapstones': 'Proyectos finales',
  'dash.archiveEmpty': 'No se guardó progreso de módulos ni proyectos finales en esta entrada.',
  'dash.archivePassedLabel': 'Aprobado el',
  'dash.archiveNoPass': 'Sin aprobación',
  'dash.archiveLessonsDone': 'Lecciones completas: {lessons}',
  'dash.archiveNoLessons': 'Sin lecciones completas',
  'dash.archiveAttempts': '{count} intentos',
  'dash.archiveOneAttempt': '1 intento',
  'dash.archiveNoAttempts': 'Sin intentos',
  'dash.archiveEvidence': 'Evidencia: {evidence}',
  'dash.capstones': 'Proyectos finales',
  'dash.capstonesLead':
    'Doce proyectos más grandes que usan las lecciones. Seis proyectos de pensiones son obligatorios y seis de otros dominios son opcionales.',
  'dash.capstonesBody':
    'Puedes leer cada guía ahora. La evaluación de un proyecto se abre cuando apruebas sus requisitos previos. El curso comprueba tus respuestas exactas, pero no comprueba el código de tu proyecto.',

  'curriculum.title': 'Plan de estudios',
  'curriculum.lead':
    '43 módulos en ocho fases y después doce proyectos finales. Puedes leer todas las lecciones ahora, en cualquier orden. Una evaluación se abre cuando apruebas los módulos que necesita.',
  'curriculum.phases': 'Ir a una fase',
  'curriculum.prerequisites': 'Requisitos previos',
  'curriculum.none': 'Ninguno',
  'curriculum.lessons': '{count} lecciones',
  'curriculum.lessonOne': '1 lección',
  'curriculum.advice': 'la evaluación se abre después de {module}',
  'curriculum.assessmentOpen': 'evaluación abierta',
  'curriculum.reuse': 'usa ideas de {modules}',
  'curriculum.phaseCount': '{passed} de {count} módulos aprobados',
  'curriculum.emptyLessons': 'Aún no hay lecciones para este módulo.',
  'curriculum.excel':
    'Una ruta opcional muestra las mismas ideas con fórmulas de Excel. Está escrito {written} de {total} módulos. No cambia tu progreso.',
  'curriculum.openExcel': 'Abrir Traducción a Excel',
  'curriculum.capstones': 'Proyectos finales',

  'capstone.back': 'Volver al plan de estudios',
  'capstone.required': 'Obligatorio',
  'capstone.optional': 'Opcional',
  'capstone.prerequisites': 'Requisitos previos',
  'capstone.review': 'Estado de revisión',
  'capstone.status.draft': 'Revisión pendiente',
  'capstone.status.reviewed':
    'Revisado por agente',
  'capstone.status.blocked': 'Bloqueado',
  'capstone.open': 'Abrir espacio',
  'capstone.readBrief': 'Leer la guía',
  'capstone.locked': 'Este proyecto final está bloqueado. Aprueba primero estos requisitos: {prerequisites}.',
  'capstone.lockedHint': 'Bloqueado hasta aprobar estos requisitos: {prerequisites}.',
  'capstone.passed':
    'El proyecto final {capstone} está aprobado: respuestas comprobadas, código no verificado.',
  'capstone.draftNotice':
    'Este proyecto final no tiene evaluación en esta versión. Puedes escribir y guardar tu trabajo, pero todavía no se puede registrar un aprobado.',
  'capstone.reviewedNotice':
    'Para aprobar, da 10 de 10 respuestas exactas, evidencia en cada parte y notas. El curso no compila, ejecuta ni verifica tu código. Por eso, ejecuta npx tsc --noEmit y tus propias pruebas en tu terminal, y pon los comandos y los resultados en tus notas. Un agente escribió y revisó este proyecto final. Ninguna persona experta lo revisó.',
  'capstone.runtimeNotice':
    'TypeScript no se ejecuta en esta versión del navegador. Ejecuta tu código en tu propia terminal o editor.',
  'capstone.brief': 'Guía del proyecto',
  'capstone.briefLead':
    'Lee primero la guía. Contiene las reglas, los datos de ejemplo, la API y los criterios de aceptación. Un agente la escribió.',
  'capstone.briefToggle': 'Mostrar u ocultar la guía',
  'capstone.briefFailed': 'La guía no se cargó. Vuelve a cargar la página.',
  'capstone.testFile': 'Descargar el archivo de pruebas de C01',
  'capstone.testFileLead':
    'Ejecuta este archivo con tu código en tu propia terminal. Los pasos están al principio del archivo. Prueba ejemplos de las reglas de la guía. El curso no ve el resultado.',
  'capstone.workspace': 'Espacio del proyecto',
  'capstone.workspaceLead':
    'Escribe aquí tu proyecto de TypeScript. El borrador se guarda en este navegador y la exportación del progreso lo incluye.',
  'capstone.codeLabel': 'Código TypeScript',
  'capstone.notesLabel': 'Evidencia y notas',
  'capstone.notesHint': 'Este texto es la evidencia que se envía con el proyecto final. Límite: {max} caracteres.',
  'capstone.run': 'Ejecutar TypeScript',
  'capstone.runUnavailable': 'No disponible en esta versión.',
  'capstone.submit': 'Enviar proyecto final',
  'capstone.submitBlocked': 'No se registró la aprobación.',
  'capstone.assessmentTitle': 'Evaluación del proyecto final',
  'capstone.assessmentLead':
    'Hay cinco partes con dos preguntas cada una. Este navegador guarda tus respuestas mientras escribes.',
  'capstone.noAttempts':
    'No quedan intentos. El límite es {max}. Para tener tres intentos nuevos, reinicia el capítulo M13 o M14, o reinicia el curso en Ajustes. Cada una de estas acciones también borra el módulo y los demás resultados de proyectos que dependen de él. El archivo los conserva.',
  'capstone.assessmentRule':
    'Para aprobar, da 10 de 10 respuestas exactas. Una respuesta incorrecta hace fallar el intento. Si un campo está vacío, no se envía nada y no se usa ningún intento. Cada parte también necesita tu explicación; el curso no califica ese texto. Escribe un número solo con dígitos, como 12000, y un código de error con sus letras, como TS1234.',
  'capstone.passEvidenceRule':
    'Estas notas van con tu intento. Si están vacías, no se envía nada y no se usa ningún intento.',
  'capstone.submitAttempt': 'Enviar intento del proyecto final',
  'capstone.attemptBlocked': 'No se registró el intento.',
  'capstone.tooLong':
    'Este borrador del proyecto supera el límite de {max} caracteres y no se guardó.',

  'chapter.objectives': 'Qué vas a aprender',
  'chapter.example': 'Ejemplo resuelto',
  'chapter.exampleSteps': '{count} pasos',
  'chapter.exampleStep': '1 paso',
  'chapter.practice': 'Tu turno',
  'chapter.showAnswer': 'Ver respuesta',
  'preview.banner': 'Vista previa. Esta página no guarda progreso.',
  'preview.note':
    'Lee aquí la lección completa. Para guardar tu progreso, abre su módulo desde el plan de estudios.',
  'preview.back': 'Volver al plan de estudios',
  'visual.predict': 'Antes de avanzar: ¿cuánto es g(f({a}))?',
  'visual.predictRight': 'Tu predicción {guess} es correcta.',
  'visual.predictWrong': 'Escribiste {guess}, pero el resultado es {c}. Sigue otra vez las dos flechas.',
  'visual.input': 'Valor de entrada',
  'visual.previous': 'Anterior',
  'visual.next': 'Siguiente',
  'visual.play': 'Reproducir',
  'visual.pause': 'Pausar',
  'visual.reset': 'Reiniciar',
  'visual.noMotion': 'El movimiento está apagado. Usa Anterior y Siguiente para ver cada paso.',
  'visual.pending': 'pendiente',
  'visual.traceStart': 'Paso 1: el valor {a} espera en A.',
  'visual.traceMiddle': 'Paso 2: f lleva {a} a {b}.',
  'visual.traceEnd': 'Paso 3: g lleva {b} a {c}. La composición da {c}.',
  'visual.traceDirect': 'Paso 4: h lleva {a} directamente a {c}. Los dos caminos coinciden.',
  'figure.path': 'Camino {index}:',
  'figure.then': 'luego',
  'figure.follow': 'Selecciona un camino para seguirlo.',
  'figure.arrows': 'Flechas de este diagrama',
  'figure.arrow': '{label}: de {from} a {to}',
  'figure.value': 'Valor de ejemplo en {node}: {value}',
  'figure.right': 'Correcto.',
  'figure.wrong': 'No es correcto.',
  'shape.also': 'Cada valor de aquí está también en: {sets}',
  'shape.largest': 'Este conjunto contiene todos los demás.',
  'shape.goes': 'Entra en el resultado de: {sets}',
  'shape.top': 'Este resultado contiene todos los demás.',
  'shape.payments': '{n} pagos',
  'shape.left': 'Deuda: {n}',
  'shape.yes': 'sí',
  'shape.no': 'no',
  'shape.cases': '«Sí» en {n} de {of} casos.',
  'shape.apart': 'Las dos reglas dan respuestas distintas en {n} casos, marcados con ≠.',
  'shape.member': 'El marco grueso es este miembro.',
  'shape.first': 'Ningún valor antes → 0',
  'shape.values': 'Valores',
  'shape.results': 'Resultados',
  'shape.steps': '{name}: {n} pasos',
  'chart.band': 'Banda: {band}',
  'chart.wait': 'La última respuesta llega a los {n} s.',
  'chart.over': 'La regla permite solo {n} al mismo tiempo.',
  'chart.task': '{name}: de {from} s a {to} s',
  'chart.from': 'Desde {from}: {result}',
  'chart.period': 'Periodo {n}: {part} de {whole}. {rate}',
  'example.terminal': 'Terminal',
  'example.saveAs': 'Guarda como',
  'example.test': 'Prueba',
  'example.simple': 'Solución simple: correcta solo en algunos casos, o difícil de ampliar',
  'example.error': 'Tiene un error que el compilador debe encontrar',
  'evidence.limits': 'Límites',
  'statement.definition': 'Definición',
  'statement.law': 'Ley',
  'figure.differs': 'Los dos caminos dan valores diferentes.',
  'figure.agrees': 'Los dos caminos dan el mismo valor.',
  'figure.answered': 'El dibujo muestra ahora esta respuesta.',
  'figure.first': 'Mostrar el primer dibujo',
  'evidence.compiler': 'Compilador',
  'evidence.tests': 'Pruebas',
  'evidence.proof': 'Demostración',
  'exercise.reason.command': 'El nombre del comando es distinto.',
  'exercise.reason.missing-word': 'El comando es correcto, pero falta una opción o una ruta.',
  'exercise.reason.extra-word': 'El comando es correcto, pero le sobra una parte.',
  'exercise.reason.word': 'El comando es correcto, pero una opción o una ruta es distinta.',
  'assessment.failedLead': 'Lee otra vez estas preguntas. Tu respuesta está debajo de cada una.',
  'assessment.failedParts': 'Estas partes tienen una respuesta incorrecta:',
  'assessment.readAgain': 'Lección para leer otra vez:',
  'assessment.yourAnswer': 'Tu respuesta:',
  'assessment.blankAnswer': 'en blanco',
  'visual.result': 'Resultado',
  'layout.controls': 'Tamaño del panel',
  'layout.expand': 'Ampliar panel',
  'layout.collapse': 'Contraer panel',
  'layout.focus': 'Modo enfoque',
  'layout.exitFocus': 'Salir del enfoque',
  'layout.reset': 'Restaurar tamaño',
  'layout.resize': 'Cambiar el tamaño de los paneles',
  'layout.resizeHint': 'Arrastra, o usa las teclas de flecha. Inicio y Fin llegan a los límites.',
  'exercise.title': 'Ejercicio',
  'exercise.saved': 'Guardado',
  'exercise.saving': 'Guardando…',
  'exercise.restart': 'Borrar mi respuesta',
  'exercise.check': 'Comprobar mi respuesta',
  'exercise.check.passed': 'Correcto. Tus comandos coinciden con la respuesta aceptada.',
  'exercise.check.failed': 'Todavía no. Lee estas líneas.',
  'exercise.check.mismatch': 'Línea {line}: no es el paso {step} de la respuesta.',
  'exercise.check.unexpected': 'Línea {line}: la respuesta no tiene un paso aquí.',
  'exercise.check.missing': 'El paso {step} no tiene línea.',
  'exercise.check.quote': 'Línea {line}: cierra la comilla.',
  'exercise.check.empty': 'Línea {line}: el nombre del comando está vacío.',
  'exercise.note':
    'Tu código se guarda en este dispositivo, y la exportación del progreso lo incluye. La comprobación compara tus comandos, pero no los ejecuta.',
  'chapter.nextLesson': 'Siguiente lección',
  'chapter.copy': 'Copiar',
  'chapter.copied': 'Copiado',
  'chapter.complete': 'Marcar lección como completa',
  'chapter.takeAssessment': 'Hacer la evaluación de {module}',
  'chapter.completed': 'Lección completa',
  'chapter.back': 'Volver al plan de estudios',
  'chapter.position': 'Sección {index} de {total}:',
  'chapter.lessonList': 'En este módulo',
  'chapter.lessonCount': 'Lección {index} de {total}',
  'chapter.showLesson': 'Abrir lección',
  'chapter.hideLesson': 'Cerrar lección',
  'chapter.progress': '{done} de {total} lecciones completas',
  'chapter.progressOne': '{done} de 1 lección completa',
  'chapter.fiction': 'Todos los datos del dominio son sintéticos y las reglas son ficticias.',
  'chapter.terminalNote':
    'Los comandos se ejecutan en tu propia terminal; esta página no los ejecuta ni muestra salida.',
  'chapter.prereqAdvice':
    'Es mejor terminar antes {module}, pero puedes leer estas lecciones ahora. La evaluación se abre cuando apruebes {module}.',
  'chapter.roadmap':
    'Previsto. Este módulo todavía no tiene ninguna lección escrita. No bloquea otros módulos y no cuenta para completar el curso.',
  'chapter.sources': 'Fuentes ({count})',
  'chapter.sourcesNote':
    'Cada afirmación de abajo nombra el registro que la respalda. El texto de la afirmación y de la adaptación se guarda en inglés.',
  'chapter.sourcesAdaptation': 'Cómo se aparta este material de sus fuentes',
  'chapter.sourceMissing': 'El manifiesto no tiene registro para {id}.',
  'chapter.sourcePanel': 'Abrir en el panel de fuentes',
  'chapter.resetTitle': 'Reiniciar capítulo',
  'chapter.resetBody':
    '¿Quieres estudiar {module} otra vez desde el principio? Un reinicio borra las lecciones, los intentos y la aprobación actuales de este capítulo, y guarda una copia en el archivo.',
  'chapter.resetConfirm': '¿Reiniciar {module} y empezar un ciclo nuevo?',
  'chapter.resetScope': 'Esto también borra el progreso actual de {count} capítulos o proyectos finales dependientes:',
  'chapter.resetScopeOne': 'Esto también borra el progreso actual de 1 capítulo o proyecto final dependiente:',
  'chapter.resetScopeShow': 'Ver elementos afectados ({count})',
  'chapter.resetScopeNone': 'Ningún otro módulo o proyecto final depende de este capítulo.',
  'chapter.resetAction': 'Reiniciar capítulo',
  'chapter.resetYes': 'Sí, reiniciar capítulo',
  'chapter.resetNo': 'Cancelar',
  'chapter.resetDone': '{module} se reinició. Empezó un ciclo nuevo.',

  'workbench.title': 'Mesa de requisitos',
  'workbench.lead':
    'Usa esta página para trabajar con una regla tuya. Pega una regla de negocio, marca sus términos y convierte los términos de predicado en condiciones tipadas. El curso no califica esta página.',
  'workbench.status':
    'Esta página tiene siete etapas: requisito, anotaciones, predicados, modelo, tipos, funciones y pruebas. Puedes parar después de cada una.',
  'workbench.draftNotice':
    'Tu borrador se guarda solo en este navegador. Expórtalo al final de esta página.',
  'workbench.projectTitle': 'Título del proyecto',
  'workbench.requirement.en': 'Requisito (inglés)',
  'workbench.requirement.es': 'Requisito (español)',
  'workbench.fiction':
    'Usa una regla ficticia. No pegues datos reales de participantes, empleadores o reclamos.',
  'workbench.term': 'Término',
  'workbench.role': 'Rol',
  'workbench.note': 'Nota (opcional)',
  'workbench.add': 'Añadir anotación',
  'workbench.remove': 'Quitar',
  'workbench.stale': 'Obsoleto: no está en el texto del requisito',
  'workbench.empty': 'Aún no hay anotaciones.',
  'workbench.saved': 'Guardado en este navegador.',
  'workbench.saving': 'Guardando…',
  'workbench.saveError':
    'El navegador rechazó la escritura. Copia tu texto antes de cerrar la página.',
  'workbench.blocked':
    'El borrador guardado no pasó su revisión, así que esta página no lo cargó ni lo sobrescribirá.',
  'workbench.startNew': 'Empezar un borrador nuevo',
  'workbench.example': 'Rellenar con un ejemplo',
  'workbench.stage.requirement': 'Requisito original',
  'workbench.stage.annotation': 'Anotación semántica',
  'workbench.stage.logic': 'Predicados',
  'workbench.stage.model': 'Modelo categórico',
  'workbench.stage.types': 'Declaraciones de tipo',
  'workbench.stage.code': 'Funciones',
  'workbench.stage.tests': 'Pruebas independientes',
  'workbench.model.lead':
    'Un objeto es un tipo. Una flecha es una función de un tipo a otro. El dibujo sigue tus listas.',
  'workbench.model.figure': 'Diagrama con {objects} objetos y {arrows} flechas',
  'workbench.model.objects': 'Objetos',
  'workbench.model.arrows': 'Flechas',
  'workbench.model.equations': 'Ecuaciones',
  'workbench.model.typeName': 'Nombre del tipo, por ejemplo Member',
  'workbench.model.shape': 'Forma',
  'workbench.model.fields': 'Campos (nombre: tipo, con comas)',
  'workbench.model.term': 'Término anotado (opcional)',
  'workbench.model.noTerm': 'Sin término',
  'workbench.model.addObject': 'Añadir objeto',
  'workbench.model.needObject': 'Añade un objeto antes de añadir una flecha.',
  'workbench.model.arrowName': 'Nombre de la función, por ejemplo yearlyPay',
  'workbench.model.from': 'Desde',
  'workbench.model.to': 'Hasta',
  'workbench.model.pick': 'Elige',
  'workbench.model.addArrow': 'Añadir flecha',
  'workbench.model.equationNote':
    'Una ecuación dice que dos caminos con los mismos extremos dan el mismo resultado. Tú la declaras. El compilador no la demuestra.',
  'workbench.model.left': 'Primer camino',
  'workbench.model.right': 'Segundo camino',
  'workbench.model.addEquation': 'Añadir ecuación',
  'workbench.model.noPartner': 'Ningún otro camino tiene el mismo inicio y el mismo final.',
  'workbench.types.lead':
    'El modelo y los predicados dan estos tipos. Cambia el modelo para cambiarlos.',
  'workbench.types.empty':
    'Añade un objeto o un predicado completo. Su tipo aparece entonces aquí.',
  'workbench.code.lead':
    'Escribe el cuerpo de cada función. Hasta entonces, cada una lanza un error. Los tipos de arriba están disponibles.',
  'workbench.code.reset': 'Volver a las funciones generadas',
  'workbench.tests.lead':
    'Lee el resultado esperado en el requisito, no en las condiciones. Un caso que difiere muestra un error en uno de los dos.',
  'workbench.tests.needPredicate':
    'Añade primero un predicado. Cada caso de prueba da sus entradas y el resultado esperado.',
  'workbench.tests.expected': 'Resultado esperado',
  'workbench.tests.add': 'Añadir caso',
  'workbench.tests.agrees': 'Coincide con las condiciones',
  'workbench.tests.differs': 'Difiere de las condiciones',
  'workbench.tests.incomplete': 'Incompleto',
  'workbench.run.lead':
    'El compilador de TypeScript de este curso puede ejecutarse en esta página. La primera carga descarga 14 MB y usa cerca de 1 GB de memoria, así que usa una computadora. El programa se ejecuta en un marco cerrado sin acceso a la red, durante {seconds} segundos como máximo.',
  'workbench.run.unavailable':
    'Esta página no puede cargar el compilador. El archivo sin conexión no lo contiene y algunos navegadores no pueden ejecutarlo. Copia los tipos, las funciones y las pruebas en tu propio proyecto y ejecuta tsc.',
  'workbench.run.load': 'Cargar el compilador (14 MB)',
  'workbench.run.loading': 'Cargando el compilador…',
  'workbench.run.check': 'Revisar tipos',
  'workbench.run.run': 'Revisar tipos y ejecutar pruebas',
  'workbench.run.failed':
    'El compilador no funcionó. Esto no es un error de tu programa:',
  'workbench.run.noErrors': 'El compilador no encontró ningún error de tipo.',
  'workbench.run.errors': 'Errores de tipo: {count}',
  'workbench.run.place': '{part}, línea {line}:',
  'workbench.run.timeout':
    'El programa no terminó en {seconds} segundos. La página lo detuvo.',
  'workbench.run.threw': 'El programa se detuvo con un error.',
  'workbench.run.noTests':
    'El programa se ejecutó. No tiene ningún caso de prueba completo.',
  'workbench.run.testsFailed': 'Casos de prueba que fallaron: {count}',
  'workbench.run.testsPassed': 'Todos los casos de prueba pasaron.',
  'workbench.run.limits':
    'Los tipos concuerdan o una muestra pasa. Esto no demuestra la regla para todas las entradas.',
  'workbench.prompt.title': 'Instrucción para una herramienta externa',
  'workbench.prompt.lead':
    'Este texto tiene tu requisito, tus tipos, tus funciones y tus pruebas. El curso no lo envía a ningún lugar. Antes de pegarlo en una herramienta, asegúrate de que no tiene datos reales. Después pega la respuesta en las funciones y ejecuta las pruebas.',
  'workbench.prompt.copy': 'Copiar la instrucción',
  'workbench.prompt.copied': 'Copiada.',
  'workbench.prompt.notCopied':
    'El navegador rechazó la copia. Selecciona el texto y cópialo.',
  'workbench.file.title': 'Instrucción y archivo del proyecto',
  'workbench.file.lead':
    'El archivo del proyecto tiene las siete etapas. Una importación reemplaza el proyecto de esta página.',
  'workbench.file.export': 'Exportar proyecto',
  'workbench.file.import': 'Importar proyecto',
  'workbench.file.undo': 'Recuperar el proyecto reemplazado',
  'workbench.role.entity': 'Entidad',
  'workbench.role.attribute': 'Atributo',
  'workbench.role.value': 'Valor',
  'workbench.role.predicate': 'Predicado',
  'workbench.role.rule': 'Regla',
  'workbench.predicates.lead':
    'Convierte un término anotado como predicado o regla en una condición tipada. Esta etapa admite un nivel de Y/O sobre comparaciones; no están construidos los grupos anidados, la negación de una condición completa ni la vinculación a anotaciones de valor.',
  'workbench.predicates.needPredicate':
    'Anota primero un término con el rol Predicado o Regla.',
  'workbench.predicates.needAttribute':
    'Anota primero los atributos que leen los predicados.',
  'workbench.predicates.allAttributesUsed':
    'Todas las anotaciones de atributo ya son entradas de este predicado.',
  'workbench.predicates.pickPredicate': 'Término de predicado o regla',
  'workbench.predicates.pickPredicateOption': 'Elige un término',
  'workbench.predicates.functionName': 'Nombre en TypeScript',
  'workbench.predicates.add': 'Añadir predicado',
  'workbench.predicates.nameHint':
    'Usa camelCase con minúscula inicial, por ejemplo isEligible. La sugerencia se puede editar.',
  'workbench.predicates.empty': 'Aún no hay predicados.',
  'workbench.predicates.remove': 'Quitar predicado',
  'workbench.predicates.inputs': 'Entradas',
  'workbench.predicates.noInputs':
    'Aún no hay entradas. Añade los valores de atributo que lee la condición.',
  'workbench.predicates.inputTerm': 'Término de atributo',
  'workbench.predicates.pickAttribute': 'Elige un atributo',
  'workbench.predicates.fieldName': 'Nombre del campo',
  'workbench.predicates.valueType': 'Tipo del valor',
  'workbench.predicates.addInput': 'Añadir entrada',
  'workbench.predicates.removeInput': 'Quitar entrada',
  'workbench.predicates.unused': 'Ninguna condición la lee',
  'workbench.predicates.inputCascade':
    'Quitar una entrada también quita todas las condiciones que la leen.',
  'workbench.predicates.conditions': 'Condiciones',
  'workbench.predicates.needInput': 'Añade una entrada antes de añadir una condición.',
  'workbench.predicates.noConditions': 'Aún no hay condiciones.',
  'workbench.predicates.conditionInput': 'Entrada',
  'workbench.predicates.pickInput': 'Elige una entrada',
  'workbench.predicates.operator': 'Operador',
  'workbench.predicates.value': 'Valor',
  'workbench.predicates.pickValue': 'Elige un valor',
  'workbench.predicates.addCondition': 'Añadir condición',
  'workbench.predicates.removeCondition': 'Quitar condición',
  'workbench.predicates.combine': 'Combinar',
  'workbench.predicates.all': 'Todas las condiciones (Y)',
  'workbench.predicates.any': 'Cualquier condición (O)',
  'workbench.predicates.caseTitle': 'Caso de ejemplo',
  'workbench.predicates.incomplete':
    'Añade al menos una entrada y una condición para evaluar y previsualizar este predicado.',
  'workbench.predicates.missingInput':
    'Escribe un valor para cada entrada que lee una condición.',
  'workbench.predicates.invalidInput':
    'El valor no coincide con el tipo de la entrada:',
  'workbench.predicates.caseResult': 'Resultado',
  'workbench.predicates.caseNote':
    'Estos valores prueban un caso. No se guardan y no demuestran la regla para todas las entradas.',
  'workbench.predicates.previewTitle': 'Vista previa de TypeScript',
  'workbench.predicates.staleAnnotation':
    'Anotación obsoleta: revisa los predicados que la leen.',
  'workbench.predicates.previewNote':
    'Esto es una vista previa del borrador. La última etapa puede revisarla con el compilador de TypeScript.',

  'assessment.rubricLead':
    'Lee otra vez tu texto de cada parte. Marca cada línea que tu texto cumple.',
  'assessment.blanks':
    'No se envió nada y no se usó ningún intento. Hay {count} campos vacíos:',
  'assessment.blanksOne':
    'No se envió nada y no se usó ningún intento. Hay un campo vacío:',
  'assessment.blankQuestion':
    'Parte {part}, pregunta {question}',
  'assessment.blankText':
    'Parte {part}, tu explicación',
  'assessment.confirm':
    'Esto usa el intento {variant} de {max}. Después no puedes cambiar estas respuestas.',
  'assessment.confirmYes':
    'Sí, usar el intento {variant}',
  'assessment.confirmNo':
    'Volver a mis respuestas',
  'assessment.draftTooLong':
    'Estas respuestas son demasiado largas para guardarlas. Acorta una explicación.',
  'capstone.openChapter':
    'Abrir {module}',
  'chapter.incomplete':
    'Marcar como no completa',
  'exercise.undoClear':
    'Recuperar mi respuesta',
  'preview.openModule':
    'Abrir esta lección en su módulo',
  'assessment.title': 'Evaluación',
  'assessment.back': 'Volver al capítulo',
  'assessment.leadBank':
    'Hay cinco partes con dos preguntas cada una. Este navegador guarda tus respuestas mientras escribes. Las respuestas de referencia aparecen después de un aprobado o de tres intentos.',
  'assessment.reviewedNotice':
    'Un agente escribió y revisó esta evaluación. Ninguna persona experta la revisó.',
  'assessment.factCheckLegend': 'Respuestas exactas',
  'assessment.factCheckRule':
    'Para aprobar, da 10 de 10 respuestas exactas. Una respuesta incorrecta hace fallar el intento. Si un campo está vacío, no se envía nada y no se usa ningún intento. Cada parte también necesita tu explicación; el curso no califica ese texto. Escribe un número solo con dígitos, como 12000, y un código de error con sus letras, como TS1234.',
  'assessment.rubricCheck':
    'Autoevaluación: compara tus explicaciones (no puntúa)',
  'assessment.referenceTitle': 'Respuestas de referencia',
  'assessment.referenceLead':
    'Estas respuestas aparecen solo tras aprobar o agotar los tres intentos. Compara tu trabajo con ellas; no son un segundo calificador.',
  'assessment.referenceAnswer': 'Respuesta de referencia:',
  'assessment.modulePassed':
    'Aprobaste {module}',
  'assessment.nextModule': 'Ir a {module} →',
  'assessment.pendingPass':
    'El intento aprobó, pero el módulo aún no está aprobado. Completa todas las lecciones de este módulo y aprueba su requisito previo.',
  'assessment.locked':
    'Aprueba primero {module}. Esta evaluación se abre después de ese aprobado. Puedes leer las lecciones de este módulo ahora.',
  'assessment.lessonsLabel': 'Lecciones completas',
  'assessment.variantLabel': 'Intento',
  'assessment.bestLabel':
    'Mejor resultado',
  'assessment.lessonsFirst':
    'Completa también todas las lecciones de este módulo. El aprobado del módulo las necesita.',
  'assessment.lastAttempt': 'Último intento',
  'assessment.carried':
    'Tus respuestas correctas y tus explicaciones siguen aquí. Escribe respuestas nuevas en los campos en blanco.',
  'assessment.score':
    '{correct} de {total} respuestas son correctas.',
  'assessment.noAttempts':
    'No quedan intentos. El límite es {max}. Estudia las respuestas de referencia y luego reinicia el capítulo para empezar un ciclo nuevo con tres intentos nuevos.',
  'assessment.formTitle': 'Intento {variant} de {max}',
  'assessment.evidence': 'Tu explicación (no puntúa)',
  'assessment.submit': 'Enviar intento',
  'assessment.history': 'Historial de intentos',
  'assessment.none': 'Aún no hay intentos.',
  'assessment.earlierPractice':
    'Intentos de práctica de una revisión anterior del curso: {count}. Quedan en tu exportación y no cuentan.',
  'assessment.attemptLine':
    'Intento {variant}: {correct} de {total} correctas',
  'assessment.status.PASSED':
    'Aprobado',
  'assessment.status.BELOW_THRESHOLD':
    'No aprobado',
  'assessment.status.CRITICAL_ERROR':
    'No aprobado',
  'assessment.status.MISSING_EVIDENCE':
    'No aprobado, falta una explicación',
  'assessment.entry.body':
    '¿Quieres empezar? Hay 10 preguntas en cinco partes, y necesitas 10 de 10 respuestas exactas. Tienes tres intentos. Después de tres intentos fallidos, puedes reiniciar el capítulo y probar otra vez.',
  'assessment.entry.none': 'Aún no hay intentos.',
  'assessment.entry.count': 'Intentos hasta ahora: {count}.',
  'assessment.entry.passed': 'Un intento aprobó.',
  'assessment.entry.action': 'Abrir la evaluación',
  'assessment.assignmentNote':
    'Asignación: {count} ítems verificados seleccionados con la semilla de la ejecución: {items}.',
  'assessment.assignmentFailed': 'No se pudo sortear la asignación del intento.',
  'assessment.assignment.missingObjectives': 'Objetivos sin cubrir: {objectives}.',
  'assessment.assignment.eligible': 'Ítems elegibles: {eligible}.',
  'assessment.assignment.insufficientBank':
    'El banco verificado no tiene suficientes ítems elegibles para este intento.',
  'assessment.assignment.blueprintUnmet':
    'El banco verificado no tiene un ítem elegible para cada objetivo.',
  'assessment.assignment.invalidSeed': 'La ejecución activa no tiene una semilla válida.',
  'assessment.assignment.invalidBlueprint':
    'El plano de la evaluación no es válido.',
  'assessment.assignment.invalidBank':
    'Los datos del banco verificado no son válidos para este intento.',
  'assessment.assignment.noActiveRun': 'Una asignación necesita una ejecución del curso activa.',
  'assessment.assignment.noAssessment':
    'Este módulo no tiene evaluación.',
  'assessment.assignment.lockedModule':
    'Aprueba primero el módulo requerido.',
  'assessment.assignment.invalidRecord':
    'El registro de progreso guardado no pasó la validación.',
  'assessment.assignment.unknown': 'No se pudo sortear la asignación.',
  'assessment.practiceTitle': 'Práctica adicional',
  'assessment.practiceLead':
    'Las series de práctica se enfocan en conceptos donde una parte anterior no obtuvo todos los puntos. La práctica no cambia las notas ni abre módulos.',
  'assessment.practiceAction': 'Sortear serie de práctica',
  'assessment.practiceNew': 'Sortear otra serie de práctica',
  'assessment.practiceFailed': 'No se pudo sortear la serie de práctica.',
  'assessment.practiceSetNote':
    'Serie de práctica de {count} ítems verificados. Las respuestas no se guardan ni cambian tus notas.',

  'excel.title': 'Traducción a Excel',
  'excel.lead':
    'Una vía opcional de ingeniería. Toma un cálculo pequeño escrito en TypeScript y traduce la parte admitida a un destino de Excel.',
  'excel.optional':
    'Material opcional. No se califica. No cuenta para completar el curso. No abre ningún módulo.',
  'excel.progress':
    'Hay {modules} módulos previstos, con al menos {items} ejercicios de práctica en la vía completa. Un módulo tiene material escrito en esta revisión.',
  'excel.modules': 'Módulos',
  'excel.items': '{count} ejercicios de práctica previstos',
  'excel.itemsNote': 'Los recuentos son objetivos de la vía completa. No hay ejercicios en esta revisión.',
  'excel.open': 'Abrir este módulo',
  'excel.plannedList': 'Hay {count} módulos más previstos',
  'excel.targetBlocked':
    'Excel, Office Scripts y VBA no se ejecutan en este repositorio. Cada artefacto es texto candidato hasta que se ejecute en un destino declarado.',
  'excel.coreIsolation':
    'Esta vía queda fuera del curso base. No añade módulos al total de 43. Ninguno de sus {count} ejercicios previstos cuenta para el curso base.',
  'excel.back': 'Volver a Traducción a Excel',
  'excel.missing': 'Ese módulo de traducción aún no existe.',
  'excel.lesson.lead':
    'Traduce una composición a cuatro destinos. El modelo no cambia; solo cambia la representación.',
  'excel.lesson.notRun':
    'No ejecutado en Excel. El texto generado no está verificado. Ejecútalo en tu destino antes de confiar en el resultado.',
  'excel.model': 'Modelo',
  'excel.model.f': 'f(x) = 2x',
  'excel.model.g': 'g(y) = y + 10',
  'excel.model.h': 'h(x) = g(f(x))',
  'excel.model.input': 'La celda de entrada es A1. Los valores son ejemplos sintéticos.',
  'excel.target': 'Perfil de destino',
  'excel.target.preview':
    'Office Script y VBA son vistas previas. XL11 y XL12 los enseñan, y XL03 es el requisito previo de este módulo.',
  'excel.reference': 'Referencia en TypeScript',
  'excel.referenceNote': 'Es la fuente de la traducción. La página no ejecuta este código.',
  'excel.profile.modern': 'Fórmula moderna',
  'excel.profile.legacy': 'Fórmula heredada',
  'excel.profile.scripts': 'Office Script',
  'excel.profile.vba': 'VBA',
  'excel.lesson.candidate':
    'Salida candidata. Una prueba unitaria compara el texto; ninguna prueba la evalúa en una hoja de cálculo.',
  'excel.cases': 'Casos esperados independientes',
  'excel.cases.note': 'Cada valor esperado se escribió a mano, no se tomó del generador.',
  'excel.case.input': 'Entrada',
  'excel.case.expected': 'Esperado',
  'excel.case.check': 'Revisión',
  'excel.case.agrees': 'Coincide',
  'excel.case.differs': 'Difiere',
  'excel.cases.independent':
    'La columna de revisión repite la aritmética del modelo. No prueba que un destino calcule el mismo valor.',
  'excel.limits': 'Límites en esta revisión',
  'excel.limits.execution':
    'No hay un entorno para Excel, Office Scripts ni VBA, así que la evidencia de ejecución está bloqueada.',
  'excel.limits.subset':
    'Solo se admite un factor y un desplazamiento numéricos finitos. Una entrada no admitida devuelve un diagnóstico y ningún código.',
  'excel.limits.core': 'Esta página no guarda trabajo ni cambia el progreso base.',

  'glossary.filter': 'Buscar un término',
  'glossary.filterCount': '{count} de {total} términos',
  'assessment.assignmentTitle': 'Registro técnico de este intento',
  'glossary.pension': 'En este curso (ficticio):',
  'search.label': 'Buscar una lección, una sección o un término',
  'search.none': 'Sin resultados. Prueba con una palabra más corta.',
  'search.one': '1 resultado',
  'search.count': '{count} resultados',
  'search.first': 'Los primeros {shown} de {count} resultados. Escribe una palabra más.',
  'search.kind.lesson': 'Lección',
  'search.kind.section': 'Sección',
  'search.kind.term': 'Término',
  'load.title': 'Esta página no se cargó',
  'load.body':
    'Tu progreso está seguro en este navegador. Comprueba tu conexión y prueba otra vez.',
  'load.again': 'Probar otra vez',
  'glossary.title': 'Glosario',
  'glossary.lead':
    'Cada término tiene un significado corto y la lección que lo empieza a usar. Las palabras de pensiones tienen solo el significado de este curso.',
  'glossary.notation': 'Notación',

  'sources.title': 'Fuentes',
  'sources.lead':
    'Cada afirmación citada viene de uno de estos registros. Cada registro nombra la editorial, el documento, la sección, la edición y la página oficial. La cita se muestra en el idioma de la fuente.',
  'sources.filter': 'Busca un documento, una editorial o una sección',
  'sources.filterCount': '{count} de {total} documentos',
  'sources.documents': 'Documentos',
  'sources.records': 'Secciones registradas',
  'sources.updated': 'Fecha del manifiesto',
  'sources.sectionCount': '{count} secciones',
  'sources.sectionCountOne': '1 sección',
  'sources.offlineNote':
    'Esta lista funciona sin red: los registros y las citas breves forman parte de la página. Las copias guardadas completas están en el repositorio, en sources/snapshots. Los enlaces de abajo abren la página del editor y son la única acción que usa la red.',
  'sources.quoteNote': 'Cita breve de la fuente, en su idioma original.',
  'sources.publisher': 'Editorial',
  'sources.version': 'Edición',
  'sources.retrieved': 'Obtenido el',
  'sources.revision': 'Revisión de archivo',
  'sources.concepts': 'Conceptos',
  'sources.license': 'Licencia',
  'sources.officialLink': 'Abrir la página oficial',
  'sources.snapshot': 'Copia guardada',
  'sources.via.official': 'Sitio oficial',
  'sources.via.archive': 'Copia de archivo web',
  'sources.licenseTitle': 'Licencias',
  'sources.licenseNote': 'Copiado con el aviso que exige esta licencia.',
  'sources.problemBody':
    'El manifiesto de fuentes no pasó su revisión, así que esta página no muestra registros. Ejecuta npm run validate:provenance. Problemas encontrados: {count}.',
  'sources.fiction': 'Todos los datos del dominio son sintéticos y las reglas son ficticias.',

  'settings.title': 'Ajustes',
  'settings.language': 'Idioma',
  'settings.theme': 'Tema',
  'settings.data': 'Tus datos',
  'settings.dataBody':
    'El progreso se guarda solo en este navegador. Exporta un archivo para conservarlo o para pasarlo a otro dispositivo.',
  'settings.export': 'Exportar progreso',
  'settings.import': 'Importar progreso',
  'settings.restart': 'Reiniciar el curso',
  'settings.restartBody':
    'Empieza una ejecución nueva con una semilla nueva. La ejecución actual se archiva. El progreso de los módulos y las aprobaciones vuelven a cero. Los borradores, los proyectos, el historial de ejecuciones y las preferencias se conservan.',
  'settings.restartConfirm':
    '¿Archivar la ejecución {run} y empezar una nueva? El progreso de los módulos y las aprobaciones vuelven a cero.',
  'settings.restartConfirmNoRun':
    '¿Empezar una ejecución nueva? El progreso de los módulos y las aprobaciones vuelven a cero.',
  'settings.restartYes': 'Sí, reiniciar el curso',
  'settings.restartNo': 'Cancelar',
  'settings.restarted': 'Empezó la ejecución nueva {run}.',
  'settings.imported': 'Progreso importado.',
  'settings.exported': 'Archivo de progreso descargado.',
  'recovery.title': 'El progreso guardado necesita atención',
  'recovery.body':
    'El registro de progreso guardado no pasó la validación. Sigue en este navegador y no se sobrescribió. Descarga primero la copia rechazada y luego empieza de nuevo. Más tarde puedes importar un archivo de exportación válido desde Ajustes.',
  'recovery.detailLabel': 'Detalle de validación',
  'recovery.download': 'Descargar copia rechazada',
  'recovery.downloaded':
    'Copia rechazada descargada. Puedes empezar de nuevo ahora o descargarla otra vez.',
  'recovery.startFresh': 'Empezar con progreso nuevo',
  'recovery.confirmBody':
    'Esto borra la copia rechazada de este navegador y empieza una ejecución nueva. Las copias descargadas siguen en tu dispositivo.',
  'recovery.confirm': 'Sí, empezar con progreso nuevo',
  'recovery.cancel': 'Cancelar',
  'recovery.working': 'Empezando con progreso nuevo…',
  'settings.storageIndexedDb': 'El progreso se guarda en este navegador (IndexedDB).',
  'settings.storageLocal':
    'IndexedDB no está disponible. El progreso se guarda en el almacenamiento local de este navegador.',
  'settings.storageMemory':
    'Este navegador rechazó el almacenamiento. El progreso vive solo en memoria. Exporta antes de cerrar la página.',
  'settings.revision': 'Revisión del curso',
  'settings.schema': 'Esquema de progreso',
  'settings.lastUpdate': 'Última actualización',

  'version.section': 'Versiones',
  'version.lead':
    'El curso apunta a una versión exacta de TypeScript. Este panel muestra contra qué se revisó esta compilación; el alumno nunca ejecuta la revisión.',
  'version.application': 'Aplicación',
  'version.curriculum': 'Plan de estudios',
  'version.target': 'TypeScript objetivo',
  'version.compiler': 'Compilador instalado',
  'version.latest': 'Última versión estable conocida',
  'version.verified': 'Verificado el',
  'version.notVerified': 'Aún sin verificar',
  'version.node': 'Base de Node.js',
  'version.ecma': 'Objetivo de ECMAScript',
  'version.releaseNotes': 'Notas de la versión de TypeScript',
  'version.changelog': 'Registro de cambios del plan de estudios',
  'version.features': 'Inventario de características',
  'version.footer': 'Aplicación {app} · Plan {curriculum} · TypeScript {ts}',
  'version.status.UP_TO_DATE': 'Actualizado',
  'version.status.UPDATE_AVAILABLE': 'Actualización disponible',
  'version.status.VERIFICATION_REQUIRED': 'Verificación requerida',
  'version.status.OFFLINE': 'Sin conexión — última versión verificada',
  'version.status.MISMATCH': 'Incompatibilidad de versiones',

  'error.titleTag': 'Error de contenido',
  'error.title': 'El contenido del curso no cargó',
  'error.lead':
    'Un archivo de lección no pasó su revisión. El curso se detuvo antes de mostrar una página. El problema está en el contenido, no en tu navegador.',
  'error.safe': 'Tu progreso está guardado en este navegador. No se borró nada.',
  'error.found': 'Problemas encontrados: {count}',
  'error.file': 'Archivo',
  'error.field': 'Campo',
  'error.fixTitle': 'Cómo corregirlo',
  'error.fix1': 'Abre el archivo que aparece arriba.',
  'error.fix2': 'Ve al campo. Un punto separa los pasos, por ejemplo title.es.',
  'error.fix3': 'Agrega o corrige el texto. Cada campo necesita inglés y español.',
  'error.fix4': 'Ejecuta otra vez la revisión de contenido.',
  'error.reload': 'Revisar otra vez',
  'error.buildNote':
    'La compilación ejecuta la misma revisión, así que un archivo que falla aquí no llega a una versión publicada.',
  'error.checkLanguage': 'La revisión informa en inglés.',
  'error.docs': 'Esquema: docs/CONTENT-SCHEMA.md',

  'policy.title': 'Cómo aprobar',
  'policy.lead':
    'Las mismas reglas valen para cada módulo y cada proyecto final.',
  'policy.rule.score':
    'Da 10 de 10 respuestas exactas en cada evaluación. Una respuesta incorrecta hace fallar el intento.',
  'policy.rule.all':
    'Aprueba los {modules} módulos y los {capstones} proyectos finales obligatorios.',
  'policy.rule.critical':
    'Escribe tu explicación en cada parte. Un campo vacío detiene el envío y no usa ningún intento.',
  'policy.rule.evidence':
    'Escribe notas para cada proyecto final obligatorio. El curso comprueba las respuestas, pero no verifica el código.',
  'policy.rule.excel':
    'La extensión opcional de Excel no se califica y no hace falta para completar el curso.',
  'policy.check.title': 'Lista de finalización del curso',
  'policy.check.eligible': 'Todos los requisitos obligatorios están cumplidos.',
  'policy.check.pending': 'Todavía te queda trabajo. Esta lista muestra lo que falta.',
  'policy.check.note':
    'El curso no da ningún certificado.',
  'policy.check.link': 'Abrir el plan de estudios',
  'policy.met': 'Cumplido',
  'policy.outstanding': 'Pendiente',
  'policy.count': '{done} de {total}',
  'policy.open.assessments': 'Quedan {count} módulos abiertos.',
  'policy.open.capstones': 'Quedan {count} proyectos finales obligatorios abiertos.',
  'policy.open.verification': '{count} proyectos finales sin evidencia.',
  'policy.open.criticalErrors':
    '{count} módulos tienen un intento fallido y ningún aprobado.',
  'policy.open.excel': 'Quedan {count} pasos de Excel abiertos.',
  'policy.openOne.assessments': 'Queda 1 módulo abierto.',
  'policy.openOne.capstones': 'Queda 1 proyecto final obligatorio abierto.',
  'policy.openOne.verification': '1 proyecto final sin evidencia.',
  'policy.openOne.criticalErrors':
    '1 módulo tiene un intento fallido y ningún aprobado.',
  'policy.openOne.excel': 'Queda 1 paso de Excel abierto.',
  'policy.item.assessments': 'Evaluaciones y módulos',
  'policy.item.capstones': 'Proyectos finales obligatorios',
  'policy.item.verification': 'Evidencia de verificación',
  'policy.item.criticalErrors':
    'Ningún módulo con un intento fallido y sin aprobar',
  'policy.item.excel': 'Extensión de Excel',
};
