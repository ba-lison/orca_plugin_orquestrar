<picture>
  <source media="(max-width: 599px) and (prefers-color-scheme: dark)" srcset="assets/readme/capa-celular-es-escuro.png">
  <source media="(max-width: 599px)" srcset="assets/readme/capa-celular-es-claro.png">
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/capa-es-escuro.png">
  <img src="assets/readme/capa-es-claro.png" alt="Orquestrar · Un equipo de agentes en Orca. De un portátil salen dos tareas que se reúnen en la pantalla de quien revisa la entrega." width="1280">
</picture>

<h1 align="center">Orquestrar</h1>

<p align="center">Hablas con un agente. Él coordina al equipo en Orca y te muestra qué funcionó.</p>

<p align="center">
  <img src="https://img.shields.io/badge/Requiere-Orca-2347B0?style=flat-square" alt="Requiere Orca">
  <a href="LICENSE"><img src="https://img.shields.io/badge/Licencia-MIT-525A68?style=flat-square" alt="Licencia MIT"></a>
</p>

<p align="center">
  <a href="#cómo-empezar">Cómo empezar</a> &nbsp; / &nbsp;
  <a href="#demostración-y-funciones">Ver funciones</a> &nbsp; / &nbsp;
  <a href="#documentación-y-ayuda">Documentación</a> &nbsp; · &nbsp;
  <a href="README.md">English</a> &nbsp; · &nbsp;
  <a href="README.pt-BR.md">Português</a>
</p>

---

## Sobre el proyecto

Orquestrar es una skill para quienes usan [Orca](https://orca.dev) y quieren repartir el trabajo entre varios agentes de IA. El agente con el que ya estás hablando coordina al equipo. Le cuentas qué necesitas y compruebas el resultado en la misma conversación.

Primero, el agente lee el proyecto y pregunta solo lo que queda por decidir. Cada pregunta incluye una sugerencia. Para un pedido pequeño, basta con confirmar un resumen. Si el pedido es más grande, apruebas una descripción de lo que podrás hacer (PRD). Otro agente revisa el plan técnico (SDD).

Cuando das el visto bueno, el orquestador propone quién se encarga de cada parte. Si autorizas la selección automática, compara los modelos que aceptaste para esa tarea y explica su elección. Puedes dar prioridad al mayor margen de cuota o a la cuota que se renueva primero.

Los agentes pueden trabajar en paralelo en archivos distintos. Si una tarea depende de otra, el orquestador comprueba el primer resultado antes de iniciar la siguiente. Si se interrumpe la conversación, revisa lo que ya ocurrió antes de repetir una acción.

En el [**flujo controlado**](references/es/flujo.md), que es opcional, la tarea principal sigue abierta durante las correcciones. El programa ejecuta las pruebas y solo da paso a la entrega cuando otro agente aprueba la versión probada. Puedes pedir el historial de cada intento. En este modo trabaja un agente a la vez. Requiere Node.js 22 o posterior y una copia local de Git registrada en Orca y sin cambios pendientes.

## Demostración y funciones

### Dos tareas, una entrega

Imagina que pides lo siguiente.

> Quiero que quien olvide su contraseña pueda volver a entrar sin pedir ayuda.

Un agente se encarga de enviar el enlace por correo. Otro crea el formulario para cambiar la contraseña. Son dos **tareas**. Juntas forman un **sprint**, una etapa corta que termina con algo que ya puedes usar.

El equipo trabaja en una copia separada, la *rama*. Cuando pasan las pruebas, la propuesta es abrir **una solicitud de integración (PR) por sprint**. El PR es la página de GitHub que reúne los cambios y el dictamen de quien los probó.

<p align="center">
  <picture>
    <source media="(max-width: 799px) and (prefers-color-scheme: dark)" srcset="assets/readme/sprint-celular-es-escuro.png">
    <source media="(max-width: 799px)" srcset="assets/readme/sprint-celular-es-claro.png">
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/sprint-es-escuro.png">
    <img src="assets/readme/sprint-es-claro.png" alt="Diagrama de un sprint. El envío del enlace y el cambio de contraseña van en un solo PR. Otro agente prueba el acceso con la nueva contraseña." width="900">
  </picture>
</p>

### Quien hace el trabajo no revisa su propio resultado

Un agente que no participó en el desarrollo intenta recuperar la contraseña de principio a fin. Comprueba si el cambio cumple lo pedido y si las pruebas detectarían un error. Este es un ejemplo ilustrativo de dictamen.

> **Rechazado.** Recibí el correo y cambié la contraseña, pero pude usar el mismo enlace por segunda vez. Las pruebas solo cubrían el primer uso.

La corrección y la prueba nueva se añaden al mismo PR. Otro agente vuelve a revisar el resultado. Recibes el resultado, lo que queda pendiente y las decisiones que aún te corresponden.

### Quién decide cuándo se incorpora el cambio

La integración, o *merge*, incorpora el cambio a la versión principal.

- **Si trabajas por tu cuenta**, se sugiere un PR sin aprobación obligatoria cuando el repositorio lo permita. La cuenta que abrió el PR no puede aprobarlo. Otro agente deja el dictamen en un comentario y no tienes que hacer clic en GitHub.
- **Si trabajas en equipo**, la integración también espera la aprobación de la persona elegida.
- **Si no usas GitHub**, una rama local sustituye al PR. El dictamen se guarda de forma local, en tu propio dispositivo.

Decides por separado si quieres confirmar cada integración en el chat o si prefieres que se haga automáticamente al pasar las verificaciones. Las reglas del proyecto siguen vigentes. Si decides omitir una revisión y el proyecto lo permite, el informe indica «sin revisión».

### Cómo continuar o deshacer un cambio

La carpeta `.memory/` guarda el acuerdo, las tareas y el punto en el que te quedaste. Si el proyecto ya usa [Start](https://github.com/ba-lison/Start), Orquestrar aprovecha esa memoria y respeta las reglas de entrega del proyecto. También funciona por sí solo.

Para volver atrás, di «deshaz la última entrega». El agente explica qué va a cambiar y qué no se puede deshacer, como el envío de un correo. En GitHub, un nuevo PR revierte el cambio sin borrar el historial.

## Cómo empezar

1. Abre [Orca](https://orca.dev) y conecta al menos un agente.
2. Pídele al agente que instale la skill con este mensaje.

   > Instala la skill Orquestrar desde https://github.com/ba-lison/orca_plugin_orquestrar en español. Usa el contenido de SKILL.es.md como SKILL.md.

3. Abre una conversación en la carpeta del proyecto y haz un primer pedido pequeño.

   > /orquestrar Cambia el texto del botón «Enviar» por «Enviar pedido» y comprueba que siga funcionando.

4. Revisa el resumen y la configuración sugerida. Indica qué quieres cambiar o confirma para empezar.

Si prefieres instalarla manualmente, [descarga el ZIP](https://github.com/ba-lison/orca_plugin_orquestrar/archive/refs/heads/main.zip), descomprímelo y coloca la carpeta que contiene `SKILL.md` en el directorio de skills de tu agente con el nombre `orquestrar`. La skill, los comandos y los mensajes están en inglés de forma predeterminada y también están disponibles en español y portugués. Para usar Orquestrar en español, reemplaza `SKILL.md` por una copia de `SKILL.es.md` con ese mismo nombre.

## Documentación y ayuda

[Instrucciones de la skill](SKILL.es.md) · [Entrevista y memoria](references/es/proyecto.md) · [Revisión y entrega](references/es/entrega.md) · [Uso de Orca](references/es/orca.md) · [Coordinación del sprint](references/es/coordinacion.md) · [Flujo controlado](references/es/flujo.md)

¿Encontraste un error o tienes una sugerencia? [Abre una issue](https://github.com/ba-lison/orca_plugin_orquestrar/issues). La compatibilidad con OpenCode y Gemini CLI aún es experimental.

### Créditos y materiales de terceros

Orca es un proyecto de código abierto aparte ([stablyai/orca](https://github.com/stablyai/orca)). Orquestrar es independiente y no tiene vínculo con Orca ni cuenta con su respaldo.

Entrevista inspirada en [Grilling](https://github.com/mattpocock/skills/tree/main/skills/productivity/grilling), de Matt Pocock. Flujo de proyecto basado en [Start](https://github.com/ba-lison/Start).

## Autoría y licencia

Desarrollado por [Alison Cruz](https://github.com/ba-lison) · **BALISON**.

Distribuido bajo la [licencia MIT](LICENSE).

---

<p align="center">
  <a href="https://github.com/ba-lison">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/readme/assinatura-escuro.svg">
      <img src="assets/readme/assinatura-claro.svg" alt="Alison · BALISON" width="110">
    </picture>
  </a>
  <br>
  <sub>Tecnología con trazo humano.</sub>
</p>
