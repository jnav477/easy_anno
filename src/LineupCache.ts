export class LineupCache {
  grenade_type = null;
  was_moving = null;
  position = {
    location: null,
    angles: null,
  };

  // Used by /addnextthrow and /addnextshot
  saved_label = null;
  waiting_for_throw = false;
  waiting_for_gunshot = false;

  constructor(context) {
    this.context = context;
  }

  setFromGrenadeProjectile(projectile) {
    this.grenade_type = this.getGrenadeType(projectile);
  }

  setPosition() {
    this.position = this.context.playerPawnManager.getPlayerZeroPosition();
    this.was_moving = this.context.playerPawnManager.playerZeroIsMovingHorizontally();
  };

  isEmpty() {
    return (!this.grenade_type) || (!this.position.location) || (!this.position.angles);
  }

  // Helper function to extract grenade type flag value needed for annotations from projectile entity
  getGrenadeType(grenade_projectile) {
    const projectile_classname = grenade_projectile.GetClassName();

    const grenadeType = projectile_classname
      .replace("_projectile", "")
      .replace("grenade", "")
      .replace("bang", "");

    return grenadeType;
  };
};