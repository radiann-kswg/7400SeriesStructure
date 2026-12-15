# 概要の図

リポジトリの読み方と、図の生成の流れを人が読み取るための図です。Claude Design のキャンバス「リポジトリ README 図解」の頁「7400SeriesStructures」で作図し、PNG に書き出しました（`docs/DECISIONS.md` D15）。

- 回路の図ではありません。回路の図は `families/` と `patterns/` の `svg/` にあり、`scripts/gen_sch.py` の図定義から生成します。ここの図は `gen_sch.py` / `export_svg.py` / `verify_logic.py` の対象外です。
- 正本ではありません。内容の正本は下の表の「対応する箇所」です。食い違ったら正本を正とし、図を直します。
- 図を直すときは、キャンバスのアートボードを直してから書き出し直します。この PNG を画像編集で直しません。
- 件数（型番の数、図の数など）は図に入れていません。増えるたびに図が古くなるためです。

| ファイル | アートボード | 内容 | 対応する箇所 |
|---|---|---|---|
| `two_depths.png` | StructLayers | `parts/` が型番から `patterns/`（ゲートレベル）と `families/`（トランジスタレベル）へ案内する。扱わない範囲は 7400SeriesCollection の `usage/` | `README.md` 冒頭と「構成」、`docs/DECISIONS.md` D1 |
| `figure_pipeline.png` | StructPipeline | 図の定義とシンボルから `.kicad_sch` と SVG を生成し、`verify_logic.py` で検証する流れ | `README.md`「図の再生成」、`AGENTS.md`「図（KiCAD）のルール」、`docs/DECISIONS.md` D4・D11 |
| `virtual_ic.png` | StructVirtual | 回路図と型番の等価モデルから仮想 IC のカタログを生成し、同じテストベクトルを JavaScript と .NET で照合する流れ | `README.md`「仮想 IC」、`unity/Documentation~/usage.md`、`docs/DECISIONS.md` D16 |

書き出し: 2026-12-11（3 枚とも基板の見た目に変えて書き出し直しました）。

## 図の約束

- 図は基板の見た目にそろえています（2026-12-11 から）。緑の地が基板、白い字と線がシルク、四隅の金の輪が取付穴です。7400SeriesCollection・7400SeriesProcessor の図と同じ約束です。
- 太い枠の箱は入口や生成元、細い枠の箱は読み物や検証、破線の枠は「ここでは扱わない」範囲です。
- 矢印は「左のものから右のものを作る」「上のものを下が使う」向きです。
- 文字は図の幅 1128 px に対して 12 px 以上です。
- 書体はドット文字の 3 つで、どれも患者長ひっく（hicc）さんの作です。本文がマルミーニャ（x12y12pxMaruMinya、SIL OFL 1.1）、型番・信号名・ファイル名がでんきチップ（x8y12pxDenkiChip、SIL OFL 1.1）、18 px 以上の行にある電気特性の値（電圧・抵抗・時間など）がヘッドアップデイジー（x14y24pxHeadUpDaisy、作者サイトの独自ライセンス）です。でんきチップに無い Ω は、線の太さがそろうようにヘッドアップデイジーを倍の大きさで補います。
- マルミーニャとでんきチップは、作者の GitHub のリポジトリ（`hicchicc/x12y12pxMaruMinya`・`hicchicc/x8y12pxDenkiChip`）をサブモジュールとして `third_party/fonts/` に置いています。取得は `git submodule update --init third_party/fonts/x12y12pxMaruMinya third_party/fonts/x8y12pxDenkiChip` です。ライセンスは各サブモジュールの `OFL.txt` にあります。
- ヘッドアップデイジーは単独のリポジトリが無いので、作者サイト（`hicchicc.github.io/00ff/`）の `x14y24pxHeadUpDaisy.ttf` を `third_party/fonts/` に手で置きます（Git 管理外）。
- ドットをくずさないよう、文字は 12 px の倍数（ヘッドアップデイジーは 24 px）にそろえ、2 倍の解像度で書き出します。
- 基板の見た目への変換は、7400SeriesCollection の `scripts/pcb_style.py` と同じ対応表で行いました。

## 型番の構造図（`parts/`）

`parts/<型番>.md` の冒頭の説明の直後に置く、機能モデルの図です。Claude Design のキャンバス「7400SeriesStructures README 図解」の頁「7400SeriesStructures：型番の構造図」で作図し、PNG に書き出しました（2026-12-15）。上の概要の図と同じく、回路の図でも正本でもありません。

- 記号は機能を表し、チップ内の配置や配線の図ではありません。中央の枠を破線にして、そのことを図の中にも書いています。
- 端子番号と値は、各 md の図の下に書いた資料の頁を目視して確かめたものだけを入れています。
- 幅は 720 px（書き出しは 2 倍の 1440 px）、主な文字は 24 px です。狭い画面で縮めても読めるよう、概要の図（1128 px）より幅を狭くしています。
- 白い線は信号、太い金の線は図の主役のデータの経路、水色の破線は制御です。破線の箱は IC の外に付ける部品です。開放（高インピーダンス）は Z、負論理は丸印と上線で示します。
- 2 品種以上で共有する図は、最初の型番のフォルダに置きます。

| ファイル | アートボード | 載せている md |
|---|---|---|
| `parts/74x234/fifo_in_out.png` | FigFifo234 | `74x234.md`・`74x236.md` |
| `parts/74x409/dram_address.png` | FigDram409 | `74x409.md` |
| `parts/74x414/irq_priority.png` | FigIrq414 | `74x414.md` |
| `parts/74x764/dual_port_dram.png` | FigDual764 | `74x764.md`・`74x765.md` |
| `parts/74x700/drivers_polarity.png` | FigDrv700 | `74x700.md`・`74x730.md`・`74x731.md`・`74x734.md` |
| `parts/74x334/pla_outputs.png` | FigPla334 | `74x334.md`・`74x336.md` |
| `parts/74x306/gtlp_boundary.png` | Fig306Gtlp | `74x306.md` |
| `parts/74x361/bubble_timing.png` | Fig361Bubble | `74x361.md` |
| `parts/74x383/oc_register.png` | Fig383Reg | `74x383.md` |
| `parts/74x658/parity_direction.png` | Fig658Parity | `74x658.md`・`74x659.md`・`74x664.md`・`74x665.md` |
| `parts/74x679/address_compare.png` | Fig679Addr | `74x679.md`・`74x680.md` |
| `parts/74x690/count_register.png` | Fig690CntReg | `74x690.md`・`74x691.md`・`74x692.md`・`74x693.md` |
| `parts/74x274/multiply_4x4.png` | Fig274Mult | `74x274.md` |

## 端子図（`parts/<型番>/pins.png`）

`parts/<型番>.md` の冒頭（説明の段落があればその直後）に置く、DIP（一部 QUIP）の上面から見た端子配置と配線例の図です。端子のデータは 7400SeriesCollection の `docs/design/pinouts.json` から取り、Claude Design のキャンバス「7400SeriesCollection README 図解」の頁「7400SeriesCollection：端子図」の型で全型番を生成しました（2026-12-15）。全型番のアートボードは、分類ごとの頁に分けてキャンバス「7400SeriesCollection 端子図（01〜08）」（https://claude.ai/artifact/9fCbtNF55HPTcULvL1Ygd4）と「7400SeriesCollection 端子図（09〜99）」（https://claude.ai/artifact/BQJXnRdUFKU2R8YiDaxWet）に置いています。同じ PNG を 7400SeriesCollection の使用例の `pinout.png` にも使います。

- 図の下の 1 行に、実型番・外形・資料・PDF の頁・読み取り信頼度を書いています。資料の版や頁は `pinouts.json` の記載に従います。
- 入力は白の矢印、出力は外向きの矢印、入出力は両向き、制御（クロック・許可・選択・クリアなど）は水色の破線、電源と GND は丸止め、NC は破線です。負論理は上線で示します。オープンコレクタ（CMOS ではオープンドレイン）の出力には OC（OD）と書きます。
- 金の線と英字の印は、7400SeriesCollection の使用例の配線で使う端子です。同じ英字の端子どうしをつなぐ指示ではありません。
- 制御端子の色分けは、端子名からの自動判定に、一部の型番だけ手で調整した結果を重ねたものです。端子の機能の正本は各資料です。
- 書体は、配線例・注意書き・電源の行でも、型番・信号名・論理レベル（H・L）・NC をでんきチップ、それ以外の文と単位付きの値をマルミーニャにそろえています。
- 図を直すときは `pinouts.json` かキャンバスの型を直してから生成し直します。PNG を画像編集で直しません。書き出しは 2 倍（幅 2256 px）で、64 色に減色しています。

## 機能モデル図（`parts/<型番>/model.png`）

IC 図鑑（7400SeriesCollection の `js/catalog.generated.mjs`）の照合済み仮想モデルのうち、ゲートとバッファだけでできた組合せ回路の型番 56 件に付けた図です（2026-12-15）。`parts/<型番>.md` の「動作例から読む信号経路」の節の最初の段落の後に置きます（節が無い型番は冒頭の説明の後）。

- 記号は機能を表します。チップ内の配置や配線の図ではありません。仮想モデルの素子をそのまま記号にしたもので、データシートの論理図の写しではありません。
- 左の金枠が入力端子、右の金枠が出力端子の番号です。小さな輪は反転、塗りつぶした点は線の分かれ目、水色の破線は 3 状態出力の許可、OC はオープンコレクタ（CMOS ではオープンドレイン）出力です。
- 図の下と md の説明行に、モデルの元にした実型番・外形・資料・読み取り信頼度を書いています。代替テキストには、出力ごとの論理式を入れています。
- 対象外: 記憶素子を含む型番、素子が 16 個を超える型番、一つの信号が 5 個以上の素子に分かれるデコーダ類（線が込み合って読めないため）、74x139、幅に収まらない 74x82。
- 図を直すときは仮想モデルか生成スクリプトを直してから生成し直します。書き出しは 2 倍（幅 1440 px）で、64 色に減色しています。
