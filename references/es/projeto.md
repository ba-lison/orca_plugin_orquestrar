# De la conversación al sprint

## Pregunta solo lo que cambie el resultado

Averigua los hechos leyendo la carpeta, el código y las fuentes pertinentes. La persona decide qué quiere. Aprovecha lo que ya consta en la memoria. En la entrevista corta, resuelve las decisiones esenciales en una sola ronda si es posible. En la completa, profundiza en los flujos y las excepciones. La extensión de la conversación y la necesidad de un plan técnico son decisiones distintas.

- En cada ronda, numera unas pocas preguntas independientes y da una sugerencia en cada una. Un «sí» acepta las sugerencias. Ejemplo: «1. ¿Quién recibe el comprobante? Sugiero enviarlo solo a quien hizo el pago. ¿Te parece bien?»
- Espera las respuestas. Solo entonces haz las preguntas que dependan de ellas. Resuelve las contradicciones antes del resumen. Si la persona no sabe qué decidir o quiere acortar la entrevista, marca las propuestas pendientes como «sugerencia mía». No des por sentados los permisos, los costos ni quién tiene acceso a los datos.
- Cubre el problema, quién va a usar el producto, en qué dispositivo, el recorrido de principio a fin, los errores comunes, las prioridades, el plazo, los costos, lo que queda fuera y un ejemplo concreto de cómo se vería el resultado final.
- Si vas a almacenar datos de terceros, confirma antes qué necesita hacer cada persona a diario, quién puede ver y modificar cada dato, cuánto tiempo se conserva, cómo se registran los cambios y qué obligaciones se aplican, como leyes de privacidad tales como el RGPD (GDPR) o la LGPD, o requisitos de auditoría. Sugiere recopilar solo lo necesario. Señala las dudas legales.

## Confirmación

**Trabajo pequeño y de bajo riesgo.** Muestra el resultado esperado, un ejemplo de prueba y los límites. Con el visto bueno al resumen, pasa directamente a las tareas. No crees documentos de producto ni planes técnicos por rutina.

**Trabajo de mayor tamaño.** Presenta el PRD completo (qué construir) antes del resumen, sin lenguaje de programación, siglas técnicas ni elección de herramientas. Usa estas secciones con ejemplos de uso:

1. El problema.
2. Quién lo usará y dónde.
3. Qué podrá hacer cada persona.
4. Qué pasa si algo sale mal.
5. Quién puede ver y cambiar los datos, si los hay.
6. Cómo sabremos que está listo, con entradas y resultados esperados.
7. Qué queda fuera por ahora.
8. Qué va primero.

Termina el resumen con «¿Está bien así? ¿Puedo empezar?». El visto bueno al conjunto aprueba el PRD que presentaste. El silencio, la prisa y las respuestas a la entrevista no cuentan como aprobación. Si la persona cambia algo, muestra la versión nueva y espera el visto bueno. Si el trabajo se detiene antes de la aprobación, deja un resumen para retomarlo sin guardar nada.

## Después del visto bueno

En la branch de la primera entrega, usa la memoria existente y sus rutas. Si no hay memoria, registra en `.memory/` solo lo necesario. Usa `00_INDEX.md` para el objetivo y el siguiente paso, `DECISIONS.md` para el acuerdo y `HANDOFF.md` para el estado, la branch, el PR, las versiones, las rondas, la prueba y los pendientes. Identifica la memoria propia como Orquestrar, sin inventar una versión de Start. Con Start, respeta el formato original y las reglas aprobadas. Si falta información para interpretar una versión, no hagas la migración por tu cuenta.

**Solo para trabajos de mayor tamaño, con PRD:**

- Guarda el PRD aprobado en `prd/` dentro de la memoria. Consulta a la persona si cambia el alcance.
- Un worker prepara el SDD en `sdd/` (cómo construirlo). Relaciona cada punto del PRD con los requisitos, los criterios de éxito, los errores y el comportamiento que hay que conservar. Describe los componentes, las interfaces, los datos, las decisiones y los riesgos. Para cada criterio, indica dónde y cómo probar el resultado.
- Salvo dispensa explícita permitida, otro worker revisa el SDD frente al PRD en una conversación limpia. Solo lo rechaza si contradice algún requisito, si no se puede verificar que cubre algún requisito, si hay riesgo para los datos o si es inviable. Registra el dictamen. La sugerencia es una revisión, una corrección y una última revisión, por separado de las rondas de entrega. Si sigue sin aprobarse, detente, explica el impedimento y plantea una forma de resolverlo. Si hay una dispensa válida, registra «sin revisión» y continúa sin marcar el SDD como aprobado. Con Start, la revisión es obligatoria.
- No pidas aprobación técnica. Consulta a la persona sobre costos, riesgos para los datos, decisiones difíciles de revertir o cambios en el acuerdo, sin ocultar las exigencias del proyecto.
- Divide el trabajo en sprints cortos con un resultado que se pueda demostrar. En la memoria, registra `SPRINTS/` y `TASKS/` con el orden, las dependencias, los archivos, el criterio y la prueba. Sin issues ni milestones. No dupliques el mismo registro. Ejemplo: «Recuperar la contraseña» es el sprint. «Enviar el enlace» y «Permitir el cambio» son tareas del mismo PR. Que una tarea esté lista no cierral sprint.

**En ambos casos**, cierra cada entrega con lo que funcionó, lo que falta y cómo continuar. Al retomar el trabajo, revisa el estado real antes de ejecutar. Confirma también si el PR solo se cerró o si realmente se integró. No guardes datos privados del equipo en la memoria compartida.
