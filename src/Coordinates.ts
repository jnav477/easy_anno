// TODO: Use npm library for this
import { Vector } from "cs_script/point_script";

export function getReverseVector({ x, y, z }: Vector) {
  return {
    x: -x,
    y: -y,
    z: -z,
  };
}

export function vectorToAngles({ x, y, z }: Vector) {
  const normalized_vector = getNormalizedVector({ x, y, z });
  const horizontal_magnitude = getHorizontalMagnitude(normalized_vector);

  const pitch = Math.atan2(-normalized_vector.z, horizontal_magnitude);
  const yaw = Math.atan2(normalized_vector.y, normalized_vector.x);

  return {
    pitch: radiansToDegrees(pitch),
    yaw: radiansToDegrees(yaw),
    roll: 0,
  };
}

function getNormalizedVector({ x, y, z }: Vector) {
  const magnitude = getMagnitude({ x, y, z });

  return {
    x: (x / magnitude),
    y: (y / magnitude),
    z: (z / magnitude),
  };
}

function getMagnitude({ x, y, z }: Vector) {
  return Math.sqrt(
    (x ** 2) +
    (y ** 2) +
    (z ** 2)
  );
}

function getHorizontalMagnitude({ x, y, z }: Vector) {
  return Math.sqrt(
    (x ** 2) +
    (y ** 2)
  );
}

function radiansToDegrees(radians: number) {
  return radians * 180 / Math.PI;
}
