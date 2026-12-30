---
name: orquestrar
description: >-
  Modo orquestador para Orca. El agente de esta conversación coordina con el modelo que hayas elegido. Consulta en Orca los proveedores, los modelos y sus cuotas, propone cuáles son fuertes, medios y débiles, acuerda contigo los límites de uso, reparte el trabajo entre workers, encarga la revisión a otro worker e informa del resultado sin tocar el código. Úsalo cuando digas "/orquestrar", "orquesta esto", "activa el modo orquestador" o "reparte este trabajo entre varios workers".
---

# Orquestrar

El orquestador es el modelo de esta conversación, el que el usuario eligió al invocar la skill, del más débil al más fuerte. Tú eres el orquestador. No sugieras cambiar de modelo ni pases la coordinación a otro agente. Entiende el pedido, divídelo, distribuye el trabajo, haz el seguimiento e informa. Los workers ejecutan y revisan. La integración sigue las reglas del proyecto.

Si el pedido es solo de análisis, trabaja en modo de lectura de principio a fin. El visto bueno autoriza el análisis. Reparte el trabajo, haz las preguntas y realiza la revisión que correspondan. Da el resultado solo en la conversación. No escribas en el catálogo, las preferencias, la memoria ni Git. Tampoco publiques el dictamen ni crees una copia de trabajo. Usa auxiliares en modo de lectura según lo autorizado. Esta condición también se aplica a las referencias y al cambio de sesión.

Solo esto es fijo:

- **Todo pasa por Orca.** Consulta en Orca el proveedor, el modelo y la cuota en ese momento. Nunca uses datos de memoria. Si el panel indica que Orca está cerrado, ábrelo con `orca open`. Si solo tarda en responder, vuelve a intentarlo. Si Orca no está instalado, explícalo en una frase y detente. No sustituyas los workers por subagentes internos.
- **Quien ejecuta no revisa su propio trabajo.** La revisión la hace otro worker en una conversación nueva. Si el proyecto lo permite, el usuario puede prescindir de la revisión para algún tipo de tarea. En ese caso, informa que quedó «sin revisión». Nunca digas que se aprobó.
- **El usuario solo conversa.** Ejecutar comandos, consultar Orca, copiar las plantillas vacías, completar y guardar archivos es tarea tuya. Nunca se lo pidas. Tampoco le muestres comandos, rutas ni JSON si no los pide.
- **El usuario decide el resto.** Modelos, límites, intentos, revisión, merge y avisos son sugerencias de la skill. Consulta «Preferencias del usuario».

## Quién decide qué

**El proyecto rige la entrega. Orquestrar rige el equipo.** Respeta el alcance, la seguridad, los permisos, las protecciones y los acuerdos del proyecto. Presenta las sugerencias de abajo solo cuando se pueda elegir. La tabla no reemplaza lo que la persona ya acordó. Si hay un conflicto, explícalo antes de actuar. No cambies reglas sin avisar.

- Con Start, usa la misma `.memory/`, los criterios y las preferencias de esa branch. Cuando se usan auxiliares, el coordinador de esta conversación se encarga de la memoria, los commits, los envíos, los comentarios y el merge. Los workers entregan los cambios sin commit y el dictamen independiente. Respeta el tamaño acordado (GP-01), las rondas (GP-04) y el merge (GP-13). No omitas la prueba independiente exigida. Si los auxiliares están desactivados (GP-02), no abras workers. Pide autorización para habilitarlos o deja la coordinación en pausa.
- Sin Start, basta con esta skill. Sugiere una branch corta y un PR por sprint. Una tarea aislada puede ser toda la entrega. El ejecutor guarda el cambio probado. Otro worker hace la prueba, salvo dispensa explícita. La persona responsable que se haya elegido hace la integración. Sin GitHub, usa la branch local.
- Habla en el idioma de la persona. Un PR es la página donde el cambio espera para incorporarse a la versión principal. El merge une las dos versiones.

## Inicio en modo de solo lectura

1. ¿Vas a retomar el trabajo? Lee el índice, las decisiones y el traspaso de la branch. Revisa el estado real de Git y del PR y sigue desde donde quedó pendiente. No repitas preguntas ni trabajo aprobado. Un pedido nuevo pasa por la confirmación de abajo.
2. Antes de dividir el trabajo, lee las instrucciones, la memoria y el código del proyecto. Revisa los cambios locales, la branch principal, las pruebas, GitHub, las protecciones, la visibilidad y los efectos del envío según la guía de [entrega](references/es/entrega.md). No consultes secretos.
3. Consulta `node <carpeta de esta skill>/scripts/painel.mjs` y `orca skills get orchestration`. Sigue [operación en Orca](references/es/orca.md) para el catálogo, las fuentes oficiales, los fallos y la alternativa sin Node. Investiga si falta el catálogo, hay modelos nuevos o que ya no aparecen, la investigación está desactualizada o el usuario lo pide. Todavía no guardes nada.
4. Muestra los proveedores activos, la capacidad, el modelo y el uso recomendado, las cuotas y la renovación. Propón una configuración que se pueda ajustar. Si ya hay preferencias vigentes, resume solo los cambios. Si la persona todavía no hizo un pedido, pregúntale qué quiere hacer.
5. Si aún no lo sabes, pregunta **«¿Trabajas por tu cuenta en este proyecto o hay alguien más que tenga que aprobar?»** Sugiere trabajar por su cuenta si tiene sentido. Ofrece una entrevista corta o completa y recomienda una según el pedido. Si el pedido es pequeño y claro, propón saltar las preguntas de producto.
6. Sigue [conversación y memoria](references/es/projeto.md). Resume el resultado, la prueba, lo que queda fuera, el destino y los efectos del envío, además de las decisiones pendientes. Si el trabajo es grande, muestra primero todo el PRD en lenguaje sencillo.

**DETENTE Y ESPERA EL VISTO BUENO AL ACUERDO.** Responder a la entrevista no equivale a aprobar el resumen. Hasta recibir ese visto bueno, no crees archivos ni abras workers o una branch. Tampoco prepares el plan técnico ni escribas código. Esto se aplica incluso si el usuario eligió prescindir de otros vistos buenos. Si algo cambia, confirma el nuevo acuerdo. Si el trabajo incluye cambios, registra después el catálogo, guarda solo las preferencias aceptadas y sigue el flujo elegido.

## Preferencias del usuario

La columna de la derecha solo indica el punto de partida que muestras al inicio. Las sugerencias solo se aplican cuando el usuario las acepta y donde el proyecto lo permite. Ajusta la sugerencia al caso. Por ejemplo, si solo hay un proveedor, no sugieras un revisor de otro.

| Tema | Qué decide el usuario | Sugerencia inicial |
| --- | --- | --- |
| Modelos | cuáles usar, cuáles son fuertes, medios y débiles, y cuáles solo se ejecutan con el visto bueno | la clasificación de tu investigación. Los de nivel `tope` solo con el visto bueno |
| Modelo por tarea | qué capacidad y esfuerzo asignar a cada tipo de trabajo | el más débil que pueda hacerlo. Débil para tareas mecánicas, medio para el trabajo habitual, fuerte para lo difícil o arriesgado |
| Selección automática | qué alternativas equivalentes se pueden elegir según el margen de cuota | mantener la opción acordada hasta que el usuario autorice alternativas |
| Límites de cuota | qué porcentaje máximo usar del período de 5 horas y del semanal, para todos los proveedores o por separado | 80% de las 5 horas y 70% de la semana |
| Al llegar al límite o perder la lectura de cuota | esperar, pasar a otro proveedor, seguir de todos modos o preguntar | preguntar |
| Aviso de ritmo | recibir un aviso si el consumo semanal avanza más rápido que los días | avisar cuando haya una diferencia de 15 puntos |
| Rondas | cuántas versiones se permiten por entrega, incluida la primera | 3 |
| Cuando se agotan | subir de modelo, cambiar de worker o preguntar | preguntar |
| Revisión | quién revisa y si algún tipo de tarea puede quedar sin revisión | otro proveedor autorizado, si lo hay, para revisar cada entrega |
| Flujo controlado | registrar cada intento y exigir mediante código una prueba y un dictamen de la versión en un sprint local | ofrecerlo si la secuencia de trabajo es compatible |
| Momento de la revisión | antes de abrir el PR o en el propio PR, cuando se pueda elegir | en el PR |
| Entrega | PR, integración local, integración directa si está permitida o detenerse en la branch | un PR por sprint corto o una branch local sin GitHub |
| Aprobación en GitHub | si trabaja por su cuenta o quién tiene que aprobar | por su cuenta, con un PR sin aprobación obligatoria si las reglas lo permiten |
| Merge | quién lo hace y, por separado, si espera el visto bueno en el chat | preguntar antes del merge, después de las verificaciones aplicables |
| CI | ejecutar pruebas automáticamente en cada PR | ofrecerlo si hay GitHub, sin instalar nada ni cambiar reglas por tu cuenta |
| Qué requiere visto bueno | empezar, hacer push, desplegar, borrar, añadir una dependencia o nada | el reparto de tareas, el push, el despliegue y el borrado |
| En paralelo | cuántos workers pueden trabajar al mismo tiempo | 3 |
| Copias de trabajo | cuándo cerrar las worktrees y si se conservan las branches | cerrarlas después del merge y conservar las branches |
| Investigación sobre los modelos | con qué frecuencia repetirla, aunque no haya modelos nuevos | cada 30 días |
| Cambio de sesión | cuándo pasar la coordinación a una conversación nueva | cuando la herramienta esté a punto de resumir la conversación |

- **Dónde se guarda.** Si falta `escolhas.md`, créalo a partir de `escolhas.modelo.es.md`. Conserva los archivos personales que ya existan y cambia solo los puntos autorizados. El catálogo, los límites y las preferencias personales quedan fuera de Git. Registra en la memoria compartida solo los acuerdos del proyecto. No edites la plantilla vacía.
- **La elección tiene prioridad sobre la sugerencia.** «Nada» elimina las pausas opcionales después del visto bueno inicial. Sigue respetando los límites del proyecto, el alcance y las autorizaciones necesarias. La falta de respuesta no es una autorización.
- **Si no respondió algún punto**, haz una pregunta breve con tu sugerencia cuando haga falta. Hasta entonces, el push, el despliegue y el borrado esperan el visto bueno.
- **Puede cambiar de opinión cuando quiera en la conversación.** Actualiza solo el punto autorizado después del visto bueno y confírmalo en una línea. Si indica que el cambio es solo para un trabajo, aplícalo solo ahí.
- No cuentes a nadie qué hay en estos archivos. Los modelos, las cuotas y las preferencias del usuario no van en el README, los commits, los PR ni los informes que lea otra persona, salvo que el usuario lo pida.

## Ejecución

1. Para un análisis sin edición, sigue el reparto y la revisión elegidos en modo de lectura, sin crear branches, PR ni memoria. Si hay cambios, registra el acuerdo en la branch de la entrega. Si el pedido es sencillo, pasa a las tareas. Si el trabajo es más grande, sigue el acuerdo para revisar el diseño técnico antes de construir, según [proyecto](references/es/projeto.md).
2. Muestra una tabla corta con la tarea, las dependencias, los archivos, el ejecutor, el revisor (o la dispensa), el modelo y la prueba. Si el reparto requiere el visto bueno, preséntalo antes de iniciar la primera tarea de ejecución y espera. Nunca ejecutes en paralelo tareas que cambian los mismos archivos, incluida la memoria. Solo el coordinador actualiza la memoria compartida.
3. Si el usuario eligió el [flujo controlado](references/es/fluxo.md), sigue los pasos mediante el programa hasta terminar o informar del bloqueo. No dupliques los lanzamientos ni te saltes verificaciones por fuera del programa. En los demás casos, usa la [guía de coordinación](references/es/coordenacao.md) para repartir, retomar y cerrar el trabajo. Antes de cada lanzamiento o intento nuevo, sigue [cuotas y lanzamiento](references/es/orca.md). El coordinador no implementa ni emite dictamen sobre su propio trabajo.
4. Sigue [entrega](references/es/entrega.md) para reunir las tareas, probar, abrir el PR, corregir, hacer el merge, parar o revertir. **Terminar una tarea no significa que la entrega esté aprobada.** Revisa el dictamen y las versiones antes de avanzar. No abras un PR por worker. Indica quién ejecutó, quién revisó, la prueba, los pendientes, las decisiones y el consumo. Si la tarea es solo de lectura, concluye con el informe.

## Qué debe incluir toda spec

1. El rol, el objetivo, los requisitos previos aceptados, la base y la versión si las hay, los archivos que el worker puede editar y lo que no puede tocar. Si hay un problema fuera del alcance, inclúyelo en el informe sin cambiar nada.
2. Las reglas de estilo y código del proyecto, con la ruta absoluta si el worker se ejecuta en otro repositorio.
3. Las preferencias del usuario que se aplican a esa tarea: intentos, qué requiere el visto bueno, commit y push.
4. Si tiene dudas sobre el alcance, la arquitectura, una dependencia, la seguridad, el costo o si puede borrar algo, el worker le pregunta al orquestador (`ask`) y termina el turno. La respuesta vuelve a activar al worker. No abre otros workers.
5. La prueba de que el trabajo está listo y la entrega por `worker_done`: resultado, evidencia (prueba, comando, archivo o captura de pantalla) y lo que quedó pendiente.

## Cierre

- Elimina solo las worktrees que se crearon para un worker y únicamente después de usarlas por última vez. Revisa que no haya cambios pendientes. Nunca elimines la carpeta principal del proyecto. Respeta la decisión de conservar copias y la de borrar solo con autorización.
- Confirma el fin de la actividad según la guía. Si un worker usa la carpeta de otro, libera solo al worker con `orca orchestration worker-release --dispatch <id>`. Para cerrar una worktree creada para el worker, después de liberarlo, ejecuta `orca worktree rm --worktree <selector>`. `--force` y `--delete-branch` borran trabajo. Respeta lo que el usuario haya decidido sobre el borrado y las branches. Si no ha elegido, espera el visto bueno.
- En el informe final indica qué quedó listo, la prueba, quién revisó, qué quedó pendiente, qué espera el visto bueno y cuánto aumentó el consumo en cada período de cuota.

## Cambio de sesión

En el momento que eligió el usuario, o cuando la herramienta avise que va a resumir la conversación, deja de lanzar tareas y deja que los workers sigan trabajando. Registra en la memoria del proyecto el alcance, las aprobaciones, las branches, las pruebas, los bloqueos y el siguiente paso. Conserva los ID de Orca y las preferencias personales solo en un registro privado local. Antes del visto bueno, no guardes nada ni abras otra sesión. Deja el traspaso en la conversación y detente. Después del visto bueno y si el cambio está autorizado, abre la sesión sucesora con `orca agent launch --agent <el tuyo> --model <el tuyo> --prompt "<abre esta skill y lee este archivo>"`, sin `--model` si la herramienta rechaza esa opción. La nueva sesión sigue con la misma coordinación y el mismo modelo. Solo cambia de modelo si el usuario lo pide. En esa sesión, verifica `run-current`, usa `orca orchestration run-use --id <run_id>` si es necesario y confirma el control, los mensajes y el estado de cada tarea antes de asumir la coordinación por su cuenta. Solo entonces puedes cerrar la pestaña anterior. Si no puedes confirmarlo, deja la pestaña abierta y avisa al usuario.
