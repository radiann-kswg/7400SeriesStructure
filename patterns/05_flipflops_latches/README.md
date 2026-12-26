# 05 ラッチとフリップフロップ — 構造の型

ゲートだけで「状態を覚える」回路をどう組むか。SR ラッチ → D ラッチ → エッジトリガ D-FF の順に、ひとつ前の回路を部品として次を組み立てる。ここに出てくる回路は教科書的な一般論で、特定の型番の内部回路そのものではない（型番との対応は末尾）。

## 1. ~S~R ラッチ（NAND 2 個）

![SR latch (NAND)](svg/sr_latch_nand.svg)

2 個の NAND を たすき掛け にしたもの。どちらの入力も H のとき、出力は直前の状態を保持する（正帰還で自分自身を支えている）。~S を L にすると Q = H、~R を L にすると Q = L。両方 L は「禁止入力」で、Q と ~Q が同時に H になり、同時に H へ戻すとどちらが勝つか決まらない。

74 シリーズでは 74x279（Quad ~S~R latch）がこれをそのまま 4 回路入れたもの。スイッチのチャタリング除去でよく使う形。

## 2. ゲート付き D ラッチ

![Gated D latch](svg/d_latch.svg)

SR ラッチ（G3 / G4）の前に、D と EN から ~S と ~R を作る 2 個の NAND（G1 / G2）とインバータ（U1）を置いたもの。

- EN = H のとき: D = H なら ~S = L（セット）、D = L なら ~R = L（リセット）。Q は D に 追従 する（透過、transparent）。
- EN = L のとき: ~S = ~R = H で保持。禁止入力は構造的に起こらない。

74x75（4-bit bistable latch）、74x373（8-bit transparent latch）の各ビットがこの形。EN が H の間は入力の変化が素通りするので、「EN を下げた瞬間の D」が記憶される。

## 3. エッジトリガ D フリップフロップ（6 NAND）

![Edge-triggered D flip-flop](svg/d_flipflop_edge.svg)

ラッチが「レベル」で動くのに対し、クロックの 立ち上がり の一瞬だけ D を取り込みたい。古典的な解は 6 個の NAND:

- G5 / G6: 出力側の ~S~R ラッチ（図 1 と同じ）。
- G1 〜 G4: CLK の立ち上がりで ~S（n2）か ~R（n3）のどちらか一方だけを短時間 L にするパルス生成回路。CLK = L の間は n2 = n3 = H で出力は保持され、そのあいだに G1 / G4 が D を先読みして準備しておく。CLK が H に上がった瞬間に準備済みの側が L になり、以後 CLK が H の間に D が変わっても G1 / G4 がロックされて影響しない。
- G3 が 3 入力なのは、n2 と n4 の両方で止めるため。n4 を省くと、D = H の立ち上がりで G3 が G2 より先に動いたときに ~R が L になり、誤って L を取り込む。

D を取り込むのは立ち上がりの瞬間だけなので、セットアップ時間（CLK の前に D を確定させておく時間）とホールド時間（CLK の後も D を保つ時間）という概念がここから生まれる。

## 4. ~PRE / ~CLR 付き（74x74 の形）

![D flip-flop with preset and clear](svg/d_flipflop_preset_clear.svg)

6 NAND に、クロックに関係なく Q を決める ~PRE（L で Q = H）と ~CLR（L で Q = L）を足したもの。出力側の G5 / G6 だけでなく前段の G1 / G2 / G4 にも入れる。前段を止めておかないと、CLK の状態によっては ~S / ~R のパルスが残って出力とぶつかり、戻したときの状態も決まらない。両方 L の間は Q と ~Q がともに H。

ゲートの数と接続は TI SN7474 / SN74LS74A / SN74S74 の論理図と一致する（Standard TTL Logic Data Book 1988 印刷 p.2-235、[PDF p.298](https://bitsavers.trailing-edge.com/components/ti/_dataBooks/1988_TI_Standard_TTL_Logic_Data_Book.pdf#page=298)。参照日 2026-12-26、読み取り信頼度 95%）。74HC74 などの CMOS 品はトランスミッションゲートで組むので、この形ではない。

## 5. 立ち下がり形

![Falling-edge D flip-flop](svg/d_flipflop_falling_edge.svg)

前の図の CLK の前に反転（U1）を置くと、CLK の立ち下がりで D を取り込む。74x174 などを立ち下がりで使いたいときに外付けのインバータを足すのと同じ考え方。

これは説明用の合成で、立ち下がり形の製品の回路ではない。例えば SN74LS112A の論理図は AND-NOR のラッチと NAND 2 個で、ゲートの遅延を使って立ち下がりを捉える JK 型（同書 印刷 p.2-336、[PDF p.399](https://bitsavers.trailing-edge.com/components/ti/_dataBooks/1988_TI_Standard_TTL_Logic_Data_Book.pdf#page=399)。参照日 2026-12-26）。

同じ「エッジで動く」FF でも、74x73 / 74x76 などの JK 型や、2 段のラッチを直列にしたマスター・スレーブ型（74x107 系の古い実装）は構造が異なる。これらは別の図として追加予定。

## 型番との対応（Collection のチートシートへ）

| 構造 | 型番の例 | Collection |
|---|---|---|
| ~S~R ラッチ | 74x279 | `usage/05_flipflops_latches/74x279/` |
| ゲート付き D ラッチ | 74x75, 74x373, 74x573 | `usage/05_flipflops_latches/74x75/` ほか |
| エッジトリガ D-FF | 74x174, 74x175, 74x374 | `usage/05_flipflops_latches/74x174/` ほか |
| ~PRE / ~CLR 付き D-FF | 74x74 | `usage/05_flipflops_latches/74x74/` |
| 立ち下がりで動く FF | 74x112（JK 型。内部は図 5 と異なる） | `usage/05_flipflops_latches/74x112/` |

ピン配置・定格・真理値表は Collection 側で一次資料照合済みのものを参照すること。本ページはそれらの「中身の組み方」だけを扱う。
