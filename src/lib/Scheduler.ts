// TODO: Use s2ze scheduler
type NoArgFunction = () => any;

type Task = {
  continuous: boolean,
  ticksToWait: number,
  ticksRemaining: number;
  fn: NoArgFunction;
};

class Scheduler {
  tasks: Task[] = [];

  // fn will be executed after specified amount of game ticks
  addTask(ticksToWait: number, fn: NoArgFunction) {
    this.tasks.push({
      continuous: false,
      ticksToWait,
      ticksRemaining: 0,
      fn,
    });
  };

  addContinuousTask(ticksToWait: number, ticksToContinue: number, fn: NoArgFunction) {
    // Execute fn every tick for `ticksToContinue` amount of ticks
    this.tasks.push(
      {
        continuous: true,
        ticksToWait,
        ticksRemaining: ticksToContinue,
        fn,
      }
    );
  }

  tick() {
    // Iterate backwards so removing items doesn't skip any tasks
    for (let i = this.tasks.length - 1; i >= 0; i--) {
      const task = this.tasks[i];
      this.handleTask(task, i);
      task.ticksToWait--;
    }
  };

  private handleTask(task: Task, index: number) {
    if (task.ticksToWait > 0)
      return;

    task.fn();

    if (task.continuous && task.ticksRemaining > 0) {
      task.ticksRemaining--;
      return;
    }

    this.removeTask(index);
  }

  private removeTask(index: number) {
    this.tasks.splice(index, 1);
  }
}

export const scheduler = new Scheduler();
