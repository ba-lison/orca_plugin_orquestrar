// O publicador só aceita branches já enviadas e conferidas. Nunca faz push ou merge.
import {execFileSync} from 'node:child_process';
import {exigir,texto,hash} from './roteiro.mjs';
import {normalizar,t} from './idioma.mjs';

function api(s,rota,corpo) {
  const github = s.plano.entrega === 'github';
  const cmd = github?'gh':'glab';
  const prefixo = github?'repos/'+s.plano.destino:'projects/'+encodeURIComponent(s.plano.destino);
  const args = ['api','--hostname',github?'github.com':'gitlab.com',prefixo+'/'+rota];
  if (corpo) args.push('--method','POST','--input','-');
  return JSON.parse(execFileSync(cmd,args,{input:corpo?JSON.stringify(corpo):undefined,encoding:'utf8',
    stdio:['pipe','pipe','pipe'],timeout:30000,windowsHide:true,maxBuffer:8000000}));
}

function conferirRamos(s) {
  const ref = nome => {
    const id = encodeURIComponent(nome);
    return s.plano.entrega === 'github'?api(s,'branches/'+id).commit.sha:api(s,'repository/branches/'+id).commit.id;
  };
  exigir(ref(s.plano.base) === s.base && ref(s.branch) === s.topo,t('branchRemota'));
}

function buscar(s) {
  const b = encodeURIComponent(s.branch), base = encodeURIComponent(s.plano.base);
  const gh = s.plano.entrega === 'github';
  const r = gh?api(s,'pulls?state=open&base='+base+'&head='+encodeURIComponent(s.plano.destino.split('/')[0])+':'+b):
    api(s,'merge_requests?state=opened&source_branch='+b+'&target_branch='+base);
  exigir(Array.isArray(r) && r.length <= 1,t('respostaUnica'));
  if (!r.length) return null;
  const item = r[0];
  exigir(gh?item.head.repo?.full_name === s.plano.destino && item.head.sha === s.topo && item.base.sha === s.base :
    item.source_project_id === item.target_project_id && item.sha === s.topo,t('pedidoOutraOrigem'));
  const numero = gh?item.number:item.iid;
  exigir(Number.isSafeInteger(numero) && numero > 0,t('pedidoSemNumero'));
  return numero;
}

export function abrir(s,conteudo,aceite,salvar) {
  conteudo = normalizar(conteudo,['titulo','descricao']);
  exigir(s.etapa === 'pronta' && texto(conteudo.titulo) && texto(conteudo.descricao),t('pedidoInvalido'));
  const id = hash(JSON.stringify([s.codigo,s.plano.destino,s.branch,s.topo,s.base,conteudo]));
  if (!aceite) return {destino:s.plano.destino,base:s.base,versao:s.topo,conteudo,id};
  exigir(aceite === id,t('pedidoMudou'));
  conferirRamos(s);
  exigir(!buscar(s),t('pedidoExiste'));
  s.etapa = 'abrindo';
  s.envio = id;
  salvar();
  const gh = s.plano.entrega === 'github';
  api(s,gh?'pulls':'merge_requests',gh?
    {title:conteudo.titulo,body:conteudo.descricao,head:s.branch,base:s.plano.base}:
    {title:conteudo.titulo,description:conteudo.descricao,source_branch:s.branch,target_branch:s.plano.base});
  reconciliar(s);
}
export function reconciliar(s) {
  exigir(['pronta','abrindo'].includes(s.etapa),t('semAbertura'));
  conferirRamos(s);
  const numero = buscar(s);
  exigir(numero,t('pedidoNaoLocalizado'));
  s.externo = {numero};
  s.etapa = 'acompanhar';
}

export function acompanhar(s,aceite) {
  exigir(s.etapa === 'acompanhar',t('semPedido'));
  const n = s.externo.numero;
  conferirRamos(s);
  exigir(buscar(s) === n,t('pedidoEncerrado'));
  const lista = rota => {
    const r = api(s,rota+'?per_page=100');
    exigir(Array.isArray(r) && r.length < 100,t('listaIncompleta'));
    return r;
  };
  let checks, notas, revisao;
  if (s.plano.entrega === 'github') {
    const testes = api(s,'commits/'+s.topo+'/check-runs?per_page=100');
    const outros = api(s,'commits/'+s.topo+'/status?per_page=100');
    exigir(testes.total_count === testes.check_runs.length && outros.total_count === outros.statuses.length,
      t('checksIncompletos'));
    checks = [...testes.check_runs.map(x => x.conclusion ?? 'pending'),...outros.statuses.map(x => x.state)];
    notas = [...lista('issues/'+n+'/comments'),...lista('pulls/'+n+'/comments')];
    revisao = lista('pulls/'+n+'/reviews');
  } else {
    const r = api(s,'merge_requests/'+n);
    checks = r.head_pipeline?[r.head_pipeline.sha === s.topo?r.head_pipeline.status:'outra versão']:[];
    notas = lista('merge_requests/'+n+'/notes');
    revisao = lista('merge_requests/'+n+'/discussions');
  }
  const id = hash(JSON.stringify([s.codigo,n,s.topo,checks,notas,revisao]));
  s.externo = {numero:n,checks,comentarios:notas.length,revisoes:revisao.length,id};
  if (aceite) {
    exigir(aceite === id && checks.every(c => c === 'success') &&
      (checks.length || s.plano.semCI === true),t('estadoCI'));
    s.etapa = 'fechando';
  }
}
