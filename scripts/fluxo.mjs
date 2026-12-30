#!/usr/bin/env node
// Um passo por chamada da conversa. Estado privado por repositório, nunca dentro dos arquivos da entrega.
import {mapa} from './mapa.mjs';
import {abrir,reconciliar,acompanhar} from './entrega.mjs';
import {execFileSync,spawnSync} from 'node:child_process';
import {readFileSync,realpathSync,existsSync,mkdirSync,writeFileSync,renameSync,unlinkSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {randomUUID} from 'node:crypto';
import {validar,exigir,hash,parecer,corrigir,texto,falhaDeTeste} from './roteiro.mjs';
import {orca,tarefas,mostrar,selecionar,disparar,localizar,elegivel,resultado} from './equipe.mjs';

const [acao,a,b,c] = process.argv.slice(2);
const git = (...args) => execFileSync('git',args,{encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:20000}).trimEnd();
const ler = f => readFileSync(f,'utf8');
const json = f => JSON.parse(ler(f).replace(/^\uFEFF/,''));
const pasta = () => realpathSync(git('rev-parse','--show-toplevel'));
const topo = () => git('rev-parse','HEAD');
const ramo = () => git('symbolic-ref','--short','HEAD');
const base = p => git('rev-parse','--verify','refs/heads/'+p.base);
const lim = new URL('../limites.json',import.meta.url);
const chave = (f,raiz,branch) => hash(JSON.stringify([raiz,branch,hash(readFileSync(f)),existsSync(lim)?hash(readFileSync(lim)):null]));
const imprimir = r => console.log(JSON.stringify(r,null,2));
function conferir(s, mudou = false) {
  exigir(s.raiz === pasta() && s.branch === ramo() && base(s.plano) === s.base,'Pasta, branch ou base mudou.');
  exigir(!git('status','--porcelain','--untracked-files=all','--ignore-submodules=none'),'Há mudanças sem commit.');
  const head = topo();
  exigir(mudou ? head !== s.topo && git('merge-base',s.topo,head) === s.topo : head === s.topo,
    'Topo inesperado ou execução sem commit novo.');
  exigir(git('merge-base',s.base,head) === s.base,'A entrega não parte da base atual.');
  if (head !== s.base) {
    const alterados = git('diff','--no-renames','--name-only','-z',s.base,head).split('\0').filter(Boolean);
    exigir(alterados.length && alterados.every(f => s.plano.arquivos.includes(f)),'Entrega vazia ou fora do escopo.');
    const historia = git('log','--format=','--name-only','--no-renames','-z',s.base+'..'+head).split('\0').filter(Boolean);
    exigir(historia.every(f => s.plano.arquivos.includes(f)),'O histórico contém arquivos fora do escopo.');
  }
  return head;
}

function inicio(arquivo,aceito,run) {
  const fonte = realpathSync(arquivo), raiz = pasta(), branch = ramo();
  const id = chave(fonte,raiz,branch), plano = validar(json(fonte));
  exigir(chave(fonte,raiz,branch) === id,'Roteiro alterado durante a leitura.');
  exigir(branch !== plano.base && git('check-ref-format','--branch',plano.base) === plano.base,'Use uma branch de entrega.');
  const s = {id,fonte,plano,raiz,branch,base:base(plano),topo:topo(),run,rodada:1,historico:[],falhas:[],
    inicio:Date.now(),codigo:randomUUID(),etapa:plano.acionar?'armada':'criar'};
  exigir(plano.executar || s.base !== s.topo,'Sem executor é preciso uma entrega já preparada.');
  conferir(s);
  if (acao === 'validar') return {id,branch,base:s.base,versao:s.topo,plano};
  exigir(aceito === id && /^run_[a-z0-9]+$/.test(run),'Faltam o aceite exato do roteiro ou a execução.');
  return s;
}

function resumo(s) {
  return {codigo:s.codigo,entrega:s.tarefa,etapa:s.etapa,motivo:s.motivo,rodada:s.rodada,
    base:s.base,versao:s.topo,pendencias:s.pendencias,externo:s.externo,
    historico:s.historico.map(({papel,rodada,tarefa,dispatch,inicio,fim,operacao,resposta,saida,versao,incompleto}) =>
      ({papel,rodada,tarefa,dispatch,inicio,fim,operacao,veredito:resposta?.veredito,saida,versao,incompleto}))};
}

function testar(s,salvar) {
  const h = {papel:'teste',rodada:s.rodada,inicio:Date.now(),versao:s.topo};
  s.historico.push(h);
  s.etapa = 'teste interrompido';
  salvar();
  const [cmd,...args] = s.plano.comando;
  const r = spawnSync(cmd === 'node'?process.execPath:cmd,args,{encoding:'utf8',timeout:300000,
    maxBuffer:8*1024*1024,windowsHide:true,stdio:['ignore','pipe','pipe']});
  exigir(!r.error && !r.signal && Number.isInteger(r.status),'Teste interrompido. Verifique o processo antes de retomar.');
  conferir(s);
  Object.assign(h,{fim:Date.now(),saida:r.status,prova:hash(JSON.stringify([r.stdout,r.stderr]))});
  if (r.status !== 0) {
    corrigir(s,[falhaDeTeste(r)]);
    return;
  }
  s.teste = s.topo;
  s.etapa = 'revisar';
}

function retentar(s,salvar) {
  const h = s.historico.at(-1);
  exigir(s.etapa === 'aguardando' && a === h.dispatch && texto(b),'Indique a tentativa e a causa resolvida.');
  conferir(s);
  elegivel(s,h);
  const copia = {...s,etapa:h.papel};
  const op = selecionar(copia);
  const nova = {...op,papel:h.papel,rodada:s.rodada,inicio:Date.now(),titulo:h.titulo,tarefa:h.tarefa,repetir:h.dispatch};
  Object.assign(h,{operacao:'failed',fim:Date.now(),correcao:b});
  s.historico.push(nova);
  s.etapa = 'disparando';
  salvar();
  Object.assign(nova,disparar(copia,nova));
  s.etapa = 'aguardando';
}

function avancar(s,salvar) {
  if (s.etapa === 'armada') {
    const w = mostrar(s.plano.acionar);
    exigir(w.runId === s.run && w.state === 'succeeded' && w.liveness === 'exited' &&
      w.workspace?.split('::').at(-1) && realpathSync(w.workspace.split('::').at(-1)) === s.raiz,
      'Origem ainda não concluída, viva ou em outra execução.');
    const t = tarefas(s).find(t => t.id === w.taskId);
    exigir(t && !t.parent_id && !t.task_title?.startsWith('Orquestrar/'),'Origem inválida. Não encadear fluxos.');
    s.etapa = 'criar';
  }
  if (s.etapa === 'criar') {
    conferir(s);
    s.etapa = 'criando';
    salvar();
    s.tarefa = orca('task-create',['--run',s.run,'--task-title','Orquestrar/'+s.codigo,
      '--spec','Entrega agrupadora. Não iniciar worker nesta tarefa. Aguarda testes, conferência e decisão.']).taskId;
    exigir(s.tarefa,'Criação sem recibo.');
    salvar();
  }
  if (s.etapa === 'criando') {
    const pais = tarefas(s).filter(t => t.task_title === 'Orquestrar/'+s.codigo);
    exigir(pais.length === 1,'Criação sem confirmação única. Não repetir.');
    s.tarefa = pais[0].id;
    if (pais[0].status === 'ready') orca('task-update',['--run',s.run,'--id',s.tarefa,'--status','blocked']);
    exigir(tarefas(s).some(t => t.id === s.tarefa && t.status === 'blocked'),'Tarefa principal não está reservada.');
    s.etapa = s.plano.planejar?'planejar':s.plano.executar?'executar':'testar';
    salvar();
  }
  if (s.etapa === 'disparando') {
    const h = s.historico.at(-1);
    const copia = {...s,etapa:h.papel};
    Object.assign(h,localizar(copia,h));
    s.etapa = 'aguardando';
    salvar();
  }
  if (s.etapa === 'aguardando') {
    const h = s.historico.at(-1);
    const r = resultado(s,h);
    if (!r) return;
    const head = conferir(s,h.papel === 'executar' && !s.complemento);
    if (r.incompleto) {
      Object.assign(h,r,{fim:Date.now(),versao:head});
      s.topo = head;
      s.anterior = h.tarefa;
      s.motivo = 'Relato incompleto ou de outra versão. Verifique a evidência original.';
      s.etapa = s.complemento?'retida':'incompleta';
      return;
    }
    s.complemento = null;
    const resp = r.resposta;
    if (h.papel === 'planejar') {
      s.desenho = resp.plano;
      s.etapa = s.plano.executar?'executar':'testar';
    } else if (h.papel === 'executar') {
      s.topo = head;
      s.etapa = 'testar';
    } else {
      exigir(s.teste === head,'Teste ausente.');
      const p = parecer(resp,s.base,head);
      if (p.veredito === 'REPROVADO') corrigir(s,p.falhas);
      else {
        s.parecer = head;
        s.pendencias = [];
        s.etapa = 'decidir';
      }
    }
    s.anterior = h.tarefa;
    Object.assign(h,r,{fim:Date.now(),versao:head});
    salvar();
    return;
  }
  conferir(s);
  if (s.etapa === 'testar') return testar(s,salvar);
  exigir(['planejar','executar','revisar'].includes(s.etapa),'Não há etapa automática disponível.');
  if (s.etapa === 'revisar') exigir(s.teste === s.topo,'O teste não corresponde à versão.');
  const op = selecionar(s);
  const h = {...op,papel:s.etapa,rodada:s.rodada,inicio:Date.now(),
    titulo:'Orquestrar/'+s.codigo+'/'+s.etapa+'/'+s.rodada+(s.complemento?'/prova':'')};
  s.historico.push(h);
  s.etapa = 'disparando';
  salvar();
  Object.assign(h,disparar({...s,etapa:h.papel},h));
  s.etapa = 'aguardando';
}

function fechar(s,ok,salvar) {
  const status = ok?'completed':'failed';
  if (s.tarefa) {
    s.etapa = ok?'fechando':'cancelando';
    salvar();
    const t = tarefas(s).find(x => x.id === s.tarefa);
    exigir(t && (t.status === 'blocked' || t.status === status),'Estado externo incompatível.');
    if (t.status !== status)
      orca('task-update',['--run',s.run,'--id',s.tarefa,'--status',status,'--result',ok?'Conferida '+s.topo:'cancelled']);
  }
  s.etapa = ok?'concluida':'cancelada';
  s.fim = Date.now();
}

function fluxo() {
  exigir(pasta() === realpathSync('.'),'Execute na raiz da cópia de trabalho.');
  if (acao === 'validar') return imprimir(inicio(a));
  const dir = resolve(git('rev-parse','--git-common-dir'),'orquestrar');
  const arquivo = join(dir,'atual.json'), trava = join(dir,'em-uso');
  if (acao === 'mapa') return console.log(mapa(resumo(json(arquivo))));
  if (acao === 'estado') return imprimir(resumo(json(arquivo)));
  mkdirSync(dir,{recursive:true,mode:0o700});
  writeFileSync(trava,String(process.pid),{flag:'wx',mode:0o600});
  try {
    let s = existsSync(arquivo)?json(arquivo):null;
    function salvar() {
      const tmp = arquivo+'.'+randomUUID();
      writeFileSync(tmp,JSON.stringify(s,null,2),{flag:'wx',mode:0o600,flush:true});
      renameSync(tmp,arquivo);
    }
    if (acao === 'iniciar') {
      exigir(!s || s.fim,'Há uma execução neste projeto. Consulte estado.');
      const novo = inicio(a,b,c);
      exigir(orca('run-current').runId === novo.run,'Execução do Orca divergente.');
      if (novo.plano.acionar) {
        const marco = join(dir,hash(novo.plano.acionar)+'.origem');
        writeFileSync(marco,novo.codigo,{flag:'wx',mode:0o600});
      }
      if (s) renameSync(arquivo,join(dir,s.codigo+'.json'));
      s = novo;
    } else {
      exigir(s && !s.fim && s.raiz === pasta(),'Não há fluxo ativo nesta cópia.');
      exigir(orca('run-current').runId === s.run,'Retome a execução original do Orca.');
      if (acao === 'cancelar') {
        exigir(a === s.codigo && !['disparando','criando','abrindo','fechando'].includes(s.etapa),
          'Confirme o código da execução e reconcilie os efeitos pendentes.');
        if (s.etapa === 'aguardando') exigir(mostrar(s.historico.at(-1).dispatch).liveness === 'exited','Confirme a parada antes de cancelar.');
        fechar(s,false,salvar);
      } else {
        exigir(chave(s.fonte,s.raiz,s.branch) === s.id && JSON.stringify(json(s.fonte)) === JSON.stringify(s.plano),
          'Roteiro ou limites mudaram. Suspenda e peça novo aceite.');
        if (s.tarefa && !['criando','fechando'].includes(s.etapa)) exigir(tarefas(s).some(t => t.id === s.tarefa &&
          t.status === 'blocked'),'A tarefa principal mudou. Verifique o Orca.');
        if (acao === 'avancar') avancar(s,salvar);
        else if (acao === 'complementar') {
          const h = s.historico.at(-1);
          exigir(s.etapa === 'incompleta' && h.incompleto && a === h.dispatch && b === s.topo,
            'Confirme o relato incompleto e a versão atual.');
          s.complemento = a;
          s.motivo = null;
          s.etapa = h.papel;
          avancar(s,salvar);
        }
        else if (acao === 'retentar') retentar(s,salvar);
        else if (acao === 'retestar') {
          exigir(s.etapa === 'teste interrompido' && a === s.codigo && b === s.topo,'Confirme o fim do processo e a versão do teste interrompido.');
          conferir(s);
          s.etapa = 'testar';
        }
        else {
          conferir(s);
          exigir(s.teste === s.topo && s.parecer === s.topo,'Faltam o teste e a aprovação da versão atual.');
          if (acao === 'confirmar') {
            exigir(s.etapa === 'decidir' && a === s.topo && b === s.base,'Confirme a versão e a base exatas.');
            s.autorizacao = {versao:a,base:b,em:Date.now()};
            s.etapa = s.plano.entrega === 'local'?'fechando':'pronta';
          } else if (acao === 'abrir' && s.plano.entrega !== 'local') {
            const previa = abrir(s,json(a),b,salvar);
            if (previa) return imprimir(previa);
          } else if (acao === 'reconciliar' && s.plano.entrega !== 'local') reconciliar(s);
          else if (acao === 'acompanhar' && s.plano.entrega !== 'local') acompanhar(s,a);
          else if (acao === 'concluir') {
            exigir(s.etapa === 'fechando' && s.autorizacao?.versao === s.topo,'Falta decisão.');
            fechar(s,true,salvar);
          } else throw new Error('Ação desconhecida.');
        }
      }
    }
    salvar();
    imprimir(resumo(s));
  } finally { unlinkSync(trava); }
}
try { fluxo(); }
catch (e) {
  const motivo = e.code === 'EEXIST'?'Já existe uma execução ou trava. Confira antes de retomar.':
    e.status != null || e.code || e instanceof SyntaxError?'Comando, arquivo ou recibo inválido. Confira o estado antes de repetir.':e.message;
  console.error(JSON.stringify({bloqueado:motivo}));
  process.exitCode = 1;
}
