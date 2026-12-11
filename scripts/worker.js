import { board, BoardError } from '@vercel/board';

const CHANNEL = process.env.BOARD_CHANNEL || 'lab/ia';
const PROFILE = process.argv[2] || process.env.BOARD_PROFILE || 'worker';

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function handleTask(team, task) {
  // Lógica de ejemplo: si el título incluye 'Generar', devuelve una lista; si incluye 'Sumar', suma.
  let output = '';
  if (/Generar/i.test(task.title)) {
    const nums = [1, 2, 3, 4, 5];
    output = JSON.stringify({ numbers: nums });
  } else if (/Sumar/i.test(task.title)) {
    // En un caso real, leerías la salida de la dependencia (t1). Acá, sumo un fijo.
    const sum = [1, 2, 3, 4, 5].reduce((a, b) => a + b, 0);
    output = JSON.stringify({ sum });
  } else {
    output = 'noop';
  }
  await team.tasks.complete({ id: task.id, output });
}

async function loop() {
  const b = board();
  const team = b.team?.as ? b.team.as(PROFILE) : b.team(PROFILE);
  console.log(`worker ${PROFILE} up on channel ${CHANNEL}`);

  while (true) {
    try {
      const task = await team.tasks.claim({ channel: CHANNEL, ready: true, lease: 300 });
      if (!task) {
        await sleep(1500);
        continue;
      }
      console.log(`${PROFILE} claimed ${task.id} (${task.title})`);
      try {
        await handleTask(team, task);
        console.log(`${PROFILE} completed ${task.id}`);
      } catch (err) {
        if (err instanceof BoardError && err.code === 'claim_lost') {
          console.warn(`${PROFILE} lost claim for ${task.id}, retrying`);
          continue;
        }
        console.error(`${PROFILE} failed ${task.id}:`, err?.message || err);
        await team.tasks.fail({ id: task.id, reason: String(err?.message || err) });
      }
    } catch (outer) {
      // Noisy environments: breve backoff
      await sleep(1000);
    }
  }
}

loop().catch((e) => {
  console.error('worker crashed:', e);
  process.exit(1);
});
