import {instrucao,resultado,elegivel} from '../scripts/equipe.mjs';
import {realpathSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validar,parecer,corrigir,falhaDeTeste,relato} from '../scripts/roteiro.mjs';
import {abrir,acompanhar,reconciliar} from '../scripts/entrega.mjs';
import {usarIdioma} from '../scripts/idioma.mjs';
import {mock} from 'node:test';
import child from 'node:child_process';
import {syncBuiltinESMExports} from 'node:module';

usarIdioma({idioma:'pt-BR'});

const opcao = {agente:'exemplo',modelo:'medio'};
const plano = {versao:1,base:'main',objetivo:'Somar',criterios:'Soma correta',arquivos:['soma.js'],
  comando:['node','--test'],executar:[opcao],revisar:[opcao],rodadas:3,provedorDiferente:false,prioridade:'folga',entrega:'local'};
const ok = {base:'A',versao:'B',prova:'Somou',contraprova:'Falhou na versão antiga',falhas:[],veredito:'APROVADO'};
test('aceita um roteiro fechado',()=>assert.deepEqual(validar(plano),plano));
for (const invalido of [{versao:2},{desconhecido:1},{arquivos:['../x']},{revisar:[]},{rodadas:0},
  {executar:[{...opcao,admin:true}]},{comando:['sh','-c','exemplo']},{entrega:'github',destino:'../x'}])
  test('recusa '+JSON.stringify(invalido),()=>assert.throws(()=>validar({...plano,...invalido})));
test('aceita parecer completo',()=>assert.deepEqual(parecer(ok,'A','B'),ok));
for (const invalido of [{base:'B'},{versao:'C'},{contraprova:''},{prova:null},{falhas:['erro']},
  {veredito:'REPROVADO'},{succeeded:true}])
  test('recusa parecer '+JSON.stringify(invalido),()=>assert.throws(()=>parecer({...ok,...invalido},'A','B')));
test('uma tentativa impede nova execução',()=>{
  const s = {plano:{...plano,rodadas:1},rodada:1,falhas:[],parecer:'B',teste:'B',autorizacao:{}};
  corrigir(s,['erro']);
  assert.equal(s.etapa,'retida');
  assert(!s.parecer && !s.teste && !s.autorizacao);
});
test('uma nova sessão não reinicia a contagem e falhas repetidas retêm a entrega',()=>{
  const s = {plano,rodada:1,falhas:[]};
  corrigir(s,['erro A','erro B']);
  assert.equal(s.rodada,2);
  const outra = structuredClone(s);
  corrigir(outra,['ERRO B','erro   A']);
  assert.equal(outra.etapa,'retida');
  assert.equal(outra.rodada,2);
});

test('erros distintos sem prefixo não encerram rodadas antes da hora',()=>{
  const motivo = stdout => falhaDeTeste({stdout,stderr:'',status:1});
  assert.notEqual(motivo('assertion A'),motivo('assertion B'));
  assert.notEqual(motivo('esperado 1'),motivo('esperado 2'));
  assert.notEqual(motivo('assertion A\nduration_ms: 10'),motivo('assertion A\nduration_ms: 21'));
  assert.equal(motivo('ORQUESTRAR_FALHA=soma\nTempo 1'),motivo('Tempo 2\nORQUESTRAR_FALHA=soma'));
  assert.notEqual(motivo('ORQUESTRAR_FALHA=limite-1'),motivo('ORQUESTRAR_FALHA=limite-2'));
});
test('o executor precisa fornecer prova explícita em JSON',()=>{
  for (const r of ['{}','{prova:ok}','{"prova":"  "}','{"prova":null}','{"prova":"ok","extra":1}','null'])
    assert.throws(()=>relato(r,'executar'));
  assert.equal(relato('{"prova":"3 testes passaram"}','executar').prova,'3 testes passaram');
});

test('relato inválido não autoriza avanço e complemento não pede novo commit',()=>{
  const s = {plano,etapa:'executar',topo:'B',raiz:realpathSync('.'),complemento:'ctx_1',run:'r',tarefa:'pai',historico:[]};
  assert.match(instrucao(s),/Somente leitura.*Sem editar nem criar commit/);
  const h = {tarefa:'filha',dispatch:'ctx_1',papel:'executar',modelo:'medio',agente:'exemplo'};
  const w = {state:'succeeded',runId:'r',dispatchId:h.dispatch,taskId:h.tarefa,terminal:'sessao',
    workspace:'id::'+s.raiz,settings:{runtime:{model:h.modelo}},liveness:'unverifiable',
    worker:{startOptions:{launch:{effective:{agent:h.agente}}}}};
  let corpo = '{}';
  const d = {id:h.dispatch,status:'completed',assignee_handle:w.terminal};
  mock.method(child,'execFileSync',(_cmd,args)=>{
    const t = {id:h.tarefa,parent_id:s.tarefa,status:'completed',result:JSON.stringify({provenance:'worker_report',
      outcome:'succeeded',reportedBy:w.terminal,body:corpo})};
    const result = {'worker-show':w,'task-list':{tasks:[t]},'dispatch-show':{dispatch:d}}[args[1]];
    assert.ok(result);
    return JSON.stringify({ok:true,result});
  });
  syncBuiltinESMExports();
  try {
    assert.throws(()=>resultado(s,h),/Saída/);
    w.liveness = 'exited';
    assert.equal(resultado(s,h).incompleto,true);
    assert.throws(()=>elegivel(s,h));
    corpo = '{"prova":"o teste passou"}';
    assert.equal(resultado(s,h).resposta.prova,'o teste passou');
    s.historico.push({autor:w.terminal});
    assert.throws(()=>resultado(s,h),/sessão reutilizada/);
    d.id = 'anterior';
    assert.throws(()=>resultado(s,h),/última tentativa/);
  } finally {mock.restoreAll();syncBuiltinESMExports();}
});

// Simula as duas CLIs. Nenhum teste consulta contas ou rede.
for (const entrega of ['github','gitlab']) test(entrega+' retoma abertura interrompida sem repetir o envio',()=>{
  const gh = entrega === 'github', destino = 'grupo/projeto';
  let posts = 0, comentario = 0, sucesso = false, base = 'A';
  const pedido = gh?{head:{repo:{full_name:destino},sha:'B'},base:{sha:'A'},number:1}:
    {source_project_id:1,target_project_id:1,sha:'B',iid:1};
  mock.method(child,'execFileSync',(cmd,args)=>{
    assert.equal(cmd,gh?'gh':'glab');
    const rota = args[3];
    if (args.includes('POST')) {posts++;throw Error('resposta perdida');}
    if (rota.includes('branches/')) return JSON.stringify({commit:{id:rota.endsWith('/main')?base:'B',sha:rota.endsWith('/main')?base:'B'}});
    if (rota.includes('?state=')) return JSON.stringify(posts?[pedido]:[]);
    const status = sucesso?'success':'pending';
    if (rota.includes('check-runs')) return JSON.stringify({total_count:1,check_runs:[{conclusion:status}]});
    if (rota.includes('/status?')) return '{"total_count":0,"statuses":[]}';
    if (rota.endsWith('merge_requests/1')) return JSON.stringify({head_pipeline:{status,sha:'B'}});
    return JSON.stringify([{id:comentario}]);
  });
  syncBuiltinESMExports();
  try {
    const s = {plano:{...plano,entrega,destino},codigo:'C',branch:'sprint',topo:'B',base:'A',etapa:'pronta'};
    const corpo = {titulo:'Soma',descricao:'Exemplo'};
    const {id} = abrir(s,corpo);
    assert.throws(()=>abrir(s,{...corpo,titulo:'outro'},id,()=>{}));
    assert.equal(posts,0);
    assert.throws(()=>abrir(s,corpo,id,()=>{}),/perdida/);
    assert.equal(s.etapa,'abrindo');
    assert.throws(()=>abrir(s,corpo,id,()=>{}));
    reconciliar(s);
    assert.equal(posts,1);
    acompanhar(s);
    assert.throws(()=>acompanhar(s,s.externo.id));
    sucesso = true;
    acompanhar(s);
    comentario++;
    assert.throws(()=>acompanhar(s,s.externo.id));
    base = 'C';
    assert.throws(()=>acompanhar(s));
    base = 'A';
    acompanhar(s);
    acompanhar(s,s.externo.id);
    assert.equal(s.etapa,'fechando');
  } finally {mock.restoreAll();syncBuiltinESMExports();}
});
