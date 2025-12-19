import type { GameRecord, GameStartInfo } from '../game/src/core/Schemas';
import { decompressGameRecord, simpleHash } from '../game/src/core/Util.ts';
import type { ErrorUpdate, GameUpdateViewData } from '../game/src/core/game/GameUpdates.ts';
import { DefaultConfig } from '../game/src/core/configuration/DefaultConfig.ts';
import { prodConfig } from '../game/src/core/configuration/ProdConfig.ts';
import { PseudoRandom } from '../game/src/core/PseudoRandom.ts';
import { loadTerrainMap, type MapManifest, type TerrainMapData } from '../game/src/core/game/TerrainMapLoader.ts';
import { GameImpl } from '../game/src/core/game/GameImpl.ts';
import { GameRunner } from '../game/src/core/GameRunner.ts';
import { Executor } from '../game/src/core/execution/ExecutionManager.ts';
import { Cell, Nation, PlayerInfo, PlayerType } from '../game/src/core/game/Game.ts';
import { EventLog, type MapDataLoaderV20 } from '@mirvworld/runtime';
import { Stats } from './Stats.ts';

export class PlaybackEngine {
  public constructor(private readonly mapLoader: MapDataLoaderV20<MapManifest>) {}

  public async process(record: GameRecord) {
    const replay = decompressGameRecord(record);

    const log = new EventLog();
    const stats = new Stats(log);
    const runner = await this.createGameRunner(replay.info, stats, (e) => {});

    log.playbackStarted();
    for (let i = 0; i < replay.turns.length; i++) {
      runner.addTurn(replay.turns[i]!);
      runner.executeNextTick();
    }
    log.playbackStopped();

    return log;
  }

  private async createGameRunner(
    gameConfig: GameStartInfo,
    stats: Stats,
    callBack: (gu: GameUpdateViewData | ErrorUpdate) => void,
  ) {
    const config = new DefaultConfig(prodConfig, gameConfig.config, null, true);
    const random = new PseudoRandom(simpleHash(gameConfig.gameID));

    const terrain = await loadTerrainMap(gameConfig.config.gameMap, gameConfig.config.gameMapSize, this.mapLoader);
    const humans = this.createHumans(gameConfig, random);
    const nations = this.createNations(gameConfig, random, terrain);

    const game = new GameImpl(humans, nations, terrain.gameMap, terrain.miniGameMap, config, stats);

    const gr = new GameRunner(game, new Executor(game, gameConfig.gameID, 'mirvworld-replay-client'), callBack);
    gr.init();

    return gr;
  }

  private createHumans(gameStart: GameStartInfo, random: PseudoRandom) {
    return gameStart.players.map((p: any) => {
      return new PlayerInfo(p.username, PlayerType.Human, p.clientID, random.nextID());
    });
  }

  private createNations(gameStart: GameStartInfo, random: PseudoRandom, map: TerrainMapData) {
    return gameStart.config.disableNPCs
      ? []
      : map.nations.map(
          (n) =>
            new Nation(
              new Cell(n.coordinates[0], n.coordinates[1]),
              new PlayerInfo(n.name, PlayerType.FakeHuman, null, random.nextID(), n.strength),
            ),
        );
  }
}
