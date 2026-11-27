import { PlayerPawnManager } from './PlayerPawnManager';
import { CSGrenadeProjectileBase, QAngle, Vector } from "cs_script/point_script";
import { GrenadeType } from './GrenadeType';

export type Position = {
  location: Vector | null;
  angles: QAngle | null;
  is_crouched: boolean | null;
};

export class LineupCache {
  playerPawnManager: PlayerPawnManager;
  grenade_type: GrenadeType | null = null;
  was_moving: boolean | null = null;
  position: Position = {
    location: null,
    angles: null,
    is_crouched: null
  };

  // Used by /addnextthrow and /addnextshot
  saved_label: string = "";
  waiting_for_throw: boolean = false;
  waiting_for_gunshot: boolean = false; // TODO: remove this

  constructor(playerPawnManager: PlayerPawnManager) {
    this.playerPawnManager = playerPawnManager;
  }

  setFromGrenadeProjectile(projectile: CSGrenadeProjectileBase) {
    this.grenade_type = this.getGrenadeType(projectile);
  }

  setPosition() {
    this.position = this.playerPawnManager.getPlayerZeroPosition();
    this.was_moving = this.playerPawnManager.playerZeroIsMovingHorizontally();
  };

  isEmpty() {
    return (!this.grenade_type) || (!this.position.location) || (!this.position.angles);
  }

  // Helper function to extract grenade type flag value needed for annotations from projectile entity
  getGrenadeType(grenade_projectile: CSGrenadeProjectileBase): GrenadeType {
    const projectile_classname = grenade_projectile.GetClassName();

    const grenade_type = projectile_classname
      .replace("_projectile", "")
      .replace("grenade", "")
      .replace("bang", "");

    return grenade_type as GrenadeType;
  };

  hasGrenadeBeenCached() {
    return this.position.location &&
      this.position.angles &&
      (this.position.is_crouched != null) &&
      this.grenade_type;
  }
};