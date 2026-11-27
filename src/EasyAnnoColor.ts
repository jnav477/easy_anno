import { ColorArg } from "cs_script/point_script";

// TODO: Figure out a better way to do this enum
export const EasyAnnoColorEnum: Record<string, ColorArg> = {
  GOLD: { r: 247, g: 209, b: 16 },
  RED: { r: 255, g: 0, b: 0 },
  ORANGE: { r: 255, g: 128, b: 0 },
  GREEN: { r: 0, g: 255, b: 0 },
  BLUE: { r: 0, g: 0, b: 255 },
  LIGHT_BLUE: { r: 0, g: 128, b: 255 },
  BLACK: { r: 0, g: 0, b: 0 },
  WHITE: { r: 255, g: 255, b: 255 },
};

export type EasyAnnoColorType = typeof EasyAnnoColorEnum[keyof typeof EasyAnnoColorEnum];