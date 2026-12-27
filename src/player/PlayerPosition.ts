import { Vector, QAngle } from 'cs_script/point_script';


export type Position = {
  location: Vector | null;
  angles: QAngle | null;
  is_crouched: boolean | null;
};
