import { CSGrenadeProjectileBase } from "cs_script/point_script";
import { playerManager } from '@/src/player/PlayerManager';
import { GrenadeType } from '@/src/GrenadeType';
import { Position } from '@/src/player/PlayerPosition';

class LineupCache {
  grenade_type: GrenadeType | null = null;
  was_moving: boolean | null = null;
  position: Position = {
    location: null,
    angles: null,
    is_crouched: null
  };

  // Used by /addnextthrow
  saved_label: string = "";
  waiting_for_throw: boolean = false;

  setFromGrenadeProjectile(projectile: CSGrenadeProjectileBase) {
    this.grenade_type = this.getGrenadeType(projectile);
  }

  saveCurrentPosition() {
    this.position = playerManager.getPlayerZeroPosition();
    this.was_moving = playerManager.playerZeroIsMovingHorizontally();
  };

  // Helper function to extract grenade type flag value needed for annotation command from projectile entity
  // TODO: Try provided API method CSGrenadeProjectileBase.GetGrenadeType()
  private getGrenadeType(grenade_projectile: CSGrenadeProjectileBase): GrenadeType {
    const projectile_classname = grenade_projectile.GetClassName();

    const grenade_type = projectile_classname
      .replace("_projectile", "")
      .replace("grenade", "")
      .replace("bang", "");

    return grenade_type as GrenadeType;
  };

  hasGrenadeBeenCached() {
    if (
      (this.position.location == null) ||
      (this.position.angles == null) ||
      (this.position.is_crouched == null) ||
      (this.grenade_type == null)
    )
      return false;

    else
      return true;
  }
};

export const lineupCache = new LineupCache();