import { Instance, Console, Entities, Entity, BaseModelEntity, Vector } from "cs_script/point_script";
import { saved_spawnpoints } from "@/src/spawns/saved_spawnpoints";
import { CommandError } from "@/src/CommandError";
import { EasyAnnoColorEnum, EasyAnnoColorType } from "@/src/EasyAnnoColor";
import { getReverseVector, vectorToAngles } from "@/src/Coordinates";
import { playerManager } from "@/src/player/PlayerManager";
import { debugUIViewModel } from "../ui/DebugUIViewModel";
import { panoramaUI } from "@/src/ui/PanoramaUI";


type Spawner = {
  button: Entity;
  model: BaseModelEntity;
};

type SpawnerRecord = Record<SpawnId, Spawner>;
type SpawnId = `${"ct" | "t"}_${number}`;

type Spawnpoints = Record<MapName, SpawnpointsForMap>;
type MapName = string;
type SpawnpointsForMap = Record<SpawnId, Vector>;

type SpawnerTriggeredEvent = {
  caller?: Entity | undefined;
};

class SpawnerManager {
  // Spawners are not glowing initially (i.e. in extension_map.vmap, "Glow State" = "OFF")
  spawners_visible = false;
  spawners: SpawnerRecord = {};

  // TODO: add de_cache and de_cbble spawns
  spawnpoints: Spawnpoints = saved_spawnpoints;

  getSpawnerCount() {
    return Object.keys(this.spawners).length;
  }

  toggleSpawnerVisibility() {
    if (this.spawners_visible)
      this.hideAllSpawners();

    else
      this.showAllSpawners();
  }


  hideAllSpawners() {
    if (!this.spawners_visible)
      return;

    for (const spawn_id in this.spawners) {
      const spawner = this.spawners[spawn_id as SpawnId];
      if (!spawner.model.IsValid())
        return Console.Log(`ERROR:${spawn_id}.model NOT VALID`);
      spawner.model.Unglow();
    }

    this.spawners_visible = false;
    panoramaUI.setNotificationMessage("Spawnpoint teleporters hidden");
  }

  showAllSpawners() {
    for (const spawn_id in this.spawners) {
      const spawner = this.spawners[spawn_id as SpawnId];
      const spawner_model = spawner.model;
      const glow_color = this.getGlowColor(spawn_id as SpawnId);
      spawner_model.Glow(glow_color);
    }

    this.spawners_visible = true;

    panoramaUI.setNotificationMessage("Spawnpoint teleporters revealed");
  }

  getGlowColor(spawn_id: SpawnId): EasyAnnoColorType {
    const [team, _] = spawn_id.split("_");

    if (team === "ct")
      return EasyAnnoColorEnum.LIGHT_BLUE;

    else
      return EasyAnnoColorEnum.ORANGE;
  }

  moveEnoughSpawnersToSpawns() {
    this.spawners = this.getEnoughSpawners();
    debugUIViewModel.spawner_count = Object.keys(this.spawners).length;
    Console.Log(`DEBUG:this.spawners.length:${debugUIViewModel.spawner_count}`);

    for (const spawn_id in this.spawners)
      this.moveSpawnerToSpawnpoint(spawn_id as SpawnId);

    this.showAllSpawners();
  }

  getEnoughSpawners() {
    const spawners: SpawnerRecord = {};
    const map = Instance.GetMapName();

    if (!(map in this.spawnpoints)) {
      Console.Log(`No spawnpoints found for ${map}.`);
      return spawners; // No spawnpoints defined for this map in this.spawnpoints
    }

    const spawners_needed = Object.keys(this.spawnpoints[map]);

    for (const spawn_id of spawners_needed) {
      try {
        const spawner = this.getSpawner(spawn_id as SpawnId);
        spawners[spawn_id as SpawnId] = spawner;
      } catch {
        break; // Break early if ran out of spawners
      }
    }

    return spawners;
  }

  getSpawner(spawn_id: SpawnId) {
    const spawner_model = Entities.FindByName(`spawner_model_${spawn_id}`)[0];
    const spawner_button = spawner_model.GetParent();

    if (!spawner_model || !spawner_button)
      throw new CommandError("Ran out of spawners.");

    const spawner: Spawner = {
      button: spawner_button,
      model: spawner_model as BaseModelEntity
    };

    return spawner;
  }

  moveSpawnerToSpawnpoint(spawn_id: SpawnId) {
    const spawner = this.spawners[spawn_id];
    const spawnpoint = this.getSpawnpoint(spawn_id);

    if (spawnpoint == null)
      return Console.Log(`No spawnpoint defined for ${spawn_id}`);

    Console.Log(`DEBUG:Teleporting spawner ${spawn_id} to ${spawnpoint.x} ${spawnpoint.y} ${spawnpoint.z}`);
    if (!spawner.button.IsValid())
      return Console.Log(`ERROR:${spawn_id}.button NOT VALID`);
    if (!spawner.model.IsValid())
      return Console.Log(`ERROR:${spawn_id}.model NOT VALID`);
    // Note: spawner_button is parent of spawner_model, so teleporting the button also teleports the model
    spawner.button.Teleport({
      position: spawnpoint,
      velocity: { x: 0, y: 0, z: 0 },
    });

    // Rotate spawner model to face (0,0)
    const angles_to_world_center = this.getAnglesFromPointToWorldCenter(spawnpoint);
    spawner.model.Teleport({
      angles: angles_to_world_center,
    });
  }

  getSpawnpoint(spawn_id: SpawnId) {
    const map = Instance.GetMapName();
    return this.spawnpoints[map][spawn_id];
  }

  getAnglesFromPointToWorldCenter({ x, y, z }: Vector) {
    const vector_to_world_center = getReverseVector({ x, y, z });

    // Angles to (0, 0, 0)
    const angles_to_world_center = vectorToAngles(vector_to_world_center);

    // Remove pitch component to prevent Michael Jackson lean
    angles_to_world_center.pitch = 0;

    return angles_to_world_center;
  }

  handleSpawnerTriggered({ caller }: SpawnerTriggeredEvent) {
    if (!caller)
      throw new CommandError("spawner_triggered, caller is undefined");

    Console.Log(`DEBUG:Triggered ${caller.GetEntityName()}`);

    if (!this.spawners_visible)
      return Console.Log(`DEBUG:this.spawners_visible=false, ignoring trigger`);

    const spawn_id = this.getSpawnIdFromButtonEntity(caller);
    const spawnpoint = this.getSpawnpoint(spawn_id as SpawnId);

    playerManager.setLocation(spawnpoint);
    playerManager.freezeAllPawnsForTicks(64);
  }

  getSpawnIdFromButtonEntity(button_entity: Entity) {
    return button_entity.GetEntityName().replace("spawner_button_", "");
  }
}

export const spawnerManager = new SpawnerManager();
