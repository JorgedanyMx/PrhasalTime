// [pasado, participio, gerundio]; lo que no está aquí es regular
export const irregular: Record<string, [string, string, string]> = {
  make: ['made', 'made', 'making'], throw: ['threw', 'thrown', 'throwing'], keep: ['kept', 'kept', 'keeping'], stick: ['stuck', 'stuck', 'sticking'],
  stand: ['stood', 'stood', 'standing'], sit: ['sat', 'sat', 'sitting'], write: ['wrote', 'written', 'writing'], hang: ['hung', 'hung', 'hanging'],
  leave: ['left', 'left', 'leaving'], think: ['thought', 'thought', 'thinking'], speak: ['spoke', 'spoken', 'speaking'], hear: ['heard', 'heard', 'hearing'],
  fall: ['fell', 'fallen', 'falling'], catch: ['caught', 'caught', 'catching'], blow: ['blew', 'blown', 'blowing'], pay: ['paid', 'paid', 'paying'],
  sell: ['sold', 'sold', 'selling'], wake: ['woke', 'woken', 'waking'], grow: ['grew', 'grown', 'growing'], shut: ['shut', 'shut', 'shutting'],
  let: ['let', 'let', 'letting'], wear: ['wore', 'worn', 'wearing'], deal: ['dealt', 'dealt', 'dealing'], try: ['tried', 'tried', 'trying'],
  put: ['put', 'put', 'putting'], give: ['gave', 'given', 'giving'], run: ['ran', 'run', 'running'], bring: ['brought', 'brought', 'bringing'],
  come: ['came', 'come', 'coming'], get: ['got', 'got / gotten', 'getting'], break: ['broke', 'broken', 'breaking'], find: ['found', 'found', 'finding'],
  set: ['set', 'set', 'setting'], take: ['took', 'taken', 'taking'], go: ['went', 'gone', 'going'], hold: ['held', 'held', 'holding'],
  show: ['showed', 'shown', 'showing'], cut: ['cut', 'cut', 'cutting'], carry: ['carried', 'carried', 'carrying'], rely: ['relied', 'relied', 'relying'],
  drop: ['dropped', 'dropped', 'dropping'], live: ['lived', 'lived', 'living'], figure: ['figured', 'figured', 'figuring'],
};
export const conjugate = (base: string): [string, string, string] => irregular[base] ?? [`${base}ed`, `${base}ed`, `${base}ing`];
