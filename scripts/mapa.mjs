// Relatório estático, sem scripts, rede, caminhos, cotas, IDs ou conteúdo dos relatos.
export function mapa(s) {
  const termos = {planejar:'Planejamento',executar:'Implementação',teste:'Testes',revisar:'Conferência',
    criar:'Preparação',criando:'Preparação',armada:'Aguardando origem',disparando:'Iniciando',
    aguardando:'Em andamento',testar:'Testes',decidir:'Aguarda decisão',retida:'Retida',incompleta:'Prova incompleta',pronta:'Pronta para envio',
    abrindo:'Confirmando envio',acompanhar:'Em acompanhamento',fechando:'Encerrando',cancelando:'Cancelando',
    concluida:'Concluída',cancelada:'Cancelada'};
  const titulo = k => Object.hasOwn(termos,k)?termos[k]:'Interrompida';
  const curto = sha => /^[a-f0-9]{40,64}$/.test(sha)?sha.slice(0,8):'—';
  const duracao = h => h.fim?Math.max(1,Math.round((h.fim-h.inicio)/1000))+' s':'—';
  function cartao(h) {
    const falha = h.incompleto || h.operacao === 'failed' || h.saida > 0 || h.veredito === 'REPROVADO';
    const classe = !h.fim?'pendente':falha?'falha':'ok';
    const rotulo = h.incompleto?'Prova incompleta':!h.fim?'Sem conclusão':falha?(h.veredito?'Reprovada':'Falhou'):
      h.veredito === 'APROVADO'?'Aprovada':h.saida === 0?'Passaram':'Entregue';
    return `<li class="${classe}"><b>${titulo(h.papel)}</b><strong>${rotulo}</strong><small>${duracao(h)}</small></li>`;
  }
  const rodadas = [...new Set(s.historico.map(h => h.rodada))].map(n => {
    const hs = s.historico.filter(h => h.rodada === n);
    return `<section><h2>Rodada ${Number(n)} <code>${curto(hs.at(-1)?.versao || hs.find(h => h.versao)?.versao)}</code></h2>
      <ol>${hs.map(cartao).join('')}</ol></section>`;
  });
  return `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Orquestrar · Histórico da entrega</title>
<style>
:root{color-scheme:light dark;--fg:#192a44;--bg:#f5f7fb;--surface:white;--line:#c2ccda;--accent:#194cae;--ok:#13704c;--bad:#ac3526}
@media(prefers-color-scheme:dark){:root{--fg:#f1f4fa;--bg:#101928;--surface:#19273b;--line:#50627b;--accent:#a9cdff;--ok:#7ce3b5;--bad:#ffa594}}
body{margin:0;background:var(--bg);color:var(--fg);font:17px/1.55 system-ui}
main{margin:5vh auto;padding:0 6%;max-width:900px}
header,h2{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px}
header{color:var(--accent);border-bottom:1px solid var(--line);padding-bottom:16px}
h1{font-size:clamp(2rem,5vw,3rem);line-height:1.1;margin:32px 0 12px;letter-spacing:-.04em}
h2{font-size:1.2rem;margin:28px 0 12px}code{font-size:.96rem}
ol{display:flex;gap:18px;list-style:none;padding:0;margin:0;flex-wrap:wrap}
li{flex:1 1 145px;position:relative;border:1px solid var(--line);border-top:4px solid var(--tone);background:var(--surface);padding:16px}
li+li:before{content:"";position:absolute;left:-19px;top:50%;width:18px;border-top:1px solid var(--line)}
strong{display:block;color:var(--tone);margin-top:10px}
.ok{--tone:var(--ok)}.falha{--tone:var(--bad)}.pendente{--tone:var(--accent)}
footer{margin-top:32px;border-top:1px solid var(--line);padding:16px 0;font-size:15px}
@media(max-width:950px){ol{display:grid}li+li:before{top:-22px;width:0;left:28px;height:18px;border-left:1px solid var(--line)}li{padding:12px 18px}strong{margin-top:3px}}
</style><main><header><b>Orquestrar</b><span>${titulo(s.etapa)}</span></header>
<h1>Histórico da entrega</h1>
<p>Base <code>${curto(s.base)}</code> · Versão <code>${curto(s.versao)}</code></p>
${rodadas.join('') || '<p>Aguardando a primeira etapa.</p>'}
<footer>Registro local no momento da consulta. A conclusão do fluxo não comprova publicação ou integração.</footer></main></html>`;
}
