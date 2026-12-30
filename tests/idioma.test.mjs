import assert from 'node:assert/strict';
import {mock,test} from 'node:test';
import child, {spawnSync} from 'node:child_process';
import {syncBuiltinESMExports} from 'node:module';
import {copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, unlinkSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {argumentosPainel, comandos, camposOpcao, camposRoteiro, idiomaInstalado, idiomas, interno, lerJSON,
  mensagens, mostrarEstado, normalizar, termo, termos, traduzirSelecao, usarIdioma} from '../scripts/idioma.mjs';
import {falhaDeTeste, parecer, relato, validar} from '../scripts/roteiro.mjs';
import {instrucao,localizar,selecionar} from '../scripts/equipe.mjs';
import {mapa} from '../scripts/mapa.mjs';

const pasta = dirname(fileURLToPath(import.meta.url));
const scripts = new URL('../scripts/',import.meta.url);
const agora = 1735689600000, sha = 'a'.repeat(40), renew = agora+3600000, semana = agora+5*86400000;
const opcao = {agente:'demo',modelo:'m',esforco:'medium',grupo:'team',janelas:['5h','semana','mes'],reserva:1,conta:'a'.repeat(64)};
const roteiro = {versao:1,objetivo:'A',criterios:'B',base:'main',arquivos:['a.js'],comando:['node','--test'],
  rodadas:3,planejar:[opcao],executar:[opcao],revisar:[opcao],provedorDiferente:true,prioridade:'renovacao',
  entrega:'github',destino:'group/project',acionar:'ctx_origin',semCI:true};
const veredito = {base:'A',versao:'B',veredito:'APROVADO',prova:'C',contraprova:'D',falhas:[]};
const estado = {base:sha,versao:sha,etapa:'decidir',historico:[{papel:'revisar',rodada:1,versao:sha,
  inicio:agora,fim:agora+1000,operacao:'succeeded',veredito:'APROVADO'}]};

function traduzir(obj, idioma) {
  return Object.fromEntries(Object.entries(obj).map(([k,v]) => [termo(k,idioma),v]));
}
function traduzirRoteiro(lang) {
  const opt = traduzir({...opcao,janelas:opcao.janelas.map(j=>termo(j,lang))},lang);
  return traduzir({...roteiro,planejar:[opt],executar:[opt],revisar:[opt],prioridade:termo('renovacao',lang)},lang);
}

function fixture(t, nomes) {
  const raiz = realpathSync(mkdtempSync(join(pasta,'i18n-')));
  t.after(()=>rmSync(raiz,{recursive:true,force:true}));
  const dir = join(raiz,'scripts');
  mkdirSync(dir);
  for (const nome of ['idioma',...nomes]) copyFileSync(new URL(nome+'.mjs',scripts),join(dir,nome+'.mjs'));
  const gravar = (nome, texto) => writeFileSync(join(raiz,nome),texto);
  return {raiz,gravar};
}

test('as traduções têm as mesmas chaves e parâmetros, com iguais explicitamente autorizados',()=>{
  const enIguais = new Set('5h base dispatch checks id branch local github gitlab manual'.split(' '));
  const esIguais = new Set([
    ...('5h semana mes ritmo agente modelo grupo reserva motivo vinculo objetivo criterios base comando revisar entrega '+
      'entregaTarefa destino titulo validar iniciar estado mapa confirmar concluir abrir complementar cancelar '+
      'codigo etapa externo dispatch inicio incompleto numero checks comentarios id branch bloqueado armada decidir '+
      'incompleta cancelando concluida cancelada local github gitlab manual').split(' '),
    'catalogo','limites','cancelled','canceled','canceling','configurado','neutral','campoDuplicado','modelos','aviso','teto',
    'entregaCancelada','mapaDisparando','mapaCancelando','mapaCancelada','mapaDuracao',
  ]);
  const argumentos = s => [...s.matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort();
  const iguais = [new Set(),new Set(),new Set()];
  for (const tabela of [termos,mensagens]) for (const [chave,textos] of Object.entries(tabela)) {
    assert.equal(textos.length,idiomas.length,chave);
    for (const [i, texto] of textos.entries()) {
      assert.ok(typeof texto==='string' && texto.trim(),chave);
      assert.deepEqual(argumentos(texto),argumentos(textos[0]),chave);
      if (i && texto===textos[0]) iguais[i].add(chave);
    }
  }
  assert.deepEqual(iguais[1],enIguais);
  assert.deepEqual(iguais[2],esIguais);
});

test('precedência do ambiente, cabeçalho da skill instalada e fallback',t=>{
  const {raiz,gravar} = fixture(t,[]);
  const url = pathToFileURL(raiz+'/');
  assert.equal(idiomaInstalado({},url),'en');
  for (const lang of idiomas) {
    gravar('SKILL.md','---\r\nname: test\r\nmetadata:\r\n  language: '+lang+'\r\n---\r\n');
    assert.equal(idiomaInstalado({},url),lang);
    assert.equal(idiomaInstalado({ORQUESTRAR_LANG:'es'},url),'es');
    assert.equal(idiomaInstalado({ORQUESTRAR_LANG:'invalid'},url),'en');
  }
  gravar('SKILL.md','---\nmetadata:\n  language: it\n---\n');
  assert.equal(idiomaInstalado({},url),'en');
  for (const [metadata,esperado] of [
    ['metadata:\n\n  # comentário\n# comentário sem recuo\n  language: es','es'],
    ['metadata:\n  other:\n    language: en\n  language: pt-BR','pt-BR'],
    ['metadata:\n  other:\n    language: es','en'],
    ['metadata:\n  other: value\nlanguage: es','en'],
    ['metadata: {other: {language: en}, language: es}','es'],
  ]) {
    gravar('SKILL.md','---\n'+metadata+'\n---\n');
    assert.equal(idiomaInstalado({},url),esperado,metadata);
  }
});

test('os sinônimos de entrada do contrato convergem ao mesmo comando, flag, campo e valor',()=>{
  const comandosContrato = [
    'validar validate validar','iniciar start iniciar','estado status estado','mapa map mapa','avancar advance avanzar',
    'confirmar confirm confirmar','concluir complete concluir','abrir open abrir','reconciliar reconcile conciliar',
    'acompanhar follow seguir','complementar supplement complementar','retentar retry reintentar',
    'retestar retest repetir-prueba','cancelar cancel cancelar',
  ];
  for (const linha of comandosContrato) {
    const [pt,...outros] = linha.split(' ');
    for (const token of [pt,...outros]) assert.equal(interno(token,Object.keys(comandos)),pt);
  }
  const flags = ['--cotas --quotas --cuotas','--vigiar --watch --vigilar','--por --for --durante',
    '--so --only --solo','--escolher --select --elegir','--renovacao --soonest-reset --renovacion'];
  for (const [i,lang] of idiomas.entries()) {
    const [q,w,f,o,s,r] = flags.map(l=>l.split(' ')[i]);
    assert.deepEqual([...argumentosPainel([q,w,'1',f,'2',o,'demo'])],[['cotas',true],['vigiar','1'],['por','2'],['so','demo']]);
    assert.deepEqual([...argumentosPainel([s,r])],[['escolher',true],['renovacaoFlag',true]]);
    assert.deepEqual(validar(traduzirRoteiro(lang)),roteiro);
  }
  for (const [chaves,linhas] of [
    [camposRoteiro,['versao version version','objetivo objective objetivo','criterios criteria criterios','base base base',
      'arquivos files archivos','comando command comando','rodadas rounds rondas','planejar plan planificar',
      'executar implement ejecutar','revisar review revisar','provedorDiferente differentProvider proveedorDistinto',
      'prioridade priority prioridad','entrega delivery entrega','destino destination destino','acionar trigger activar','semCI noCI sinCI']],
    [camposOpcao,['agente agent agente','modelo model modelo','esforco effort esfuerzo','grupo group grupo',
      'janelas windows periodos','reserva reserve reserva','conta account cuenta']],
    [['padrao','ritmo','5h','semana','mes'],['padrao default general','ritmo pace ritmo','5h 5h 5h','semana week semana','mes month mes']],
    [['titulo','descricao'],['titulo title titulo','descricao description descripcion']],
    [['plano','prova','base','versao','veredito','contraprova','falhas'],
      ['plano plan plan','prova evidence prueba','base base base','versao version version','veredito verdict veredicto','contraprova countercheck contraprueba','falhas failures fallos']],
  ]) for (const linha of linhas) {
    const [pt,...outros] = linha.split(' ');
    for (const token of [pt,...outros]) assert.deepEqual(normalizar({[token]:1},chaves),{[pt]:1});
  }
  for (const valor of ['folga','headroom','margen'])
    assert.equal(validar({...roteiro,prioridade:valor}).prioridade,'folga');
  for (const valor of ['renovacao','soonest-reset','renovacion'])
    assert.equal(validar({...roteiro,prioridade:valor}).prioridade,'renovacao');
});

test('recusa campos e flags desconhecidos e duplicatas por sinônimo, inclusive em objetos aninhados',()=>{
  usarIdioma({idioma:'en'});
  assert.throws(()=>validar({...roteiro,version:1}),/Duplicate field/);
  assert.throws(()=>validar({...roteiro,executar:[{...opcao,model:'m'}]}),/Duplicate field/);
  assert.throws(()=>validar({...roteiro,unknown:1}),/unknown field/);
  assert.throws(()=>validar({...roteiro,executar:[{...opcao,admin:1}]}),/unknown field/);
  assert.throws(()=>relato('{"prueba":"A","evidence":"B"}','executar'),/Duplicate field/);
  assert.throws(()=>lerJSON('{"a":[{"x":1,"\\u0078":2}]}'),/Duplicate field/);
  assert.deepEqual(lerJSON('{"a":[{"x":1},{"x":2}],"z":"{}"}'),{a:[{x:1},{x:2}],z:'{}'});
  assert.throws(()=>argumentosPainel(['--cuotas','--quotas']),/repeated option/);
  assert.throws(()=>argumentosPainel(['--typo']),/Unknown/);
  assert.throws(()=>argumentosPainel(['--watch','--for','2']),/Missing value/);
});

test('relatos, vereditos, instruções e marcadores de falha funcionam nos três idiomas',()=>{
  const l = {status:1,stderr:''};
  for (const [i,lang] of idiomas.entries()) {
    const aprovado = ['APROVADO','APPROVED','APROBADO'][i], reprovado = ['REPROVADO','REJECTED','RECHAZADO'][i];
    assert.deepEqual(relato(JSON.stringify(traduzir({prova:'C'},lang)),'executar'),{prova:'C'});
    assert.deepEqual(relato(JSON.stringify(traduzir({plano:'C'},lang)),'planejar'),{plano:'C'});
    assert.deepEqual(parecer(traduzir({...veredito,veredito:aprovado},lang),'A','B'),veredito);
    assert.equal(parecer(traduzir({...veredito,veredito:reprovado,falhas:['C']},lang),'A','B').veredito,'REPROVADO');
    assert.deepEqual(relato(JSON.stringify(traduzir({...veredito,veredito:aprovado},lang)),'revisar'),veredito);
    assert.equal(falhaDeTeste({...l,stdout:['ORQUESTRAR_FALHA=','ORQUESTRAR_FAILURE=','ORQUESTRAR_FALLO='][i]+'same'}),
      falhaDeTeste({...l,stdout:'ORQUESTRAR_FALHA=same\n1 ms'}));
    const s = {plano:roteiro,etapa:'revisar',base:'A',topo:'B',idioma:lang};
    usarIdioma({idioma:idiomas[(i+1)%3]});
    const spec = instrucao(s);
    assert.match(spec,/--body-file -/);
    assert.equal(parecer(JSON.parse(spec.split('\n').at(-1)),'A','B').veredito,'APROVADO');
    assert.equal(instrucao({...s,idioma:undefined}),instrucao({...s,idioma:'pt-BR'}));
  }
});

test('equipe lê a seleção em qualquer idioma e recupera só o recibo com a instrução exata',()=>{
  const plano = {...roteiro,revisar:[opcao],provedorDiferente:false};
  const s = {etapa:'revisar',plano,historico:[],run:'run_demo',tarefa:'pai',base:'A',topo:'B'};
  const h = {titulo:'Orquestrar/demo/review/1'};
  let resposta, spec;
  mock.method(child,'execFileSync',(cmd,args)=>{
    if (cmd===process.execPath) {
      assert.ok(args[0].endsWith('panel.mjs'));
      return resposta;
    }
    const result = args[1] === 'task-list' ? {tasks:[{id:'filha',parent_id:'pai',task_title:h.titulo,spec}]} :
      {dispatch:{task_id:'filha',run_id:s.run,id:'ctx_demo'}};
    return JSON.stringify({ok:true,result});
  });
  syncBuiltinESMExports();
  try {
    for (const lang of idiomas) {
      usarIdioma({idioma:lang});
      resposta = JSON.stringify(traduzirSelecao({escolha:1,avaliadas:[{opcao:1,folga:10,janela:'semana',
        renova:Date.now()+60000,reserva:1,vinculo:opcao.conta}]}));
      spec = instrucao({...s,idioma:lang});
      usarIdioma({idioma:lang==='en'?'es':'en'});
      assert.equal(selecionar(s).motivo.janela,'semana');
      assert.deepEqual(localizar({...s,idioma:lang},h),{tarefa:'filha',dispatch:'ctx_demo'});
      spec += ' changed';
      usarIdioma({idioma:'en'});
      assert.throws(()=>localizar({...s,idioma:lang},h),{message:'No unique matching receipt. Do not launch again.'});
    }
  } finally { mock.restoreAll(); syncBuiltinESMExports(); }
});

test('o conferente independente deve usar provedor diferente do planejamento e da implementação',()=>{
  const s = {etapa:'revisar',plano:{...roteiro,revisar:[opcao,{...opcao,agente:'planner'},{...opcao,agente:'reviewer'}]},
    historico:[{papel:'executar',agente:'demo'},{papel:'planejar',agente:'planner'}]};
  let enviados;
  const chamada = mock.method(child,'execFileSync',(_cmd,_args,{input})=>{
    enviados = JSON.parse(input).map(o=>o.agente);
    return JSON.stringify({selected:1,evaluated:[{option:1,headroom:10,window:'week',resetsAt:Date.now()+60000,reserve:1}]});
  });
  syncBuiltinESMExports();
  try {
    usarIdioma({idioma:'en'});
    const escolhido = selecionar(s);
    assert.deepEqual(enviados,['reviewer']);
    assert.equal(escolhido.agente,'reviewer');
    assert.throws(()=>selecionar({...s,plano:{...s.plano,revisar:[opcao]}}),{message:'No authorized independent reviewer is available.'});
    assert.equal(chamada.mock.callCount(),1);
  } finally { mock.restoreAll(); syncBuiltinESMExports(); }
});

test('as chaves, etapas e papéis da saída de estado correspondem ao contrato',()=>{
  const chaves = [
    ['codigo','code','codigo'], ['entrega','deliveryTask','entrega'], ['etapa','stage','etapa'],
    ['motivo','reason','motivo'], ['rodada','round','ronda'], ['base','base','base'], ['versao','version','version'],
    ['pendencias','openItems','pendientes'], ['externo','external','externo'], ['historico','history','historial'],
    ['papel','role','rol'], ['tarefa','task','tarea'], ['dispatch','dispatch','dispatch'], ['inicio','startedAt','inicio'],
    ['fim','endedAt','fin'], ['operacao','outcome','resultado'], ['veredito','verdict','veredicto'],
    ['saida','exitCode','salida'], ['incompleto','incomplete','incompleto'], ['plano','plan','plan'],
    ['conteudo','content','contenido'], ['destino','destination','destino'], ['numero','number','numero'],
    ['checks','checks','checks'], ['comentarios','comments','comentarios'], ['revisoes','reviews','revisiones'],
    ['id','id','id'], ['branch','branch','branch'], ['bloqueado','blocked','bloqueado'],
  ];
  const etapas = [
    ['criar','create','crear'], ['criando','creating','creando'], ['armada','armed','armada'],
    ['disparando','launching','lanzando'], ['aguardando','waiting','esperando'], ['planejar','plan','planificar'],
    ['executar','implement','ejecutar'], ['testar','test','probar'], ['teste interrompido','test-interrupted','prueba-interrumpida'],
    ['revisar','review','revisar'], ['decidir','decide','decidir'], ['retida','held','retenida'],
    ['incompleta','incomplete','incompleta'], ['pronta','ready','lista'], ['abrindo','opening','abriendo'],
    ['acompanhar','follow','seguir'], ['fechando','closing','cerrando'], ['cancelando','canceling','cancelando'],
    ['concluida','completed','concluida'], ['cancelada','canceled','cancelada'],
  ];
  const papeis = [['planejar','plan','planificar'],['executar','implement','ejecutar'],['teste','test','prueba'],['revisar','review','revisar']];
  for (const [i,lang] of idiomas.entries()) {
    usarIdioma({idioma:lang});
    for (const linha of chaves) {
      const pt = linha[0];
      assert.equal(termo(pt==='entrega'?'entregaTarefa':pt),linha[i],pt);
    }
    const coluna = (...nomes) => nomes.map(nome=>chaves.find(linha=>linha[0]===nome)[i]).sort();
    const resumo = mostrarEstado({codigo:'C',entrega:'T',etapa:'decidir',motivo:'A',rodada:1,base:'A',versao:'B',
      pendencias:[],externo:{numero:1,checks:[],comentarios:0,revisoes:0,id:'ID'},
      historico:[{papel:'revisar',rodada:1,tarefa:'T',dispatch:'D',inicio:1,fim:2,operacao:'succeeded',
        veredito:'APROVADO',saida:0,versao:'B',incompleto:false}]});
    assert.deepEqual(Object.keys(resumo).sort(),coluna('codigo','entrega','etapa','motivo','rodada','base','versao',
      'pendencias','externo','historico'));
    assert.deepEqual(Object.keys(resumo[chaves[8][i]]).sort(),coluna('numero','checks','comentarios','revisoes','id'));
    assert.deepEqual(Object.keys(resumo[chaves[9][i]][0]).sort(),coluna('papel','rodada','tarefa','dispatch','inicio','fim',
      'operacao','veredito','saida','versao','incompleto'));
    for (const linha of etapas)
      assert.equal(mostrarEstado({...estado,etapa:linha[0]})[chaves[2][i]],linha[i],linha[0]);
    for (const linha of papeis)
      assert.equal(mostrarEstado({...estado,historico:[{papel:linha[0]}]})[chaves[9][i]][0][chaves[10][i]],linha[i],linha[0]);
  }
});

test('traduz os estados adicionais de pipeline do GitLab',()=>{
  for (const [lang,esperado] of [
    ['pt-BR',['cancelando','aguardando retorno']],
    ['es',['cancelando','en espera de una respuesta']],
    ['en',['canceling','waiting for a callback']],
  ]) {
    usarIdioma({idioma:lang});
    const s = mostrarEstado({...estado,externo:{checks:['canceling','waiting_for_callback']}});
    assert.deepEqual(s[termo('externo')].checks,esperado);
  }
});

test('o mapa traduz título, andamento, papéis, rodada, versão e veredito',()=>{
  for (const [lang,titulo,etapa,papel,rodada,versao,aprovado] of [
    ['en','Delivery history','Awaiting decision','Review','Round','Version','Approved'],
    ['es','Historial de la entrega','En espera de una decisión','Revisión','Ronda','Versión','Aprobada'],
    ['pt-BR','Histórico da entrega','Aguarda decisão','Conferência','Rodada','Versão','Aprovada'],
  ]) {
    usarIdioma({idioma:lang});
    const html = mapa(estado);
    for (const pedaco of ['lang="'+lang+'"',titulo,etapa,papel,rodada+' 1',versao,aprovado]) assert.ok(html.includes(pedaco),pedaco);
    if (lang !== 'pt-BR') assert.doesNotMatch(html,/Histórico da entrega|Conferência|Aguarda decisão/);
  }
});


test('workflow mantém o idioma, o aceite e a instrução entre processos',t=>{
  const {raiz,gravar} = fixture(t,['workflow','equipe','roteiro','mapa','entrega']);
  const pre = join(raiz,'git-orca.mjs'), baseSha = 'b'.repeat(40);
  gravar('git-orca.mjs',`import child from 'node:child_process';
import {syncBuiltinESMExports} from 'node:module';
import {appendFileSync} from 'node:fs';
import {dirname,join,relative} from 'node:path';
import {fileURLToPath} from 'node:url';
const raiz = dirname(fileURLToPath(import.meta.url));
child.execFileSync = (cmd,args) => {
  if (cmd === 'fake-orca') {
    if (args[1] === 'run-current') return '{"ok":true,"result":{"runId":"run_demo"}}';
    if (args[1] === 'task-list') return '{"ok":true,"result":{"tasks":[{"id":"parent","status":"blocked"}]}}';
    if (args[1] === 'worker-show') return '{"ok":true,"result":{"liveness":"live"}}';
    if (args[1] === 'task-update') {
      appendFileSync('orca-log',JSON.stringify(args)+'\\n');
      return '{"ok":true,"result":{}}';
    }
    throw Error('unexpected Orca fixture command');
  }
  if (cmd === 'gh') {
    if (args[3].includes('branches/')) return JSON.stringify({commit:{sha:args[3].endsWith('/main')?'${baseSha}':'${sha}'}});
    if (args[3].includes('pulls?')) return '[]';
  }
  if (cmd !== 'git') throw Error('unexpected command');
  const responses = {'rev-parse --show-toplevel':raiz,'rev-parse --git-common-dir':relative(process.cwd(),join(raiz,'.git')),
    'rev-parse HEAD':'${sha}','rev-parse --verify refs/heads/main':'${baseSha}',
    'merge-base ${baseSha} ${sha}':'${baseSha}','symbolic-ref --short HEAD':'delivery','check-ref-format --branch main':'main',
    'diff --no-renames --name-only -z ${baseSha} ${sha}':'a.js',
    'log --format= --name-only --no-renames -z ${baseSha}..${sha}':'a.js',
    'status --porcelain --untracked-files=all --ignore-submodules=none':''};
  if (!Object.hasOwn(responses,args.join(' '))) throw Error('unexpected Git fixture command');
  return responses[args.join(' ')];
};
syncBuiltinESMExports();
`);
  gravar('plan.json',JSON.stringify(traduzirRoteiro('es')));
  const arquivo = join(raiz,'.git','orquestrar','atual.json');
  const execNa = (cwd,lang,...args) => spawnSync(process.execPath,['--import',pathToFileURL(pre).href,join(raiz,'scripts','workflow.mjs'),...args],
    {cwd,encoding:'utf8',env:{...process.env,ORQUESTRAR_LANG:lang,ORCA_CLI_COMMAND:'fake-orca'}});
  const exec = (lang,...args) => execNa(raiz,lang,...args);
  const negar = (r,campo,motivo) => {
    assert.equal(r.status,1,r.stdout+r.stderr);
    assert.deepEqual(JSON.parse(r.stderr),{[campo]:motivo});
    assert.equal(r.stdout,'');
  };
  const relativo = '.git/orquestrar/atual.json';
  const fixarEstado = s => gravar(relativo,JSON.stringify(s));
  const retorno = (lang,...args) => {
    const r = exec(lang,...args);
    assert.equal(r.status,0,r.stderr);
    return JSON.parse(r.stdout);
  };
  gravar('limits.json','{"default":{"week":80}}');
  const preflight = retorno('en','validar','plan.json');
  const aceiteInvalido = 'Either the exact approval for the workflow plan or the run ID is missing.';
  for (const id of [preflight.id.slice(0,-1),preflight.id+'0'])
    negar(exec('en','start','plan.json',id,'run_demo'),'blocked',aceiteInvalido);
  gravar('limits.json','{"default":{"week":81}}');
  negar(exec('en','start','plan.json',preflight.id,'run_demo'),'blocked',aceiteInvalido);
  gravar('limits.json','{"default":{"week":80}}');
  assert.equal(existsSync(arquivo),false);
  assert.equal(preflight.plan.delivery,'github');
  assert.equal(preflight.plan.review[0].windows[1],'week');
  const iniciado = retorno('es','start','plan.json',preflight.id,'run_demo');
  assert.equal(iniciado.etapa,'armada');
  const s = JSON.parse(readFileSync(arquivo,'utf8'));
  assert.equal(s.idioma,'es');
  assert.deepEqual(s.plano,roteiro);
  assert.equal(retorno('en','status').codigo,s.codigo);
  assert.match(exec('en','mapa').stdout,/lang="es"/);
  negar(exec('en','status','extra'),'bloqueado','Número de argumentos incorrecto para estado.');
  mkdirSync(join(raiz,'subdir'));
  negar(execNa(join(raiz,'subdir'),'en','status'),'bloqueado','Ejecuta el comando desde la raíz de la copia de trabajo.');
  gravar('.git/orquestrar/em-uso','existing lock');
  negar(exec('en','advance'),'bloqueado','Ya existe una ejecución o un bloqueo. Compruébalo antes de continuar.');
  unlinkSync(join(raiz,'.git','orquestrar','em-uso'));
  negar(exec('en','start','plan.json',preflight.id,'run_demo'),'bloqueado','Ya hay una ejecución en este proyecto. Consulta su estado.');
  for (const conteudo of ['{','null','{"fim":1}']) {
    gravar(relativo,conteudo);
    negar(exec('en','status','extra'),'blocked','Invalid command, file, or receipt. Check the status before trying again.');
    negar(exec('en','start','plan.json',preflight.id,'run_demo'),'blocked','Invalid command, file, or receipt. Check the status before trying again.');
    assert.equal(readFileSync(arquivo,'utf8'),conteudo);
    assert.equal(existsSync(join(raiz,'.git','orquestrar','em-uso')),false);
  }
  fixarEstado(s);
  s.etapa = 'decidir';
  s.historico = [{papel:'revisar',rodada:1,operacao:'succeeded',resposta:{veredito:'APROVADO'}}];
  s.tarefa = 'parent';
  gravar('.git/orquestrar/atual.json',JSON.stringify(s));
  const spec = instrucao({...s,etapa:'revisar'});
  usarIdioma({idioma:'en'});
  assert.equal(instrucao({...s,etapa:'revisar'}),spec);
  const st = retorno('en','estado');
  assert.equal(st.historial[0].resultado,'exitoso');
  assert.equal(st.historial[0].veredicto,'APROBADO');
  gravar('plan.json',JSON.stringify({...traduzirRoteiro('es'),objetivo:'alterado'}));
  const novoAceite = 'Cambió el plan de trabajo o cambiaron los límites. Suspende la ejecución y pide de nuevo el visto bueno.';
  negar(exec('en','advance'),'bloqueado',novoAceite);
  gravar('plan.json',JSON.stringify(traduzirRoteiro('es')));
  gravar('limits.json','{"default":{"week":81}}');
  negar(exec('en','advance'),'bloqueado',novoAceite);
  gravar('limits.json','{"default":{"week":80}}');

  negar(exec('en','confirm',sha,baseSha),'bloqueado','Faltan la prueba y la aprobación del revisor para la versión actual.');
  const aprovado = {...s,teste:sha,parecer:sha};
  fixarEstado(aprovado);
  const confirmar = 'Confirma la versión y la base exactas.';
  negar(exec('en','confirm',baseSha,baseSha),'bloqueado',confirmar);
  negar(exec('en','confirm',sha,sha),'bloqueado',confirmar);
  assert.deepEqual(JSON.parse(readFileSync(arquivo,'utf8')),aprovado);
  assert.equal(retorno('en','confirm',sha,baseSha).etapa,'lista');
  negar(exec('en','reconcile'),'bloqueado','No se encontró la solicitud. No repitas la operación automáticamente.');

  fixarEstado({...s,etapa:'criando'});
  negar(exec('en','advance'),'bloqueado','La creación de la tarea no tiene una confirmación única. No repitas la operación.');
  fixarEstado({...s,etapa:'aguardando',historico:[{dispatch:'ctx_demo'}]});
  negar(exec('en','cancel',s.codigo),'bloqueado','Confirma que el proceso se detuvo antes de cancelar.');
  fixarEstado(s);
  const fechado = retorno('en','cancelar',s.codigo);
  assert.equal(fechado.etapa,'cancelada');
  assert.match(readFileSync(join(raiz,'orca-log'),'utf8'),/"--result","Cancelada"/);
  delete s.idioma;
  gravar('.git/orquestrar/atual.json',JSON.stringify(s));
  assert.match(exec('en','map').stdout,/lang="pt-BR"/);
  assert.equal(retorno('es','status').historico[0].operacao,'bem-sucedida');
  assert.equal(exec('en','other').status,1);
  assert.equal(exec('en','status','extra').status,1);
});

function painelFixture(t) {
  const {raiz,gravar} = fixture(t,['panel']);
  const mock = join(raiz,'orca.mjs');
  gravar('orca.mjs',`import {existsSync,readFileSync,writeFileSync} from 'node:fs';
const args = process.argv.slice(2);
const mode = process.env.ORQ_TEST_MODE;
const now = ${agora};
const answer = (result, ok = true) => console.log(JSON.stringify({ok,result}));
switch (args.slice(0,2).join(' ')) {
  case 'status --json': {
    if (mode === 'orca-erro') console.log(JSON.stringify({ok:false,error:{message:'runtime rejected token for demo@example.test'}}));
    else answer({runtime:{state:'ready',appVersion:'9.9.9'}});
    break;
  }
  case 'agent installed': answer({agents:[{id:'demo'}]}); break;
  case 'agent models': {
    if (mode === 'modelo-fixo') console.log(JSON.stringify({ok:false,error:{message:'demo does not support --model for demo@example.test'}}));
    else answer({models:[{id:'m',efforts:[{value:'medium'}]}]});
    break;
  }
  case 'account list': {
    const n = existsSync('count') ? Number(readFileSync('count','utf8')) : 0;
    writeFileSync('count',String(n+1));
    if (mode === 'cota-erro') {
      answer({rateLimits:{demo:{status:'error',error:'token expired for demo@example.test'}}});
      break;
    }
    if (n && mode === 'erro') { answer(null,false); break; }
    const week = {resetsAt:${semana}};
    if (!n || mode !== 'perdida') week.usedPercent = n && mode === 'limite' ? 90 : 25.75;
    answer({demo:{activeAccountId:'test-account'},rateLimits:{demo:{status:'ok',updatedAt:now,
      session:{usedPercent:17.25,resetsAt:${renew}},weekly:week}}});
    break;
  }
  default: answer(null,false);
}
`);
  const win = process.platform === 'win32';
  const cli = join(raiz,win?'orca.cmd':'orca');
  if (win) gravar('orca.cmd','@"'+process.execPath+'" "%~dp0orca.mjs" %*\r\n');
  else writeFileSync(cli,'#!/bin/sh\nexec '+JSON.stringify(process.execPath)+' '+JSON.stringify(mock)+' "$@"\n',{mode:0o700});
  gravar('clock.mjs',`let now = ${agora};
Date.now = () => now;
const wait = globalThis.setTimeout;
globalThis.setTimeout = (fn, ms, ...args) => {
  now += ms;
  return wait(fn, 0, ...args);
};
`);
  const run = (lang, args, mode = '', input) => {
    gravar('count','0');
    const env = {...process.env,ORQUESTRAR_LANG:lang,ORCA_CLI_COMMAND:mode==='orca-ausente'?join(raiz,'missing-orca-fixture.exe'):cli,ORQ_TEST_MODE:mode,TZ:'UTC'};
    delete env.ORCA_PAIRING_CODE;
    delete env.ORCA_ENVIRONMENT;
    return spawnSync(process.execPath,['--import',pathToFileURL(join(raiz,'clock.mjs')).href,join(raiz,'scripts','panel.mjs'),...args],
      {cwd:raiz,input,env,encoding:'utf8',timeout:10000});
  };
  return {raiz,gravar,run};
}

test('o painel preserva o motivo do Orca e da cota sem expor e-mails',t=>{
  const {run} = painelFixture(t);
  const ausente = run('en',['--quotas'],'orca-ausente');
  assert.equal(ausente.status,1);
  assert.match(ausente.stderr,/(orca command not found|unreadable Orca response \(status\)) · [^\r\n]*missing-orca-fixture\.exe/);
  const orca = run('en',['--quotas'],'orca-erro');
  assert.equal(orca.status,1);
  assert.match(orca.stderr,/Orca request failed \(status\) · runtime rejected token for \(account\)/);
  const cota = run('en',['--quotas'],'cota-erro');
  assert.equal(cota.status,0,cota.stderr);
  assert.match(cota.stdout,/NO QUOTA READING \(not zero\) · token expired for \(account\)/);
  assert.doesNotMatch(orca.stderr+cota.stdout,/@example\.test/);
});

test('o painel usa configurado em português e mantém o detalhe de modelo fixo',t=>{
  const {run} = painelFixture(t);
  const r = run('pt-BR',[],'modelo-fixo');
  assert.equal(r.status,0,r.stderr);
  assert.match(r.stdout,/configurado · .* · demo does not support --model for \(conta\)/);
  assert.doesNotMatch(r.stdout,/@example\.test/);
});

test('o painel exclui seleção que atingiu exatamente o limite',t=>{
  const {gravar,run} = painelFixture(t);
  gravar('limits.json','{"default":{"5h":80,"week":25.75}}');
  const r = run('en',['--select'],'',JSON.stringify([{agent:'demo',model:'m',windows:['5h','week']}]));
  assert.equal(r.status,2,r.stdout+r.stderr);
  assert.deepEqual(JSON.parse(r.stdout),{selected:null,evaluated:[{option:1,reason:'limit reached'}]});
});

for (const [lang, frases] of [
  ['en',['QUOTAS','week','17.2% used','LIMIT REACHED','READING LOST','The watcher ended with a failed reading','ERROR','Keep only one']],
  ['es',['CUOTAS','semana','17,2% consumido','LÍMITE ALCANZADO','LECTURA PERDIDA','La vigilancia terminó con un fallo de lectura','ERROR','Conserva solo uno']],
  ['pt-BR',['COTAS','semana','17,2% usado','LIMITE ATINGIDO','PERDEU A LEITURA','Fim da vigia, mas a última leitura falhou','ERRO','Mantenha só um']],
]) test('painel pelo Orca fictício em '+lang,t=>{
  const {raiz,gravar,run} = painelFixture(t);
  const [cotas,janela,uso,atingido,perdida,fim,erro,duplicado] = frases;
  const flag = k=>termo(k,lang);
  const limites = termo('limites',lang);
  const teto = traduzir({padrao:traduzir({'5h':80,semana:80},lang),ritmo:30},lang);
  const nome = lang==='en'?'limites.json':limites;
  const sem = run(lang,[flag('cotas')]);
  assert.equal(sem.status,0,sem.stderr);
  assert.ok(sem.stdout.includes(cotas+' ('));
  const dados = lang==='en'?{padrao:{'5h':80,semana:80},ritmo:30}:teto;
  gravar(nome,JSON.stringify(dados));
  const quota = run(lang,[flag('cotas'),flag('so'),'demo']);
  assert.equal(quota.status,0,quota.stderr);
  assert.ok(quota.stdout.includes('\n'+cotas+'\n'),quota.stdout);
  assert.ok(quota.stdout.includes(janela+':'),quota.stdout);
  assert.ok(quota.stdout.includes(uso),quota.stdout);
  t.diagnostic(quota.stdout.trim());
  const select = run(lang,[flag('escolher'),flag('renovacaoFlag')],'',
    JSON.stringify([traduzir({...opcao,conta:undefined,grupo:undefined,janelas:['5h',janela]},lang),{agente:'demo',modelo:'missing'}]));
  assert.equal(select.status,0,select.stderr);
  const selecao = JSON.parse(select.stdout);
  assert.equal(selecao[termo('escolha',lang)],1);
  const normal = traduzirSelecao(selecao,true);
  assert.equal(normal.avaliadas[0].janela,'semana');
  assert.equal(normal.avaliadas[0].folga,53.25);
  assert.equal(normal.avaliadas[1].motivo,(['agent, model, or effort unavailable','agente, modelo o esfuerzo no disponible','agente, modelo ou esforço indisponível'])[['en','es','pt-BR'].indexOf(lang)]);
  t.diagnostic(select.stdout.trim());
  for (const [mode, duracao, codigo, texto] of [
    ['limite','1',3,atingido],
    ['perdida','2',4,perdida],
    ['erro','1',4,fim],
    ['perdida','1',4,fim],
  ]) {
    const r = run(lang,[flag('vigiar'),'1',flag('por'),duracao],mode);
    assert.equal(r.status,codigo,r.stderr+'\n'+r.stdout);
    assert.ok(r.stdout.includes(texto),r.stdout);
    if (texto===fim) assert.ok(!r.stdout.includes(perdida),r.stdout);
    t.diagnostic(r.stdout.trim());
  }
  gravar('limits.json',JSON.stringify(teto));
  const ambos = run(lang,[flag('cotas')]);
  assert.equal(ambos.status,1);
  assert.ok(ambos.stderr.includes(erro+': '+duplicado),ambos.stderr);
  t.diagnostic(ambos.stderr.trim());
  unlinkSync(join(raiz,nome));
  assert.equal(run(lang,[flag('cotas')]).status,0);
  gravar('catalog.md','| demo | high | '+String.fromCharCode(96)+'old'+String.fromCharCode(96)+' |');
  assert.equal(run(lang,[]).status,0);
  gravar('catalogo.md','other');
  const catalogos = run(lang,[]);
  assert.equal(catalogos.status,1);
  assert.ok(catalogos.stderr.includes(duplicado));
  unlinkSync(join(raiz,'catalogo.md'));
  gravar('limits.json','{"padrao":{"week":80,"semana":80}}');
  assert.equal(run(lang,[flag('cotas')]).status,1);
  gravar('limits.json','{"default":{"mistyped":80}}');
  assert.equal(run(lang,[flag('cotas')]).status,1);
});

