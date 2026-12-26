# families — ロジックファミリ別の物理構造

| ディレクトリ | ファミリ | 状態 |
|---|---|---|
| [`ttl_std/`](ttl_std/README.md) | 標準 TTL（74） | NAND、[NOR](ttl_std/svg/nor_gate.svg)、[反転](ttl_std/svg/inverter.svg)、トーテムポール / オープンコレクタ / 3 ステート出力、シュミットトリガ（'14） |
| [`cmos_hc/`](cmos_hc/README.md) | 74HC | NAND（一般形と [3 段](cmos_hc/svg/nand_gate_buffered.svg)）、[NOR](cmos_hc/svg/nor_gate.svg)、入力保護、バッファ付き反転、トランスミッションゲート、[オープンドレイン](cmos_hc/svg/output_open_drain.svg)、[3 ステート](cmos_hc/svg/output_three_state.svg) |
| [`cmos_hcu/`](cmos_hcu/README.md) | 74HCU | アンバッファインバータ（74HCU04） |
| [`cmos_hct/`](cmos_hct/README.md) | 74HCT | 入力段の寸法としきい値（74HC との比較） |
| [`ttl_s/`](ttl_s/README.md) | 74S | NAND 全体図、3 ファミリの比較表 |
| [`ttl_ls/`](ttl_ls/README.md) | 74LS | NAND、[NOR](ttl_ls/svg/nor_gate.svg)、[反転](ttl_ls/svg/inverter.svg)、PNP 入力、シュミットトリガ（'LS14） |
| [`ttl_h/`](ttl_h/README.md) | 74H | NAND 全体図、標準 TTL / 74S との比較 |
| [`ttl_als/`](ttl_als/README.md) | 74ALS / 74AS | 74ALS00 の NAND 全体図、74AS は文章のみ |
| `ttl_f/` | 74F | 予定 |
| `cmos_ahc/` `cmos_act/` | CMOS 派生 | 予定 |
| `bicmos_abt/` | BiCMOS | 予定 |
| `cmos_ac/` `cmos_lv/` `cmos_lvc/` … | 手持ちの無い主要ファミリ | 予定（文献のみ） |

各ディレクトリは `README.md`（解説と出典）、`*.kicad_sch`（図の正本）、`svg/`（書き出し）で構成する。

## 内部を表示するときの読み方（R48）

[演算子 18 種と参照できる図](../docs/R48.md) に、型番の等価モデルと教材の内訳、入力数、代表回路まで辿る条件、状態が一致しない例をまとめた。

- 同じ演算子でも、ファミリ、入力数、入力特性、出力形式が異なる。例えば 13 入力の `74x133` に 2 入力 NAND の図をそのまま割り当てることはできない。
- [74HCT](cmos_hct/README.md) の比較図から参照するのは 74HC04 の反転回路。[74HCU](cmos_hcu/README.md) は入力保護を含む 1 段の反転回路。[74AS](ttl_als/README.md) は 74ALS と同じページに説明がある。いずれも各自の NAND 全体図を示すものではない。
- 出力段や入力保護だけの図、一般的な合成例、特定型番の資料を区別する。代表回路ではゲート層の信号だけを重ね、素子の電圧・電流や遅延は推定しない。
