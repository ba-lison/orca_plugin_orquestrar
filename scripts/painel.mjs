#!/usr/bin/env node
// Lê do Orca os provedores, modelos e cotas. Só leitura; não abre worker nem mostra e-mail de conta.
//   node painel.mjs --escolher            opções autorizadas em JSON pela entrada padrão
//   node painel.mjs                       provedores, cotas e modelos (compara com ../catalogo.md)
//   node painel.mjs --cotas               só as cotas
//   node painel.mjs --vigiar 10 --por 110 relê a cada 10 min, por até 110; sai assim que algo bater no limite
//   --so claude,codex                     restringe aos provedores citados
// Saída da vigia: 0 = tempo acabou sem novidade, 3 = limite atingido, 4 = perdeu a leitura de uma cota, 1 = erro.
import {createHash} from 'node:crypto';
import {execFile} from 'node:child_process';
import {existsSync, readFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

process.stdout.on('error', () => process.exit(0)); // quem lia a saída fechou (ex.: | head)
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const tem = n => args.includes('--' + n);
const val = (n, padrao) => { const i = args.indexOf('--' + n); return i < 0 ? padrao : args[i + 1]; };
const so = val('so')?.split(',');
const quer = id => !so || so.includes(id);

// O Orca usa nomes diferentes para o agente (--agent) e para a cota (rateLimits).
const COTA = {opencode: 'opencodeGo', opencode2: 'opencodeGo', dsh: 'deepseek', 'mistral-vibe': 'mistralVibe'};

// Dentro do Orca, ORCA_CLI_COMMAND diz qual executável é o desta sessão.
const ORCA = process.env.ORCA_CLI_COMMAND || 'orca', WIN = process.platform === 'win32';
const semEmail = t => String(t).replace(/[^\s"'<>()]+@[^\s"'<>()]+/g, '(conta)');

function orca(...a) {
  return new Promise((ok, erro) => execFile(WIN ? `"${ORCA}"` : ORCA, [...a, '--json'],
    {shell: WIN, timeout: 60000, maxBuffer: 2 ** 25}, (e, out) => {
      let r;
      try { r = JSON.parse(out); } catch { return erro(new Error(e?.code === 'ENOENT' ? 'comando orca não encontrado' : `orca ${a.join(' ')}: ${e?.message ?? 'resposta ilegível'}`)); }
      r.ok ? ok(r.result) : erro(new Error(r.error?.message ?? 'erro sem mensagem'));
    }));
}

function limites(ligados) {
  const f = join(RAIZ, 'limites.json');
  if (!existsSync(f)) return null;
  const obj = v => v && typeof v === 'object' && !Array.isArray(v), erro = m => { throw new Error('limites.json: ' + m); };
  let l;
  try { l = JSON.parse(readFileSync(f, 'utf8').replace(/^\uFEFF/, '')); } catch { erro('não é um JSON válido'); }
  if (!obj(l) || !Object.keys(l).length) erro('use {"padrao": {"5h": <n>, "semana": <n>}}');
  for (const [quem, v] of Object.entries(l)) {
    if (quem === 'ritmo') { if (typeof v !== 'number' || v <= 0 || v > 100) erro('"ritmo" precisa ser um número acima de 0 e até 100'); continue; }
    if (quem !== 'padrao' && !ligados.includes(quem)) (tem('escolher') ? console.error : console.log)(`AVISO: limites.json cita "${quem}", que não está ligado no Orca. Esse limite não vale para ninguém; confira se o nome é o mesmo do --agent.`);
    if (!obj(v) || !Object.keys(v).length) erro(`"${quem}" precisa de janelas, como {"5h": <n>, "semana": <n>}`);
    for (const [j, p] of Object.entries(v))
      if (!['5h', 'semana', 'mes'].includes(j) || typeof p !== 'number' || p < 0 || p > 100) erro(`"${quem}.${j}" inválido (use 5h, semana ou mes, de 0 a 100)`);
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
    if (!gs.length) { linhas.push({chave: id, batidas: [], lidas: [], existem: [], txt: `${id}: SEM LEITURA DE COTA (não é zero)${r?.error ? ' · ' + semEmail(r.error) : ''}`}); continue; }
    const idade = Math.round((Date.now() - r.updatedAt) / 60000);
    for (const [nome, janelas] of gs) {
      const chave = id + (nome ? ` (${nome})` : ''), batidas = [], lidas = [], existem = janelas.map(([j]) => `${chave} ${j}`);
      const partes = janelas.map(([j, w]) => {
        if (w.resetsAt && w.resetsAt < Date.now()) return `${j}: SEM LEITURA NOVA, já renovou`;
        if (typeof w.usedPercent !== 'number') return `${j}: SEM LEITURA (não é zero)`;
        lidas.push(`${chave} ${j}`);
        const teto = lim?.[id]?.[j] ?? lim?.padrao?.[j], u = Math.floor(w.usedPercent * 10) / 10;
        const bateu = teto != null && w.usedPercent >= teto;
        if (bateu) batidas.push(`${chave} ${j}`);
        const volta = w.resetsAt ? `, renova ${new Date(w.resetsAt).toLocaleString('pt-BR', {day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'})}` : '';
        // Ritmo: na semana, quanto da janela já passou, para saber se a cota dura até o fim.
        const p = j === 'semana' && w.resetsAt ? 100 - (w.resetsAt - Date.now()) / 60000 / SEMANA * 100 : -1;
        const passou = p >= 0 && p <= 100 ? Math.round(p) : null;
        const rapido = lim?.ritmo && passou != null && w.usedPercent - p >= lim.ritmo ? ' ← RÁPIDO DEMAIS' : '';
        return `${j}: ${String(u).replace('.', ',')}% usado${teto != null ? ` de ${teto}%` : ''}${passou != null ? `, ${passou}% da semana já passou` : ''}${volta}${bateu ? ' ← LIMITE' : rapido}`;
      });
      for (const j of ['5h', 'semana']) if (!janelas.some(([k]) => k === j)) partes.push(`${j}: o provedor não informa`);
      linhas.push({chave, batidas, lidas, existem, txt: `${chave}: ${partes.join(' · ')}${idade > 15 ? ` · lido há ${idade} min` : ''}`});
    }
  }
  return linhas;
}

async function modelos(agentes) {
  const f = join(RAIZ, 'catalogo.md'), cat = existsSync(f) ? readFileSync(f, 'utf8') : '';
  // Linhas do catálogo: | agente | força | `modelo` | ...  Vários IDs na mesma célula também valem.
  const doCat = {};
  for (const [, a, ids] of cat.matchAll(/^\|\s*([\w-]+)\s*\|[^|\n]*\|([^|\n]*)\|/gm))
    for (const [, m] of ids.matchAll(/`([^`]+)`/g)) (doCat[a.toLowerCase()] ??= new Set()).add(m);
  console.log(cat ? '\nMODELOS (NOVO = fora do catálogo)' : '\nMODELOS (ainda não há catálogo)');
  await Promise.all(agentes.filter(quer).map(async id => {
    try {
      const {models} = await orca('agent', 'models', '--agent', id);
      const meus = doCat[id] ?? new Set(), out = [`\n${id}`];
      for (const m of models) out.push(`  ${cat && !meus.has(m.id) ? 'NOVO ' : ''}${m.id} · ${m.description ?? 'sem descrição no Orca'} · esforço: ${m.efforts?.map(e => e.value).join(', ') || 'não informado'}`);
      for (const m of meus) if (!models.some(x => x.id === m)) out.push(`  SUMIU ${m} · está no catálogo, mas o Orca não lista mais`);
      console.log(out.join('\n'));
    } catch (e) {
      console.log(`\n${id}\n  ${/does not support --model/.test(e.message) ? 'o Orca não escolhe o modelo deste: vale o que está na configuração da ferramenta' : 'sem lista de modelos: ' + semEmail(e.message)}`);
    }
  }));
  for (const a of Object.keys(doCat)) if (quer(a) && !agentes.includes(a)) console.log(`\n${a}\n  SUMIU · está no catálogo, mas não está ligado no Orca`);
}

// Sugestão local. O coordenador só fornece alternativas equivalentes já autorizadas.
async function escolher(agentes, lim) {
  if (!args.every(a => ['--escolher','--renovacao'].includes(a)) || process.stdin.isTTY)
    throw new Error('use --escolher [--renovacao] com a lista pela entrada padrão');
  let opcoes;
  try { opcoes = JSON.parse(readFileSync(0, 'utf8').replace(/^\uFEFF/, '')); } catch {}
  if (!Array.isArray(opcoes) || !opcoes.length || opcoes.some(o => !o || typeof o.agente !== 'string' ||
      typeof o.modelo !== 'string' || Object.keys(o).some(k => !['agente','modelo','esforco','grupo','janelas','reserva','conta'].includes(k))))
    throw new Error('informe opções com agente, modelo e apenas os campos documentados');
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
      return fora('agente, modelo ou esforço indisponível');
    const perfil = contas[agente];
    const atual = perfil && (perfil.activeAccountIdsByRuntime?.host ?? perfil.activeAccountId ?? 'system');
    const vinculo = atual ? createHash('sha256').update(agente + ':' + atual).digest('hex') : null;
    if (conta !== undefined && (!vinculo || conta !== vinculo)) return fora('conta ativa diferente ou não identificada');
    if (!Number.isFinite(reserva) || reserva < 0 || reserva > 100) return fora('reserva inválida');
    const r = rate[COTA[agente] ?? agente];
    const js = grupos(r).find(([nome]) => nome === grupo)?.[1];
    if (!js?.length || !Number.isFinite(r.updatedAt) || r.updatedAt > agora || agora - r.updatedAt > 900000)
      return fora('grupo ausente ou leitura desatualizada');
    let folga = Infinity, janela, renova;
    const tetos = {...lim?.padrao, ...lim?.[agente]};
    // Uma lista explícita descreve o plano confirmado, nunca filtra o consumo observado.
    const previstas = janelas ?? Object.keys(tetos);
    if (!Array.isArray(previstas) || !previstas.length || previstas.some(j => !js.some(([k]) => k === j)) ||
        (janelas && js.some(([k]) => !janelas.includes(k)))) return fora('janelas divergentes ou ausentes');
    for (const [j, w] of js) {
      if (!Number.isFinite(w.usedPercent) || w.usedPercent < 0 || w.usedPercent > 100 ||
          !Number.isFinite(w.resetsAt) || w.resetsAt <= agora) return fora('leitura incompleta ou vencida');
      if (!Number.isFinite(tetos[j])) return fora('janela sem limite');
      const margem = tetos[j] - w.usedPercent - reserva;
      if (margem <= 0) return fora('limite atingido');
      if (margem < folga) { folga = margem; janela = j; renova = w.resetsAt; }
    }
    return {opcao, folga, janela, renova, reserva, vinculo};
  });
  const melhor = avaliadas.filter(x => x.folga > 0).sort((a, b) =>
    (tem('renovacao') && a.renova - b.renova) || b.folga - a.folga)[0];
  console.log(JSON.stringify({escolha: melhor?.opcao ?? null, avaliadas}));
  if (!melhor) process.exitCode = 2;
}

const cotas = async () => (await orca('account', 'list')).rateLimits ?? {};

try {
  if (tem('escolher') && (process.env.ORCA_PAIRING_CODE || (process.env.ORCA_ENVIRONMENT && process.env.ORCA_ENVIRONMENT !== 'local')))
    throw new Error('a seleção automática exige o ambiente local sem redirecionamento');
  const st = await orca('status');
  if (st.runtime?.state !== 'ready') throw new Error(st.app?.running === false ? 'o Orca está fechado; rode `orca open`' : `o Orca está aberto, mas ainda não respondeu (${st.runtime?.state}); tente de novo em alguns segundos`);
  const agentes = (await orca('agent', 'installed')).agents.map(a => a.id);
  const lim = limites(agentes);
  if (tem('escolher')) {
    await escolher(agentes, lim);
  } else await painel(st, agentes, lim);
} catch (e) { console.error('ERRO: ' + semEmail(e.message)); process.exitCode = 1; }

async function painel(st, agentes, lim) {
  const rate = await cotas();
  const l0 = ler(rate, agentes, lim);
  if (tem('vigiar')) {
    if (!lim) throw new Error('não há limites.json; combine os limites antes de vigiar');
    const passo = Number(val('vigiar')), fim = Date.now() + Number(val('por', 110)) * 60000;
    if (!(passo >= 1) || !(fim > Date.now())) throw new Error('use --vigiar <minutos, 1 ou mais> --por <minutos>');
    const junta = (l, k) => new Set(l.flatMap(x => x[k])), mostra = l => l.forEach(x => console.log(x.txt));
    const antes = junta(l0, 'batidas'), vistas = junta(l0, 'existem'), sumidas = {};
    if (antes.size) console.log('Já estavam no limite: ' + [...antes].join('; '));
    const semNada = l0.flatMap(x => x.existem.length ? x.existem.filter(j => !x.lidas.includes(j)) : [x.chave]);
    if (semNada.length) console.log('Já estavam sem leitura: ' + semNada.join('; '));
    let falhas = 0;
    while (Date.now() + passo * 60000 <= fim) {
      await new Promise(r => setTimeout(r, passo * 60000));
      let l;
      try { l = ler(await cotas(), agentes, lim); falhas = 0; } catch (e) { if (++falhas === 3) throw new Error('3 leituras seguidas falharam: ' + e.message); continue; }
      const agora = junta(l, 'batidas'), lidas = junta(l, 'lidas'), novas = [...agora].filter(b => !antes.has(b));
      if (novas.length) { console.log('LIMITE ATINGIDO: ' + novas.join('; ')); mostra(l); process.exit(3); }
      for (const b of antes) if (!agora.has(b)) antes.delete(b); // renovou: volta a valer
      for (const v of junta(l, 'existem')) vistas.add(v);
      for (const v of lidas) delete sumidas[v];
      // Janela que o provedor informa, mas ficou sem leitura válida duas vezes seguidas: a vigia está cega para ela.
      const perdidas = [...vistas].filter(v => !lidas.has(v) && (sumidas[v] = (sumidas[v] ?? 0) + 1) >= 2);
      if (perdidas.length) { console.log('PERDEU A LEITURA: ' + perdidas.join('; ')); mostra(l); process.exit(4); }
    }
    console.log(falhas || Object.keys(sumidas).length ? 'Fim da vigia, mas a última leitura falhou: confira as cotas agora.' : `Fim da vigia, sem limite novo.${antes.size ? ' Continuam no limite: ' + [...antes].join('; ') : ''}`);
    if (falhas || Object.keys(sumidas).length) process.exitCode = 4;
  } else {
    console.log(`ORCA ${st.runtime.appVersion ?? ''} · ligados: ${agentes.join(', ')}`);
    console.log(lim ? '\nCOTAS' : '\nCOTAS (sem limites.json: combine os limites com o usuário)');
    l0.forEach(x => console.log('  ' + x.txt));
    const falta = lim ? agentes.filter(quer).flatMap(id => ['5h', 'semana'].filter(j => lim[id]?.[j] == null && lim.padrao?.[j] == null).map(j => `${id} ${j}`)) : [];
    if (falta.length) console.log('  SEM LIMITE COMBINADO: ' + falta.join('; '));
    if (!tem('cotas')) await modelos(agentes);
  }
}
