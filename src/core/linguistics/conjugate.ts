// [pasado, participio, gerundio]; lo que no está aquí es regular
const irregular: Record<string, [string, string, string]> = {
  put: ['put', 'put', 'putting'], give: ['gave', 'given', 'giving'], run: ['ran', 'run', 'running'], bring: ['brought', 'brought', 'bringing'],
  come: ['came', 'come', 'coming'], get: ['got', 'got / gotten', 'getting'], break: ['broke', 'broken', 'breaking'], find: ['found', 'found', 'finding'],
  set: ['set', 'set', 'setting'], take: ['took', 'taken', 'taking'], go: ['went', 'gone', 'going'], hold: ['held', 'held', 'holding'],
  show: ['showed', 'shown', 'showing'], cut: ['cut', 'cut', 'cutting'], carry: ['carried', 'carried', 'carrying'], rely: ['relied', 'relied', 'relying'],
  drop: ['dropped', 'dropped', 'dropping'], live: ['lived', 'lived', 'living'], figure: ['figured', 'figured', 'figuring'],
};
export const conjugate = (base: string): [string, string, string] => irregular[base] ?? [`${base}ed`, `${base}ed`, `${base}ing`];
