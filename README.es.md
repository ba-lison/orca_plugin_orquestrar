<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/capa-es-escuro.png">
  <img src="assets/capa-es-claro.png" alt="Orquestrar · Varios agentes en el mismo proyecto, sin que uno pise al otro" width="1280">
</picture>

<h1 align="center">Orquestrar</h1>

<p align="center">Ejecutar varios agentes de código a la vez suele terminar contigo uniendo su trabajo a mano. Con esta skill para <a href="https://orca.dev">Orca</a>, describes el trabajo una vez: un agente lo divide, cada worker programa en su propia copia del proyecto, y a <code>main</code> solo llega lo que otro worker revisó.</p>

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

Ejecutar agentes en paralelo se convierte en tu trabajo:

- Dos agentes tocan el mismo archivo y uno deshace lo que hizo el otro.
- Una búsqueda de una línea va al modelo más caro y gasta la cuota de la semana.
- Las worktrees siguen abiertas cuando el trabajo termina y se van acumulando.
- Al final, lees cada terminal, unes todo a mano y ejecutas los tests.

Orquestrar es una skill para [Orca](https://orca.dev), la app que ejecuta varios agentes de código en paralelo, cada uno en su worktree. El agente con el que hablas se vuelve el orquestador, sea cual sea su modelo: pregunta, divide el trabajo, elige el modelo de cada tarea, exige las pruebas e informa. No escribe código. Eso lo hacen los workers. Tú solo conversas con él.

Qué cambia:

- **Quien hace no revisa.** Otro worker intenta rechazar cada entrega. Solo se une lo aprobado.
- **El modelo se ajusta a la tarea.** El orquestador ve en Orca los modelos que tienes, lee en las páginas oficiales para qué sirve cada uno y propone cuál es fuerte, medio y ligero. No necesitas saber el nombre de ningún modelo.
- **La cuota tiene el límite que tú pongas.** Sigue la ventana de 5 horas y la semanal de cada proveedor, cuando Orca las informa, y no abre workers nuevos después del límite.
- **Las reglas son tuyas.** La skill sugiere una configuración inicial y pregunta si quieres cambiar algo. Nada viene fijo.

## Demostración y funciones

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/diagrama-es-escuro.png">
    <img src="assets/diagrama-es-claro.png" alt="Diagrama: main arriba; tres workers abren copias; los workers 1 y 2 vuelven después de que otro los revisa; el worker 3 solo lee y se cierra sin volver" width="900">
  </picture>
</p>

<sub>Diagrama del flujo. No es una captura de un uso real.</sub>

1. **Llamas a la skill.** El orquestador lee Orca, muestra tus proveedores, modelos y cuotas, sugiere una configuración inicial y pregunta qué quieres cambiar y qué quieres hacer.
2. **Divide el trabajo.** Una tabla corta dice quién hace cada tarea, quién la revisa y con qué modelo.
3. **Cada worker trabaja en su propia copia** y entrega con pruebas: un test, un archivo o una captura.
4. **Otro worker revisa.** Lo aprobado se une como tú elegiste.
5. **Recibes el informe:** qué quedó listo, las pruebas, qué quedó abierto y qué espera tu aprobación.

### Qué eliges tú

En la primera conversación, muestra esta sugerencia y pregunta si quieres cambiar algo. Puedes aceptarla entera, cambiar un punto o cambiarlo todo, y volver a cambiarla después con solo decirlo.

| Tú eliges | Sugerencia inicial |
| --- | --- |
| Modelo de cada tarea | el más ligero que la resuelva |
| Límite de cuota | 80% de las 5 horas y 70% de la semana |
| Intentos por worker | 3 |
| Cuando se acaban | preguntarte |
| Quién revisa | un worker de otro proveedor, si lo hay |
| Cómo se une | un worker une después de la revisión |
| Qué espera tu aprobación | la división, push, deploy y borrar |
| Workers a la vez | 3 |
| Cuándo cerrar las copias | después del merge, conservando las branches |

Tus elecciones se quedan en tu computadora.

## Cómo empezar

1. Instala [Orca](https://orca.dev) e inicia sesión en al menos una herramienta de agente.
2. Pon esta carpeta en la carpeta de skills de tu agente. En Claude Code:

   ```bash
   git clone https://github.com/ba-lison/orca_plugin_orquestrar ~/.claude/skills/orquestrar
   ```

3. Abre una conversación en el proyecto y llama a la skill:

   ```text
   /orquestrar
   ```

La primera vez, elige algo pequeño para ver el flujo completo. No rellenas nada: el orquestador arma el catálogo con los proveedores que tienes en Orca. Con uno basta. OpenCode y Gemini CLI todavía son experimentales.

## Documentación y ayuda

| Tema | Dónde consultar |
| --- | --- |
| Reglas completas del orquestador y de los workers | [SKILL.md](SKILL.md) |
| Orca | [orca.dev](https://orca.dev) |
| Errores y sugerencias | [Issues](https://github.com/ba-lison/orca_plugin_orquestrar/issues) |

### Créditos y materiales de terceros

Orca es un proyecto de código abierto aparte ([stablyai/orca](https://github.com/stablyai/orca)). Orquestrar es independiente y no tiene vínculo ni respaldo de Orca.

## Autoría y licencia

Desarrollado por [Alison Cruz](https://github.com/ba-lison) · **BALISON**.

Distribuido bajo la [licencia MIT](LICENSE).

---

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/assinatura-escuro.svg">
    <img src="assets/assinatura-claro.svg" alt="Alison · BALISON" width="280">
  </picture>
  <br>
  <sub>Tecnología con trazo humano.</sub>
</p>
