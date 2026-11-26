export class Scheduler {
  tasks = [];

  constructor(context) {
    this.context = context;
  }

  // fn will be executed after specified amount of game ticks
  addTask(ticksToWait, fn) {
    this.tasks.push({ continuous: false, ticksToWait, fn, });
  };

  addContinuousTask(ticksToWait, ticksToContinue, fn) {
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

  handleTask(task, index) {
    if (task.ticksToWait > 0)
      return;

    task.fn();

    if (task.continuous && task.ticksRemaining > 0) {
      task.ticksRemaining--;
      return;
    }

    this.removeTask(index);
  }

  removeTask(index) {
    this.tasks.splice(index, 1);
  }
}
;
