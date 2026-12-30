// Formato fechado. O roteiro descreve o trabalho e não contém comandos de shell.
import {createHash} from 'node:crypto';
export const hash = valor => createHash('sha256').update(valor).digest('hex');
export function exigir(ok, erro) { if (!ok) throw new Error(erro); }
export const texto = x => typeof x === 'string' && !!x.trim() && x.length <= 12000 && !x.includes('\0');
export function campos(obj, permitidos) {
  exigir(obj && typeof obj === 'object' && !Array.isArray(obj) &&
    Object.keys(obj).every(k => permitidos.includes(k)), 'Formato inválido ou campo desconhecido.');
}
const id = x => texto(x) && /^[A-Za-z0-9_./:+-]+$/.test(x) && !x.startsWith('-');
const lista = a => Array.isArray(a) && a.length > 0;
function opcoes(a) {
  exigir(lista(a), 'Faltam opções autorizadas para um papel.');
  for (const o of a) {
    campos(o, ['agente','modelo','esforco','grupo','janelas','reserva','conta']);
    exigir(id(o.agente) && id(o.modelo) && (o.esforco === undefined || id(o.esforco)) &&
      (o.grupo === undefined || texto(o.grupo)) &&
      (o.reserva === undefined || (Number.isFinite(o.reserva) && o.reserva >= 0 && o.reserva < 100)) &&
      (o.conta === undefined || /^[a-f0-9]{64}$/.test(o.conta)) &&
      (o.janelas === undefined || (lista(o.janelas) && o.janelas.every(j => ['5h','semana','mes'].includes(j)))),
    'Opção de equipe inválida.');
  }
}
export function validar(p) {
  campos(p, ['versao','objetivo','criterios','base','arquivos','comando','rodadas','planejar','executar','revisar',
    'provedorDiferente','prioridade','entrega','destino','acionar','semCI']);
  exigir(p.versao === 1 && texto(p.objetivo) && texto(p.criterios), 'Informe versão 1, objetivo e critérios.');
  exigir(id(p.base) && Number.isSafeInteger(p.rodadas) && p.rodadas >= 1, 'Base ou rodadas inválidas.');
  exigir(lista(p.arquivos) && p.arquivos.every(x => texto(x) && !/^(\/|[A-Za-z]:)|\\|(^|\/)\.\.?($|\/)/.test(x)),
    'Indique arquivos exatos relativos ao projeto.');
  exigir(lista(p.comando) && p.comando.every(texto) && /^[\w.-]+$/.test(p.comando[0]) &&
    !/^(cmd|powershell|pwsh|bash|sh|zsh)(\.exe)?$/i.test(p.comando[0]), 'Use programa e argumentos separados.');
  exigir(['folga','renovacao'].includes(p.prioridade) && typeof p.provedorDiferente === 'boolean', 'Falta definir a política da equipe.');
  if (p.planejar !== undefined) opcoes(p.planejar);
  if (p.executar !== undefined) opcoes(p.executar);
  opcoes(p.revisar);
  exigir(['local','github','gitlab'].includes(p.entrega), 'Destino inválido.');
  if (p.semCI !== undefined) exigir(typeof p.semCI === 'boolean' && p.entrega !== 'local','Escolha de CI inválida.');
  if (p.entrega === 'local') exigir(!Object.hasOwn(p,'destino'), 'Remova o destino de rede no fluxo local.');
  else exigir(texto(p.destino) && /^[\w-][\w.-]*(\/[\w-][\w.-]*)+$/.test(p.destino) &&
    (p.entrega !== 'github' || p.destino.split('/').length === 2), 'Informe o projeto de destino.');
  if (p.acionar !== undefined) exigir(/^ctx_[a-z0-9]+$/.test(p.acionar), 'Disparo de origem inválido.');
  return p;
}

// Apenas um parecer completo da combinação testada pode liberar o próximo passo.
export function parecer(r, base, versao) {
  campos(r, ['base','versao','veredito','prova','contraprova','falhas']);
  exigir(r.base === base && r.versao === versao, 'Parecer de outra versão ou base.');
  exigir(texto(r.prova) && texto(r.contraprova) && Array.isArray(r.falhas) && r.falhas.every(texto),
    'Parecer incompleto.');
  exigir(r.veredito === (r.falhas.length ? 'REPROVADO' : 'APROVADO'), 'Parecer contraditório.');
  return r;
}

export function relato(corpo, papel) {
  const r = JSON.parse(corpo);
  if (papel === 'executar' || papel === 'planejar') {
    const campo = papel === 'executar'?'prova':'plano';
    campos(r,[campo]);
    exigir(texto(r[campo]),'Relato incompleto.');
  }
  return r;
}

export function falhaDeTeste(r) {
  // Mantenha o conteúdo dos diagnósticos, inclusive números e falhas sem prefixo.
  const limpar = t => t.replace(/\r\n/g,'\n').replace(/^\s*(?:#\s*)?duration_ms[: ]+\s*[\d.]+\s*$/gm,'').trim();
  const chave = hash(JSON.stringify([r.status,limpar(r.stdout),limpar(r.stderr)]));
  return 'Teste falhou, saída '+r.status+'. Reproduza o comando. Referência '+chave.slice(0,16);
}

export function corrigir(s, falhas) {
  const chave = hash(JSON.stringify(falhas.map(x => x.toLowerCase().replace(/\s+/g,' ').trim()).sort()));
  const repetiu = s.falhas.includes(chave);
  s.falhas.push(chave);
  s.pendencias = falhas;
  s.parecer = s.teste = s.autorizacao = null;
  if (repetiu || s.rodada >= s.plano.rodadas || !s.plano.executar) {
    s.etapa = 'retida';
    s.motivo = repetiu ? 'Falha repetida' : s.plano.executar ? 'Rodadas esgotadas' : 'Correção externa necessária';
  } else {
    s.rodada++;
    s.etapa = 'executar';
  }
}
