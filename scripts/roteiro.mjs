// Formato fechado. O roteiro descreve o trabalho e não contém comandos de shell.
import {camposRoteiro, camposParecer, interno, normalizarOpcao, normalizar, lerJSON, termos, t} from './idioma.mjs';
import {createHash} from 'node:crypto';
export const hash = valor => createHash('sha256').update(valor).digest('hex');
export function exigir(ok, erro) { if (!ok) throw new Error(erro); }
export const texto = x => typeof x === 'string' && !!x.trim() && x.length <= 12000 && !x.includes('\0');
export function campos(obj, permitidos) {
  exigir(obj && typeof obj === 'object' && !Array.isArray(obj) &&
    Object.keys(obj).every(k => permitidos.includes(k)), t('formato'));
}
const id = x => texto(x) && /^[A-Za-z0-9_./:+-]+$/.test(x) && !x.startsWith('-');
const lista = a => Array.isArray(a) && a.length > 0;
function opcoes(a) {
  exigir(lista(a), t('opcoesPapel'));
  for (const o of a) {
    campos(o, ['agente','modelo','esforco','grupo','janelas','reserva','conta']);
    exigir(id(o.agente) && id(o.modelo) && (o.esforco === undefined || id(o.esforco)) &&
      (o.grupo === undefined || texto(o.grupo)) &&
      (o.reserva === undefined || (Number.isFinite(o.reserva) && o.reserva >= 0 && o.reserva < 100)) &&
      (o.conta === undefined || /^[a-f0-9]{64}$/.test(o.conta)) &&
      (o.janelas === undefined || (lista(o.janelas) && o.janelas.every(j => ['5h','semana','mes'].includes(j)))),
    t('opcaoInvalida'));
  }
}
export function validar(p) {
  p = normalizar(p, camposRoteiro);
  for (const papel of ['planejar','executar','revisar'])
    if (Array.isArray(p[papel])) p[papel] = p[papel].map(normalizarOpcao);
  p.prioridade = interno(p.prioridade,['folga','renovacao']) ?? p.prioridade;
  exigir(p.versao === 1 && texto(p.objetivo) && texto(p.criterios), t('roteiroVersao'));
  exigir(id(p.base) && Number.isSafeInteger(p.rodadas) && p.rodadas >= 1, t('baseRodadas'));
  exigir(lista(p.arquivos) && p.arquivos.every(x => texto(x) && !/^(\/|[A-Za-z]:)|\\|(^|\/)\.\.?($|\/)/.test(x)),
    t('arquivosExatos'));
  exigir(lista(p.comando) && p.comando.every(texto) && /^[\w.-]+$/.test(p.comando[0]) &&
    !/^(cmd|powershell|pwsh|bash|sh|zsh)(\.exe)?$/i.test(p.comando[0]), t('comandoSeparado'));
  exigir(['folga','renovacao'].includes(p.prioridade) && typeof p.provedorDiferente === 'boolean', t('politicaEquipe'));
  if (p.planejar !== undefined) opcoes(p.planejar);
  if (p.executar !== undefined) opcoes(p.executar);
  opcoes(p.revisar);
  exigir(['local','github','gitlab'].includes(p.entrega), t('destinoInvalido'));
  if (p.semCI !== undefined) exigir(typeof p.semCI === 'boolean' && p.entrega !== 'local',t('ciInvalida'));
  if (p.entrega === 'local') exigir(!Object.hasOwn(p,'destino'), t('destinoLocal'));
  else exigir(texto(p.destino) && /^[\w-][\w.-]*(\/[\w-][\w.-]*)+$/.test(p.destino) &&
    (p.entrega !== 'github' || p.destino.split('/').length === 2), t('projetoDestino'));
  if (p.acionar !== undefined) exigir(/^ctx_[a-z0-9]+$/.test(p.acionar), t('origemInvalida'));
  return p;
}

// Apenas um parecer completo da combinação testada pode liberar o próximo passo.
export function parecer(r, base, versao) {
  r = normalizar(r, camposParecer);
  r.veredito = interno(r.veredito,['APROVADO','REPROVADO']) ?? r.veredito;
  exigir(r.base === base && r.versao === versao, t('parecerVersao'));
  exigir(texto(r.prova) && texto(r.contraprova) && Array.isArray(r.falhas) && r.falhas.every(texto),
    t('parecerIncompleto'));
  exigir(r.veredito === (r.falhas.length ? 'REPROVADO' : 'APROVADO'), t('parecerContraditorio'));
  return r;
}

export function relato(corpo, papel) {
  const r = lerJSON(corpo);
  if (papel === 'revisar') return parecer(r,r?.base,r?.versao ?? r?.version);
  const campo = papel === 'executar'?'prova':'plano';
  const relato = normalizar(r,[campo]);
  exigir(texto(relato[campo]),t('relatoIncompleto'));
  return relato;
}

export function falhaDeTeste(r) {
  // Só um diagnóstico declarado pelo teste distingue o erro de tempos e logs variáveis.
  const marcador = new RegExp('^(?:'+termos.marcadorFalha.join('|')+')([A-Za-z0-9_./:-]+)$');
  const ids = r.stdout.split(/\r?\n/).flatMap(l => {
    const id = l.match(marcador)?.[1];
    return id ? [termos.marcadorFalha[0]+id] : [];
  });
  const chave = hash(JSON.stringify(ids.length?[r.status,ids.sort()]:[r.status,r.stdout,r.stderr]));
  return t('testeFalhou',{saida:r.status,hash:chave},'pt-BR');
}

export function corrigir(s, falhas) {
  const chave = hash(JSON.stringify(falhas.map(x => x.toLowerCase().replace(/\s+/g,' ').trim()).sort()));
  const repetiu = s.falhas.includes(chave);
  s.falhas.push(chave);
  s.pendencias = falhas;
  s.parecer = s.teste = s.autorizacao = null;
  if (repetiu || s.rodada >= s.plano.rodadas || !s.plano.executar) {
    s.etapa = 'retida';
    s.motivo = repetiu ? t('falhaRepetida',{},'pt-BR') : s.plano.executar ? t('rodadasEsgotadas',{},'pt-BR') : t('correcaoExterna',{},'pt-BR');
  } else {
    s.rodada++;
    s.etapa = 'executar';
  }
}
