import { Instance, Console, Entities, Entity, BaseModelEntity, Vector } from "cs_script/point_script";
import { CommandError } from "./CommandError";
import { EasyAnnoColorEnum, EasyAnnoColorType } from "./EasyAnnoColor";
import { CoordinateManager } from "./CoordinateManager";
import { ZERO_VELOCITY_VECTOR } from "./ZERO_VELOCITY_VECTOR";
import { UIViewModel } from "./UIManager";
import { PlayerPawnManager } from "./PlayerPawnManager";

type Spawner = {
  button: Entity;
  model: BaseModelEntity;
};

type SpawnerRecord = Record<SpawnId, Spawner>;
type SpawnId = `${"ct" | "t"}_${number}`;

type Spawnpoints = Record<MapName, SpawnpointsForMap>;
type MapName = string;
type SpawnpointsForMap = Record<SpawnId, Vector>;

export class SpawnerManager {
  uiViewModel: UIViewModel;
  playerPawnManager: PlayerPawnManager;
  // Spawners are not glowing initially (i.e. in extension_map.vmap, "Glow State" = "OFF")
  spawners_visible = false;
  spawners: SpawnerRecord = {};

  // TODO: add de_cache and de_cbble spawns
  spawnpoints: Spawnpoints = {
    test_map: {
      ct_1: { x: -34.819397, y: -418.104858, z: 64.031250 },
      ct_2: { x: -134.819397, y: -418.104858, z: 64.031250 },
      t_1: { x: 246.540939, y: -470.340454, z: 64.031250 },
      t_2: { x: 146.540939, y: -470.340454, z: 64.031250 },
    },

    de_nuke: {
      t_1: { x: -1878.00, y: -980.00, z: -409.96 },
      t_2: { x: -1808.00, y: -1025.00, z: -409.96 },
      t_3: { x: -1874.00, y: -1076.00, z: -409.96 },
      t_4: { x: -1947.01, y: -965.10, z: -409.96 },
      t_5: { x: -1947.01, y: -1102.10, z: -409.96 },
      t_6: { x: -1832.00, y: -1160.00, z: -409.96 },
      t_7: { x: -1929.00, y: -1025.00, z: -409.96 },
      t_8: { x: -1808.00, y: -1089.00, z: -409.96 },

      ct_1: { x: 2512.00, y: -504.00, z: -343.40 },
      ct_2: { x: 2504.00, y: -344.00, z: -345.96 },
      ct_3: { x: 2584.00, y: -504.00, z: -345.96 },
      ct_4: { x: 2585.00, y: -344.00, z: -345.96 },
      ct_5: { x: 2552.00, y: -424.00, z: -345.96 },
    },

    de_dust2: {
      ct_1: { x: 351.392120, y: 2352.942383, z: -120.474915 },
      ct_2: { x: 334.368744, y: 2433.733643, z: -120.362549 },
      ct_3: { x: 258.159393, y: 2480.553711, z: -121.076660 },
      ct_4: { x: 182.249908, y: 2439.011719, z: -120.968750 },
      ct_5: { x: 160.122742, y: 2369.676270, z: -119.918701 },

      t_1: { x: -332.000000, y: -754.000000, z: 78.877106 },
      t_2: { x: -367.000000, y: -808.000000, z: 83.744965 },
      t_3: { x: -428.000000, y: -843.000000, z: 95.245865 },
      t_4: { x: -493.000000, y: -808.000000, z: 108.600000 },
      t_5: { x: -533.000000, y: -754.000000, z: 113.848976 },
      t_6: { x: -657.271362, y: -755.879639, z: 116.708206 },
      t_7: { x: -696.844604, y: -806.623718, z: 116.708206 },
      t_8: { x: -760.662964, y: -836.174011, z: 117.071777 },
      t_9: { x: -822.365173, y: -795.642090, z: 117.264000 },
      t_10: { x: -857.506531, y: -738.361328, z: 122.089119 },
      t_11: { x: -980.764830, y: -754.000000, z: 120.181259 },
      t_12: { x: -1015.000000, y: -808.000000, z: 116.082619 },
      t_13: { x: -1076.000000, y: -843.000000, z: 116.789467 },
      t_14: { x: -1141.000000, y: -808.000000, z: 116.685989 },
      t_15: { x: -1181.000000, y: -754.000000, z: 120.181252 },
    },

    de_ancient: {
      t_1: { x: -584.00, y: -2288.00, z: -156.79 },
      t_2: { x: -456.00, y: -2288.00, z: -157.25 },
      t_3: { x: -328.00, y: -2288.00, z: -157.25 },
      t_4: { x: -520.00, y: -2224.00, z: -157.25 },
      t_5: { x: -392.00, y: -2224.00, z: -157.25 },

      ct_1: { x: -256.00, y: 1728.00, z: 30.94 },
      ct_2: { x: -192.00, y: 1696.00, z: 30.76 },
      ct_3: { x: -448.00, y: 1728.00, z: 35.33 },
      ct_4: { x: -352.00, y: 1728.00, z: 33.64 },
      ct_5: { x: -512.00, y: 1696.00, z: 30.75 },
    },

    de_anubis: {
      t_1: { x: -384.00, y: -1552.00, z: -6.03 },
      t_2: { x: -328.00, y: -1528.00, z: -6.03 },
      t_3: { x: -234.00, y: -1503.07, z: -6.03 },
      t_4: { x: -154.00, y: -1503.07, z: -6.03 },
      t_5: { x: -304.00, y: -1608.00, z: -6.03 },
      t_6: { x: -240.00, y: -1696.00, z: 8.03 },
      t_7: { x: -264.00, y: -1560.00, z: -6.03 },
      t_8: { x: -416.00, y: -1608.00, z: 1.56 },
      t_9: { x: -144.00, y: -1568.00, z: -6.03 },
      t_10: { x: -128.00, y: -1632.00, z: -3.10 },
      t_11: { x: -416.00, y: -1696.00, z: 8.03 },

      ct_1: { x: -608.00, y: 2120.00, z: 22.04 },
      ct_2: { x: -400.00, y: 2192.00, z: 24.35 },
      ct_3: { x: -476.00, y: 2216.00, z: 30.28 },
      ct_4: { x: -560.00, y: 2192.00, z: 24.34 },
      ct_5: { x: -360.00, y: 2120.00, z: 22.05 },
    },

    de_inferno: {
      t_1: { x: -1520.06, y: 430.89, z: -58.03 },
      t_2: { x: -1586.52, y: 440.79, z: -58.03 },
      t_3: { x: -1657.23, y: 419.58, z: -58.03 },
      t_4: { x: -1675.61, y: 351.69, z: -58.03 },
      t_5: { x: -1662.18, y: 288.76, z: -58.03 },

      ct_1: { x: 2493.00, y: 2090.00, z: 138.36 },
      ct_2: { x: 2292.06, y: 2027.69, z: 141.45 },
      ct_3: { x: 2397.00, y: 2079.00, z: 138.61 },
      ct_4: { x: 2456.83, y: 2153.16, z: 138.05 },
      ct_5: { x: 2353.00, y: 1977.00, z: 141.07 },
      ct_6: { x: 2472.34, y: 2005.96, z: 139.86 },
    },

    de_mirage: {
      t_1: { x: 1216.00, y: -115.00, z: -160.95 },
      t_2: { x: 1216.00, y: -211.00, z: -158.60 },
      t_3: { x: 1136.00, y: 32.00, z: -158.78 },
      t_4: { x: 1136.00, y: -64.00, z: -158.69 },
      t_5: { x: 1136.00, y: -256.00, z: -158.83 },
      t_6: { x: 1296.00, y: 32.00, z: -161.96 },
      t_7: { x: 1216.00, y: -307.04, z: -158.81 },
      t_8: { x: 1136.00, y: -160.00, z: -158.66 },
      t_9: { x: 1296.00, y: -352.00, z: -161.96 },
      t_10: { x: 1216.00, y: -16.00, z: -160.95 },

      ct_1: { x: -1776.00, y: -1976.00, z: -260.06 },
      ct_2: { x: -1656.00, y: -1976.00, z: -261.90 },
      ct_3: { x: -1720.00, y: -1896.00, z: -262.12 },
      ct_4: { x: -1656.00, y: -1800.00, z: -261.80 },
      ct_5: { x: -1776.00, y: -1800.00, z: -260.18 },
    },

    de_overpass: {
      t_1: { x: -1448.00, y: -3076.00, z: 267.44 },
      t_2: { x: -1363.00, y: -3122.00, z: 262.90 },
      t_3: { x: -1422.38, y: -3129.72, z: 270.70 },
      t_4: { x: -1395.00, y: -3190.00, z: 274.52 },
      t_5: { x: -1391.00, y: -3262.00, z: 282.41 },
      t_6: { x: -1510.39, y: -3053.88, z: 286.30 },
      t_7: { x: -1453.00, y: -3335.00, z: 298.10 },
      t_8: { x: -1387.00, y: -3342.00, z: 291.24 },
      t_9: { x: -1620.00, y: -3176.00, z: 310.03 },
      t_10: { x: -1459.00, y: -3262.00, z: 290.32 },
      t_11: { x: -1499.00, y: -3126.00, z: 279.18 },

      ct_1: { x: -2343.00, y: 797.00, z: 482.03 },
      ct_2: { x: -2275.00, y: 842.00, z: 482.03 },
      ct_3: { x: -2273.00, y: 770.00, z: 482.03 },
      ct_4: { x: -2190.00, y: 817.00, z: 482.04 },
      ct_5: { x: -2199.00, y: 740.00, z: 482.03 },
    },

    de_vertigo: {
      t_1: { x: -1332.03, y: -1453.23, z: 11488.03 },
      t_2: { x: -1293.39, y: -1328.16, z: 11488.03 },
      t_3: { x: -1405.82, y: -1455.42, z: 11488.03 },
      t_4: { x: -1467.46, y: -1428.66, z: 11488.03 },
      t_5: { x: -1296.70, y: -1392.42, z: 11488.03 },

      ct_1: { x: -1085.99, y: 813.93, z: 11782.03 },
      ct_2: { x: -1031.31, y: 861.96, z: 11782.03 },
      ct_3: { x: -944.85, y: 858.47, z: 11782.03 },
      ct_4: { x: -903.64, y: 779.09, z: 11782.03 },
      ct_5: { x: -930.66, y: 701.07, z: 11782.03 },
    },

    de_train: {
      t_1: { x: -2000.000000, y: 1434.233154, z: -171.968750 },
      t_2: { x: -2033.000000, y: 1362.233154, z: -171.968750 },
      t_3: { x: -1916.000000, y: 1456.233154, z: -171.968750 },
      t_4: { x: -1925.000000, y: 1394.000000, z: -171.968750 },
      t_5: { x: -1955.000000, y: 1326.000000, z: -171.968750 },
      t_6: { x: -1850.000000, y: 1256.000000, z: -171.968750 },

      ct_1: { x: 1378.000000, y: -1244.000000, z: -327.733521 },
      ct_2: { x: 1462.000000, y: -1226.000000, z: -327.945557 },
      ct_3: { x: 1552.000000, y: -1232.000000, z: -327.759521 },
      ct_4: { x: 1456.000000, y: -1328.000000, z: -327.968750 },
      ct_5: { x: 1542.000000, y: -1336.000000, z: -327.917725 },
      ct_6: { x: 1342.000000, y: -1431.000000, z: -327.246643 },
      ct_7: { x: 1496.000000, y: -1424.000000, z: -327.740234 },
      ct_8: { x: 1600.000000, y: -1440.000000, z: -327.963867 },
    },
  };

  constructor(uiViewModel: UIViewModel, playerPawnManager: PlayerPawnManager) {
    this.uiViewModel = uiViewModel;
    this.playerPawnManager = playerPawnManager;
  }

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
    this.uiViewModel.notification_message = "Spawnpoint teleporters hidden";
  }

  showAllSpawners() {
    for (const spawn_id in this.spawners) {
      const spawner = this.spawners[spawn_id as SpawnId];
      const spawner_model = spawner.model;
      const glow_color = this.getGlowColor(spawn_id as SpawnId);
      spawner_model.Glow(glow_color);
    }

    this.spawners_visible = true;

    this.uiViewModel.notification_message = "Spawnpoint teleporters revealed";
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
    this.uiViewModel.spawner_count = Object.keys(this.spawners).length;
    Console.Log(`DEBUG:this.spawners.length:${this.uiViewModel.spawner_count}`);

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
      velocity: ZERO_VELOCITY_VECTOR,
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
    const vector_to_world_center = CoordinateManager.getReverseVector({ x, y, z });

    // Angles to (0, 0, 0)
    const angles_to_world_center = CoordinateManager.vectorToAngles(vector_to_world_center);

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

    this.playerPawnManager.setLocation(spawnpoint);
    this.playerPawnManager.freezeAllPawnsForTicks(64);
  }

  getSpawnIdFromButtonEntity(button_entity: Entity) {
    return button_entity.GetEntityName().replace("spawner_button_", "");
  }
}

export type SpawnerTriggeredEvent = {
  caller?: Entity | undefined;
};