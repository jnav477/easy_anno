import { Vector } from "cs_script/point_script";

export class CoordinateManager {
  static getMagnitude({ x, y, z }: Vector) {
    return Math.sqrt(
      (x ** 2) +
      (y ** 2) +
      (z ** 2)
    );
  }

  static getHorizontalMagnitude({ x, y, z }: Vector) {
    return Math.sqrt(
      (x ** 2) +
      (y ** 2)
    );
  }

  static getNormalizedVector({ x, y, z }: Vector) {
    const magnitude = this.getMagnitude({ x, y, z });

    return {
      x: (x / magnitude),
      y: (y / magnitude),
      z: (z / magnitude),
    };
  }

  static getReverseVector({ x, y, z }: Vector) {
    return {
      x: -x,
      y: -y,
      z: -z,
    };
  }

  static radiansToDegrees(radians: number) {
    return radians * 180 / Math.PI;
  }

  static vectorToAngles({ x, y, z }: Vector) {
    const normalized_vector = this.getNormalizedVector({ x, y, z });
    const horizontal_magnitude = this.getHorizontalMagnitude(normalized_vector);

    const pitch = Math.atan2(-normalized_vector.z, horizontal_magnitude);
    const yaw = Math.atan2(normalized_vector.y, normalized_vector.x);

    return {
      pitch: this.radiansToDegrees(pitch),
      yaw: this.radiansToDegrees(yaw),
      roll: 0,
    };
  }
}
