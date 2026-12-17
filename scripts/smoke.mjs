/**
 * Module-level smoke test for the vendored bundle.
 *
 * The component itself is DSH's own browser implementation; what this script
 * guards is OUR half: the bundle still loads, the factory shape is intact, and
 * the expected `inject` service list is declared.
 *
 * It intentionally does not boot the full DSH client runtime; use a real DSH
 * profile for end-to-end verification.
 *
 * Usage: node scripts/smoke.mjs
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { dirname, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));
const source = readFileSync(join(here, '..', 'client.js'), 'utf8');

const dshHome = process.env.DSH_HOME || join(homedir(), '.dsh');
const modulesDir = process.env.DSH_MODULES_DIR || join(dshHome, 'profiles', 'node_modules');
const profileModules = modulesDir.endsWith(sep) ? modulesDir : modulesDir + sep;
const requireReal = createRequire(profileModules);
const React = requireReal('react');

let definition;
vm.runInNewContext(
  source,
  {
    console,
    window: {
      __ModuleLoader__: { load(def) { definition = def; } },
      addEventListener() {},
      removeEventListener() {},
      localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    },
  },
  { filename: 'client.js' },
);

if (definition === undefined) throw new Error('bundle never called __ModuleLoader__.load');
if (definition.id !== '@anodsvsing/dsh-grouped-workspaces') throw new Error(`unexpected module id: ${definition.id}`);

const uiPrimitivesStub = new Proxy({}, { get: () => () => null });
const runtimeClientStub = {
  abbreviateHomePath: (path) => path,
  defineStore: (spec) => ({ ...spec }),
  indexSubagentDescendants: () => new Map(),
};
const snapshotStoreStub = {
  createSnapshotStore: (init) => {
    let value = init;
    const listeners = new Set();
    const notify = () => listeners.forEach((fn) => fn());
    return {
      getSnapshot: () => value,
      get: () => value,
      set: (next) => {
        value = next;
        notify();
      },
      update: (fn) => {
        value = typeof fn === 'function' ? fn(value) : fn;
        notify();
      },
      subscribe: (fn) => {
        listeners.add(fn);
        return () => listeners.delete(fn);
      },
    };
  },
  defineStore: (spec) => ({ ...spec }),
};
const cordisStub = { Service: class Service {} };

const mod = definition.factory((name) => {
  if (name === 'react') return React;
  if (name === 'react/jsx-runtime') return requireReal('react/jsx-runtime');
  if (name === 'clsx') return requireReal('clsx');
  if (name === '@deepseek-ai/dsh-client-runtime/client') return runtimeClientStub;
  if (name === '@deepseek-ai/dsh-client-store') return snapshotStoreStub;
  if (name === '@deepseek-ai/cordis') return cordisStub;
  if (name === '@deepseek-ai/dsh-client-ui-primitives') return uiPrimitivesStub;
  throw new Error(`unexpected require in smoke: ${name}`);
});

if (typeof mod.apply !== 'function') throw new Error('factory did not export apply()');
for (const name of ['contextMenus', 'slots', 'sessions', 'workspaces', 'locale', 'remote', 'remote.directoryPicker', 'layout', 'shortcuts', 'remoteAccess']) {
  if (!mod.inject.includes(name)) throw new Error(`inject[] missing ${name}`);
}

console.log('smoke ok');
