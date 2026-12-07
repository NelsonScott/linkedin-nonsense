// Nonsense generators: pure functions, no network. (Wikipedia is fetched by background.js.)
globalThis.Nonsense = (() => {
  const A = ['synergistic', 'humble', 'disruptive', 'thrilled', 'grateful', 'agile', 'holistic', 'scalable', 'authentic', 'passionate', 'proactive', 'mindful', 'bold', 'data-driven', 'purpose-led', 'frictionless'];
  const N = ['journey', 'pivot', 'north star', 'runway', 'ecosystem', 'growth mindset', 'thought leadership', 'circle-back', 'deliverable', 'bandwidth', 'value-add', 'paradigm', 'flywheel', 'hustle', 'learnings', 'touchpoint'];
  const V = ['unpack', 'leverage', 'double-click on', 'ideate', 'socialize', 'operationalize', 'reimagine', 'align on', 'champion', 'sunset', 'evangelize', 'disrupt', 'empower', 'level up', 'lean into', 'ladder up to'];
  const OPEN = ['I don\'t usually post about this, but', 'Humbled to share:', 'Hot take:', 'Nobody talks about this:', 'Agree?', 'Thread 🧵', 'Big news.', 'Unpopular opinion:', 'A recruiter once told me', 'My 6-year-old asked me'];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const cap = (s) => s[0].toUpperCase() + s.slice(1);

  function corporatePoem() {
    const lines = Math.floor(Math.random() * 3) + 3;
    const out = [pick(OPEN)];
    for (let i = 0; i < lines; i++) out.push(`${cap(pick(V))} the ${pick(A)} ${pick(N)}.`);
    out.push(`${cap(pick(A))} ${pick(N)} isn't a ${pick(N)} — it's a ${pick(N)}.`);
    out.push(['#blessed', '#hustle', '#leadership', '#nonsense', '#growth'].sort(() => Math.random() - 0.5).slice(0, 3).join(' '));
    return out.join('\n\n');
  }
  function fakeAuthor() {
    const first = ['Blorbo', 'Ferris', 'Gwendolyn', 'Tad', 'Ptolemy', 'Juniper', 'Marzipan', 'Ozymandias', 'Kevin', 'Beatrix'];
    const last = ['Quenchington', 'McPivot', 'Flywheel', 'Vanderbandwidth', 'Synergy', 'Okonkwo-Sprocket', 'Brambleberry', 'Ladder'];
    const title = ['Chief Vibes Officer', 'Head of Circling Back', 'Senior Disruptor', 'VP, Learnings', 'Fractional Visionary', 'Growth Whisperer', 'Founder (stealth)'];
    return { name: `${pick(first)} ${pick(last)}`, title: pick(title) };
  }
  // News sidebar: made-up headlines, mostly AI, some crypto and Web3. Templates only, no real people
  // or companies. Uses Math.random like the rest, so the store screenshots can seed it.
  const n = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const ORG = ['Startup', 'Mid-size firm', 'Regional bank', 'Local bakery', 'Consultancy', 'Dental practice', 'Accounting firm', 'Family hardware store', 'Law firm', 'Yoga studio'];
  const THING = ['stapler', 'office plant', 'calendar invite', 'org chart', 'lanyard', 'standup meeting', 'email signature', 'out-of-office reply', 'team offsite', 'parking garage', 'fax machine', 'performance review'];
  const DOES = [['Toaster', 'toasts'], ['Stapler', 'staples'], ['Printer', 'jams'], ['Office plant', 'wilts'], ['Fridge', 'hums'], ['Desk chair', 'squeaks'], ['Doorbell', 'rings']];
  const DAY = ['Thursday', 'lunch', 'the end of the quarter', 'next Tuesday', 'the weekend'];
  const AI = [
    () => `${pick(ORG)} adds AI to its AI`,
    () => `${pick(ORG)} pivots to AI, then crypto, then AI`,
    () => `Report: AI will change everything by ${pick(DAY)}`,
    () => { const [t, v] = pick(DOES); return `${t} now "AI-native", still ${v}`; },
    () => `Survey: ${n(6, 9)} in 10 leaders want AI, unsure what for`,
    () => `${pick(ORG)} replaces its ${pick(THING)} with an AI agent`,
    () => 'AI agents now hold standups with other AI agents',
    () => 'Agents to agent the agents, say agents',
    () => 'Prompt engineer promoted to prompt engineering manager',
    () => `Earnings call says "AI" ${n(40, 90)} times, "earnings" twice`,
    () => 'Every app now has a sparkle button',
    () => 'Chatbot asked to summarize meeting replies "a meeting"',
    () => `${pick(ORG)} unveils AI strategy. The strategy is AI`,
    () => 'Staff told to save time with AI, spend it discussing AI',
    () => `Your ${pick(THING)} would like to talk about AI`,
    () => `New model is ${n(3, 12)}% better at something`,
    () => '"This changes everything," says man, again',
    () => 'AI-generated post about AI liked by AI',
    () => `Experts: real AI is ${n(2, 9)} years away, still`,
  ];
  const COIN = [
    () => `Coin named after a ${pick(['sandwich', 'cardigan', 'houseplant', 'golden retriever', 'spreadsheet'])} up ${n(2, 9)},000%`,
    () => 'Web3 is back, says man who never left Web3',
    () => 'DAO votes to schedule a vote on voting',
    () => 'Blockchain finds a use: storing another blockchain',
    () => `${pick(ORG)} puts its ${pick(THING)} on the blockchain`,
    () => { const t = pick(THING); return `NFT of a ${t} sells for the price of a ${t}`; },
    () => `Crypto winter enters its ${n(4, 9)}th spring`,
    () => `Whitepaper promises to decentralize the ${pick(THING)}`,
    () => 'Metaverse office opens, closes, opens again',
  ];
  function headlines(count = 5) {
    const take = (pool, k) => [...pool.keys()].sort(() => Math.random() - 0.5).slice(0, k).map((i) => pool[i]());
    const coins = Math.random() < 0.5 ? 1 : 2;                      // mostly AI, a bit of crypto
    const out = [...take(AI, count - coins), ...take(COIN, coins)].sort(() => Math.random() - 0.5);
    return out.map((title) => {
      const h = n(1, 23);
      return { title, meta: `${h < 20 ? `${h}h` : `${h - 19}d`} ago · ${n(1, 98).toLocaleString('en-US')},${String(n(0, 999)).padStart(3, '0')} readers` };
    });
  }
  const picsum = (seed) => `https://picsum.photos/seed/${encodeURIComponent(seed)}/600/340`;
  return { corporatePoem, fakeAuthor, headlines, picsum, pick };
})();
