# Operación en Orca

Las rutas de los scripts y los archivos personales parten de la raíz de la skill. Consulta los datos al inicio y guárdalos solo después del visto bueno. Si algo depende de una elección, sigue el acuerdo vigente.

## Dónde consultar

| Proveedor | `--agent` | Modelos | Cuota en `orca account list --json`, dentro de `result.rateLimits` |
| --- | --- | --- | --- |
| Claude Code | `claude` | `orca agent models --agent claude` | `claude`: `session` (5 horas) y `weekly` (semana). `fableWeekly`, cuando aparece, es una cuota aparte |
| Codex | `codex` | `orca agent models --agent codex` | `codex`: `session` y `weekly`. Hay un plan sin período de 5 horas |
| Antigravity | `antigravity` | `orca agent models --agent antigravity` | `antigravity.buckets`. Hay dos cuotas, una para Gemini y otra para Claude y GPT. `session` y `weekly` solo muestran la de Gemini |
| Gemini CLI | `gemini` | Orca no elige el modelo y rechaza `--model`. Se aplica el modelo configurado en Gemini CLI, que incluso puede cambiar por sí solo. En el catálogo, escribe `configurado` sin intentar adivinar cuál es | `gemini` |
| OpenCode | `opencode` u `opencode2`, el que aparezca habilitado | `orca agent models --agent <el mismo id>`. Si falla, `opencode models` | `opencodeGo`, solo para quien usa el plan OpenCode Go. Con una clave de API, el cobro es por uso y no hay período de cuota |
| Otro | el `id` de la lista | `orca agent models --agent <id>` | la clave del mismo nombre |

- **Proveedores habilitados.** Usa `orca agent installed --json`. Si un proveedor instalado en el equipo no aparece en la lista, está deshabilitado en Orca. Di en una línea que está instalado y que se puede habilitar en Settings → Agents. Sigue con los que ya están habilitados.
- **El panel terminó con `ERRO` (error).** Haz lo que indica el mensaje y vuelve a ejecutarlo en un minuto. Si vuelve a fallar, no tienes lectura de cuota. Avisa al usuario y haz lo que eligió para ese caso.
- **Una lectura vacía no equivale a cero.** Si `status` es distinto de `ok`, no hay lectura. Si el período es nulo y figura `status: ok`, el plan no informa de ese período. `SEM LEITURA NOVA` (sin lectura nueva) significa que el período se renovó y Orca aún no actualizó la lectura. Vuelve a ejecutar el panel en un minuto. Si sigue sin haber lectura, avisa al usuario y haz lo que eligió para ese caso.
- **Cuentas.** La cuota corresponde a la cuenta activa. Cambiar de cuenta es decisión del usuario. No guardes el correo de la cuenta en el catálogo, en una spec ni en un informe.

## Catálogo

La skill solo trae la plantilla vacía, `catalogo.modelo.es.md`, sin modelos. Después del visto bueno, crea `catalogo.md` a partir de la plantilla solo si todavía no existe. Actualiza los campos autorizados con los modelos que Orca muestre en este equipo y con lo que averigües sobre ellos. Incluye solo proveedores habilitados en Orca. Basta con uno. El catálogo es personal y queda fuera de Git. No edites la plantilla vacía, no copies el catálogo de otra persona ni sugieras proveedores que el usuario no use.

El panel compara el catálogo con Orca mediante este formato. Escribe el proveedor sin acentos graves y con el mismo nombre que en `--agent`, y el modelo entre acentos graves. Si dos proveedores tienen el mismo modelo, incluye una fila por proveedor.

### Investigación

Hazla tú, sin un worker, antes de hablar con el usuario. Orca indica qué modelos existen en esta cuenta. La página oficial del fabricante explica para qué sirve cada uno. No los clasifiques de memoria ni por el nombre. Tu entrenamiento es anterior a los modelos.

| Modelos | Fuentes oficiales en texto |
| --- | --- |
| Claude | [modelos](https://platform.claude.com/docs/en/models/overview.md), [cómo elegir](https://platform.claude.com/docs/en/about-claude/models/choosing-a-model.md) |
| GPT, en Codex | [cómo elegir](https://developers.openai.com/api/docs/guides/model-selection.md), [modelos en Codex](https://learn.chatgpt.com/docs/models.md), [precios](https://developers.openai.com/api/docs/pricing.md) |
| Gemini | [cómo elegir](https://aistudio.google.com/docs/choosing-a-model.md), [modelos](https://aistudio.google.com/docs/models.md) |
| Antigravity | [modelos y planes](https://antigravity.google/docs/models.md). Para saber para qué sirve cada uno, consulta la fuente del fabricante de Gemini, Claude o GPT |
| OpenCode | [cómo enumera los modelos](https://opencode.ai/docs/models.md). Para saber para qué sirve cada uno, consulta el sitio del fabricante del modelo |
| Otro modelo o un enlace que cambió | busca en el sitio del fabricante. Los blogs de terceros y las clasificaciones no sirven como fuente |

Para cada modelo, averigua para qué lo recomienda el fabricante, qué aconseja dejar a otro modelo y el precio de la API. El precio solo sirve para comparar modelos del mismo fabricante. No indica cuánto consume de la cuota del plan. Si el dato no aparece, indica «la fuente no lo informa».

### Propuesta

1. Propón la versión más reciente de cada línea de modelos que Orca enumera. Las versiones anteriores, los alias y los perfiles especiales van en «Fuera de la escala», en una fila por proveedor, para que no vuelvan a aparecer como novedades.
2. **Capacidad** compara los modelos de un mismo proveedor en el orden que indica el fabricante: fuerte, medio y débil. Si falta un nivel, déjalo en blanco. Un modelo que cuesta mucho más que los demás aparece aparte como `tope` y el usuario decide si se ejecuta y cuándo.
3. **Antigravity tiene una escala por cuota**, una para Gemini y otra para Claude y GPT. La columna Capacidad indica cuál: `fuerte (Gemini)`, `fuerte (Claude y GPT)`.
4. Si Orca no elige el modelo de un proveedor, usa una sola fila con capacidad `único` y modelo `configurado`.
5. La clasificación del usuario tiene prioridad sobre la tuya. Si aparece un modelo nuevo, avisa en una línea y propón en qué nivel quedaría, sin cambiar lo que el usuario eligió.
6. **El plan importa tanto como el modelo.** Un modelo puede rendir muy bien y agotar la cuota semanal de un plan más pequeño. Solo el uso permite saberlo. Mide el consumo y anótalo.
7. Anota la fecha de la investigación y el enlace que respalda cada clasificación.

## Cuota

Los límites aceptados se guardan en `limites.json`, en porcentajes. `padrao` (valor predeterminado) se aplica a todos. Un límite con el nombre de un proveedor tiene prioridad sobre el general. `ritmo` (ritmo de consumo) es opcional. Indica la diferencia en puntos entre el consumo semanal y la parte de la semana que ya pasó a partir de la cual se emite el aviso. `semana` (período semanal) identifica la cuota de la semana.

```json
{"padrao": {"5h": <n>, "semana": <n>}, "<proveedor>": {"semana": <n>}, "ritmo": <n>}
```

El número incluye todo lo consumido en el período, tanto lo que el usuario usó fuera de aquí como lo que consume tu propia conversación.

- **Antes de cada lanzamiento**, ejecuta `node <carpeta de esta skill>/scripts/painel.mjs --cotas`. Si aparece `LIMITE` (límite) en cualquier período, aplica la decisión antes de lanzar. Sigue con ese proveedor solo si el usuario autorizó continuar en ese caso. En Antigravity, revisa la cuota del grupo del modelo. Los workers que ya estén en ejecución terminan, a menos que el usuario pida detenerlos.
- **Sin límite acordado**, el panel muestra `SEM LIMITE COMBINADO` (sin límite acordado). Si el usuario eligió trabajar sin límite, continúa sin activar la vigilancia. Si aún no eligió, pregunta.
- **Con un worker en ejecución y un límite acordado**, `node <carpeta de esta skill>/scripts/painel.mjs --vigiar <min> --por <min>` vuelve a leer la cuota en segundo plano con la frecuencia indicada y termina con `LIMITE ATINGIDO` (límite alcanzado, código de salida 3) o `PERDEU A LEITURA` (se perdió la lectura, código de salida 4). Si se acaba el tiempo y sigue activo algún worker, inicia otra vigilancia. Cuando todos terminen, ciérrala. Solo sirve si tu herramienta avisa cuando termina un comando en segundo plano. Si no avisa, ejecuta `--cotas` con cada mensaje de los workers, elige preferentemente tareas cortas para que no pase mucho tiempo sin revisar y cuéntaselo al usuario.
- **Si se pierde la lectura o la vigilancia termina con `ERRO`**, no vuelvas a lanzar un worker con ese proveedor antes de hacer lo que el usuario eligió para ese caso.
- **`RÁPIDO DEMAIS` (consumo demasiado rápido)** solo aparece si el usuario pidió el aviso de ritmo. Avísale y sugiere qué cambiar.
- **Mide el consumo.** Compara la cuota semanal antes y después de la ronda y anota en el catálogo el trabajo, la diferencia y los modelos que se ejecutaron. La diferencia solo se puede atribuir a un modelo cuando se ejecutó por su cuenta. Si la cuota semanal se renovó durante la ronda o cambió la cuenta, descarta la medición. Si un modelo consume mucho, díselo al usuario. Él decide si lo retira.
- **`AVISO` (advertencia) sobre `limites.json`.** Si hay un nombre mal escrito, confirma antes de corregir el archivo personal. Si se trata de un proveedor que el usuario deshabilitó, sigue sin él.

## Selección automática opcional

Úsala solo con autorización y entre alternativas equivalentes para el rol. Respeta las restricciones de costo, modelo, esfuerzo, proveedor e independencia. Si alguien fijó un modelo, no lo sustituyas. Revisa `--cotas` como de costumbre. Sin Node, consulta directamente la salida de los comandos de Orca y sigue la selección manual. No uses la automatización si no tienes certeza sobre el equipo, la cuenta activa o la correspondencia entre el modelo y el grupo.

- En el equipo local, sin redirigir el entorno, pasa a `node <carpeta de esta skill>/scripts/painel.mjs --escolher` por la entrada estándar una lista JSON en orden de preferencia. Los campos son `agente` (agente), `modelo` (modelo), `esforco` (esfuerzo) y `grupo` (grupo) en este ejemplo ficticio: `[{"agente":"a","modelo":"m","esforco":"medium"},{"agente":"b","modelo":"n","grupo":"grupo exacto"}]`. Usa los ID vigentes. Omite el esfuerzo solo si se puede elegir libremente o si no se informa. Indica el grupo exacto cuando tenga una cuota separada. Si el plan confirmado solo tiene un período semanal y el límite predeterminado también incluye uno de 5 horas, añade `"janelas":["semana"]` (`janelas` significa «períodos de cuota») a esa opción. Declara períodos concretos solo si tienes pruebas del plan, nunca porque falte una lectura. El panel exige una coincidencia exacta y aplica los límites a todos los períodos recibidos. Si el modelo consume cuota de más de un grupo o no se puede fijar, exclúyelo de la automatización.
- La salida `escolha` (opción elegida) indica la posición a partir de 1. Para cada opción, el panel calcula el margen más pequeño entre el consumo y el límite, en puntos porcentuales. Descuenta de cada período el margen opcional `reserva` (reserva), en puntos. Gana el mayor margen restante. Si la persona prefiere usar la cuota que vence antes, añade `--renovacao`. Así se prioriza primero la renovación más próxima del período con menos margen y después el margen. En caso de empate, se respeta el orden de la lista. El margen no es una reserva en el proveedor. Si hay una cuenta administrada, `vinculo` (vínculo) es el identificador local que se deriva de la cuenta activa. Para fijarla, pasa ese valor en `conta` (cuenta) dentro de la alternativa autorizada. Si se fijó la cuenta, un identificador ausente o distinto descarta esa alternativa. No divulgues el vínculo. Revisa la cuenta en el equipo anfitrión antes de usarla. El panel no puede ver el saldo individual de las cuentas inactivas ni impedir que otra aplicación cambie la cuenta. `avaliadas` (opciones evaluadas) muestra el motivo de descarte o el margen, el período y la fecha de renovación en milisegundos desde la época Unix. Explica el motivo al usuario sin divulgar datos personales.
- Se descarta una opción si la lectura tiene más de 15 minutos, falta un período acordado, la renovación es desconocida o ya pasó, falta el límite o ya se alcanzó, o el modelo o el esfuerzo no están disponibles. No inventes un límite para un plan que omite un período. Si no hay ninguna opción (código de salida 2) o hay un error o un aviso de configuración que afecta a la selección, no lances un worker automáticamente. Sigue lo acordado para ese impedimento.
- El panel no cambia de cuenta, no reserva saldo ni inicia workers. Vuelve a evaluar cada inicio, cada intento y cada vez que retomes un trabajo con un nuevo lanzamiento. Revisa la configuración efectiva en el comprobante. Si la tarea ya está en ejecución, no la dupliques para cambiar de modelo.

## Cómo iniciar un worker

- **Worktree.** Para iniciar una entrega o una tarea paralela, cada ejecutor trabaja en su propia copia. Nunca pongas dos workers a la vez en la misma carpeta. Usa `orca orchestration worker-start --worktree new-child --name <nombre> --base-branch <base>`, donde `<base>` es la base actualizada de la entrega (o la branch del sprint para auxiliares). Si el orquestador está en otro repositorio, sustituye `new-child` por `new-top-level --repo id:<id>` (el ID sale de `orca repo list --json`). No uses `current`, que coloca al worker en la carpeta del orquestador.
- **Modelo.** Pasa `--model` y `--effort` según el catálogo y las preferencias. Si el agente rechaza `--model`, como Gemini CLI, omite las dos opciones. Si el modelo muestra `não informado` (sin información) para el esfuerzo, omite solo `--effort`. Si el esfuerzo es incompatible, usa una alternativa ya autorizada. En cada inicio, ejecuta `orca orchestration worker-show --dispatch <id> --full --json` y revisa `result.worker.startOptions.launch.effective` o `result.settings.runtime` según la versión. Si el modelo no aparece, no lo des por sentado. Si es otro modelo, avisa y continúa solo con autorización.
- **OpenCode.** `opencode` solo acepta `--model` en una worktree que ya existe. Créala con `orca worktree create --name <nombre> --base-branch <base>` y pasa `--worktree name:<nombre>`. `opencode2` recibe el modelo como `proveedor/modelo` y solo en el modo Chat. Si se rechaza el lanzamiento, confirma el estado antes de volver a intentarlo. Omite el modelo y el esfuerzo solo si el usuario autorizó usar la configuración de OpenCode.

- Para continuar en una carpeta ya abierta, usa `--worktree path:<ruta absoluta>` después de que salga quien la ocupa. Haz la prueba independiente en una copia limpia del commit exacto. En un merge local, trabaja un solo responsable en la carpeta de destino limpia. No uses una carpeta con cambios ajenos.
- Una vez hecho el lanzamiento, espera la notificación de Orca. No confundas la falta de respuesta con un fallo. Al retomar, consulta `worker-show` y la tarea antes de repetir el lanzamiento o sustituir a un worker.
