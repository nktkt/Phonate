# Xvocal

ブラウザで動く、物理モデリングの音声シンセサイザーです。すべての音は、シミュレーションした
気道（肺、声帯または鳴管、分岐する声道、唇、鼻）から生まれます。サンプルは使いません。

[CHIMERA](https://github.com/jamesondh/chimera-vocal-synth)（Jameson Hodge 作、MIT ライセンス）の
コードを出発点に、画面のデザインを作り直し、日本語表示に対応させたものです。音声エンジン
（Rust、ブラウザでは WebAssembly を AudioWorklet で実行）は CHIMERA のまま変更していません。

*Xvocal is a physically modelled voice synthesizer in the browser: CHIMERA's engine under a new
light, mail-client-style interface, in Japanese and English.*

## CHIMERA との違い

- **画面**: 黒地のベクター表示から、ライトテーマのダッシュボードに変えました。左のサイドバーに
  モード・声のタイプ・エンジン負荷・そのモードのメイン操作、上部バーに検索・音量・表示言語、
  本体は白いカードの並びです。図（頭部の断面、スペクトルなど）も白地に描き直しています。
- **日本語対応**: 画面の文字列は日本語と英語を切り替えられます（既定は日本語。ブラウザの言語が
  英語なら英語）。`?lang=ja` / `?lang=en` でも指定できます。
- **検索**: `/` キーで検索欄に移動し、モード・メロディー・ビート・動物・声のタイプ・表示項目を
  名前で探せます（日本語でも英語でも）。
- **含めていないもの**: CHIMERA のプラグイン配布ページ、インストーラー、リリース用の
  ワークフロー。プラグイン（CLAP / VST3 / AU）のソースは `crates/chimera-plugin/` に残っていますが、
  新しい画面でのビルドと動作は確認していません。

取り込み元は CHIMERA のコミット `bd269c5` です。

## できること

- **演奏**: 頭部の断面図で舌・唇・あごをドラッグして声を変えます。母音マップ、つまみ、
  パソコンのキーボード、Web MIDI に対応。
- **話す**: 英語・トルコ語・フィンランド語のテキスト、または IPA を、調音の動きと韻律に変えて
  話します。調音スコアと子音表を表示します。
- **歌う**: 歌詞を入力すると、選んだメロディーに合わせて歌います。鍵盤では 1 音節ずつ歌えます。
  歌詞は英語・トルコ語・フィンランド語・韓国語（ハングル）・日本語（かな、1 モーラ 1 音）・
  ロシア語に対応。**動画を録画**で縦長のクリップにできます。
- **ビートボックス**: パッドとステップシーケンサー。ドラムはすべて調音の動きで鳴らします。
- **動物の声**: 鳴禽（2 声の鳴管）、アザラシ、アリゲーター、ゾウ。
- **デュエット**（`?show=<id>`）: 2 つの 3D の頭部が、あらかじめレンダリングした歌を再生します。

男性・女性・子どもの体格は連続的にブレンドできます。画面の動きはすべて、エンジンの実際の
状態（気道内の圧力、気流、声帯、スペクトル、フォルマント）から描いています。

### 日本語について

- 画面の表示は日本語にできますが、**「話す」に日本語の読み上げはありません**（英語・トルコ語・
  フィンランド語・IPA のみ）。
- **歌詞の日本語は、ひらがな・カタカナで**入力してください。漢字は中国語として読まれます。
- 日本語表示では、「歌う」は「さくら さくら」（かなの歌詞）から始まります。
- 訳語は [src/ui/locales/ja.ts](src/ui/locales/ja.ts) にまとまっています。

## 動かす

Rust（`wasm32-unknown-unknown` ターゲット付き）と Bun が必要です。

```sh
bun install
bun run dev        # wasm をビルドしてから、Vite を 127.0.0.1:5317 で起動
```

AudioWorklet はセキュアコンテキストでしか動かないので、localhost か HTTPS で開いてください。

macOS で `cc` が「You have not agreed to the Xcode license agreements」で失敗する場合は、
`sudo xcodebuild -license` で同意するか、Command Line Tools を使うよう指定します。

```sh
DEVELOPER_DIR=/Library/Developer/CommandLineTools bun run dev
```

### 確認

```sh
bun run test         # wasm のビルド、cargo test --workspace、bun test tests
bun run typecheck
bun run lint:layout  # 各画面サイズでのレイアウト検査（ヘッドレス Chromium）
bun run build && bun run preview   # 別の端末で: bun tools/e2e.ts
```

ブラウザを使う 2 つのツールは Playwright の Chromium を使います
（`bunx playwright-core install chromium`）。手元の Chrome で動かすなら `PW_CHANNEL=chrome` を
付けます。どちらも英語表示で検査します。

オフラインのレンダリングと計測（CHIMERA の CLI のまま）:

```sh
cargo run --release -p chimera-cli -- render speech|text|song|notes|beatbox|creature|vowels …
cargo run --release -p chimera-cli -- diagnose
bun tools/spectrogram.ts in.wav out.png
```

## ビジョンとスコープ

機能を足すかどうかは、ここに照らして決めます（[AGENTS.md](AGENTS.md)、
[CONTRIBUTING.md](CONTRIBUTING.md)）。CHIMERA のものを引き継ぎ、画面と表示言語の項目だけを
変えています。

1. **楽器はひとつ**: 物理モデルの声（肺、声帯、のど、口）。サンプルも、ニューラル音声も使いません。
2. **Web アプリが主役**: LLM の助けなしに、誰でも歌を作れること。プラグインは二次的です。
3. **できるかぎり本物らしく**: シミュレーションが本物の声にどこまで近づけるかを追います。
4. **言語は、共通のフロントエンド設計を通して入れる**: その場かぎりの対応はしません。母語話者の
   確認が必要で、英語の音を変えてはいけません（[docs/language-front-ends.md](docs/language-front-ends.md)）。
5. **画面は、ライトテーマのダッシュボード**: サイドバー、上部バー、カード。その中での見た目は
   これからも変わります。
6. **表示言語は日本語と英語**: 画面の文字列はすべて翻訳表を通します。
7. **著作物を git に入れない**。MIT。決定的で、リアルタイム処理に安全なエンジン。
8. **3D の頭部は体に載せられる**（[docs/rig.md](docs/rig.md)）: 小さなライブラリであって、
   アニメーションソフトではありません。
9. **いまはやらない**: DAW やシーケンサー、複数の声による対話。

## ドキュメント

`docs/` は CHIMERA から引き継いだもので、英語です。

- [docs/architecture.md](docs/architecture.md): 音響モデル（FDTD の気道、音源、解剖、調音の動き）と、
  その[参考文献とクレジット](docs/architecture.md#references-and-credits)。
- [docs/rust-engine.md](docs/rust-engine.md): エンジンのリアルタイム性と決定性の約束、ブラウザとの境界。
- [docs/language-front-ends.md](docs/language-front-ends.md): 言語の入れ方。
  [ロシア語](docs/russian.md)、[トルコ語](docs/turkish.md)、[フィンランド語](docs/finnish.md)。
- [docs/csd-comparison.md](docs/csd-comparison.md)、[docs/speech-comparison.md](docs/speech-comparison.md):
  実際の歌声・話し声との比較。[docs/hill-climb/](docs/hill-climb/): 声の調整の手順と記録。
- [docs/rig.md](docs/rig.md): 3D の頭部を載せる体。[docs/plugin.md](docs/plugin.md): プラグイン。
- [docs/ui-redesign.md](docs/ui-redesign.md) と [docs/mockups/](docs/mockups/): CHIMERA の
  ベクター表示の設計。Xvocal の画面はこれとは別物で、経緯として残しています。

コントリビュート: [CONTRIBUTING.md](CONTRIBUTING.md)。エージェント向け: [AGENTS.md](AGENTS.md)。

## ライセンス

[MIT](LICENSE)。元の著作権表示（Copyright (c) 2026 Jameson Hodge）はそのまま残しています。

同梱している第三者のファイルは、それぞれのライセンスに従います: CMU Pronouncing Dictionary
（[public/data/CMUDICT-LICENSE.txt](public/data/CMUDICT-LICENSE.txt)）、中国語の読みの辞書
（[public/data/MANDARIN-PINYIN-LICENSE.txt](public/data/MANDARIN-PINYIN-LICENSE.txt)）、フォント
（[public/fonts/](public/fonts/) の Archivo と AV Hershey、npm の `@fontsource-variable/inter` の
Inter: いずれも SIL Open Font License など各パッケージの記載どおり）、体のリグのメッシュ
（CC0、MakeHuman と MPFB2: [docs/rig.md](docs/rig.md#provenance)）。
