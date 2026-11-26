// TODO: Simplify this
export class CustomError extends Error {
  constructor(message) {
    super(message);
    this.name = this.constructor.name;
    // Error.captureStackTrace(this, this.constructor); I forgot why I did this
  }
}
