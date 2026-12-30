#!/usr/bin/env node
// Na cópia limpa em revisão. Somente leitura. Não autoriza envio nem merge.
import { execFileSync } from 'node:child_process';

const git = (...args) => execFileSync('git', args, {encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']}).trim();
try {
  const [ref, base, versao, ...extras] = process.argv.slice(2);
  const sha = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/;
  if (extras.length || !/^refs\/(heads|remotes)\//.test(ref) || !sha.test(base) || !sha.test(versao))
    throw Error('use conferir.mjs <ref completa da base> <SHA da base> <SHA da entrega>');
  git('check-ref-format', ref);
  if (git('rev-parse', '--verify', ref) !== base) throw Error('a base local difere da esperada');
  if (git('rev-parse', '--verify', 'HEAD') !== versao) throw Error('a entrega aberta difere da esperada');
  if (base === versao || git('merge-base', base, versao) !== base) throw Error('a entrega precisa partir da base atual');
  if (git('status', '--porcelain', '--untracked-files=all', '--ignore-submodules=none')) throw Error('há alterações na cópia de teste');
  console.log('Versões conferem. Base ' + base + ' → entrega ' + versao);
} catch (e) {
  console.error(e.status === undefined ? e.message : 'Git não conseguiu verificar as versões. Confira a cópia, o histórico e a referência.');
  process.exitCode = 1;
}
