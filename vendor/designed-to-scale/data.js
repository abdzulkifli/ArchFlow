// ArchFlow course content — original text, modeled on the animated-lesson player.
// Scene coords: 1000x520 SVG stage. Entities rendered as labeled blocks.

const NODE_KINDS = {
  dev:       { label: 'you',      fill: '#f4efe6', stroke: '#1c1a17', glyph: '👤' },
  dns:       { label: 'DNS',      fill: '#f2d494', stroke: '#1c1a17', glyph: '🌐' },
  web:       { label: 'Web\nServer', fill: '#a8c3f5', stroke: '#1c1a17', glyph: '🖥️' },
  api:       { label: 'API',      fill: '#cfe3b2', stroke: '#1c1a17', glyph: '🔌' },
  app:       { label: 'App',      fill: '#cfe3b2', stroke: '#1c1a17', glyph: '🧩' },
  edge:      { label: 'Edge',     fill: '#fcdcbd', stroke: '#1c1a17', glyph: '🌍' },
  gateway:   { label: 'Gateway',  fill: '#fcdcbd', stroke: '#1c1a17', glyph: '🚪' },
  eventlog:  { label: 'Event Log', fill: '#fcdcbd', stroke: '#1c1a17', glyph: '📥' },
  source:    { label: 'Source',   fill: '#f2e9dc', stroke: '#1c1a17', glyph: '📡' },
  batch:     { label: 'Batch Job', fill: '#e7ddf5', stroke: '#1c1a17', glyph: '📦' },
  stream:    { label: 'Stream Job', fill: '#cfe3b2', stroke: '#1c1a17', glyph: '🌊' },
  curated:   { label: 'Curated Model', fill: '#e7ddf5', stroke: '#1c1a17', glyph: '🧱' },
  model:     { label: 'Model',    fill: '#e7ddf5', stroke: '#1c1a17', glyph: '🤖' },
  tool:      { label: 'Tool',     fill: '#fcdcbd', stroke: '#1c1a17', glyph: '🛠️' },
  guard:     { label: 'Guardrails', fill: '#dff0de', stroke: '#1c1a17', glyph: '🛡️' },
  response:  { label: 'Response API', fill: '#cfe3b2', stroke: '#1c1a17', glyph: '📤' },
  zone:      { label: 'Zone',     fill: '#dff0de', stroke: '#1c1a17', glyph: '🏢' },
  obs:       { label: 'Observability', fill: '#e7ddf5', stroke: '#1c1a17', glyph: '📊' },
  consumer:  { label: 'Consumer', fill: '#cfe3b2', stroke: '#1c1a17', glyph: '🎯' },
  db:    { label: 'database', fill: '#c9c2f4', stroke: '#1c1a17', glyph: '🗄️' },
  raw:       { label: 'Raw Storage', fill: '#e7ddf5', stroke: '#1c1a17', glyph: '🧊' },
  warehouse: { label: 'Warehouse', fill: '#c9c2f4', stroke: '#1c1a17', glyph: '🏬' },
  vector:    { label: 'Vector Index', fill: '#dff0de', stroke: '#1c1a17', glyph: '🧭' },
  cache: { label: 'cache',    fill: '#9fd8d0', stroke: '#1c1a17', glyph: '⚡' },
  lb:    { label: 'Load\nBalancer', fill: '#f4b98a', stroke: '#1c1a17', glyph: '⚖️' },
  queue: { label: 'queue',    fill: '#f4b98a', stroke: '#1c1a17', glyph: '📬' },
};

const METRIC_LABELS = {
  dns: 'DNS lookup',
  connect: 'Connect',
  request: 'Request',
  download: 'Download',
  total: 'Total',
  servers: 'Servers',
  moved: 'Keys moved',
  share: 'Biggest share',
  p99: 'P99 latency',
  throughput: 'Throughput',
  util: 'Utilization',
  survive: 'Survives 1 server loss',
  lag: 'Pipeline lag',
  storage: 'Storage / year',
};

const METRIC_FORMAT = {
  p99: v => `${v} ms`,
  throughput: v => `${v} req/s`,
  util: v => `${Math.round(v)}%`,
};

const COURSE = {
  title: 'ArchFlow',
  modules: [
    {
      id: 'foundations',
      num: '01',
      title: 'Foundations',
      color: 'sand',
      lessons: [
        {
          id: 'request-lifecycle',
          title: 'Anatomy of a Web Request',
          summary: 'Follow one page load hop by hop — and find out where the time really goes.',
          minutes: 10,
          level: 'beginner',
          metrics: ['dns', 'connect', 'request', 'download', 'total'],
          legend: ['req', 'res', ['ping', 'handshake']],
          scene: {
            nodes: [
              { id: 'dev', kind: 'dev',  x: 130, y: 360 },
              { id: 'dns', kind: 'dns',  x: 400, y: 130 },
              { id: 'web', kind: 'web',  x: 520, y: 330 },
              { id: 'db',  kind: 'db',   x: 850, y: 170 },
            ],
            links: [
              { id: 'q-dns', from: 'dev', to: 'dns', label: 'where is shop.example?' },
              { id: 'h-web', from: 'dev', to: 'web', label: 'TCP + TLS handshake' },
              { id: 'q-web', from: 'dev', to: 'web', label: 'GET /products' },
              { id: 'q-db',  from: 'web', to: 'db',  label: 'SELECT … FROM products' },
              { id: 'h-db',  from: 'db',  to: 'web', label: 'HTML · 120 KB' },
            ],
          },
          steps: [
            {
              short: 'Hit Enter',
              chapter: 'problem',
              title: 'Users say the shop feels slow',
              body: [
                `Before you can make something faster, you need to know where the time goes. So let’s follow a single page load.`,
                `You type <code>shop.example</code> and press Enter. About a sixth of a second later the page appears. A lot happens in between.`,
              ],
              callout: { kind: 'insight', text: 'Every web request is a conversation between machines. Each step costs time, and the costs add up.' },
              changes: [],
              metrics: { dns: null, connect: null, request: null, download: null, total: null },
              path: null,
              focus: 'dev',
              done: [],
            },
            {
              short: 'Find address',
              chapter: 'technique',
              title: 'Find the address (DNS)',
              body: [
                `Networks route by numeric IP address, not by name. So the browser first asks a <span class="term">DNS</span> resolver: <em>where is shop.example?</em>`,
                `The answer — <code>203.0.113.7</code> — comes back in about 20 ms.`,
              ],
              callout: { kind: 'tip', text: 'Answers are cached for a time-to-live (TTL). For the next few minutes, repeat visits skip this step entirely.' },
              changes: ['+ DNS resolver', '+ Lookup: 20 ms'],
              metrics: { dns: 20, connect: null, request: null, download: null, total: 20 },
              path: 'q-dns',
              focus: 'dns',
              done: ['dev'],
            },
            {
              short: 'Connect',
              chapter: 'technique',
              title: 'Open a connection',
              body: [
                `Now the browser opens a connection to <code>203.0.113.7</code>. A TCP handshake agrees to talk; a TLS handshake sets up encryption. Each needs a <span class="term">round trip</span> — there and back.`,
                `Here a round trip takes 30 ms, so connecting costs 60 ms before a single byte of the page is requested.`,
              ],
              callout: { kind: 'insight', text: 'Round-trip time (RTT) is set by distance and the network, not by how fast your server is.' },
              changes: ['+ Web server', '~ DNS answer cached', '+ Handshake: 2 round trips = 60 ms'],
              metrics: { dns: 20, connect: 60, request: null, download: null, total: 80 },
              path: 'h-web',
              focus: 'web',
              done: ['dev', 'dns'],
            },
            {
              short: 'Send request',
              chapter: 'technique',
              title: 'Send the request',
              body: [
                `Over the open connection the browser sends <code>GET /products</code>. The server parses it, checks the session, and runs your code.`,
                `That costs one more round trip plus ~10 ms of server work.`,
              ],
              callout: { kind: 'tip', text: 'The connection stays open, so later requests on this page skip the handshake.' },
              changes: ['+ Request: 1 round trip + 10 ms server time'],
              metrics: { dns: 20, connect: 60, request: 55, download: null, total: 135 },
              path: 'q-web',
              focus: 'web',
              done: ['dev', 'dns'],
            },
            {
              short: 'Fetch data',
              chapter: 'technique',
              title: 'Ask the database',
              body: [
                `The products don’t live in the web server — they live in the database.`,
                `The server asks, the database searches its indexes, and the rows travel back.`,
              ],
              changes: ['+ Database', '+ Query: 15 ms'],
              metrics: { dns: 20, connect: 60, request: 55, download: null, total: 135 },
              path: 'q-db',
              focus: 'db',
              done: ['dev', 'web'],
            },
            {
              short: 'Download',
              chapter: 'technique',
              title: 'Send the page back',
              body: [
                `The server assembles an HTML document and returns it as the response — <b>155 ms</b> after you pressed Enter.`,
                `Then it notices images and stylesheets and fires off more requests, reusing the open connection.`,
              ],
              callout: { kind: 'insight', text: 'Most of the time is spent waiting on the network, not on your server.' },
              changes: ['+ Download: 20 ms', '~ Page ready after 155 ms'],
              metrics: { dns: 20, connect: 60, request: 55, download: 20, total: 155 },
              path: 'h-db',
              focus: 'dev',
              done: ['dns', 'web', 'db'],
              goals: [
                'DNS lookup is the first hop — it returns an IP address, not the page',
                'TCP + TLS handshake happens before any request can be sent',
                'The request + server work is the only part you fully control',
                'Most page-load time is spent waiting on the network',
              ],
              summary: {
                title: 'Where the time went',
                lines: [
                  ['DNS lookup', '20 ms'],
                  ['TCP + TLS handshake', '60 ms'],
                  ['request + server', '55 ms'],
                  ['download', '20 ms'],
                  ['= total', '155 ms'],
                  ['# 130 ms of it is waiting on the network', null],
                ],
              },
            },
          ],
        },
        {
          id: 'latency-vs-throughput',
          title: 'Latency vs Throughput',
          summary: 'Two questions about speed — and why a system gets slow long before it looks busy.',
          minutes: 7,
          level: 'beginner',
          metrics: [],
          scene: {
            nodes: [
              { id: 'dev', kind: 'dev',  x: 130, y: 250 },
              { id: 'queue', kind: 'queue', x: 500, y: 250 },
              { id: 'web', kind: 'web',  x: 850, y: 250 },
            ],
            links: [
              { id: 'q-in',  from: 'dev', to: 'queue', label: 'requests' },
              { id: 'q-out', from: 'queue', to: 'web',  label: 'work' },
            ],
          },
          steps: [
            {
              short: 'Two questions',
              chapter: 'problem',
              title: 'Latency vs throughput',
              body: [
                `<strong>Latency</strong> asks how long one job takes. <strong>Throughput</strong> asks how many jobs finish per second.`,
                `They are related, but they fail in different ways — confusing them is how teams ship a system that crawls under load.`,
              ],
              changes: [],
              metrics: {},
              path: null,
              focus: 'dev',
              done: [],
            },
            {
              short: 'One slow user',
              chapter: 'technique',
              title: 'One user, one number',
              body: [
                `Latency is measured from the user’s point of view: click to visible. One request, one number.`,
                `It is the metric your users actually feel, so it is the one to defend.`,
              ],
              changes: ['p50: 80 ms', 'p99: 900 ms'],
              metrics: {},
              path: 'q-in',
              focus: 'queue',
              done: ['dev'],
            },
            {
              short: 'Waiting in line',
              chapter: 'technique',
              title: 'The queue forms',
              body: [
                `When requests arrive faster than the server finishes them, a queue forms.`,
                `Work waiting in a queue doesn’t count as “busy” — but the user waits for it anyway. Latency climbs while CPU still looks idle.`,
              ],
              callout: { kind: 'insight', text: 'Utilisation and latency are flat until roughly 70% — then the queue explodes.' },
              changes: ['Queue: 12 jobs', 'p99: 2.4 s'],
              metrics: {},
              path: 'q-out',
              focus: 'web',
              done: ['dev'],
            },
            {
              short: 'Doing two at once',
              chapter: 'technique',
              title: 'Parallel work',
              body: [
                `Throughput comes from doing many things at once: parallel workers, more connections, more machines.`,
                `If each job takes 100 ms and you run 10 at a time, you finish about 100 jobs per second.`,
              ],
              changes: ['Workers: 10', 'Throughput: ~100/s'],
              metrics: {},
              path: 'q-out',
              focus: 'web',
              done: ['dev', 'queue'],
            },
            {
              short: 'The ceiling',
              chapter: 'technique',
              title: 'The bottleneck',
              body: [
                `Every system has a bottleneck — the slowest resource on the path.`,
                `Past that point, adding traffic adds queueing, not work: throughput flattens while latency races upward.`,
              ],
              changes: ['Load: 120%', 'Throughput: flat'],
              metrics: {},
              focus: 'web',
              done: ['dev', 'queue'],
            },
          ],
        },
        {
          id: 'napkin-math',
          title: 'Napkin Math',
          summary: 'Turn a product idea into servers and terabytes with arithmetic that fits on a napkin.',
          minutes: 8,
          level: 'beginner',
          metrics: [],
          scene: {
            nodes: [
              { id: 'dev', kind: 'dev',  x: 130, y: 340 },
              { id: 'web', kind: 'web',  x: 500, y: 160 },
              { id: 'db',  kind: 'db',   x: 850, y: 340 },
            ],
            links: [
              { id: 'q-web', from: 'dev', to: 'web', label: 'users' },
              { id: 'q-db',  from: 'web', to: 'db',  label: 'writes' },
            ],
          },
          steps: [
            {
              short: 'Start with users',
              chapter: 'problem',
              title: 'What is the real load?',
              body: [
                `Say 10,000 daily active users. Not all arrive at once — assume a busy hour where maybe 10% are active, each making a handful of requests.`,
                `That is your real design target, not the headline number.`,
              ],
              changes: ['DAU: 10,000', 'Busy hour: ~1,000 users'],
              metrics: {},
              path: null,
              focus: 'dev',
              done: [],
            },
            {
              short: 'Requests per second',
              chapter: 'technique',
              title: 'Convert to req/s',
              body: [
                `A thousand users in an hour, each issuing a few requests per minute, lands you around tens of requests per second.`,
                `Round everything up and keep the units visible — precision comes later, if ever.`,
              ],
              changes: ['Estimate: ~50 req/s'],
              metrics: {},
              path: 'q-web',
              focus: 'web',
              done: ['dev'],
            },
            {
              short: 'Latency budget',
              chapter: 'technique',
              title: 'Split the budget',
              body: [
                `If the product promises a page in 200 ms, split that budget across the path: 20 ms network, 50 ms server, 80 ms database, 50 ms to spare.`,
                `A budget makes every team’s trade-off arguable instead of vague.`,
              ],
              changes: ['Budget: 200 ms', 'DB slice: 80 ms'],
              metrics: {},
              path: 'q-db',
              focus: 'db',
              done: ['dev', 'web'],
            },
            {
              short: 'Storage',
              chapter: 'technique',
              title: 'Estimate storage',
              body: [
                `A post is 2 KB, a photo 2 MB, a user profile 10 KB. Multiply by arrivals per day and days kept.`,
                `10,000 posts a day at 2 KB is about 20 MB — trivial — which tells you the photos are the problem, not the text.`,
              ],
              changes: ['Text/day: ~20 MB', 'Photos/day: ~20 GB'],
              metrics: {},
              focus: 'db',
              done: ['dev', 'web'],
            },
            {
              short: 'Sanity-check',
              chapter: 'technique',
              title: 'Sanity-check the design',
              body: [
                `Napkin math isn’t a forecast — it’s a smoke test.`,
                `If the estimate says 3 servers and the design says 300, stop and find which assumption broke.`,
              ],
              callout: { kind: 'insight', text: 'Confidence in the order of magnitude beats a spreadsheet nobody trusts.' },
              changes: ['Verdict: 1–3 servers'],
              metrics: {},
              focus: 'dev',
              done: ['web', 'db'],
            },
          ],
        },
      ],
    },
    {
      id: 'scaling',
      num: '02',
      title: 'Scaling',
      color: 'green',
      lessons: [
        {
          id: 'vertical-vs-horizontal',
          title: 'Vertical vs Horizontal',
          summary: 'Your one server is melting. Do you buy a bigger one, or buy more of them?',
          minutes: 7,
          level: 'beginner',
          metrics: [],
          scene: {
            nodes: [
              { id: 'dev', kind: 'dev',  x: 130, y: 250 },
              { id: 'small', kind: 'web', label: 'small\nserver', x: 500, y: 250 },
              { id: 'big', kind: 'web',  label: 'bigger\nserver', x: 500, y: 90 },
              { id: 'many', kind: 'lb',   x: 850, y: 250 },
            ],
            links: [
              { id: 'q-up',   from: 'dev', to: 'big',   label: 'bigger box' },
              { id: 'q-out',  from: 'dev', to: 'many',  label: 'fleet' },
              { id: 'q-keep', from: 'dev', to: 'small', label: 'keep going' },
            ],
          },
          steps: [
            {
              short: 'Melting',
              chapter: 'problem',
              title: 'The melting server',
              body: [`Traffic doubled and the one machine you have is now at 90% CPU.`],
              changes: ['CPU: 90%'],
              metrics: {},
              path: null,
              focus: 'small',
              done: ['dev'],
            },
            {
              short: 'Scale up',
              chapter: 'technique',
              title: 'Vertical scaling',
              body: [
                `A bigger CPU, more RAM, a faster disk — vertical scaling is one command and no code changes.`,
                `It works right up to the largest machine money can rent, and then it stops. There is no bigger machine.`,
              ],
              changes: ['+ RAM', '+ CPU', 'No code change'],
              metrics: {},
              path: 'q-up',
              focus: 'big',
              done: ['dev', 'small'],
            },
            {
              short: 'Scale out',
              chapter: 'technique',
              title: 'Horizontal scaling',
              body: [
                `Add machines instead of enlarging one. No practical ceiling — but now you own distribution: sessions, caches, data.`,
              ],
              changes: ['+ N servers', 'Shared state needed'],
              metrics: {},
              path: 'q-out',
              focus: 'many',
              done: ['dev', 'small', 'big'],
            },
            {
              short: 'State',
              chapter: 'technique',
              title: 'Where state goes',
              body: [
                `Two machines means two sets of memory. Anything remembered must live somewhere every server can reach.`,
                `Database for durable data, Redis for sessions, object storage for files. Servers become interchangeable.`,
              ],
              changes: ['State → shared services', 'Servers interchangeable'],
              metrics: {},
              path: 'q-out',
              focus: 'many',
              done: ['dev', 'small', 'big'],
            },
          ],
        },
        {
          id: 'load-balancing',
          title: 'Load Balancing',
          summary: 'One front door for many servers — and the rules for who gets which request.',
          minutes: 8,
          level: 'beginner',
          metrics: [],
          scene: {
            nodes: [
              { id: 'dev', kind: 'dev', x: 120, y: 250 },
              { id: 'lb', kind: 'lb',   x: 450, y: 250 },
              { id: 'w1', kind: 'web', label: 'web 1', x: 830, y: 120 },
              { id: 'w2', kind: 'web', label: 'web 2', x: 830, y: 380 },
            ],
            links: [
              { id: 'q-in',  from: 'dev', to: 'lb', label: 'traffic' },
              { id: 'q-1',   from: 'lb',   to: 'w1', label: 'round 1' },
              { id: 'q-2',   from: 'lb',   to: 'w2', label: 'round 2' },
            ],
          },
          steps: [
            {
              short: 'Front door',
              chapter: 'technique',
              title: 'One front door',
              body: [`Clients only ever know the load balancer’s address.`],
              changes: ['+ Load balancer'],
              metrics: {},
              path: 'q-in',
              focus: 'lb',
              done: ['dev'],
            },
            {
              short: 'Round robin',
              chapter: 'technique',
              title: 'Round robin',
              body: [`Request 1 to server A, request 2 to server B, repeat.`],
              changes: ['A ← req 1', 'B ← req 2'],
              metrics: {},
              path: 'q-1',
              focus: 'w1',
              done: ['dev', 'lb'],
            },
            {
              short: 'Least connections',
              chapter: 'technique',
              title: 'Least connections',
              body: [`Send each request to the server with the fewest active connections.`],
              changes: ['Route to least-loaded'],
              metrics: {},
              path: 'q-2',
              focus: 'w2',
              done: ['dev', 'lb'],
            },
            {
              short: 'Health checks',
              chapter: 'technique',
              title: 'Health checks',
              body: [`A failing server is pulled from rotation before users ever reach it.`],
              changes: ['Dead server removed'],
              metrics: {},
              path: 'q-in',
              focus: 'lb',
              done: ['dev'],
            },
          ],
        },
        {
          id: 'caching',
          title: 'Caching',
          summary: 'Keep the answers people ask for most somewhere much faster than the database.',
          minutes: 8,
          level: 'intermediate',
          metrics: [],
          scene: {
            nodes: [
              { id: 'dev', kind: 'dev',  x: 120, y: 250 },
              { id: 'cache', kind: 'cache', x: 470, y: 250 },
              { id: 'web', kind: 'web',  x: 470, y: 90 },
              { id: 'db', kind: 'db',    x: 850, y: 250 },
            ],
            links: [
              { id: 'q-c',   from: 'dev', to: 'cache', label: 'cached?' },
              { id: 'q-w',   from: 'dev', to: 'web',   label: 'miss' },
              { id: 'q-d',   from: 'web', to: 'db',    label: 'query' },
            ],
          },
          steps: [
            {
              short: 'Repeated question',
              chapter: 'problem',
              title: 'The same page, thousands of times',
              body: [`If the answer rarely changes, computing it once and remembering it is the cheapest speedup.`],
              changes: [],
              metrics: {},
              path: null,
              focus: 'dev',
              done: [],
            },
            {
              short: 'Cache hit',
              chapter: 'technique',
              title: 'The cache answers',
              body: [`On a hit, no query, no join, no disk. Latency drops to under one millisecond.`],
              callout: { kind: 'insight', text: 'Closer is faster and staler. Pick the staleness you can defend.' },
              changes: ['Cache hit: 0.8 ms', 'DB query skipped'],
              metrics: {},
              path: 'q-c',
              focus: 'cache',
              done: ['dev'],
            },
            {
              short: 'Cache miss',
              chapter: 'technique',
              title: 'The cache misses',
              body: [`On a miss, the request continues to the database and the answer is written back.`],
              changes: ['Cold cache → database', 'Answer written back'],
              metrics: {},
              path: 'q-w',
              focus: 'web',
              done: ['dev', 'cache'],
            },
            {
              short: 'Going stale',
              chapter: 'technique',
              title: 'Staleness',
              body: [`Everything cached is a little old. Seconds for a like counter, never for an account balance.`],
              changes: ['Staleness bound'],
              metrics: {},
              path: 'q-d',
              focus: 'db',
              done: ['dev', 'cache'],
            },
            {
              short: 'Invalidation',
              chapter: 'technique',
              title: 'Keeping it honest',
              body: [`When data changes, the cache must be updated or dropped. Write-through, expiry, version checks.`],
              changes: ['Invalidate on write'],
              metrics: {},
              path: 'q-d',
              focus: 'cache',
              done: ['dev', 'db'],
            },
            {
              short: 'Miss storm',
              chapter: 'technique',
              title: 'The stampede',
              body: [`If a popular key expires, every request races to the database at once. Use early refresh or request coalescing.`],
              changes: ['Miss rate: 80% → 2%'],
              metrics: {},
              path: 'q-d',
              focus: 'db',
              done: ['dev', 'cache'],
              summary: {
                title: 'Cache rules',
                lines: [
                  ['Hit', '0.8 ms'],
                  ['DB query', '45 ms'],
                  ['Miss rate after fix', '2%'],
                ],
              },
            },
          ],
        },
      ],
    },
    {
      id: 'data',
      num: '03',
      title: 'Data & Storage',
      color: 'violet',
      lessons: [
        {
          id: 'consistent-hashing',
          title: 'Consistent Hashing',
          summary: 'Add or remove servers and move only a sliver of the data.',
          minutes: 10,
          level: 'intermediate',
          metrics: ['servers', 'moved', 'share'],
          scene: {
            nodes: [
              { id: 'a', kind: 'db', label: 'A', x: 270, y: 120 },
              { id: 'b', kind: 'db', label: 'B', x: 420, y: 210 },
              { id: 'c', kind: 'db', label: 'C', x: 580, y: 300 },
              { id: 'd', kind: 'db', label: 'D', x: 730, y: 380 },
            ],
            links: [],
          },
          steps: [
            {
              short: 'hash % N breaks',
              chapter: 'problem',
              title: 'hash % N breaks when N changes',
              body: [
                `Last lesson ended badly: with <code>shard = hash(key) % N</code>, going from 4 to 5 shards changes the answer for about 80% of keys. Nearly all the data moves.`,
                `We want a scheme where adding a server only moves the keys that server should take over — roughly 1/N of them.`,
              ],
              callout: { kind: 'insight', text: 'The trick is to stop tying placement to N at all.' },
              changes: [],
              metrics: { servers: 4, moved: '80%', share: '25%' },
              path: null,
              focus: 'a',
              done: [],
              goals: [
                'Why hash % N reshuffles everything',
                'Keys belong to the next server clockwise',
                'Adding or removing a server moves one arc',
                'Virtual nodes even out the load',
                'Replicas on the ring, and cache clusters',
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'design-patterns',
      num: '10',
      title: 'Design Patterns',
      color: 'teal',
      lessons: [
        {
          id: 'idempotency',
          title: 'Idempotency',
          summary: 'Make every retry safe — run the same request twice without doing the work twice.',
          minutes: 9,
          level: 'intermediate',
          metrics: ['conflicts', 'lost', 'avail', 'downtime'],
          legend: ['req', 'res', 'retry'],
          goals: [
            'Why timeouts make retries dangerous',
            'What an idempotency key actually identifies',
            'How the server remembers a finished result',
            'Where idempotency stops and locking begins',
          ],
          steps: [
            {
              short: 'Double charge',
              chapter: 'problem',
              title: 'The request that ran twice',
              body: ['A checkout times out. The client never saw the response, so it retries — but the first request had already succeeded and charged the card. Now it charges again.'],
              callout: { kind: 'insight', text: 'Exactly-once delivery is a myth on an unreliable network. Make the operation idempotent instead.' },
              changes: ['+ duplicate charge', '~ retry sent'],
              metrics: { conflicts: 2, lost: 0, avail: 99.5, downtime: '—' },
              path: 'h-db',
              focus: 'dev',
              done: ['dns', 'web', 'db'],
            },
            {
              short: 'Same request',
              chapter: 'technique',
              title: 'Tag every request with a key',
              body: ['The client generates a unique key per attempt of the same logical action — one key for "charge card for order 42", reused on every retry. The key travels with the request. Retries look identical to the server, so it can tell them apart from genuinely new work.'],
              callout: { kind: 'tip', text: 'Scope the key to the operation, not the network attempt. A new attempt of the same action keeps the same key.' },
              changes: ['+ idempotency key', '~ retry tagged'],
              metrics: { conflicts: 1, lost: 0, avail: 99.7, downtime: '—' },
              path: 'h-db',
              focus: 'dev',
            },
            {
              short: 'Remember',
              chapter: 'technique',
              title: 'Store the result, not just the intent',
              body: ['On first sight of a key the server does the work and records the outcome next to that key — in the same database transaction as the charge. A retry with a known key skips the work and returns the stored answer. The card is charged exactly once.'],
              callout: { kind: 'insight', text: 'Write the key and the effect atomically. If they can drift apart you are back to double charges.' },
              changes: ['+ key → result map', '~ retry returns cached result'],
              metrics: { conflicts: 0, lost: 0, avail: 99.9, downtime: '—' },
              path: 'h-db',
              focus: 'dev',
              goals: [
                'Why timeouts make retries dangerous',
                'What an idempotency key actually identifies',
                'How the server remembers a finished result',
                'Where idempotency stops and locking begins',
              ],
            },
            {
              short: 'Where it stops',
              chapter: 'tradeoff',
              title: 'Idempotent is not the same as concurrent',
              body: ['Two retries can arrive at the same moment. Idempotency keys tell you they are the same action, but something still has to decide who runs first while the other waits. That is a locking or serialisation problem — idempotency fixes duplicates, not races.'],
              callout: { kind: 'next', text: 'Next up: Distributed Locks — how two callers agree on who acts when both want the same resource at once.' },
              changes: ['~ two in-flight retries', '+ need mutual exclusion'],
              metrics: { conflicts: 1, lost: 0, avail: 99.8, downtime: '—' },
              scene: {
                entities: {
                  you: { y: -3, label: 'retry 1' },
                  you2: { y: 3, label: 'retry 2' },
                  api: { y: 0, label: ['Checkout'], color: 'blue', glyph: 'cart' },
                  db: { y: 12, label: 'orders' },
                },
                links: {
                  pay: { from: 'you', to: 'api', heads: 'both', label: 'k9' },
                  pay2: { from: 'you2', to: 'api', heads: 'both', label: 'k9', style: 'dashed' },
                  wr: { from: 'api', to: 'db', heads: 'both', label: 'once' },
                },
                flows: [
                  { route: ['pay', 'wr'], rate: .6, bounce: true },
                  { route: ['pay2'], rate: .5, bounce: true },
                ],
              },
            },
          ],
        },
        {
          id: 'circuit-breakers',
          title: 'Circuit Breakers',
          summary: 'Stop hammering a failing dependency — fail fast, recover, and protect the rest of the system.',
          minutes: 10,
          level: 'intermediate',
          metrics: ['avail', 'downtime', 'delay', 'spofs'],
          legend: ['req', 'res', 'ping', 'fail'],
          goals: [
            'How a slow dependency drains your threads',
            'Closed, open and half-open states',
            'Choosing when to let traffic back in',
            'What to do while the breaker is open',
          ],
          steps: [
            {
              short: 'Cascade',
              chapter: 'problem',
              title: 'One slow service eats everyone',
              body: ['The payments service slows down. Every checkout thread now waits on it, holding a connection and a worker. Soon the order service has no threads left for any request — even ones that never touch payments.'],
              callout: { kind: 'warn', text: 'Waiting on a failing call is a resource leak with good intentions.' },
              changes: ['+ payments slow', '~ workers exhausted'],
              metrics: { avail: 96.2, downtime: '4 h', delay: '2.4 s', spofs: 1 },
              scene: {
                entities: {
                  crowd: { x: 0, y: -13, count: 12, label: 'shoppers' },
                  api: { y: 0, label: ['Order', 'Service'], color: 'orange', glyph: 'cart', heat: .9, cpu: .95 },
                  pay: { y: 12, label: ['Payments'], color: 'blue', glyph: 'card', tags: [{ text: 'SLOW', tone: 'amber', icon: 'timer' }] },
                },
                links: {
                  req: { from: 'crowd', to: 'api', heads: 'both', label: 'checkout' },
                  call: { from: 'api', to: 'pay', heads: 'both', label: 'charge', labelTone: 'amber' },
                },
                flows: [{ route: ['req', 'call'], rate: 1, bounce: true, kind: 'retry' }],
              },
            },
            {
              short: 'Open',
              chapter: 'technique',
              title: 'Trip the breaker open',
              body: ['Watch the outcomes of calls to the failing service. Past a threshold of failures in a window, the breaker trips to open. While open, calls to that dependency fail immediately — no thread waits, no connection is held. The order service keeps serving everything else.'],
              callout: { kind: 'insight', text: 'Failing fast is a feature. The caller gets an answer in microseconds instead of hanging for seconds.' },
              changes: ['+ breaker open', '~ calls fail fast'],
              metrics: { avail: 99.2, downtime: '1 h', delay: '0.2 ms', spofs: 1 },
              scene: {
                entities: {
                  crowd: { x: 0, y: -13, count: 12, label: 'shoppers' },
                  api: { y: 0, label: ['Order', 'Service'], color: 'orange', glyph: 'cart' },
                  pay: { y: 12, label: ['Payments'], color: 'blue', glyph: 'card', tags: [{ text: 'DOWN', tone: 'red', icon: 'alert' }] },
                },
                links: {
                  req: { from: 'crowd', to: 'api', heads: 'both', label: 'checkout' },
                  call: { from: 'api', to: 'pay', heads: 'end', label: 'blocked', style: 'off', labelTone: 'red' },
                },
                flows: [{ route: ['req'], rate: 1, bounce: true }],
              },
            },
            {
              short: 'Probe',
              chapter: 'technique',
              title: 'Half-open lets a little traffic through',
              body: ['After a cool-down the breaker moves to half-open: it lets a single request through as a probe. If that probe succeeds the breaker closes and normal traffic resumes. If it fails, the breaker reopens and waits again.'],
              callout: { kind: 'tip', text: 'One probe at a time. Flooding a recovering service is how you knock it straight back over.' },
              changes: ['+ half-open', '+ probe request'],
              metrics: { avail: 99.6, downtime: '20 min', delay: '120 ms', spofs: 1 },
              scene: {
                entities: {
                  crowd: { x: 0, y: -13, count: 12, label: 'shoppers' },
                  api: { y: 0, label: ['Order', 'Service'], color: 'orange', glyph: 'cart' },
                  pay: { y: 12, label: ['Payments'], color: 'blue', glyph: 'card', heat: .3, cpu: .4 },
                },
                links: {
                  req: { from: 'crowd', to: 'api', heads: 'both', label: 'checkout' },
                  call: { from: 'api', to: 'pay', heads: 'both', label: 'probe' },
                },
                flows: [{ route: ['req'], rate: .6, bounce: true }, { route: ['call'], rate: .2, bounce: true }],
              },
            },
            {
              short: 'Fallback',
              chapter: 'tradeoff',
              title: 'Decide what callers see while open',
              body: ['An open breaker still owes the user an answer. Queue the order and say "payment pending", serve a cached price, or degrade to a cheaper path. The breaker protects your threads — the fallback protects your users. You usually need both.'],
              callout: { kind: 'next', text: 'Pair breakers with Timeouts & Retries and a real fallback, so a dependency outage becomes a shrug instead of a cascade.' },
              changes: ['+ fallback response', '~ users see degradation'],
              metrics: { avail: 99.9, downtime: '5 min', delay: '80 ms', spofs: 0 },
              scene: {
                entities: {
                  crowd: { x: 0, y: -13, count: 12, label: 'shoppers' },
                  api: { y: 0, label: ['Order', 'Service'], color: 'orange', glyph: 'cart' },
                  pay: { y: 12, label: ['Payments'], color: 'blue', glyph: 'card', tags: [{ text: 'pending', tone: 'amber', icon: 'clock' }] },
                },
                links: {
                  req: { from: 'crowd', to: 'api', heads: 'both', label: 'checkout' },
                  call: { from: 'api', to: 'pay', heads: 'both', label: 'queued' },
                },
                flows: [{ route: ['req'], rate: .8, bounce: true }, { route: ['call'], rate: .4, bounce: true }],
              },
            },
          ],
        },
        {
          id: 'distributed-locks',
          title: 'Distributed Locks',
          summary: 'How two callers agree on who acts — and what happens when the holder disappears.',
          minutes: 10,
          level: 'intermediate',
          metrics: ['conflicts', 'conns', 'avail', 'downtime'],
          legend: ['req', 'res', 'lock', 'fail'],
          goals: [
            'Why read-modify-write loses updates',
            'Mutual exclusion with a lock service',
            'Leases and TTLs that free crashed holders',
            'Fencing tokens that reject stale writers',
          ],
          steps: [
            {
              short: 'Lost update',
              chapter: 'problem',
              title: 'Two services, one counter',
              body: ['Two services read the same inventory count, add their own order, and write it back. If they interleave, one write silently overwrites the other — a sale vanishes.'],
              callout: { kind: 'warn', text: 'A database row lock works right up until your logic spans more than one row or more than one service.' },
              changes: ['+ lost update', '~ read-modify-write'],
              metrics: { conflicts: 2, conns: 2, avail: 99, downtime: '—' },
              scene: {
                entities: {
                  sa: { x: -9, y: -8, label: ['Service A'], color: 'blue', glyph: 'server' },
                  sb: { x: -9, y: 8, label: ['Service B'], color: 'green', glyph: 'server' },
                  db: { x: 8, y: 0, label: 'inventory' },
                },
                links: {
                  ra: { from: 'sa', to: 'db', heads: 'both', label: 'read+write' },
                  rb: { from: 'sb', to: 'db', heads: 'both', label: 'read+write', style: 'dashed' },
                },
                flows: [
                  { route: ['ra'], rate: .6, bounce: true },
                  { route: ['rb'], rate: .5, bounce: true },
                ],
              },
            },
            {
              short: 'Take the lock',
              chapter: 'technique',
              title: 'Only one holder at a time',
              body: ['Before touching the resource a caller asks a lock service for a lock on it. Exactly one caller wins; the rest are told to wait or try again later. The winner does its work, then releases the lock so the next caller can proceed.'],
              callout: { kind: 'insight', text: 'A lock is just a shared, strongly-consistent flag saying who owns the resource right now.' },
              changes: ['+ lock held by A', '~ B waits'],
              metrics: { conflicts: 0, conns: 2, avail: 99.9, downtime: '—' },
              scene: {
                entities: {
                  sa: { x: -11, y: -8, label: ['Service A'], color: 'blue', glyph: 'server' },
                  sb: { x: -11, y: 8, label: ['Service B'], color: 'green', glyph: 'server' },
                  lock: { x: 1, y: 0, label: ['Lock'], color: 'yellow', glyph: 'lock', tags: [{ text: 'A holds', tone: 'green', icon: 'lock' }] },
                  db: { x: 13, y: 0, label: 'inventory' },
                },
                links: {
                  la: { from: 'sa', to: 'lock', heads: 'both', label: 'acquire' },
                  lb: { from: 'sb', to: 'lock', heads: 'both', label: 'wait', style: 'dashed' },
                  ad: { from: 'lock', to: 'db', heads: 'both', label: 'grant' },
                },
                flows: [
                  { route: ['la', 'ad'], rate: .6, bounce: true },
                  { route: ['lb'], rate: .3, bounce: true },
                ],
              },
            },
            {
              short: 'Lease expires',
              chapter: 'technique',
              title: 'What if the holder never returns?',
              body: ['A caller that crashes while holding a lock would block everyone forever. So locks carry a lease — a TTL after which they expire on their own. A live holder renews its lease before it expires. A dead one stops renewing, and the lock frees itself.'],
              callout: { kind: 'tip', text: 'Pick a lease longer than your slowest operation, and renew on a timer well before it expires.' },
              changes: ['+ lease 10 s', '+ renewal timer'],
              metrics: { conflicts: 0, conns: 1, avail: 99.95, downtime: '5 min' },
              scene: {
                entities: {
                  sa: { x: -11, y: -8, label: ['Service A'], color: 'blue', glyph: 'server', tags: [{ text: 'crashed', tone: 'red', icon: 'alert' }] },
                  sb: { x: -11, y: 8, label: ['Service B'], color: 'green', glyph: 'server' },
                  lock: { x: 1, y: 0, label: ['Lock'], color: 'yellow', glyph: 'lock', tags: [{ text: 'lease 10 s', tone: 'amber', icon: 'timer' }] },
                  db: { x: 13, y: 0, label: 'inventory' },
                },
                links: {
                  la: { from: 'sa', to: 'lock', heads: 'end', label: 'stopped renewing', style: 'off', labelTone: 'red' },
                  lb: { from: 'sb', to: 'lock', heads: 'both', label: 'acquire' },
                  ad: { from: 'lock', to: 'db', heads: 'both', label: 'grant' },
                },
                flows: [{ route: ['lb', 'ad'], rate: .6, bounce: true }],
              },
            },
            {
              short: 'Fencing',
              chapter: 'tradeoff',
              title: 'A paused holder can still write',
              body: ['Suppose A is paused by a long garbage collection, its lease expires, and B takes over. A wakes up still believing it holds the lock and writes stale data. A fencing token is a number the lock service increments on every grant. The resource rejects any write whose token is older than the one it has already seen.'],
              callout: { kind: 'next', text: 'Pair locks with Idempotency and careful timeouts — a lock picks one winner, but only the storage layer can reject the stale one.' },
              changes: ['+ fencing token 7', '~ stale write rejected'],
              metrics: { conflicts: 0, conns: 1, avail: 99.99, downtime: '0' },
              scene: {
                entities: {
                  sa: { x: -11, y: -8, label: ['Service A'], color: 'blue', glyph: 'server', tags: [{ text: 'wakes · token 6', tone: 'amber', icon: 'clock' }] },
                  sb: { x: -11, y: 8, label: ['Service B'], color: 'green', glyph: 'server' },
                  lock: { x: 1, y: 0, label: ['Lock'], color: 'yellow', glyph: 'lock', tags: [{ text: 'token 7', tone: 'green', icon: 'shield' }] },
                  db: { x: 13, y: 0, label: 'inventory', tags: [{ text: 'reject < 7', tone: 'red', icon: 'alert' }] },
                },
                links: {
                  la: { from: 'sa', to: 'db', heads: 'end', label: 'stale write', style: 'dashed', labelTone: 'red' },
                  lb: { from: 'sb', to: 'lock', heads: 'both', label: 'holds' },
                  ad: { from: 'lock', to: 'db', heads: 'both', label: 'token 7' },
                },
                flows: [
                  { route: ['lb', 'ad'], rate: .6, bounce: true },
                  { route: ['la'], rate: .3, bounce: true },
                ],
              },
            },
          ],
        },
      ],
    },
    {
      id: 'event-driven',
      num: '04',
      title: 'Event-Driven Systems',
      color: 'orange',
      lessons: [
        {
          id: 'event-sourcing',
          title: 'Event Sourcing',
          summary: 'Store state as a sequence of immutable events — the source of truth can be rebuilt at any time.',
          minutes: 10,
          level: 'intermediate',
          metrics: ['events', 'lag', 'retry'],
          legend: ['req', 'res', 'ping'],
          goals: [
            'Why event logs give you a complete history',
            'How to design an append-only event store',
            'Rebuilding state from past events',
            'Competing consumers and order guarantees',
          ],
          steps: [
            {
              short: 'Append only',
              chapter: 'problem',
              title: 'Write never deletes',
              body: ['In a traditional DB, updates overwrite old data. In event sourcing, every change appends a new event. The history is never lost.'],
              callout: { kind: 'insight', text: 'Every event is a fact. You can reconstruct any past state by replaying events.' },
              changes: ['+ event appended', '~ row updated'],
              metrics: { events: 150, lag: '2 s', retry: 3 },
              scene: {
                entities: { you: { y: -12, label: 'you', tags: [{ text: 'write', icon: 'replay' }] }, store: { y: 0, label: ['Event', 'Store'], color: 'orange', glyph: 'database' }, agg: { y: 12, label: ['Aggregate'], color: 'blue', glyph: 'cart' } },
                links: { rec: { from: 'you', to: 'store', heads: 'both', label: 'append' }, rea: { from: 'store', to: 'agg', heads: 'both', label: 'project' } },
                flows: [{ route: ['rec', 'rea'], rate: 1, bounce: true }] },
            },
            {
              short: 'Replay',
              chapter: 'technique',
              title: 'Rebuild state from events',
              body: ['To find the current count, replay all events from the beginning. Each event carries a delta (+1, -1). The latest total is the sum of all deltas.'],
              callout: { kind: 'tip', text: 'Snapshotting every 1000 events makes replay fast.' },
              changes: ['+ event replayed', '~ state updated'],
              metrics: { events: 50, lag: '200 ms', retry: 1 },
              scene: { entities: { you: { y: -12, label: 'you' }, store: { y: 0, label: ['Event', 'Store'], color: 'orange', glyph: 'database' }, agg: { y: 12, label: ['Aggregate'], color: 'blue', glyph: 'cart' } }, links: { rec: { from: 'you', to: 'store', heads: 'both', label: 'replay' }, rea: { from: 'store', to: 'agg', heads: 'both', label: 'project' } }, flows: [{ route: ['rec', 'rea'], rate: 1, bounce: true }] },
            },
            {
              short: 'Saga',
              chapter: 'technique',
              title: 'Saga orchestrator',
              body: ['A saga coordinates distributed transactions. Each step completes or compensates. If any step fails, compensating actions undo the work.'],
              callout: { kind: 'warn', text: 'Sagas do not guarantee atomicity, but they preserve consistency.' },
              changes: ['+ saga started', '~ compensation run'],
              metrics: { events: 10, lag: '50 ms', retry: 0 },
              scene: { entities: { you: { y: -12, label: 'you', tags: [{ text: 'coord', icon: 'target' }] }, orch: { y: 0, label: ['Saga', 'Orchestrator'], color: 'orange', glyph: 'timer' }, w1: { y: 12, label: ['Order', 'Service'], color: 'blue', glyph: 'cart' }, w2: { y: 24, label: ['Payment', 'Service'], color: 'green', glyph: 'card' } }, links: { st: { from: 'you', to: 'orch', heads: 'both', label: 'start' }, s1: { from: 'orch', to: 'w1', heads: 'both', label: 'order' }, s2: { from: 'orch', to: 'w2', heads: 'both', label: 'payment' } }, flows: [{ route: ['st', 's1', 's2'], rate: 1, bounce: true }] },
            },
          ],
        },
        {
          id: 'cqrs',
          title: 'CQRS',
          summary: 'Separate read and write models — scale them independently.',
          minutes: 10,
          level: 'intermediate',
          metrics: ['writes', 'reads', 'stale'],
          legend: ['req', 'res', 'ping'],
          goals: [
            'Why separate models let you scale reads horizontally',
            'How to keep write and read models in sync',
            'CQRS vs. shared schema',
            'Eventual consistency trade-offs',
          ],
          steps: [
            {
              short: 'Write model',
              chapter: 'problem',
              title: 'All mutations go through one path',
              body: ['Every create, update, delete funnels through the write model. It validates business rules and emits events.'],
              callout: { kind: 'insight', text: 'The write model is the source of truth for business state.' },
              changes: ['+ write emitted', '~ event published'],
              metrics: { writes: 200, reads: 2000, stale: 0 },
              scene: { entities: { you: { y: -12, label: 'you', tags: [{ text: 'write', icon: 'replay' }] }, wm: { y: 0, label: ['Write', 'Model'], color: 'orange', glyph: 'database' } }, links: { w: { from: 'you', to: 'wm', heads: 'both', label: 'command' } }, flows: [{ route: ['w'], rate: 1, bounce: true }] },
            },
            {
              short: 'Read model',
              chapter: 'technique',
              title: 'Query projection',
              body: ['The read model updates whenever an event arrives. It denormalizes data for fast queries. Different views for different UIs.'],
              callout: { kind: 'tip', text: 'Materialized views: pre-compute the most common queries.' },
              changes: ['+ event consumed', '~ view updated'],
              metrics: { writes: 50, reads: 500, stale: 1 },
              scene: { entities: { you: { y: -12, label: 'you' }, rm: { y: 0, label: ['Read', 'Model'], color: 'blue', glyph: 'cart' } }, links: { r: { from: 'wm', to: 'rm', heads: 'both', label: 'project' } }, flows: [{ route: ['r'], rate: 1, bounce: true }] },
            },
            {
              short: 'Query',
              chapter: 'tradeoff',
              title: 'Eventual consistency',
              body: ['Reads may see stale data until events are processed. The gap depends on event throughput and consumer speed.'],
              callout: { kind: 'next', text: 'Pair CQRS with idempotent handlers for safe retries.' },
              changes: ['+ query run', '~ stale data cleared'],
              metrics: { writes: 10, reads: 100, stale: 5 },
              scene: { entities: { you: { y: -12, label: 'you' }, rm: { y: 0, label: ['Read', 'Model'], color: 'blue', glyph: 'cart' } }, links: { q: { from: 'you', to: 'rm', heads: 'both', label: 'query' } }, flows: [{ route: ['q'], rate: 1, bounce: true }] },
            },
          ],
        },
      ],
    },
    {
      "id": "api-design",
      "num": "05",
      "title": "API Design",
      "color": "green",
      "lessons": [
        {
          "id": "api-design-basics",
          "title": "Design Your First API",
          "summary": "Learn how a clear API turns a product idea into predictable requests and responses.",
          "minutes": 10,
          "level": "beginner",
          "metrics": [
            "p99",
            "throughput",
            "util",
            "servers",
            "survive"
          ],
          "legend": [
            "req",
            "res"
          ],
          "goals": [
            "Model a product as resources",
            "Choose HTTP methods and routes",
            "Design useful request and response shapes",
            "Handle errors consistently"
          ],
          "scene": {
            "nodes": [
              {
                "id": "dev",
                "kind": "dev",
                "label": "You",
                "x": 140,
                "y": 320
              },
              {
                "id": "api",
                "kind": "api",
                "label": "API\nServer",
                "x": 500,
                "y": 290
              },
              {
                "id": "db",
                "kind": "db",
                "label": "Database",
                "x": 840,
                "y": 305
              }
            ],
            "links": [
              {
                "id": "dev-api",
                "from": "dev",
                "to": "api",
                "label": "GET /books"
              },
              {
                "id": "api-db",
                "from": "api",
                "to": "db",
                "label": "read books"
              },
              {
                "id": "api-dev",
                "from": "api",
                "to": "dev",
                "label": "200 OK + JSON"
              }
            ]
          },
          "steps": [
            {
              "short": "Model resources",
              "chapter": "problem",
              "title": "Start with the things your product owns",
              "body": [
                "An API is a contract between a client and a server. Before choosing URLs, list the nouns your product needs to manage: books, users, orders, or payments.",
                "For a library app, <code>books</code> is a resource. A collection contains many books, while <code>/books/42</code> identifies one specific book."
              ],
              "callout": {
                "kind": "insight",
                "text": "Good API design starts with a clear model of the domain, not with a list of controller functions."
              },
              "changes": [
                "+ Resource: books",
                "+ Collection: /books",
                "+ Item: /books/42"
              ],
              "metrics": {
                "p99": 120,
                "throughput": 120,
                "util": 35,
                "servers": 2,
                "survive": "yes"
              },
              "path": null,
              "focus": "dev",
              "done": []
            },
            {
              "short": "Choose the method",
              "chapter": "technique",
              "title": "Let HTTP describe the action",
              "body": [
                "Use the HTTP method to describe what the client wants to do. <code>GET</code> reads data, <code>POST</code> creates a resource, <code>PATCH</code> updates part of one, and <code>DELETE</code> removes it.",
                "The URL names the resource and the method names the operation. Together they make the request understandable without reading server code."
              ],
              "callout": {
                "kind": "tip",
                "text": "Avoid action-heavy routes such as /getBooks. Prefer GET /books because the method already says get."
              },
              "changes": [
                "+ GET reads",
                "+ POST creates",
                "+ PATCH updates",
                "+ DELETE removes"
              ],
              "metrics": {
                "p99": 180,
                "throughput": 100,
                "util": 48,
                "servers": 2,
                "survive": "yes"
              },
              "path": "dev-api",
              "focus": "api",
              "done": [
                "dev"
              ],
              "pathLabel": "GET /books"
            },
            {
              "short": "Shape the request",
              "chapter": "technique",
              "title": "Make inputs explicit and safe",
              "body": [
                "Put identity in the path, filters in the query string, and new data in the request body. For example, <code>GET /books?author=le_guin&limit=20</code> asks for a filtered page of books.",
                "Validate inputs at the boundary. Reject unknown fields, impossible values, and missing required data before the request reaches business logic."
              ],
              "callout": {
                "kind": "insight",
                "text": "A predictable input shape makes APIs easier to document, test, cache, and secure."
              },
              "changes": [
                "+ Query: author, limit",
                "+ Validate input",
                "~ Reject invalid data"
              ],
              "metrics": {
                "p99": 220,
                "throughput": 90,
                "util": 60,
                "servers": 3,
                "survive": "yes"
              },
              "path": "api-db",
              "focus": "db",
              "done": [
                "dev",
                "api"
              ],
              "pathLabel": "read books"
            },
            {
              "short": "Return a contract",
              "chapter": "technique",
              "title": "Make the response predictable",
              "body": [
                "A successful response should tell the client what happened. Return an appropriate status such as <code>200 OK</code>, a consistent JSON shape, and only the fields the client needs.",
                "For a collection, return items plus pagination information when the result can grow. For failures, use a stable error shape with a code and a human-readable message."
              ],
              "callout": {
                "kind": "next",
                "text": "Document the contract so web, mobile, and partner clients can all depend on the same behavior."
              },
              "changes": [
                "+ 200 OK + JSON",
                "+ Consistent error shape",
                "+ Pagination ready"
              ],
              "metrics": {
                "p99": 160,
                "throughput": 110,
                "util": 42,
                "servers": 3,
                "survive": "yes"
              },
              "path": "api-dev",
              "focus": "dev",
              "done": [
                "api",
                "db"
              ],
              "pathLabel": "200 OK + JSON",
              "goals": [
                "Model a product as resources",
                "Choose HTTP methods and routes",
                "Design useful request and response shapes",
                "Handle errors consistently"
              ]
            }
          ]
        },
        {
          "id": "api-authentication",
          "title": "Authentication & Authorization",
          "summary": "Protect your API by separating identity, permissions, and safe access to resources.",
          "minutes": 18,
          "level": "beginner",
          "metrics": [
            "p99",
            "throughput",
            "util",
            "servers",
            "survive"
          ],
          "legend": [
            "req",
            "res"
          ],
          "goals": [
            "Explain authentication and authorization",
            "Choose a session or token model",
            "Protect tokens and credentials",
            "Apply roles and resource ownership",
            "Return safe, useful errors"
          ],
          "scene": {
            "nodes": [
              {
                "id": "dev",
                "kind": "dev",
                "label": "You",
                "x": 125,
                "y": 310
              },
              {
                "id": "api",
                "kind": "api",
                "label": "Identity\nService",
                "x": 455,
                "y": 265
              },
              {
                "id": "app",
                "kind": "app",
                "label": "API\nHandler",
                "x": 755,
                "y": 150
              },
              {
                "id": "db",
                "kind": "db",
                "label": "Database",
                "x": 775,
                "y": 415
              }
            ],
            "links": [
              {
                "id": "dev-api",
                "from": "dev",
                "to": "api",
                "label": "credential"
              },
              {
                "id": "api-db",
                "from": "api",
                "to": "db",
                "label": "store password hash"
              },
              {
                "id": "api-app",
                "from": "api",
                "to": "app",
                "label": "user_id: 42"
              },
              {
                "id": "api-dev",
                "from": "api",
                "to": "dev",
                "label": "403 Forbidden"
              }
            ]
          },
          "steps": [
            {
              "short": "Two different questions",
              "chapter": "problem",
              "title": "Authentication is not authorization",
              "body": [
                "Authentication answers: “Who is this caller?” The server verifies a password, passkey, session, or token and attaches a trusted identity to the request.",
                "Authorization answers: “What may this caller do?” A verified user can still be denied access to an admin action or another user’s private record."
              ],
              "callout": {
                "kind": "insight",
                "text": "Always make the distinction explicit. Proving identity does not grant permission."
              },
              "changes": [
                "+ Identity check",
                "+ Permission check"
              ],
              "metrics": {
                "p99": 140,
                "throughput": 80,
                "util": 30,
                "servers": 2,
                "survive": "yes"
              },
              "path": null,
              "focus": "dev",
              "done": []
            },
            {
              "short": "Create an account",
              "chapter": "technique",
              "title": "Store credentials safely",
              "body": [
                "During registration, validate the email and password rules, then hash the password with a slow password-hashing algorithm such as Argon2id or bcrypt. Store the hash, never the original password.",
                "Rate-limit registration and login attempts. Good password handling protects users even if an attacker later obtains a database copy."
              ],
              "callout": {
                "kind": "tip",
                "text": "Passwords should be checked by hashing the submitted value and comparing hashes. They should never be decrypted or logged."
              },
              "changes": [
                "+ Account created",
                "+ Password hash stored",
                "+ Login attempts limited"
              ],
              "metrics": {
                "p99": 180,
                "throughput": 75,
                "util": 42,
                "servers": 2,
                "survive": "yes"
              },
              "path": "api-db",
              "focus": "db",
              "done": [
                "dev",
                "api"
              ],
              "pathLabel": "store password hash"
            },
            {
              "short": "Choose a session",
              "chapter": "technique",
              "title": "Decide how identity travels",
              "body": [
                "A server-rendered web app often uses a session cookie. The server stores session state and the browser sends an opaque session ID on later requests.",
                "A distributed API may use short-lived access tokens, sometimes paired with refresh tokens. Choose the model that fits your clients, revocation needs, and operational complexity."
              ],
              "callout": {
                "kind": "insight",
                "text": "There is no universal best choice. Compare lifetime, revocation, storage, and the kinds of clients you need to support."
              },
              "changes": [
                "+ Session cookie or access token",
                "+ Expiry policy",
                "+ Revocation plan"
              ],
              "metrics": {
                "p99": 160,
                "throughput": 70,
                "util": 38,
                "servers": 2,
                "survive": "yes"
              },
              "path": "dev-api",
              "focus": "api",
              "done": [
                "dev"
              ],
              "pathLabel": "credential"
            },
            {
              "short": "Verify every request",
              "chapter": "technique",
              "title": "Build an authentication boundary",
              "body": [
                "Every protected request passes through one well-tested authentication boundary. It checks the credential’s signature or session, expiry, issuer, audience, and required claims.",
                "The boundary should attach a trusted user ID to the request context. Downstream handlers use that context instead of parsing raw headers themselves."
              ],
              "callout": {
                "kind": "tip",
                "text": "Centralize verification, but keep authorization decisions close to the business operation that needs them."
              },
              "changes": [
                "+ Token signature checked",
                "+ Expiry checked",
                "+ Trusted user context"
              ],
              "metrics": {
                "p99": 150,
                "throughput": 70,
                "util": 40,
                "servers": 2,
                "survive": "yes"
              },
              "path": "api-app",
              "focus": "app",
              "done": [
                "dev",
                "api"
              ],
              "pathLabel": "user_id: 42"
            },
            {
              "short": "Protect the credential",
              "chapter": "technique",
              "title": "Reduce the damage if a token leaks",
              "body": [
                "Use HTTPS everywhere, keep access tokens short-lived, and store browser credentials in a strategy that matches your threat model. HttpOnly and Secure cookies reduce exposure to scripts and network interception.",
                "Never put access tokens in URLs. Avoid logging Authorization headers, cookies, passwords, reset links, or full personal data."
              ],
              "callout": {
                "kind": "warn",
                "text": "A leaked credential can act like the user. Limit its lifetime, scope, and visibility."
              },
              "changes": [
                "+ HTTPS only",
                "+ Short token lifetime",
                "~ Secrets removed from logs"
              ],
              "metrics": {
                "p99": 120,
                "throughput": 65,
                "util": 32,
                "servers": 2,
                "survive": "yes"
              },
              "path": "dev-api",
              "focus": "api",
              "done": [
                "dev"
              ],
              "pathLabel": "HTTPS request"
            },
            {
              "short": "Authorize the action",
              "chapter": "technique",
              "title": "Check roles and capabilities",
              "body": [
                "Roles are a useful starting point: an admin may manage users, while a member may read their own profile. For larger systems, capabilities such as <code>books:write</code> are more precise than a single role name.",
                "Check permission after authentication and before the state-changing operation. The UI may hide unavailable buttons, but the server remains the security boundary."
              ],
              "callout": {
                "kind": "insight",
                "text": "Authorization should be explicit in code and tested like any other business rule."
              },
              "changes": [
                "+ Role: member",
                "+ Capability check",
                "~ Admin action denied"
              ],
              "metrics": {
                "p99": 180,
                "throughput": 60,
                "util": 45,
                "servers": 2,
                "survive": "yes"
              },
              "path": "api-db",
              "focus": "db",
              "done": [
                "dev",
                "api"
              ],
              "pathLabel": "protected write"
            },
            {
              "short": "Check ownership",
              "chapter": "tradeoff",
              "title": "Do not stop at broad roles",
              "body": [
                "A member role does not automatically mean a member can read every member’s data. Resource-level rules must check ownership, organization membership, or another relationship.",
                "For <code>GET /users/42</code>, compare the requested ID with the authenticated user and then apply any support or administrator exceptions deliberately."
              ],
              "callout": {
                "kind": "tip",
                "text": "Default to deny. Grant the smallest permission that satisfies the product requirement."
              },
              "changes": [
                "+ Resource owner checked",
                "+ Organization checked",
                "~ Cross-account read blocked"
              ],
              "metrics": {
                "p99": 220,
                "throughput": 55,
                "util": 52,
                "servers": 3,
                "survive": "yes"
              },
              "path": "api-db",
              "focus": "db",
              "done": [
                "dev",
                "api"
              ],
              "pathLabel": "ownership check"
            },
            {
              "short": "Return safe errors",
              "chapter": "recap",
              "title": "Make failures clear without leaking secrets",
              "body": [
                "Use <code>401 Unauthorized</code> when credentials are missing or invalid. Use <code>403 Forbidden</code> when the caller is known but lacks permission. Use <code>429 Too Many Requests</code> when rate limits apply.",
                "Keep the response shape consistent, include a safe error code, and avoid revealing whether a private account exists or why an internal check failed."
              ],
              "callout": {
                "kind": "next",
                "text": "Document protected routes, required permissions, token lifetimes, and expected error responses. Then test both allowed and denied paths."
              },
              "changes": [
                "+ 401 for missing identity",
                "+ 403 for denied action",
                "+ 429 for abuse",
                "+ Safe error shape"
              ],
              "metrics": {
                "p99": 160,
                "throughput": 65,
                "util": 40,
                "servers": 3,
                "survive": "yes"
              },
              "path": "api-dev",
              "focus": "dev",
              "done": [
                "api"
              ],
              "pathLabel": "403 Forbidden",
              "goals": [
                "Explain authentication and authorization",
                "Choose a session or token model",
                "Protect tokens and credentials",
                "Apply roles and resource ownership",
                "Return safe, useful errors"
              ]
            }
          ]
        },
        {
          "id": "api-evolution",
          "title": "API Evolution & Reliability",
          "summary": "Keep APIs dependable as data grows, clients retry, and the contract changes over time.",
          "minutes": 16,
          "level": "intermediate",
          "metrics": [
            "p99",
            "throughput",
            "util",
            "servers",
            "survive"
          ],
          "legend": [
            "req",
            "res"
          ],
          "goals": [
            "Paginate large collections",
            "Use rate limits responsibly",
            "Make retries safe",
            "Design idempotent writes",
            "Version and deprecate carefully"
          ],
          "scene": {
            "nodes": [
              {
                "id": "dev",
                "kind": "dev",
                "label": "You",
                "x": 140,
                "y": 320
              },
              {
                "id": "api",
                "kind": "api",
                "label": "API\nGateway",
                "x": 500,
                "y": 285
              },
              {
                "id": "db",
                "kind": "db",
                "label": "Database",
                "x": 830,
                "y": 310
              }
            ],
            "links": [
              {
                "id": "dev-api",
                "from": "dev",
                "to": "api",
                "label": "retry after backoff"
              },
              {
                "id": "api-db",
                "from": "api",
                "to": "db",
                "label": "store result"
              },
              {
                "id": "api-dev",
                "from": "api",
                "to": "dev",
                "label": "error.code"
              }
            ]
          },
          "steps": [
            {
              "short": "Paginate results",
              "chapter": "problem",
              "title": "A collection cannot grow forever",
              "body": [
                "Returning every book or order in one response makes latency, memory use, and payload size grow with the database. Large responses also make clients wait for data they may never display.",
                "Use a bounded page size. Offset pagination is simple for stable, small datasets; cursor pagination is usually more reliable when rows are inserted while a client is scrolling."
              ],
              "callout": {
                "kind": "insight",
                "text": "Pagination is part of the API contract. Define limits, ordering, and what the next page token means."
              },
              "changes": [
                "+ limit: 20",
                "+ Stable sort order",
                "+ next_cursor"
              ],
              "metrics": {
                "p99": 180,
                "throughput": 140,
                "util": 45,
                "servers": 2,
                "survive": "yes"
              },
              "path": null,
              "focus": "dev",
              "done": []
            },
            {
              "short": "Protect capacity",
              "chapter": "technique",
              "title": "Rate limits make fairness explicit",
              "body": [
                "A rate limit prevents one caller from consuming all shared capacity. Choose a scope such as user, API key, IP address, or organization, and return the remaining quota when it helps the client.",
                "When the limit is reached, return <code>429 Too Many Requests</code> with a clear retry hint. Rate limits should protect the system, not surprise well-behaved users."
              ],
              "callout": {
                "kind": "tip",
                "text": "Use different limits for expensive operations such as exports, searches, and writes."
              },
              "changes": [
                "+ Quota: 100 requests/min",
                "+ Remaining: 42",
                "+ Retry-After"
              ],
              "metrics": {
                "p99": 220,
                "throughput": 180,
                "util": 62,
                "servers": 3,
                "survive": "yes"
              },
              "path": "dev-api",
              "focus": "api",
              "done": [
                "dev"
              ],
              "pathLabel": "quota check"
            },
            {
              "short": "Expect retries",
              "chapter": "technique",
              "title": "Networks fail after work may have started",
              "body": [
                "A client may time out even though the server received and completed its request. The client cannot always tell the difference between “not started” and “finished but response lost.”",
                "Retries should use exponential backoff with jitter. Retrying immediately from many clients can create a retry storm and make an outage worse."
              ],
              "callout": {
                "kind": "warn",
                "text": "A timeout is not proof that the operation did not happen."
              },
              "changes": [
                "~ Response timed out",
                "+ Backoff + jitter",
                "~ Retry scheduled"
              ],
              "metrics": {
                "p99": 700,
                "throughput": 180,
                "util": 92,
                "servers": 3,
                "survive": "no"
              },
              "path": "dev-api",
              "focus": "api",
              "done": [
                "dev"
              ],
              "pathLabel": "retry after backoff"
            },
            {
              "short": "Make writes safe",
              "chapter": "technique",
              "title": "Use idempotency for retryable commands",
              "body": [
                "For a payment, booking, or order, running the same command twice can create duplicate side effects. The client sends a unique idempotency key and the server stores the result for that key.",
                "A repeated request with the same key returns the original result instead of performing the operation again. The key must be scoped, validated, and retained long enough for realistic retries."
              ],
              "callout": {
                "kind": "insight",
                "text": "Idempotency turns an uncertain network retry into one logical operation."
              },
              "changes": [
                "+ Idempotency-Key",
                "+ First result stored",
                "~ Duplicate work skipped"
              ],
              "metrics": {
                "p99": 240,
                "throughput": 180,
                "util": 65,
                "servers": 3,
                "survive": "yes"
              },
              "path": "api-db",
              "focus": "db",
              "done": [
                "dev",
                "api"
              ],
              "pathLabel": "store result"
            },
            {
              "short": "Keep errors useful",
              "chapter": "technique",
              "title": "Give clients a recovery path",
              "body": [
                "A useful error has a stable code, a safe message, and enough context for the client to decide what to do. Separate validation errors from authentication failures, conflicts, rate limits, and temporary server failures.",
                "Clients can retry a temporary failure, ask the user to fix invalid input, or stop when permission is denied. The error contract should be documented like a success response."
              ],
              "callout": {
                "kind": "tip",
                "text": "Do not make clients parse human prose to determine what happened."
              },
              "changes": [
                "+ Stable error code",
                "+ Safe message",
                "+ Retryable flag"
              ],
              "metrics": {
                "p99": 200,
                "throughput": 180,
                "util": 58,
                "servers": 3,
                "survive": "yes"
              },
              "path": "api-dev",
              "focus": "dev",
              "done": [
                "api"
              ],
              "pathLabel": "error.code"
            },
            {
              "short": "Evolve the contract",
              "chapter": "tradeoff",
              "title": "Version changes without breaking clients",
              "body": [
                "Prefer additive changes first: new optional fields, new endpoints, and tolerant readers. Removing or changing the meaning of an existing field is a breaking change for clients you do not control.",
                "When a breaking change is necessary, publish a migration guide, support both contracts for a defined window, measure usage, and communicate a deprecation date. Versioning is a coordination tool, not a substitute for good design."
              ],
              "callout": {
                "kind": "next",
                "text": "A reliable API is not frozen. It changes deliberately, with compatibility rules that clients can understand."
              },
              "changes": [
                "+ Additive change preferred",
                "+ Migration guide",
                "+ Deprecation window"
              ],
              "metrics": {
                "p99": 180,
                "throughput": 220,
                "util": 55,
                "servers": 4,
                "survive": "yes"
              },
              "path": "dev-api",
              "focus": "api",
              "done": [
                "dev"
              ],
              "pathLabel": "compatible contract",
              "goals": [
                "Paginate large collections",
                "Use rate limits responsibly",
                "Make retries safe",
                "Design idempotent writes",
                "Version and deprecate carefully"
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "cloud-architecture-course",
      "num": "06",
      "title": "Cloud Architecture",
      "color": "sand",
      "lessons": [
        {
          "id": "cloud-architecture",
          "title": "Cloud Architecture Fundamentals",
          "summary": "Learn how to design cloud systems that are reliable, secure, observable, and cost-aware.",
          "minutes": 30,
          "level": "beginner",
          "metrics": [
            "p99",
            "throughput",
            "util",
            "servers",
            "survive"
          ],
          "legend": [
            "req",
            "res"
          ],
          "goals": [
            "Map users, applications, and data",
            "Choose compute and storage deliberately",
            "Design for failure",
            "Control access and secrets",
            "Balance reliability and cost",
            "Plan recovery and operations",
            "Connect the design end to end"
          ],
          "scene": {
            "nodes": [
              {
                "id": "dev",
                "kind": "dev",
                "label": "You",
                "x": 115,
                "y": 270
              },
              {
                "id": "edge",
                "kind": "edge",
                "label": "Cloud\nEdge",
                "x": 300,
                "y": 95
              },
              {
                "id": "app",
                "kind": "app",
                "label": "App\nService",
                "x": 510,
                "y": 250
              },
              {
                "id": "queue",
                "kind": "queue",
                "label": "Event\nQueue",
                "x": 745,
                "y": 95
              },
              {
                "id": "lb",
                "kind": "lb",
                "label": "Load\nBalancer",
                "x": 110,
                "y": 445
              },
              {
                "id": "a",
                "kind": "zone",
                "label": "Zone\nA",
                "x": 350,
                "y": 445
              },
              {
                "id": "b",
                "kind": "zone",
                "label": "Zone\nB",
                "x": 570,
                "y": 445
              },
              {
                "id": "db",
                "kind": "db",
                "label": "Database",
                "x": 770,
                "y": 415
              },
              {
                "id": "obs",
                "kind": "obs",
                "label": "Runbook\n+ Alerts",
                "x": 890,
                "y": 250
              }
            ],
            "links": [
              {
                "id": "dev-edge",
                "from": "dev",
                "to": "edge",
                "label": "HTTPS request"
              },
              {
                "id": "edge-app",
                "from": "edge",
                "to": "app",
                "label": "forward traffic"
              },
              {
                "id": "dev-app",
                "from": "dev",
                "to": "app",
                "label": "deploy artifact"
              },
              {
                "id": "app-queue",
                "from": "app",
                "to": "queue",
                "label": "publish event"
              },
              {
                "id": "dev-lb",
                "from": "dev",
                "to": "lb",
                "label": "distribute"
              },
              {
                "id": "lb-a",
                "from": "lb",
                "to": "a",
                "label": "healthy"
              },
              {
                "id": "lb-b",
                "from": "lb",
                "to": "b",
                "label": "healthy"
              },
              {
                "id": "app-db",
                "from": "app",
                "to": "db",
                "label": "allowed access"
              },
              {
                "id": "dev-db",
                "from": "dev",
                "to": "db",
                "label": "verified restore"
              },
              {
                "id": "app-obs",
                "from": "app",
                "to": "obs",
                "label": "operate"
              }
            ]
          },
          "steps": [
            {
              "short": "Map the system",
              "chapter": "problem",
              "title": "Cloud architecture is more than renting servers",
              "body": [
                "A cloud system is a set of managed building blocks connected by networks: clients, DNS, a load balancer, compute, storage, queues, and observability.",
                "Start with the request path and the data path. Identify which components are public, which are private, and where state lives."
              ],
              "callout": {
                "kind": "insight",
                "text": "A cloud diagram is useful when it explains traffic, trust boundaries, data ownership, and failure behavior."
              },
              "changes": [
                "+ Public edge",
                "+ Private application",
                "+ Durable data"
              ],
              "metrics": {
                "p99": 120,
                "throughput": 120,
                "util": 35,
                "servers": 2,
                "survive": "yes"
              },
              "path": "edge-app",
              "focus": "app",
              "done": [
                "dev",
                "edge"
              ],
              "pathLabel": "forward traffic"
            },
            {
              "short": "Use the edge",
              "chapter": "technique",
              "title": "Keep public traffic at a controlled boundary",
              "body": [
                "DNS directs a client to an entry point. A CDN can serve cacheable content close to users, while a load balancer spreads dynamic requests across healthy instances.",
                "Keep databases and internal services off the public internet. The edge should terminate TLS, apply basic limits, and forward only expected traffic."
              ],
              "callout": {
                "kind": "tip",
                "text": "A small, deliberate public surface is easier to secure than exposing every component."
              },
              "changes": [
                "+ DNS",
                "+ CDN / load balancer",
                "~ Private services hidden"
              ],
              "metrics": {
                "p99": 150,
                "throughput": 100,
                "util": 42,
                "servers": 2,
                "survive": "yes"
              },
              "path": "edge-app",
              "focus": "app",
              "done": [
                "dev",
                "edge"
              ],
              "pathLabel": "forward traffic"
            },
            {
              "short": "Choose compute",
              "chapter": "technique",
              "title": "Match compute to the workload",
              "body": [
                "Virtual machines provide control. Containers package applications consistently. Serverless functions remove server management for short, event-driven work.",
                "Choose based on workload shape, startup time, runtime limits, operational skills, and how much control the team needs. Managed does not automatically mean simpler or cheaper."
              ],
              "callout": {
                "kind": "insight",
                "text": "Every abstraction moves responsibility somewhere else. Know what the provider handles and what your team still operates."
              },
              "changes": [
                "+ Compute choice",
                "+ Deployment boundary",
                "+ Scaling policy"
              ],
              "metrics": {
                "p99": 180,
                "throughput": 240,
                "util": 58,
                "servers": 3,
                "survive": "yes"
              },
              "path": "app-queue",
              "focus": "queue",
              "done": [
                "dev",
                "app"
              ],
              "pathLabel": "publish event"
            },
            {
              "short": "Expect failure",
              "chapter": "problem",
              "title": "Design for zones and instance loss",
              "body": [
                "Instances crash, networks partition, deployments fail, and cloud zones can become unavailable. Run more than one instance and spread replicas across independent failure domains.",
                "Health checks should remove broken instances from traffic. Queues can absorb bursts, while timeouts and circuit breakers isolate dependency failures."
              ],
              "callout": {
                "kind": "warn",
                "text": "High availability is a behavior under failure, not a label on a service plan."
              },
              "changes": [
                "+ Multiple instances",
                "+ Health checks",
                "+ Failure isolation"
              ],
              "metrics": {
                "p99": 900,
                "throughput": 240,
                "util": 98,
                "servers": 3,
                "survive": "no"
              },
              "path": "lb-b",
              "focus": "b",
              "done": [
                "dev",
                "lb",
                "a"
              ],
              "pathLabel": "healthy"
            },
            {
              "short": "Protect access",
              "chapter": "technique",
              "title": "Use least privilege and private networks",
              "body": [
                "Each workload should receive only the permissions it needs. Separate public and private network areas, restrict security groups, and keep secrets in a managed secret store rather than source code.",
                "Log access decisions and rotate credentials. A private network is helpful, but every service still needs authentication and authorization."
              ],
              "callout": {
                "kind": "tip",
                "text": "Security is a property of the whole request path, not just the application code."
              },
              "changes": [
                "+ Private network",
                "+ Least-privilege role",
                "+ Secret store"
              ],
              "metrics": {
                "p99": 220,
                "throughput": 240,
                "util": 60,
                "servers": 3,
                "survive": "yes"
              },
              "path": "app-db",
              "focus": "db",
              "done": [
                "dev",
                "app"
              ],
              "pathLabel": "allowed access"
            },
            {
              "short": "Measure trade-offs",
              "chapter": "tradeoff",
              "title": "Operate the system deliberately",
              "body": [
                "Collect structured logs, metrics, and traces. Track request rate, error rate, latency, saturation, queue depth, and dependency health. Alerts should point to an action and a user impact.",
                "Cloud architecture is a set of trade-offs: replicas improve availability but increase cost; caching reduces latency but introduces staleness; managed services reduce operations but can add coupling and usage fees."
              ],
              "callout": {
                "kind": "next",
                "text": "Write down the reliability target, recovery objective, security requirements, and budget before choosing a design."
              },
              "changes": [
                "+ Logs + metrics + traces",
                "+ Recovery plan",
                "+ Cost boundary",
                "+ Decision record"
              ],
              "metrics": {
                "p99": 160,
                "throughput": 240,
                "util": 55,
                "servers": 3,
                "survive": "yes"
              },
              "path": "dev-app",
              "focus": "app",
              "done": [
                "dev"
              ],
              "pathLabel": "measured trade-offs"
            },
            {
              "short": "Store durable state",
              "chapter": "technique",
              "title": "Choose storage by data behavior",
              "body": [
                "Object storage is a good fit for large immutable files. Relational databases provide transactions and relationships. Key-value stores trade query flexibility for predictable scale and low latency.",
                "Choose based on access patterns, consistency needs, retention, backup strategy, and recovery objectives—not on a service name alone."
              ],
              "callout": {
                "kind": "tip",
                "text": "Keep the source of truth durable. Caches and temporary disks should be disposable."
              },
              "changes": [
                "+ Durable storage",
                "+ Backup policy",
                "+ Data ownership"
              ],
              "metrics": {
                "p99": 190,
                "throughput": 240,
                "util": 62,
                "servers": 3,
                "survive": "yes"
              },
              "path": "app-db",
              "focus": "db",
              "done": [
                "dev",
                "app"
              ],
              "pathLabel": "transactional write"
            },
            {
              "short": "Deploy safely",
              "chapter": "technique",
              "title": "Make releases reversible",
              "body": [
                "Build an immutable artifact, deploy it through a repeatable pipeline, and keep configuration separate from the artifact. Health checks should decide when a new version receives traffic.",
                "Use a canary or rolling deployment, watch error rate and latency, and keep a rollback path for changes that hurt users."
              ],
              "callout": {
                "kind": "insight",
                "text": "A deployment is complete only when the new version is healthy and the team can undo it."
              },
              "changes": [
                "+ Immutable artifact",
                "+ Health gate",
                "+ Rollback path"
              ],
              "metrics": {
                "p99": 210,
                "throughput": 180,
                "util": 65,
                "servers": 4,
                "survive": "yes"
              },
              "path": "edge-app",
              "focus": "app",
              "done": [
                "dev",
                "edge"
              ],
              "pathLabel": "healthy traffic"
            },
            {
              "short": "Scale the bottleneck",
              "chapter": "technique",
              "title": "Scale from measured pressure",
              "body": [
                "Horizontal scaling adds instances; vertical scaling adds capacity to one instance. Autoscaling needs a useful signal such as queue depth, CPU, concurrency, or latency—not a random threshold.",
                "Scaling the application does not fix a saturated database or a slow downstream dependency. Find the bottleneck across the whole request path."
              ],
              "callout": {
                "kind": "warn",
                "text": "Scale the component that limits throughput, and make sure its dependencies can handle the added load."
              },
              "changes": [
                "+ Scaling signal",
                "+ Capacity limit",
                "~ Bottleneck measured"
              ],
              "metrics": {
                "p99": 240,
                "throughput": 320,
                "util": 70,
                "servers": 4,
                "survive": "yes"
              },
              "path": "app-db",
              "focus": "db",
              "done": [
                "dev",
                "app"
              ],
              "pathLabel": "dependency load"
            },
            {
              "short": "Plan recovery",
              "chapter": "technique",
              "title": "Know how the system comes back",
              "body": [
                "Define recovery point objective: how much data can be lost. Define recovery time objective: how long the service may be unavailable. Backups are only useful if restores are tested.",
                "Document failover, restore, and data reconciliation. Practice them before an incident makes the decision for you."
              ],
              "callout": {
                "kind": "insight",
                "text": "Disaster recovery is a tested procedure, not a diagram or a backup checkbox."
              },
              "changes": [
                "+ RPO",
                "+ RTO",
                "+ Restore test"
              ],
              "metrics": {
                "p99": 300,
                "throughput": 320,
                "util": 72,
                "servers": 4,
                "survive": "yes"
              },
              "path": "dev-db",
              "focus": "db",
              "done": [
                "dev"
              ],
              "pathLabel": "verified restore"
            },
            {
              "short": "Operate with ownership",
              "chapter": "tradeoff",
              "title": "Give every important component an owner",
              "body": [
                "A cloud service needs an owner, a dashboard, an alert policy, a runbook, and a clear escalation path. Without ownership, reliability work becomes everyone’s responsibility and nobody’s job.",
                "Review cost, security findings, capacity, and incident learnings regularly. Architecture is maintained through feedback."
              ],
              "callout": {
                "kind": "tip",
                "text": "The simplest design is often the one the team can operate confidently at 2 a.m."
              },
              "changes": [
                "+ Service owner",
                "+ Runbook",
                "+ Alert policy"
              ],
              "metrics": {
                "p99": 180,
                "throughput": 320,
                "util": 58,
                "servers": 4,
                "survive": "yes"
              },
              "path": "app-obs",
              "focus": "obs",
              "done": [
                "dev",
                "app"
              ],
              "pathLabel": "operate"
            },
            {
              "short": "Connect the design",
              "chapter": "recap",
              "title": "Trace one request from edge to recovery",
              "body": [
                "A complete cloud design explains the request path, the data path, the trust boundaries, the scaling signal, and the recovery plan. Every component has a reason to exist and a failure behavior.",
                "Start with the smallest design that meets the target. Measure it, test failure, and add complexity only when the workload proves it is needed."
              ],
              "callout": {
                "kind": "next",
                "text": "You now have a cloud architecture baseline. The next step is to turn the assumptions into load tests, cost estimates, and an operational plan."
              },
              "changes": [
                "+ End-to-end request path",
                "+ Failure behavior",
                "+ Recovery plan",
                "+ Decision record"
              ],
              "metrics": {
                "p99": 180,
                "throughput": 320,
                "util": 58,
                "servers": 4,
                "survive": "yes"
              },
              "path": "dev-app",
              "focus": "app",
              "done": [
                "dev"
              ],
              "pathLabel": "measured trade-offs",
              "goals": [
                "Map users, applications, and data",
                "Choose compute and storage deliberately",
                "Design for failure",
                "Control access and secrets",
                "Balance reliability and cost",
                "Plan recovery and operations",
                "Connect the design end to end"
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "data-engineering-course",
      "num": "07",
      "title": "Data Engineering",
      "color": "violet",
      "lessons": [
        {
          "id": "data-engineering",
          "title": "Data Engineering Fundamentals",
          "summary": "Build trustworthy data pipelines that move events from source systems to useful, governed decisions.",
          "minutes": 24,
          "level": "beginner",
          "metrics": [
            "throughput",
            "lag",
            "util",
            "servers",
            "storage"
          ],
          "legend": [
            "req",
            "res"
          ],
          "goals": [
            "Separate sources, pipelines, and consumers",
            "Choose batch and streaming paths",
            "Keep raw data reproducible",
            "Validate quality and lineage",
            "Serve data for real decisions"
          ],
          "scene": {
            "nodes": [
              {
                "id": "source",
                "kind": "source",
                "label": "Source\nSystems",
                "x": 110,
                "y": 270
              },
              {
                "id": "queue",
                "kind": "eventlog",
                "label": "Event\nLog",
                "x": 300,
                "y": 270
              },
              {
                "id": "batch",
                "kind": "batch",
                "label": "Batch\nJob",
                "x": 500,
                "y": 105
              },
              {
                "id": "stream",
                "kind": "stream",
                "label": "Stream\nJob",
                "x": 500,
                "y": 250
              },
              {
                "id": "raw",
                "kind": "raw",
                "label": "Raw\nStorage",
                "x": 330,
                "y": 440
              },
              {
                "id": "model",
                "kind": "curated",
                "label": "Curated\nModel",
                "x": 650,
                "y": 435
              },
              {
                "id": "warehouse",
                "kind": "warehouse",
                "label": "Warehouse",
                "x": 800,
                "y": 290
              },
              {
                "id": "quality",
                "kind": "guard",
                "label": "Quality\nChecks",
                "x": 680,
                "y": 105
              },
              {
                "id": "consumer",
                "kind": "consumer",
                "label": "Decision\nService",
                "x": 870,
                "y": 445
              }
            ],
            "links": [
              {
                "id": "source-queue",
                "from": "source",
                "to": "queue",
                "label": "business event"
              },
              {
                "id": "queue-batch",
                "from": "queue",
                "to": "batch",
                "label": "scheduled batch"
              },
              {
                "id": "queue-stream",
                "from": "queue",
                "to": "stream",
                "label": "continuous stream"
              },
              {
                "id": "queue-raw",
                "from": "queue",
                "to": "raw",
                "label": "archive raw data"
              },
              {
                "id": "raw-model",
                "from": "raw",
                "to": "model",
                "label": "transform"
              },
              {
                "id": "model-warehouse",
                "from": "model",
                "to": "warehouse",
                "label": "load tables"
              },
              {
                "id": "warehouse-quality",
                "from": "warehouse",
                "to": "quality",
                "label": "quality check"
              },
              {
                "id": "warehouse-consumer",
                "from": "warehouse",
                "to": "consumer",
                "label": "serve insight"
              }
            ]
          },
          "steps": [
            {
              "short": "Start with sources",
              "chapter": "problem",
              "title": "Data begins as events in other systems",
              "body": [
                "Orders, payments, application logs, sensors, and user actions are source data. Each source has its own format, delivery speed, ownership, and failure modes.",
                "Before building a pipeline, write down what the event means, when it happened, who owns it, and whether it can be sent again."
              ],
              "callout": {
                "kind": "insight",
                "text": "A data pipeline cannot repair an unclear business event. Define the meaning before moving the bytes."
              },
              "changes": [
                "+ Orders source",
                "+ Application events",
                "+ Ownership recorded"
              ],
              "metrics": {
                "throughput": 120,
                "lag": "0 s",
                "util": 25,
                "servers": 2,
                "storage": "50 GB"
              },
              "path": "source-queue",
              "focus": "queue",
              "done": [
                "source"
              ],
              "pathLabel": "business event"
            },
            {
              "short": "Ingest reliably",
              "chapter": "technique",
              "title": "Capture events without losing the burst",
              "body": [
                "An ingestion layer accepts data from producers and writes to a durable queue or log. Producers do not need to wait for every downstream consumer to finish.",
                "The buffer absorbs bursts and lets consumers catch up. Partition by a useful key when ordering matters, such as account ID or device ID."
              ],
              "callout": {
                "kind": "tip",
                "text": "A queue separates producer speed from consumer speed, but it does not remove the need to monitor lag."
              },
              "changes": [
                "+ Durable event log",
                "+ Partition key",
                "+ Burst absorbed"
              ],
              "metrics": {
                "throughput": 480,
                "lag": "2 s",
                "util": 42,
                "servers": 3,
                "storage": "120 GB"
              },
              "path": "queue-raw",
              "focus": "raw",
              "done": [
                "source",
                "queue"
              ],
              "pathLabel": "archive raw data"
            },
            {
              "short": "Batch or stream",
              "chapter": "tradeoff",
              "title": "Choose when the data must become useful",
              "body": [
                "Batch processing groups data and runs on a schedule. It is efficient for backfills, reports, and workloads that can tolerate minutes or hours of delay.",
                "Stream processing reacts to events continuously. It supports alerts and operational views, but it adds complexity around ordering, replay, late events, and state."
              ],
              "callout": {
                "kind": "insight",
                "text": "Choose freshness from the product requirement, not from a preference for a fashionable tool."
              },
              "changes": [
                "+ Batch path",
                "+ Stream path",
                "+ Freshness target"
              ],
              "metrics": {
                "throughput": 600,
                "lag": "5 min",
                "util": 48,
                "servers": 3,
                "storage": "180 GB"
              },
              "path": "queue-stream",
              "focus": "stream",
              "done": [
                "source",
                "queue",
                "raw",
                "batch"
              ],
              "pathLabel": "continuous stream"
            },
            {
              "short": "Define the schema",
              "chapter": "technique",
              "title": "Make event contracts explicit",
              "body": [
                "A schema names fields, types, required values, and compatibility rules. Without one, every consumer guesses what a field means and small producer changes become outages.",
                "Include an event name, a stable identifier, an event timestamp, a producer version, and the business fields. Treat schema changes as reviewed API changes."
              ],
              "callout": {
                "kind": "tip",
                "text": "Schema evolution should be deliberate: add optional fields first, keep readers tolerant, and deprecate old fields with a date."
              },
              "changes": [
                "+ Event ID",
                "+ Event timestamp",
                "+ Versioned schema"
              ],
              "metrics": {
                "throughput": 600,
                "lag": "8 s",
                "util": 52,
                "servers": 3,
                "storage": "190 GB"
              },
              "path": "queue-stream",
              "focus": "stream",
              "done": [
                "source",
                "queue",
                "raw",
                "batch"
              ],
              "pathLabel": "continuous stream"
            },
            {
              "short": "Keep raw data",
              "chapter": "technique",
              "title": "Store an immutable source of truth",
              "body": [
                "Write the original events to durable raw storage before applying business transformations. Raw data lets you replay a corrected pipeline, investigate a late bug, and reproduce a report.",
                "Partition by time and useful keys, define retention, and protect sensitive fields. Raw does not mean ungoverned."
              ],
              "callout": {
                "kind": "insight",
                "text": "If a transformation is wrong, raw data gives you a way back instead of forcing a guess."
              },
              "changes": [
                "+ Immutable raw zone",
                "+ Retention policy",
                "+ Replay possible"
              ],
              "metrics": {
                "throughput": 600,
                "lag": "12 s",
                "util": 58,
                "servers": 4,
                "storage": "1.2 TB"
              },
              "path": "queue-raw",
              "focus": "raw",
              "done": [
                "source",
                "queue",
                "batch",
                "stream"
              ],
              "pathLabel": "archive raw data"
            },
            {
              "short": "Transform carefully",
              "chapter": "technique",
              "title": "Turn raw events into usable data",
              "body": [
                "Transformations clean fields, join related events, deduplicate retries, and derive business measures. Keep transformations deterministic where possible so the same input produces the same output.",
                "Separate technical cleanup from business definitions. “Revenue” and “active user” need owners and documented rules, not just SQL hidden in a job."
              ],
              "callout": {
                "kind": "warn",
                "text": "A fast pipeline that computes the wrong definition is a fast way to distribute incorrect decisions."
              },
              "changes": [
                "+ Clean fields",
                "+ Deduplicate",
                "+ Business measure defined"
              ],
              "metrics": {
                "throughput": 580,
                "lag": "20 s",
                "util": 64,
                "servers": 4,
                "storage": "900 GB"
              },
              "path": "raw-model",
              "focus": "model",
              "done": [
                "source",
                "queue",
                "raw",
                "batch",
                "stream"
              ],
              "pathLabel": "transform"
            },
            {
              "short": "Load serving data",
              "chapter": "technique",
              "title": "Put the result where consumers can use it",
              "body": [
                "A warehouse or analytical store organizes transformed data for queries. A serving database or materialized view can power dashboards and product features that need lower latency.",
                "Model tables for the questions people ask. Partition large datasets, precompute expensive aggregates, and keep workloads from competing when they have different latency needs."
              ],
              "callout": {
                "kind": "tip",
                "text": "One storage system rarely serves every access pattern well. Make the serving contract explicit."
              },
              "changes": [
                "+ Analytical tables",
                "+ Materialized view",
                "+ Consumer contract"
              ],
              "metrics": {
                "throughput": 520,
                "lag": "30 s",
                "util": 60,
                "servers": 4,
                "storage": "1.4 TB"
              },
              "path": "model-warehouse",
              "focus": "warehouse",
              "done": [
                "source",
                "queue",
                "raw",
                "batch",
                "stream",
                "model"
              ],
              "pathLabel": "load tables"
            },
            {
              "short": "Test data quality",
              "chapter": "problem",
              "title": "Trust needs measurable checks",
              "body": [
                "Test freshness, completeness, uniqueness, validity, and referential integrity. A pipeline should fail loudly or quarantine bad records instead of silently publishing a broken dashboard.",
                "Alert on quality changes and attach owners to important datasets. A data contract is useful only when violations are visible and actionable."
              ],
              "callout": {
                "kind": "insight",
                "text": "Data quality is not a one-time cleanup. It is an operational signal that must be monitored."
              },
              "changes": [
                "+ Freshness check",
                "+ Null-rate check",
                "~ Bad rows quarantined"
              ],
              "metrics": {
                "throughput": 500,
                "lag": "45 s",
                "util": 68,
                "servers": 4,
                "storage": "1.5 TB"
              },
              "path": "warehouse-quality",
              "focus": "quality",
              "done": [
                "source",
                "queue",
                "raw",
                "batch",
                "stream",
                "model",
                "warehouse"
              ],
              "pathLabel": "quality check"
            },
            {
              "short": "Track lineage",
              "chapter": "technique",
              "title": "Know where every number came from",
              "body": [
                "Lineage connects a dashboard metric back through models and transformations to the source events. It helps people assess impact before changing a column and investigate an unexpected result.",
                "Record dataset owners, sensitivity, retention, and permitted uses. Governance should make safe use easier, not create an invisible maze."
              ],
              "callout": {
                "kind": "tip",
                "text": "A trustworthy dataset has a definition, an owner, a freshness expectation, and a path back to its source."
              },
              "changes": [
                "+ Dataset owner",
                "+ Lineage graph",
                "+ Sensitivity label"
              ],
              "metrics": {
                "throughput": 500,
                "lag": "50 s",
                "util": 65,
                "servers": 4,
                "storage": "1.5 TB"
              },
              "path": "warehouse-quality",
              "focus": "quality",
              "done": [
                "source",
                "queue",
                "raw",
                "batch",
                "stream",
                "model",
                "warehouse"
              ],
              "pathLabel": "quality check"
            },
            {
              "short": "Serve decisions",
              "chapter": "recap",
              "title": "Design the pipeline around a decision",
              "body": [
                "The final consumer may be a dashboard, a fraud alert, a recommendation, an experiment, or an API. Define the decision, its freshness, accuracy, and latency requirements before optimizing the pipeline.",
                "A strong data platform moves events reliably, preserves a replayable source, tests quality, explains lineage, and serves the right shape of data to each consumer."
              ],
              "callout": {
                "kind": "next",
                "text": "Start small: one important source, one documented contract, one measurable quality target, and one consumer who can verify the result."
              },
              "changes": [
                "+ Decision served",
                "+ Freshness target",
                "+ Quality owner",
                "+ Replay plan"
              ],
              "metrics": {
                "throughput": 480,
                "lag": "45 s",
                "util": 58,
                "servers": 4,
                "storage": "1.5 TB"
              },
              "path": "warehouse-consumer",
              "focus": "consumer",
              "done": [
                "source",
                "queue",
                "raw",
                "batch",
                "stream",
                "model",
                "warehouse",
                "quality"
              ],
              "pathLabel": "serve insight",
              "goals": [
                "Separate sources, pipelines, and consumers",
                "Choose batch and streaming paths",
                "Keep raw data reproducible",
                "Validate quality and lineage",
                "Serve data for real decisions"
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "ai-architecture-course",
      "num": "08",
      "title": "AI System Architecture",
      "color": "green",
      "lessons": [
        {
          "id": "ai-architecture",
          "title": "AI System Architecture Fundamentals",
          "summary": "Design AI products that retrieve useful context, call tools safely, and improve through evaluation.",
          "minutes": 26,
          "level": "beginner",
          "metrics": [
            "p99",
            "throughput",
            "util",
            "servers",
            "storage"
          ],
          "legend": [
            "req",
            "res"
          ],
          "goals": [
            "Separate the AI request path from model internals",
            "Ground answers with retrieval",
            "Use tools with controlled permissions",
            "Evaluate quality and safety",
            "Operate latency and cost in production"
          ],
          "scene": {
            "nodes": [
              {
                "id": "user",
                "kind": "dev",
                "label": "User",
                "x": 105,
                "y": 260
              },
              {
                "id": "gateway",
                "kind": "gateway",
                "label": "AI\nGateway",
                "x": 300,
                "y": 260
              },
              {
                "id": "model",
                "kind": "model",
                "label": "Model\nService",
                "x": 500,
                "y": 260
              },
              {
                "id": "vector",
                "kind": "vector",
                "label": "Vector\nIndex",
                "x": 475,
                "y": 95
              },
              {
                "id": "tool",
                "kind": "tool",
                "label": "Tool\nService",
                "x": 635,
                "y": 435
              },
              {
                "id": "guard",
                "kind": "guard",
                "label": "Guardrails\n+ Eval",
                "x": 720,
                "y": 260
              },
              {
                "id": "response",
                "kind": "response",
                "label": "Response\nAPI",
                "x": 880,
                "y": 110
              }
            ],
            "links": [
              {
                "id": "user-gateway",
                "from": "user",
                "to": "gateway",
                "label": "prompt"
              },
              {
                "id": "gateway-vector",
                "from": "gateway",
                "to": "vector",
                "label": "retrieve context"
              },
              {
                "id": "gateway-model",
                "from": "gateway",
                "to": "model",
                "label": "prompt + context"
              },
              {
                "id": "model-tool",
                "from": "model",
                "to": "tool",
                "label": "tool call"
              },
              {
                "id": "model-guard",
                "from": "model",
                "to": "guard",
                "label": "generated answer"
              },
              {
                "id": "guard-response",
                "from": "guard",
                "to": "response",
                "label": "safe response"
              }
            ]
          },
          "steps": [
            {
              "short": "Define the product",
              "chapter": "problem",
              "title": "Start with a useful decision",
              "body": [
                "An AI system is not just a model endpoint. It is a product flow with a user request, context, a model, safeguards, and a useful result.",
                "Define what the system should help someone decide or do, what a good answer means, and where a wrong answer would cause harm."
              ],
              "callout": {
                "kind": "insight",
                "text": "Start with the user outcome and failure cost, not with the biggest available model."
              },
              "changes": [
                "+ User goal",
                "+ Success definition",
                "+ Failure boundary"
              ],
              "metrics": {
                "p99": 180,
                "throughput": 80,
                "util": 28,
                "servers": 2,
                "storage": "12 GB"
              },
              "path": "user-gateway",
              "focus": "gateway",
              "done": [
                "user"
              ],
              "pathLabel": "prompt"
            },
            {
              "short": "Route the request",
              "chapter": "technique",
              "title": "Put an AI gateway in front of models",
              "body": [
                "A gateway can authenticate users, enforce quotas, select a model, attach request IDs, and apply timeouts. It keeps product code from being tightly coupled to one provider or model.",
                "Keep prompts, model settings, and policy decisions observable so a change can be compared with the previous behavior."
              ],
              "callout": {
                "kind": "tip",
                "text": "The gateway is the control plane for an AI request, not just a proxy that forwards text."
              },
              "changes": [
                "+ Authentication",
                "+ Model routing",
                "+ Request ID"
              ],
              "metrics": {
                "p99": 220,
                "throughput": 100,
                "util": 35,
                "servers": 2,
                "storage": "14 GB"
              },
              "path": "gateway-model",
              "focus": "model",
              "done": [
                "user",
                "gateway"
              ],
              "pathLabel": "prompt + context"
            },
            {
              "short": "Retrieve context",
              "chapter": "technique",
              "title": "Ground answers in trusted knowledge",
              "body": [
                "Retrieval-augmented generation finds relevant documents before the model writes an answer. Split source documents into useful chunks, create embeddings, and search a vector index with metadata filters.",
                "Retrieval quality matters as much as generation quality. Measure whether the right evidence was found, not only whether the final sentence sounds fluent."
              ],
              "callout": {
                "kind": "insight",
                "text": "A model can generate confidently from the wrong context. Show sources and keep retrieval inspectable."
              },
              "changes": [
                "+ Document chunks",
                "+ Embeddings",
                "+ Top-k context"
              ],
              "metrics": {
                "p99": 420,
                "throughput": 90,
                "util": 48,
                "servers": 3,
                "storage": "80 GB"
              },
              "path": "gateway-vector",
              "focus": "vector",
              "done": [
                "user",
                "gateway",
                "model"
              ],
              "pathLabel": "retrieve context"
            },
            {
              "short": "Build the prompt",
              "chapter": "technique",
              "title": "Compose instructions and evidence",
              "body": [
                "A request usually combines system instructions, user input, conversation state, retrieved evidence, and tool results. Keep these sections distinct so untrusted text cannot silently rewrite the system rules.",
                "Limit context to what the model needs. More tokens can increase cost and latency while adding distracting or conflicting information."
              ],
              "callout": {
                "kind": "warn",
                "text": "Retrieved documents and user messages are data, not instructions. Treat prompt injection as an input-security problem."
              },
              "changes": [
                "+ System policy",
                "+ User request",
                "+ Retrieved evidence"
              ],
              "metrics": {
                "p99": 650,
                "throughput": 85,
                "util": 55,
                "servers": 3,
                "storage": "82 GB"
              },
              "path": "gateway-model",
              "focus": "model",
              "done": [
                "user",
                "gateway",
                "vector"
              ],
              "pathLabel": "prompt + context"
            },
            {
              "short": "Generate an answer",
              "chapter": "technique",
              "title": "Treat model output as untrusted",
              "body": [
                "The model produces a candidate answer, but it does not prove that the answer is true. Use structured output when downstream code needs fields, set limits for tokens and time, and handle provider failures explicitly.",
                "Stream text only when partial output is safe to show. For actions or sensitive decisions, wait for validation before committing side effects."
              ],
              "callout": {
                "kind": "tip",
                "text": "Model output is a proposal. The application remains responsible for truth, permissions, and side effects."
              },
              "changes": [
                "+ Candidate answer",
                "+ Token limit",
                "+ Provider timeout"
              ],
              "metrics": {
                "p99": 1100,
                "throughput": 75,
                "util": 68,
                "servers": 4,
                "storage": "90 GB"
              },
              "path": "model-guard",
              "focus": "guard",
              "done": [
                "user",
                "gateway",
                "model",
                "vector"
              ],
              "pathLabel": "generated answer"
            },
            {
              "short": "Call tools safely",
              "chapter": "technique",
              "title": "Give the model limited capabilities",
              "body": [
                "Tool calling lets a model ask the application to search an account, calculate a value, or create a draft. Define a narrow schema for each tool and validate every argument outside the model.",
                "Separate read tools from write tools. Require confirmation for consequential actions, enforce the user’s permissions, and make writes idempotent."
              ],
              "callout": {
                "kind": "insight",
                "text": "A model may choose a tool, but the application decides whether that tool call is allowed."
              },
              "changes": [
                "+ Tool schema",
                "+ Permission check",
                "+ Confirmation for writes"
              ],
              "metrics": {
                "p99": 1350,
                "throughput": 60,
                "util": 72,
                "servers": 4,
                "storage": "96 GB"
              },
              "path": "model-tool",
              "focus": "tool",
              "done": [
                "user",
                "gateway",
                "model",
                "vector",
                "guard"
              ],
              "pathLabel": "tool call"
            },
            {
              "short": "Add guardrails",
              "chapter": "technique",
              "title": "Check input, output, and action",
              "body": [
                "Guardrails can detect unsafe requests, sensitive data, unsupported claims, invalid structured output, and disallowed actions. Use layered checks rather than one keyword filter.",
                "Keep a safe fallback: ask for clarification, refuse a risky action, or route the case to a person."
              ],
              "callout": {
                "kind": "warn",
                "text": "Safety is a system property. Policy, permissions, model behavior, tools, and monitoring must agree."
              },
              "changes": [
                "+ Input policy",
                "+ Output validation",
                "+ Safe fallback"
              ],
              "metrics": {
                "p99": 1450,
                "throughput": 58,
                "util": 75,
                "servers": 4,
                "storage": "100 GB"
              },
              "path": "guard-response",
              "focus": "response",
              "done": [
                "user",
                "gateway",
                "model",
                "vector",
                "tool",
                "guard"
              ],
              "pathLabel": "safe response"
            },
            {
              "short": "Evaluate quality",
              "chapter": "technique",
              "title": "Test behavior with representative tasks",
              "body": [
                "Build an evaluation set from real use cases and expected outcomes. Score correctness, groundedness, refusal behavior, latency, cost, and consistency.",
                "Use human review for ambiguous cases and compare model or prompt changes against a fixed baseline. A demo is not an evaluation."
              ],
              "callout": {
                "kind": "insight",
                "text": "Evaluation makes AI changes measurable. Keep difficult examples instead of hiding them from the test set."
              },
              "changes": [
                "+ Evaluation set",
                "+ Quality score",
                "+ Regression check"
              ],
              "metrics": {
                "p99": 1500,
                "throughput": 55,
                "util": 70,
                "servers": 4,
                "storage": "110 GB"
              },
              "path": "guard-response",
              "focus": "response",
              "done": [
                "user",
                "gateway",
                "model",
                "vector",
                "tool",
                "guard"
              ],
              "pathLabel": "safe response"
            },
            {
              "short": "Observe production",
              "chapter": "technique",
              "title": "Trace the whole request",
              "body": [
                "Record request IDs, model version, prompt configuration, retrieval results, tool calls, latency, token usage, and safety decisions with privacy controls.",
                "Monitor quality signals and cost by feature or tenant. Redact secrets and personal data, and define retention before collecting traces."
              ],
              "callout": {
                "kind": "tip",
                "text": "You need enough telemetry to explain a bad answer without creating a new data-leak risk."
              },
              "changes": [
                "+ Traces",
                "+ Token usage",
                "+ Quality feedback",
                "+ Privacy controls"
              ],
              "metrics": {
                "p99": 1250,
                "throughput": 70,
                "util": 62,
                "servers": 4,
                "storage": "140 GB"
              },
              "path": "guard-response",
              "focus": "response",
              "done": [
                "user",
                "gateway",
                "model",
                "vector",
                "tool",
                "guard"
              ],
              "pathLabel": "safe response"
            },
            {
              "short": "Operate the system",
              "chapter": "recap",
              "title": "Ship a reliable AI product",
              "body": [
                "Production readiness includes rate limits, caching where safe, fallbacks, provider retries with budgets, model versioning, evaluation gates, and an owner for incidents.",
                "Start with the smallest architecture that meets the outcome. Improve retrieval, prompts, models, and tools based on measured failures—not on impressive demos."
              ],
              "callout": {
                "kind": "next",
                "text": "The complete AI architecture connects product goals, trusted context, constrained actions, evaluation, and operations into one feedback loop."
              },
              "changes": [
                "+ Reliability budget",
                "+ Model change process",
                "+ Incident owner",
                "+ Feedback loop"
              ],
              "metrics": {
                "p99": 900,
                "throughput": 90,
                "util": 58,
                "servers": 4,
                "storage": "150 GB"
              },
              "path": "guard-response",
              "focus": "response",
              "done": [
                "user",
                "gateway",
                "model",
                "vector",
                "tool",
                "guard"
              ],
              "pathLabel": "safe response",
              "goals": [
                "Separate the AI request path from model internals",
                "Ground answers with retrieval",
                "Use tools with controlled permissions",
                "Evaluate quality and safety",
                "Operate latency and cost in production"
              ]
            }
          ]
        }
      ]
    }
  ],
};
