// TODO: Use s2ze scheduler
type NoArgFunction = () => any;

type Task = {
  continuous: boolean,
  ticksToWait: number,
  ticksRemaining: number;
  fn: NoArgFunction;
};

let tasks: Task[] = [];

// fn will be executed after specified amount of game ticks
export function addTask(ticksToWait: number, fn: NoArgFunction) {
  tasks.push({
    continuous: false,
    ticksToWait,
    ticksRemaining: 0,
    fn,
  });
};

export function addContinuousTask(ticksToWait: number, ticksToContinue: number, fn: NoArgFunction) {
  // Execute fn every tick for `ticksToContinue` amount of ticks
  tasks.push(
    {
      continuous: true,
      ticksToWait,
      ticksRemaining: ticksToContinue,
      fn,
    }
  );
}

export function tick() {
  // Iterate backwards so removing items doesn't skip any tasks
  for (let i = tasks.length - 1; i >= 0; i--) {
    const task = tasks[i];
    handleTask(task, i);
    task.ticksToWait--;
  }
};

function handleTask(task: Task, index: number) {
  if (task.ticksToWait > 0)
    return;

  task.fn();

  if (task.continuous && task.ticksRemaining > 0) {
    task.ticksRemaining--;
    return;
  }

  removeTask(index);
}

function removeTask(index: number) {
  tasks.splice(index, 1);
}
