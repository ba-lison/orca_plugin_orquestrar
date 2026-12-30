#!/usr/bin/env node
// Na cópia limpa em revisão. Somente leitura. Não autoriza envio nem merge.
import {t} from './idioma.mjs';
import { execFileSync } from 'node:child_process';

const git = (...args) => execFileSync('git', args, {encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']}).trim();
try {
  const [ref, base, versao, ...extras] = process.argv.slice(2);
  const sha = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/;
  if (extras.length || !/^refs\/(heads|remotes)\//.test(ref) || !sha.test(base) || !sha.test(versao))
    throw Error(t('usoVerify'));
  git('check-ref-format', ref);
  if (git('rev-parse', '--verify', ref) !== base) throw Error(t('verifyBase'));
  if (git('rev-parse', '--verify', 'HEAD') !== versao) throw Error(t('verifyEntrega'));
  if (base === versao || git('merge-base', base, versao) !== base) throw Error(t('verifyAncestral'));
  if (git('status', '--porcelain', '--untracked-files=all', '--ignore-submodules=none')) throw Error(t('verifyAlteracoes'));
  console.log(t('verifyOk',{base,versao}));
} catch (e) {
  console.error(e.status === undefined && !e.code ? e.message : t('verifyGit'));
  process.exitCode = 1;
}
