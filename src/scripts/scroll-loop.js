// One shared scroll loop (AGENTS.md Section 05): a single passive scroll/resize listener,
// one requestAnimationFrame per frame. All tasks read layout first, then all tasks write.
const tasks = new Set();
let isQueued = false;
let isListening = false;

function runFrame() {
  isQueued = false;
  const readings = [];
  tasks.forEach((task) => readings.push([task, task.read()]));
  readings.forEach(([task, reading]) => task.write(reading));
}

function schedule() {
  if (isQueued) return;
  isQueued = true;
  requestAnimationFrame(runFrame);
}

function startListening() {
  if (isListening) return;
  isListening = true;
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
}

function stopListening() {
  isListening = false;
  window.removeEventListener('scroll', schedule);
  window.removeEventListener('resize', schedule);
}

/** Register { read(): any, write(reading): void }. Returns a function that unregisters the task. */
export function register(task) {
  tasks.add(task);
  startListening();
  schedule();
  return () => {
    tasks.delete(task);
    if (tasks.size === 0) stopListening();
  };
}
