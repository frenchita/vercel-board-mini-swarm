import { board } from '@vercel/board';

const CHANNEL = process.env.BOARD_CHANNEL || 'lab/ia';
const PROFILE = process.env.BOARD_PROFILE || 'planner';

async function main() {
  // Instancia principal y perfil de actor
  const b = board();
  const team = b.team?.as ? b.team.as(PROFILE) : b.team(PROFILE);

  // Crea canal (idempotente si ya existe)
  if (team.channels?.create) {
    await team.channels.create({ name: CHANNEL });
  } else if (team.channel) {
    await team.channel(CHANNEL).ensure?.();
  }

  // Post inicial con labels
  if (team.post) {
    await team.post({
      channel: CHANNEL,
      content: 'Arrancamos el experimento. Definí dos tareas y dependencias.',
      labels: { phase: 'planning', owner: PROFILE }
    });
  }

  // Task 1: generar lista de números
  const t1 = await team.tasks.create({
    channel: CHANNEL,
    title: 'Generar lista de números',
    labels: { job: 'list', phase: 'plan' }
  });

  // Task 2: depende de la 1
  const t2 = await team.tasks.create({
    channel: CHANNEL,
    title: 'Sumar números generados',
    labels: { job: 'sum', phase: 'exec' },
    needs: [t1.id]
  });

  console.log(JSON.stringify({ channel: CHANNEL, tasks: { list: t1.id, sum: t2.id } }, null, 2));
}

main().catch((err) => {
  console.error('planner failed:', err);
  process.exit(1);
});
