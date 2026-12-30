import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {realpathSync} from 'node:fs';
import {exigir, hash, parecer, relato} from './roteiro.mjs';
import {t as mensagem, termo, traduzirSelecao, traduzirMotivo} from './idioma.mjs';

export function orca(acao, args = [], input) {
  const cmd = process.env.ORCA_CLI_COMMAND || 'orca';
  const r = JSON.parse(execFileSync(cmd, ['orchestration',acao,'--environment','local',...args,'--json'],
    {encoding:'utf8',input,stdio:['pipe','pipe','pipe'],timeout:90000,maxBuffer:16*1024*1024,windowsHide:true}));
  exigir(r.ok && r.result, mensagem('orcaOperacao'));
  return r.result;
}
export const tarefas = s => orca('task-list',['--run',s.run,'--full']).tasks;
export const mostrar = id => orca('worker-show',['--dispatch',id]);

export function selecionar(s) {
  const papel = s.etapa;
  const opcoes = s.plano[papel].filter(o => papel !== 'revisar' || !s.plano.provedorDiferente ||
    !s.historico.some(h => ['planejar','executar'].includes(h.papel) && h.agente === o.agente));
  exigir(opcoes.length,mensagem('semConferente'));
  const args = [fileURLToPath(new URL('./panel.mjs',import.meta.url)),'--escolher'];
  if (s.plano.prioridade === 'renovacao') args.push('--renovacao');
  let r;
  try {
    r = traduzirSelecao(JSON.parse(execFileSync(process.execPath,args,{input:JSON.stringify(opcoes),encoding:'utf8',
      timeout:120000,stdio:['pipe','pipe','pipe'],windowsHide:true})),true);
  } catch { throw new Error(mensagem('selecaoBloqueada')); }
  const o = opcoes[r.escolha-1], info = r.avaliadas[r.escolha-1];
  exigir(o && info?.folga > 0 && info.renova > Date.now(), mensagem('leituraInvalida'));
  return {agente:o.agente,modelo:o.modelo,esforco:o.esforco,conta:info.vinculo,
    motivo:{politica:s.plano.prioridade,janela:info.janela,renova:info.renova,folga:info.folga,reserva:info.reserva}};
}

export function instrucao(s) {
  const p = s.plano, lang = s.idioma ?? 'pt-BR';
  const msg = (k,dados) => mensagem(k,dados,lang);
  const objetivo = msg('workerObjetivo',{objetivo:p.objetivo,criterios:p.criterios,arquivos:JSON.stringify(p.arquivos)});
  const regra = msg('workerRegra');
  const comando = JSON.stringify(p.comando);
  if (s.etapa === 'planejar')
    return [objetivo,regra,msg('workerPlanejar')].join('\n');
  if (s.etapa === 'executar' && s.complemento)
    return [objetivo,regra,msg('workerComplemento',{versao:s.topo}),comando].join('\n');
  const teste = msg('workerTeste',{comando});
  if (s.etapa === 'executar') {
    const pendencias = JSON.stringify((s.pendencias || []).map(x => traduzirMotivo(x,lang)));
    return [objetivo,regra,msg('workerExecutar'),teste,msg('workerPlano',{plano:s.desenho || msg('workerDireto')}),
      msg('workerPendencias',{pendencias})].join('\n');
  }
  const exemplo = {base:s.base,versao:s.topo,veredito:termo('APROVADO',lang),prova:msg('workerDescreva'),
    contraprova:msg('workerDescreva'),falhas:[]};
  return [objetivo,regra,msg('workerRevisar'),teste,
    JSON.stringify(Object.fromEntries(Object.entries(exemplo).map(([k,v]) => [termo(k,lang),v])))].join('\n');
}

export function disparar(s, h) {
  const origem = h.repetir ? ['--task',h.tarefa,'--retry-of',h.repetir] :
    ['--parent',s.tarefa,'--task-title',h.titulo,'--spec-file','-'];
  const args = ['--run',s.run,...origem,
    '--worktree','path:'+s.raiz,'--agent',h.agente,'--model',h.modelo];
  if (h.esforco) args.push('--effort',h.esforco);
  if (s.anterior && !h.repetir) args.push('--deps', JSON.stringify([s.anterior]));
  const r = orca('worker-start',args,h.repetir?undefined:instrucao(s));
  exigir(r.runId === s.run && r.dispatchId && r.taskId,mensagem('reciboDisparo'));
  return {dispatch:r.dispatchId,tarefa:r.taskId};
}

// Um recibo perdido só é recuperado se o vínculo e o conteúdo corresponderem.
export function localizar(s,h) {
  const achadas = tarefas(s).filter(t => t.parent_id === s.tarefa && t.task_title === h.titulo &&
    t.spec.trim() === instrucao(s).trim());
  exigir(achadas.length === 1,mensagem('reciboUnico'));
  const tarefa = achadas[0].id;
  const d = orca('dispatch-show',['--task',tarefa]).dispatch;
  exigir(d?.task_id === tarefa && d.run_id === s.run && d.id,mensagem('tentativaNaoIdentificada'));
  exigir(!h.repetir || (d.retry_of_dispatch_id === h.repetir && d.id !== h.repetir),mensagem('tentativaNaoLocalizada'));
  return {tarefa,dispatch:d.id};
}

export function elegivel(s,h) {
  const w = mostrar(h.dispatch);
  const d = orca('dispatch-show',['--task',h.tarefa]).dispatch;
  exigir(w.state === 'failed' && w.liveness === 'exited' && w.taskId === h.tarefa && w.runId === s.run &&
    d.id === h.dispatch && d.status === 'failed' && !d.termination_reason &&
    tarefas(s).some(t => t.id === h.tarefa && t.parent_id === s.tarefa && t.status === 'failed'),
    mensagem('falhaConfirmada'));
  exigir(s.historico.filter(x => x.tarefa === h.tarefa).length < 3,mensagem('limiteFalhas'));
}

export function resultado(s,h) {
  const w = mostrar(h.dispatch);
  exigir(w.runId === s.run && w.taskId === h.tarefa && w.dispatchId === h.dispatch, mensagem('reciboExecucao'));
  if (!['succeeded','failed','stopped'].includes(w.state)) return null;
  if (w.liveness !== 'exited') {
    if (w.terminalState !== 'released' && w.liveness === 'live') orca('worker-release',['--dispatch',h.dispatch]);
    exigir(mostrar(h.dispatch).liveness === 'exited',mensagem('saidaNaoComprovada'));
  }
  exigir(w.state === 'succeeded',mensagem('tentativaFalhou'));
  const t = tarefas(s).find(t => t.id === h.tarefa);
  const d = orca('dispatch-show',['--task',h.tarefa]).dispatch;
  exigir(t?.status === 'completed' && t.parent_id === s.tarefa && d?.id === h.dispatch &&
    d.status === 'completed' && w.terminal === d.assignee_handle, mensagem('relatoTentativa'));
  exigir(w.workspace && realpathSync(resolve(w.workspace.split('::').at(-1))) === s.raiz,mensagem('copiaDiferente'));
  const adm = w.settings?.runtime;
  exigir(adm?.model === h.modelo && (!h.esforco || adm.effort === h.esforco),mensagem('modeloDivergente'));
  const efetivo = orca('worker-show',['--dispatch',h.dispatch,'--full']).worker.startOptions.launch.effective;
  exigir(efetivo?.agent === h.agente,mensagem('provedorDivergente'));
  const r = JSON.parse(t.result);
  exigir(r.provenance === 'worker_report' && r.outcome === 'succeeded' && r.reportedBy === w.terminal &&
    !s.historico.some(item => item.autor === w.terminal), mensagem('relatoAusente'));
  const recibo = {autor:w.terminal,operacao:r.outcome,recibo:hash(t.result)};
  try {
    const resposta = relato(r.body,h.papel);
    return {...recibo,resposta:h.papel === 'revisar' ? parecer(resposta,s.base,s.topo) : resposta};
  } catch { return {...recibo,incompleto:true}; }
}
