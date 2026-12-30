#!/usr/bin/env node
// Lê do Orca os provedores, modelos e cotas. Só leitura; não abre worker nem mostra e-mail de conta.
//   node panel.mjs --escolher            opções autorizadas em JSON pela entrada padrão
//   node panel.mjs                       provedores, cotas e modelos (compara com ../catalogo.md)
//   node panel.mjs --cotas               só as cotas
//   node panel.mjs --vigiar 10 --por 110 relê a cada 10 min, por até 110; sai assim que algo bater no limite
//   --so claude,codex                     restringe aos provedores citados
// Saída da vigia: 0 = tempo acabou sem novidade, 3 = limite atingido, 4 = perdeu a leitura de uma cota, 1 = erro.
import {createHash} from 'node:crypto';
import {execFile} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {t, termo, raizSkill, argumentosPainel, arquivoPessoal, lerJSON, normalizar, normalizarOpcao, traduzirSelecao,
  janelas as nomesJanelas, numero, dataCota} from './idioma.mjs';

process.stdout.on('error', () => process.exit(0)); // quem lia a saída fechou (ex.: | head)
const RAIZ = fileURLToPath(raizSkill);
let args;
const tem = n => args.has(n);
const val = (n,padrao) => args.get(n) ?? padrao;
const quer = id => !tem('so') || val('so').split(',').includes(id);

// O Orca usa nomes diferentes para o agente (--agent) e para a cota (rateLimits).
const COTA = {opencode: 'opencodeGo', opencode2: 'opencodeGo', dsh: 'deepseek', 'mistral-vibe': 'mistralVibe'};

// Dentro do Orca, ORCA_CLI_COMMAND diz qual executável é o desta sessão.
const ORCA = process.env.ORCA_CLI_COMMAND || 'orca', WIN = process.platform === 'win32';
const semEmail = texto => String(texto).replace(/[^\s"'<>()]+@[^\s"'<>()]+/g, t('contaOculta'));

const detalhe = original => original ? ' · '+semEmail(original) : '';

function orca(...a) {
  return new Promise((ok, erro) => execFile(WIN ? `"${ORCA}"` : ORCA, [...a, '--json'],
    {shell: WIN, timeout: 60000, maxBuffer: 2 ** 25}, (e, out) => {
      let r;
      try { r = JSON.parse(out); } catch {
        return erro(new Error((e?.code === 'ENOENT' ? t('orcaAusente') : t('orcaIlegivel',{comando:a.join(' ')}))+detalhe(e?.message)));
      }
      if (r?.ok) return ok(r.result);
      const original = r?.error?.message;
      const complemento = detalhe(original);
      const falha = new Error(t('orcaErro',{comando:a.join(' ')})+complemento);
      falha.detalhe = complemento;
      falha.modeloFixo = /does not support --model/.test(original);
      erro(falha);
    }));
}

function limites(ligados) {
  const f = arquivoPessoal('limites',RAIZ);
  if (!f) return null;
  const arquivo = f.slice(RAIZ.length);
  const obj = v => v && typeof v === 'object' && !Array.isArray(v);
  const erro = m => { throw new Error(arquivo + ': ' + m); };
  let l;
  try { l = lerJSON(readFileSync(f,'utf8')); }
  catch (e) { if (e instanceof SyntaxError) erro(t('limitesJSON')); throw e; }
  if (!obj(l) || !Object.keys(l).length) erro(t('limitesFormato'));
  l = normalizar(l,['padrao','ritmo'],true);
  for (const [quem, v] of Object.entries(l)) {
    if (quem === 'ritmo') {
      if (typeof v !== 'number' || v <= 0 || v > 100) erro(t('limitesRitmo'));
      continue;
    }
    if (quem !== 'padrao' && !ligados.includes(quem))
      (tem('escolher') ? console.error : console.log)(t('aviso')+': '+t('limiteOrfao',{arquivo,quem}));
    if (!obj(v) || !Object.keys(v).length) erro(t('limitesJanelas',{quem:termo(quem)}));
    l[quem] = normalizar(v,nomesJanelas,true);
    for (const [j, p] of Object.entries(l[quem]))
      if (!nomesJanelas.includes(j) || typeof p !== 'number' || p < 0 || p > 100)
        erro(t('limiteValor',{quem:termo(quem),janela:termo(j)}));
  }
  return l;
}

const JANELA = min => min === 300 ? '5h' : min === 10080 ? 'semana' : min > 10080 ? 'mes' : `${min}min`;

// Um provedor pode ter mais de uma cota. No Antigravity, Gemini e Claude/GPT são separados,
// e os campos session/weekly do topo mostram só o Gemini.
function grupos(r) {
  if (r?.status !== 'ok') return [];
  const g = {};
  if (r.buckets?.length) for (const b of r.buckets) (g[b.group ?? b.name] ??= []).push([JANELA(b.windowMinutes), b]);
  else {
    g[''] = [['5h', r.session], ['semana', r.weekly], ['mes', r.monthly]].filter(([, w]) => w);
    if (r.fableWeekly) g['Fable'] = [['semana', r.fableWeekly]];
  }
  return Object.entries(g);
}

const SEMANA = 10080;

function ler(rate, agentes, lim) {
  const linhas = [];
  for (const id of agentes.filter(quer)) {
    const r = rate[COTA[id] ?? id], gs = grupos(r);
    if (!gs.length) { linhas.push({chave: id, batidas: [], lidas: [], existem: [], txt: `${id}: ${t('semCota')} (${t('naoZero')})${detalhe(r?.error)}`}); continue; }
    const idade = Math.round((Date.now() - r.updatedAt) / 60000);
    for (const [nome, janelas] of gs) {
      const chave = id + (nome ? ` (${nome})` : ''), batidas = [], lidas = [], existem = janelas.map(([j]) => `${chave} ${j}`);
      const partes = janelas.map(([j, w]) => {
        const janela = termo(j);
        if (w.resetsAt && w.resetsAt < Date.now()) return `${janela}: ${t('semLeituraNova')}, ${t('jaRenovou')}`;
        if (typeof w.usedPercent !== 'number') return `${janela}: ${t('semLeitura')} (${t('naoZero')})`;
        lidas.push(`${chave} ${j}`);
        const teto = lim?.[id]?.[j] ?? lim?.padrao?.[j], u = Math.floor(w.usedPercent * 10) / 10;
        const bateu = teto != null && w.usedPercent >= teto;
        if (bateu) batidas.push(`${chave} ${j}`);
        const volta = w.resetsAt ? t('volta',{data:dataCota(w.resetsAt)}) : '';
        // Ritmo: na semana, quanto da janela já passou, para saber se a cota dura até o fim.
        const p = j === 'semana' && w.resetsAt ? 100 - (w.resetsAt - Date.now()) / 60000 / SEMANA * 100 : -1;
        const passou = p >= 0 && p <= 100 ? Math.round(p) : null;
        const rapido = lim?.ritmo && passou != null && w.usedPercent - p >= lim.ritmo ? ' ← '+t('rapido') : '';
        const uso = t('utilizado',{n:numero(u)}), max = teto != null ? t('teto',{n:numero(teto)}) : '';
        const decorrido = passou != null ? t('semanaPassou',{n:numero(passou)}) : '';
        return `${janela}: ${uso}${max}${decorrido}${volta}${bateu ? ' ← '+t('limite') : rapido}`;
      });
      for (const j of ['5h', 'semana']) if (!janelas.some(([k]) => k === j)) partes.push(`${termo(j)}: ${t('provedorNaoInforma')}`);
      linhas.push({chave, batidas, lidas, existem, txt: `${chave}: ${partes.join(' · ')}${idade > 15 ? ' · '+t('idade',{n:numero(idade)}) : ''}`});
    }
  }
  return linhas;
}

async function modelos(agentes, arquivo) {
  const cat = arquivo ? readFileSync(arquivo, 'utf8') : '';
  // Linhas do catálogo: | agente | força | `modelo` | ...  Vários IDs na mesma célula também valem.
  const doCat = {};
  for (const [, a, ids] of cat.matchAll(/^\|\s*([\w-]+)\s*\|[^|\n]*\|([^|\n]*)\|/gm))
    for (const [, m] of ids.matchAll(/`([^`]+)`/g)) (doCat[a.toLowerCase()] ??= new Set()).add(m);
  console.log('\n'+t('modelos')+t(cat?'modelosComCat':'modelosSemCat'));
  await Promise.all(agentes.filter(quer).map(async id => {
    try {
      const {models} = await orca('agent', 'models', '--agent', id);
      const meus = doCat[id] ?? new Set(), out = [`\n${id}`];
      for (const m of models) out.push(`  ${cat && !meus.has(m.id) ? t('novo')+' ' : ''}${m.id} · ${m.description ?? t('semDescricao')} · ${t('esforco')}: ${m.efforts?.map(e => e.value).join(', ') || t('naoInformado')}`);
      for (const m of meus) if (!models.some(x => x.id === m)) out.push(`  ${t('sumiu')} ${m} · ${t('modeloSumiu')}`);
      console.log(out.join('\n'));
    } catch (e) {
      console.log(`\n${id}\n  ${e.modeloFixo ? t('configurado')+' · '+t('modeloConfigurado') : t('semModelos')}${e.detalhe ?? detalhe(e.message)}`);
    }
  }));
  for (const a of Object.keys(doCat)) if (quer(a) && !agentes.includes(a)) console.log(`\n${a}\n  ${t('sumiu')} · ${t('agenteSumiu')}`);
}

// Sugestão local. O coordenador só fornece alternativas equivalentes já autorizadas.
async function escolher(agentes, lim) {
  if (process.stdin.isTTY) throw new Error(t('usoSelecao'));
  let opcoes;
  try { opcoes = lerJSON(readFileSync(0,'utf8')); }
  catch (e) { if (!(e instanceof SyntaxError)) throw e; }
  if (!Array.isArray(opcoes) || !opcoes.length) throw new Error(t('opcoesSelecao'));
  opcoes = opcoes.map(normalizarOpcao);
  if (opcoes.some(o => typeof o.agente !== 'string' || typeof o.modelo !== 'string'))
    throw new Error(t('opcoesSelecao'));
  const catalogos = new Map();
  for (const {agente} of opcoes) {
    if (!agentes.includes(agente) || !/^[a-z0-9_-]+$/i.test(agente) || catalogos.has(agente)) continue;
    try { catalogos.set(agente, (await orca('agent', 'models', '--agent', agente)).models); }
    catch { catalogos.set(agente, null); }
  }
  const contas = await orca('account','list'), rate = contas.rateLimits ?? {}, agora = Date.now();
  const avaliadas = opcoes.map(({agente, modelo, esforco, grupo = '', janelas, reserva = 0, conta}, i) => {
    const opcao = i + 1, fora = motivo => ({opcao, motivo});
    const m = catalogos.get(agente)?.find(x => x.id === modelo);
    if (!modelo || !m || (esforco !== undefined && !m.efforts?.some(e => e.value === esforco)))
      return fora(t('opcaoIndisponivel'));
    const perfil = contas[agente];
    const atual = perfil && (perfil.activeAccountIdsByRuntime?.host ?? perfil.activeAccountId ?? 'system');
    const vinculo = atual ? createHash('sha256').update(agente + ':' + atual).digest('hex') : null;
    if (conta !== undefined && (!vinculo || conta !== vinculo)) return fora(t('contaDivergente'));
    if (!Number.isFinite(reserva) || reserva < 0 || reserva > 100) return fora(t('reservaInvalida'));
    const r = rate[COTA[agente] ?? agente];
    const js = grupos(r).find(([nome]) => nome === grupo)?.[1];
    if (!js?.length || !Number.isFinite(r.updatedAt) || r.updatedAt > agora || agora - r.updatedAt > 900000)
      return fora(t('grupoAusente'));
    let folga = Infinity, janela, renova;
    const tetos = {...lim?.padrao, ...lim?.[agente]};
    // Uma lista explícita descreve o plano confirmado, nunca filtra o consumo observado.
    const previstas = janelas ?? Object.keys(tetos);
    if (!Array.isArray(previstas) || !previstas.length || previstas.some(j => !js.some(([k]) => k === j)) ||
        (janelas && js.some(([k]) => !janelas.includes(k)))) return fora(t('janelasDivergentes'));
    for (const [j, w] of js) {
      if (!Number.isFinite(w.usedPercent) || w.usedPercent < 0 || w.usedPercent > 100 ||
          !Number.isFinite(w.resetsAt) || w.resetsAt <= agora) return fora(t('leituraIncompleta'));
      if (!Number.isFinite(tetos[j])) return fora(t('janelaSemLimite'));
      const margem = tetos[j] - w.usedPercent - reserva;
      if (margem <= 0) return fora(t('opcaoNoLimite'));
      if (margem < folga) { folga = margem; janela = j; renova = w.resetsAt; }
    }
    return {opcao, folga, janela, renova, reserva, vinculo};
  });
  const melhor = avaliadas.filter(x => x.folga > 0).sort((a, b) =>
    (tem('renovacaoFlag') && a.renova - b.renova) || b.folga - a.folga)[0];
  console.log(JSON.stringify(traduzirSelecao({escolha: melhor?.opcao ?? null, avaliadas})));
  if (!melhor) process.exitCode = 2;
}

const cotas = async () => (await orca('account', 'list')).rateLimits ?? {};

try {
  args = argumentosPainel(process.argv.slice(2));
  if (tem('escolher') && (process.env.ORCA_PAIRING_CODE || (process.env.ORCA_ENVIRONMENT && process.env.ORCA_ENVIRONMENT !== 'local')))
    throw new Error(t('selecaoLocal'));
  const st = await orca('status');
  if (st.runtime?.state !== 'ready') throw new Error(st.app?.running === false ? t('orcaFechado') : t('orcaNaoPronto',{estado:termo(st.runtime?.state) ?? '—'}));
  const agentes = (await orca('agent', 'installed')).agents.map(a => a.id);
  const catalogo = arquivoPessoal('catalogo',RAIZ);
  const lim = limites(agentes);
  if (tem('escolher')) {
    await escolher(agentes, lim);
  } else await painel(st, agentes, lim, catalogo);
} catch (e) { console.error(t('erro')+': '+semEmail(e.code || e instanceof TypeError ? t('painelFalhou') : e.message)); process.exitCode = 1; }

async function painel(st, agentes, lim, catalogo) {
  const rate = await cotas();
  const l0 = ler(rate, agentes, lim);
  if (tem('vigiar')) {
    if (!lim) throw new Error(t('vigiaSemLimites'));
    const passo = Number(val('vigiar')), fim = Date.now() + Number(val('por', 110)) * 60000;
    if (!(passo >= 1) || !(fim > Date.now())) throw new Error(t('usoVigia'));
    const exibirJanelas = itens => [...itens].map(chave => {
      const separador = chave.lastIndexOf(' ');
      return separador < 0 ? chave : chave.slice(0,separador+1)+termo(chave.slice(separador+1));
    }).join('; ');
    const junta = (l, k) => new Set(l.flatMap(x => x[k])), mostra = l => l.forEach(x => console.log(x.txt));
    const antes = junta(l0, 'batidas'), vistas = junta(l0, 'existem'), sumidas = {};
    if (antes.size) console.log(t('jaNoLimite',{janelas:exibirJanelas(antes)}));
    const semNada = l0.flatMap(x => x.existem.length ? x.existem.filter(j => !x.lidas.includes(j)) : [x.chave]);
    if (semNada.length) console.log(t('jaSemLeitura',{janelas:exibirJanelas(semNada)}));
    let falhas = 0;
    while (Date.now() + passo * 60000 <= fim) {
      await new Promise(r => setTimeout(r, passo * 60000));
      let l;
      try { l = ler(await cotas(), agentes, lim); falhas = 0; } catch (e) { if (++falhas === 3) throw new Error(t('leiturasFalharam',{erro:e.message})); continue; }
      const agora = junta(l, 'batidas'), lidas = junta(l, 'lidas'), novas = [...agora].filter(b => !antes.has(b));
      if (novas.length) { console.log(t('limiteAtingido')+': '+exibirJanelas(novas)); mostra(l); process.exit(3); }
      for (const b of antes) if (!agora.has(b)) antes.delete(b); // renovou: volta a valer
      for (const v of junta(l, 'existem')) vistas.add(v);
      for (const v of lidas) delete sumidas[v];
      // Janela que o provedor informa, mas ficou sem leitura válida duas vezes seguidas: a vigia está cega para ela.
      const perdidas = [...vistas].filter(v => !lidas.has(v) && (sumidas[v] = (sumidas[v] ?? 0) + 1) >= 2);
      if (perdidas.length) { console.log(t('perdeuLeitura')+': '+exibirJanelas(perdidas)); mostra(l); process.exit(4); }
    }
    console.log(falhas || Object.keys(sumidas).length ? t('vigiaFimFalha') : t('vigiaFim')+(antes.size ? t('continuamLimite',{janelas:exibirJanelas(antes)}) : ''));
    if (falhas || Object.keys(sumidas).length) process.exitCode = 4;
  } else {
    console.log(`ORCA ${st.runtime.appVersion ?? ''} · ${t('ligados')}: ${agentes.join(', ')}`);
    console.log('\n'+t('cotas')+(lim?'':t('cotasSemLimites')));
    l0.forEach(x => console.log('  ' + x.txt));
    const falta = lim ? agentes.filter(quer).flatMap(id => ['5h', 'semana'].filter(j => lim[id]?.[j] == null && lim.padrao?.[j] == null).map(j => `${id} ${termo(j)}`)) : [];
    if (falta.length) console.log('  '+t('semLimite')+': '+falta.join('; '));
    if (!tem('cotas')) await modelos(agentes,catalogo);
  }
}
