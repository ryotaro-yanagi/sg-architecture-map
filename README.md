# Singapore Archimap

**建築を見るために、建築から目を離している。**

## 出発点

雨のなか、駅から住宅の一階を抜けて、ホーカーセンターまで傘を開かずに歩く。屋根の重なるところで雨音が変わる。広場に出ると、風が通る場所に人が集まっている。

シンガポールの建築には、街を歩き、建物の中に入り、そこでしばらく過ごして初めてわかることがある。そんな場所に出かけて、自分の目で見てみたくなる地図をつくりたい。

## 問い

近くの建築を探す。地図で位置を確かめ、建築名を検索して、写真と見比べる。ようやく建築の前に立ったときも、視線はまだスマートフォンにある。

**建築を調べることと、その場で建築を体験することを、どう両立できるか。**

## デザインの方針

地図をひと目見たあと、目の前の建築に視線を戻せること。そのとき、少し歩いてみたい、あの屋根の下に入ってみたいと思えること。そこまでを一つの体験として設計する。

この問いに応える中心のアイデアは、まだ決まっていない。すでにある地図、検索、リスト、記録を生かしながら、現地での行動につながる一つの操作を掘り下げる。

## 建築を訪ねる前、現地、訪ねたあと

**訪ねる前｜見つける。** 地図を眺め、気になる建築を見比べて、行きたい場所を集める。自分のリストが少しずつできていく時間も、建築を楽しむ時間の一部になる。

**現地｜見る、歩く、過ごす。** ここに設計の重心を置く。地図を開くきっかけは、すでに目の前に気になる建物があるかどうかでも変わる。

| 地図を開く場面 | そのとき知りたいこと |
| --- | --- |
| 旅行中、次の目的地が決まっている | そこへ向かう途中、少し寄り道して見られる建築はあるか。 |
| いつもの生活圏を歩いている | 毎日通る道のすぐそばに、まだ足を踏み入れたことのない場所はあるか。 |
| 見覚えのある建物の前で立ち止まった | これは何という建築で、いつ、誰が設計したのか。 |
| たまたま普段来ない地区にいる | 今いる場所から、どちらに歩くと面白そうか。 |

例えば、見覚えのある建物の名前を確かめた人が、スマートフォンをしまって、その軒下を歩いてみる。画面を閉じたあとの行動まで想像して、何をどこまで表示するかを決める。

**訪ねたあと｜思い出す。** 訪れた建築に印をつける。気になった場所には自分の点を置き、必要ならあとから言葉を添える。次に地図を開いたとき、その点から、そこで過ごした時間を思い出せるようにする。

## シンガポールを離れても

旅の予定が決まる前から、日本やほかの国でシンガポールの建築を眺め、行きたい場所を集められる。帰国後は同じ地図で、歩いた街を振り返り、次に訪ねたい場所を見つけられる。

## 現地で確かめたいこと

シンガポールで暮らす知人から、街がコンパクトで、面白い場所はすぐみんなに知られてしまうという話を聞いた。一人の実感から生まれた問いとして、次のことを確かめたい。

**知らない場所を探す楽しみと、よく知る建物で初めての過ごし方を見つける楽しみ。住み慣れた街で、もう一度出かけたくなるのはどんなときだろう。**

---

## 開発について

Vite、React、TypeScript、MapLibre GL JSで構成しています。英語を初期言語とし、英語版と日本語版をURLで分離しています。

## ローカル実行

```bash
npm install
npm run dev
```

公開前チェックは `npm run check:publish`、静的ビルドは `npm run build`、確認は `npm run preview` です。`vite.config.ts` の相対 `base` により、GitHub Pagesのリポジトリ配下でもアセットを読み込めます。

## UI比較

- `?ui=a`: 小さな浮遊プレビュー + 詳細パネル
- `?ui=b`: 下部シート + 展開詳細

画面右上の `UI A / B` からも切り替えられます。

実験ブランチでは、Typography A × Visual System Cを基準にした地図スタイルを `?map=m1`、`?map=m2`、`?map=m3` で比較できます。英語版の `COMPARE` パネルからも切り替えられます。詳細は `docs/map-style-test-01.md` を参照してください。

英語版の組版は、既存のTA × Visual Cを`?scale=current`、GOV.UKのモバイル向けType ScaleをHanken Groteskへ適用した案を`?scale=govuk`で比較できます。詳細は`docs/typography-scale-test-01.md`を参照してください。

絞り込み比較は`?preset=1`（TA + Visual A + M3）、`?preset=2`（TA + Visual C + M3）、`?preset=3`（TA + Visual A + M1）で直接表示できます。3案にはGOV.UKのサイズ体系をHanken Grotesk向けに軽量化した`scale=sgm`を共通適用します。詳細は`docs/design-set-test-01.md`を参照してください。

Visual Axes Labでは、UI形状、地図色、文字ウェイト、地図ピン、表面表現、余白を、それぞれ独立した二択として比較します。英語版の`SYSTEM LAB`から自由に組み合わせられ、選択はURLへ反映されます。初期値と各パラメータは`docs/visual-axes-lab-01.md`を参照してください。

公開後は次のURLをiPhone Safariで開き、同じデータ・条件で比較します。

- `https://<account>.github.io/<repository>/en/?ui=a`
- `https://<account>.github.io/<repository>/en/?ui=b`
- `https://<account>.github.io/<repository>/ja/?ui=a`
- `https://<account>.github.io/<repository>/ja/?ui=b`

リポジトリ直下のURLは、クエリとハッシュを保ったまま `/en/` へ移動します。表示文言と建築名・設計者表記は `src/i18n.ts`、ID・座標・出典などの共通事実は `src/data/buildings.json` で管理します。言語切替時には同じタブ内の一時ストレージを使い、地図位置、ズーム、選択中の建築、詳細の開閉を引き継ぎます。

実機確認項目は `docs/mobile-verification-checklist.md` にあります。

## GitHub Pages

`.github/workflows/deploy-pages.yml` は `main` へのpushまたは手動実行で、公開前チェック、ビルド、Pagesへのデプロイを行います。

1. GitHubで空のリポジトリを作成する（推奨名: `sg-architecture-map`）。
2. このディレクトリで次を実行し、`main` をpushする。

```bash
git init
git branch -M main
git add .
git commit -m "Prepare SGM Prototype 01 for GitHub Pages"
git remote add origin https://github.com/<account>/<repository>.git
git push -u origin main
```

3. GitHubの `Settings → Pages → Build and deployment → Source` で `GitHub Actions` を選ぶ。
4. `Actions` のデプロイ完了後、表示された公開URLを開く。

## データについて

試作データは `src/data/buildings.json` に収録しています。座標は暫定の代表点です。写真、公開アクセス可否、未確認の竣工年は補完していません。地図スタイルはOpenFreeMap Libertyを使用し、MapLibreの地図上に提供元クレジットを表示します。

## MRT station context (November 2026)

The architectural map now includes a subdued, line-coloured **MRT station label layer** for 146 operational stations (174 line-specific station codes). At zoom 13.25–14.25, interchange labels appear as compact colour ticks + station name; at zoom 14.25–15, ordinary stations may also appear if space allows; at zoom 15+, station-code caplets + names appear. MapLibre collision handling prevents overlaps when labels do not fit. The architecture markers remain the primary content.

- Default: full MRT labels. Preview overrides: `?mrtNetwork=0` for older Liberty rail labels; `?mrtPilot=1` for the five-station prototype.
- Data provenance / known limitations: [docs/SMA_MRT_Layer_v0.3.md](docs/SMA_MRT_Layer_v0.3.md) and [docs/SMA_MRT_Layer_v0.3.1.md](docs/SMA_MRT_Layer_v0.3.1.md).
- **Attribution:** The MRT station dataset contains information from Land Transport Authority (LTA) Train Station and Station Codes datasets, processed from a September 2026 data snapshot via [MRT Kiasu](https://github.com/abhijitt/mrt-kiasu). The underlying LTA data are covered by the [Singapore Open Data Licence](https://data.gov.sg/open-data-licence), **not** the MIT software licence. The map attribution UI links to these sources.
- Coordinates are approximate label anchors, not pedestrian access locations. Hume and Punggol Coast currently use provisional reference coordinates. LRT and planned future MRT stations are outside this snapshot; updates require verifying their operational status.
