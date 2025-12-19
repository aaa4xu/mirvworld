import { EventLog, MapDataLoaderV1 } from '@mirvworld/runtime';
import type { GameMap } from '../game/src/core/game/GameMap';
import type { GameRecord, GameStartInfo } from '../game/src/core/Schemas';
import { decompressGameRecord, simpleHash } from '../game/src/core/Util';
import type { ErrorUpdate, GameUpdateViewData } from '../game/src/core/game/GameUpdates.ts';
import { DefaultConfig } from '../game/src/core/configuration/DefaultConfig.ts';
import { PseudoRandom } from '../game/src/core/PseudoRandom.ts';
import { prodConfig } from '../game/src/core/configuration/ProdConfig.ts';
import { GameImpl } from '../game/src/core/game/GameImpl.ts';
import { GameRunner } from '../game/src/core/GameRunner.ts';
import { Executor } from '../game/src/core/execution/ExecutionManager.ts';
import { Cell, Nation, PlayerInfo, PlayerType } from '../game/src/core/game/Game.ts';
import type { NationMap } from '../game/src/core/game/TerrainMapLoader.ts';
import { Stats } from './Stats.ts';
import { consolex } from '../game/src/core/Consolex.ts';

export class PlaybackEngine {
  public constructor(private readonly mapLoader: MapDataLoaderV1<GameMap>) {}

  public async process(record: GameRecord) {
    const replay = decompressGameRecord(record);

    const log = new EventLog();
    const stats = new Stats(log);
    const runner = await this.createGameRunner(replay.info, stats, (u) => {});
    log.captureConsolex(consolex);
    log.playbackStarted();
    for (let i = 0; i < replay.turns.length; i++) {
      runner.addTurn(replay.turns[i]!);
      runner.executeNextTick();
    }
    log.playbackStopped();

    return log;
  }

  private async createGameRunner(
    replay: GameStartInfo,
    stats: Stats,
    callBack: (gu: GameUpdateViewData | ErrorUpdate) => void,
  ) {
    const config = new DefaultConfig(prodConfig, replay.config, null, true);
    const random = new PseudoRandom(simpleHash(replay.gameID));

    const terrain = await this.mapLoader.loadTerrainMap(replay.config.gameMap);
    const humans = this.createHumans(replay, random);
    const nations = this.createNations(replay, random, terrain.nationMap as NationMap);

    const game = new GameImpl(humans, nations, terrain.gameMap, terrain.miniGameMap, config, stats);

    const gr = new GameRunner(game, new Executor(game, replay.gameID, 'mirvworld-replay-client'), callBack);
    gr.init();
    return gr;
  }

  private createHumans(replay: GameStartInfo, random: PseudoRandom) {
    return replay.players.map((p) => new PlayerInfo(p.flag, p.username, PlayerType.Human, p.clientID, random.nextID()));
  }

  private createNations(replay: GameStartInfo, random: PseudoRandom, nationMap: NationMap) {
    return replay.config.disableNPCs
      ? []
      : nationMap.nations.map(
          (n) =>
            new Nation(
              new Cell(n.coordinates[0], n.coordinates[1]),
              n.strength,
              new PlayerInfo(n.flag || '', n.name, PlayerType.FakeHuman, null, random.nextID()),
            ),
        );
  }
}
