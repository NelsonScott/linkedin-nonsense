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
  const picsum = (seed) => `https://picsum.photos/seed/${encodeURIComponent(seed)}/600/340`;
  return { corporatePoem, fakeAuthor, picsum, pick };
})();
