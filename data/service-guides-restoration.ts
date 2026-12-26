import { countPrice, unitPrice } from "@/lib/guide";
import type { ServiceGuide } from "@/data/service-guides";
import { SOURCES } from "@/data/problems-tatami";
import { CEILING_ROW, CUSHION_ROW, FUSUMA_ROW, INTERIOR_SOURCES, SHOJI_ROW, TILE_ROW, WALL_ROW } from "@/data/service-guides-interior";

/**
 * 原状回復のページ（/restoration/*）。借りていた人の側の説明は /column/rental-tatami-guide-tenant。
 * 負担の分け方は、国土交通省のガイドラインと民法で確かめたことだけを書く。誰の負担かを、当店が決めるようには書かない
 */
const R = "/images/nihon-tatami/restoration";
const CHECKED = "2026-12-26";
const FIRST = "2026-06-21";

export const CHEAP_OMOTEGAE_ROW = "畳 表替え（中国産い草）";
export const ONE_ROOM_ROW = "賃貸退去後の原状回復（1R・畳含む）";
export const ONE_LDK_ROW = "賃貸退去後の原状回復（1LDK）";
export const TWO_DK_ROW = "賃貸退去後の原状回復（2DK・畳2室）";

const PRICE = { label: "料金表", href: "/price" };
const CROSS = { label: "壁紙の張替え", href: "/interior/cross" };
const FLOOR = { label: "床の張替え", href: "/interior/floor" };
const CUSHION = { label: "クッションフロア", href: "/interior/cushion-floor" };
const FITTINGS = { label: "襖・障子・網戸の張替え", href: "/services/fusuma-shoji-amido" };
const OMOTEGAE = { label: "畳の表替え", href: "/services/tatami-omotegae" };

export const RESTORATION_GUIDES = {
  rental: {
    slug: "rental",
    path: "/restoration/rental",
    title: "賃貸の原状回復",
    metaTitle: `賃貸の原状回復の費用｜1R ${unitPrice(ONE_ROOM_ROW)}・2DK ${unitPrice(TWO_DK_ROW)}`,
    description: `退去のあとの畳・襖・壁紙・床をまとめて直す費用は、1Rで${unitPrice(ONE_ROOM_ROW)}、2DKで${unitPrice(TWO_DK_ROW)}（税込の目安）。間取りごとの目安、貸主と借主の負担の分け方、次の入居までの進み方、石綿の調査を説明します。`,
    answer: [
      `畳のある1Rで${unitPrice(ONE_ROOM_ROW)}、1LDKで${unitPrice(ONE_LDK_ROW)}、和室が2部屋ある2DKで${unitPrice(TWO_DK_ROW)}が目安です（税込・一式）。畳だけ、壁紙だけの1か所からでもお見積もりします。`,
      "見積もりは工事ごとに分けて書き、前と後の写真を付けた報告書をお渡しします。退去の精算や、持ち主への説明に使えます。",
    ],
    pricesFirst: true,
    prices: [
      { row: ONE_ROOM_ROW, when: "畳の表替え、襖、壁紙の一部をまとめて" },
      { row: ONE_LDK_ROW, when: "壁紙、床の傷み、建具をまとめて" },
      { row: TWO_DK_ROW, when: "畳12枚、襖、障子、壁紙をまとめて" },
    ],
    priceNote: "一式の金額は、傷みの範囲で変わります。ハウスクリーニング、設備の交換、残った荷物の処分は含みません。",
    sections: [
      {
        heading: "間取りごとの目安",
        body: ["傷みが少ない部屋は、一式ではなく、要る工事だけを足して考えます。次の表は、1か所ずつ頼んだときの目安です。"],
        table: {
          head: ["工事", "数の目安", "費用（税込）"],
          rows: [
            ["障子の張替え", "4枚", countPrice(SHOJI_ROW, 4)],
            ["襖の張替え", "4枚", countPrice(FUSUMA_ROW, 4)],
            ["畳の表替え（中国産い草）", "6畳", countPrice(CHEAP_OMOTEGAE_ROW, 6)],
            ["壁紙（傷んだ1面だけ）", "約8m²", countPrice(WALL_ROW, 8)],
            ["壁紙（6畳の部屋の壁）", "約30m²", countPrice(WALL_ROW, 30)],
            ["台所の床（クッションフロア）", "約4.6m²", countPrice(CUSHION_ROW, 4.6)],
          ],
        },
        after: ["畳は、踏んで沈むなら、表面だけの張替えでは直りません。芯から作り替える[新調](/services/tatami-shinchou)になります。"],
      },
      {
        heading: "貸主と借主の、負担の分け方",
        body: [
          "民法では、普通に使って生じた傷みと、年数による変化は、借主が直す義務に入りません（第621条）。国土交通省のガイドラインは、それを場所ごとに示しています。",
        ],
        table: {
          head: ["場所", "貸主の負担の例", "借主の負担の例", "借主に求める単位"],
          rows: [
            ["畳", "日焼け。家具の跡。次の募集のための裏返し・表替え", "こぼした物を放置したシミ・カビ。引っかき傷", "原則1枚。年数では減らない"],
            ["襖・障子", "年数による色の変化", "破れ、落書き、ペットの傷", "1枚。年数では減らない"],
            ["壁紙", "日焼け。画びょうの穴。冷蔵庫の裏の黒ずみ", "たばこのヤニ。結露を放置したカビ。落書き", "1m²（傷めた1面まで）。6年で残る価値が1円"],
            ["床", "家具のへこみ。日焼け。ワックスがけ", "引っ越しの引っかき傷。冷蔵庫の下のサビの放置", "傷めた所。クッションフロアは6年で残る価値が1円"],
          ],
        },
        after: [
          "契約書に特約があるときは、その内容を先に確かめます。どちらの負担になるかを決めるのは、契約書と、貸主・借主の話し合いです。",
          "東京都では、部屋を借りようとする方に、原状回復の負担の考え方を、不動産会社が書面で説明することが条例で決まっています。退去のときは、その書面も手もとに置いてください。",
        ],
      },
      {
        heading: "退去から、次の入居までの進み方",
        steps: [
          "退去の日と、次の入居の日（または募集を始める日）をお知らせください。間取り、部屋番号、鍵の受け渡しの方法も一緒にお願いします。",
          "部屋が空いたら、写真を送っていただくか、伺って確かめます。畳は上げて、床板も見ます。",
          "工事ごとに分けた見積書をお出しします。借主に求める分を分けたいときは、その場所をお知らせください。",
          "壁紙、床、襖と障子、畳の順に直します。",
          "前と後の写真を付けた報告書をお渡しします。",
        ],
        after: ["1部屋の壁紙と畳なら1〜2日、床や何部屋かをまとめるときは数日が目安です。次の入居の日が決まっているなら、2週間前までにご相談いただくと、日程を組みやすくなります。"],
      },
      {
        heading: "直すか、次の退去まで使うか",
        table: {
          head: ["場所", "まだ使える", "直したほうがよい"],
          rows: [
            ["畳", "色が少し焼けただけ。ささくれが無い", "ささくれが服に付く。シミや臭いがある。踏むと沈む"],
            ["襖・障子", "端の小さな汚れだけ", "破れている。引手のまわりが黒い。紙が黄色い"],
            ["壁紙", "1面の汚れだけ（その面を張り替える）", "たばこのヤニや臭いが、部屋全体に付いた"],
            ["床", "浅い傷、家具の跡", "端がめくれている。踏むと沈む。黒い点が取れない"],
          ],
        },
        after: ["写真に写る所と、内見で手が触れる所から直すと、同じ金額でも部屋の見え方が変わります。"],
      },
      {
        heading: "壁や床をはがす前に、石綿を調べる決まり",
        body: [
          "厚生労働省は、賃貸の原状回復のような小さな工事でも、工事をする会社が、石綿（アスベスト）の有無を先に調べるよう求めています。2006年（平成18年）8月までに着工した建物には、残っていることがあります。",
        ],
        list: [
          "調べるのは、国の決めた講習を修了した調査者などです",
          "調べた結果は、工事をする会社から、頼んだ方に報告する決まりです",
          "工事の金額が100万円以上になると、結果を労働基準監督署と都道府県などに届け出ます",
          "建物の持ち主には、図面や建築確認の書類を渡すこと、調査の費用を見込むことが求められています",
        ],
        after: ["畳は、石綿を含まないことが明らかなものとして、この調査の対象から外れています。畳だけを替えるときは、調査は要りません。"],
      },
    ],
    faqs: [
      { q: "畳だけ、壁紙だけでも頼めますか？", a: "はい。1か所からお見積もりします。写真を送っていただければ、概算をお返事します。" },
      { q: "立ち会えません。鍵を預けてもいいですか？", a: "はい。お預かりするか、キーボックスを使います。見積もりのときに、受け取りと返す日を決めます。前と後の写真をお送りします。" },
      { q: "ハウスクリーニングも一緒に頼めますか？", a: "工事のあとの片づけは行います。水回りの洗浄などのハウスクリーニングは、ご希望を伺ってから、手配できるかをお答えします。日程を合わせることはできます。" },
      { q: "借主に請求する分の、見積書を分けられますか？", a: "はい。畳は枚数、壁紙は面ごとに分けて書きます。誰の負担になるかは、契約書を見て、貸主と借主で決めていただきます。" },
      { q: "借りていた側です。費用はどう分かれますか？", a: "[賃貸の退去で、畳・襖の費用は誰が払う？](/column/rental-tatami-guide-tenant)に、借主の方に向けてまとめています。" },
    ],
    sources: [SOURCES.mlit, INTERIOR_SOURCES.civilCode, INTERIOR_SOURCES.tokyoRent, INTERIOR_SOURCES.asbestosSmall, INTERIOR_SOURCES.asbestosOwner, INTERIOR_SOURCES.asbestosRule],
    contactTopic: "restoration",
    image: { src: `${R}/restoration-vacant-check-01.jpg`, alt: "家具の入っていない部屋を確かめる様子" },
    relatedServices: [OMOTEGAE, FITTINGS, CROSS, CUSHION, FLOOR, PRICE],
    relatedPages: [
      { label: "管理会社の方へ", href: "/business/property-management" },
      { label: "賃貸のオーナーの方へ", href: "/business/rental-owner" },
      { label: "空室が続く部屋の、和室の直し方", href: "/business/vacancy-measures" },
      { label: "ペットと入居できる和室にする", href: "/purpose/pet-friendly-room" },
    ],
    publishedAt: FIRST,
    updatedAt: CHECKED,
  },
  store: {
    slug: "store",
    path: "/restoration/store",
    title: "店舗・事務所の原状回復",
    metaTitle: "店舗・事務所の原状回復｜契約書で確かめる範囲と、費用の考え方",
    description: `店や事務所を返すときの原状回復は、契約書の範囲で決まります。3つの戻し方の違い、10坪・20坪の床と壁の費用、明け渡しの日からの逆算、ビルと消防への確認、石綿の調査を説明します。壁紙は1m²${unitPrice(WALL_ROW)}。`,
    answer: [
      "店や事務所の原状回復は、契約書に書かれた範囲で決まります。先に、契約書の「原状回復」「明け渡し」の欄と、借りたときの写真や図面を確かめてください。",
      `壁紙は1m²${unitPrice(WALL_ROW)}、床は1m²${unitPrice(CUSHION_ROW)}の計算です（税込の目安）。座敷や小上がり、仕切りの取り外しは、見てからお見積もりします。`,
    ],
    pricesFirst: true,
    prices: [
      { row: WALL_ROW, when: "客席や事務所の壁" },
      { row: CEILING_ROW, when: "天井のしみ、たばこのヤニ" },
      { row: TILE_ROW, when: "客席、通路の床" },
      { row: CUSHION_ROW, when: "事務室、更衣室、トイレの床" },
      { row: "店舗退去後の原状回復", when: "座敷・仕切り・棚の取り外しを含む、店全体の工事" },
    ],
    priceNote: "夜間の作業、エレベーターや通路の養生、出たごみの処分は、建物の決まりに合わせて別にお見積もりします。",
    sections: [
      {
        heading: "契約書で分かれる、3つの戻し方",
        table: {
          head: ["戻し方", "すること", "先に確かめること"],
          rows: [
            ["借りたときの内装に戻す", "壁紙・床・畳・建具を直し、あとから付けた仕切りや棚を外す", "借りたときの写真、図面。貸主が残してほしい物"],
            ["内装を残して、次の人に渡す", "傷んだ所だけを直す", "貸主の承諾。残す物の一覧"],
            ["内装をすべて外す（スケルトン）", "天井・壁・床・設備まで外す", "建物が指定する業者。電気・水道・ガスを止める所"],
          ],
        },
        after: [
          "壁紙・床・畳・建具の直しと、座敷や小上がりの取り外しが、当店の中心です。スケルトンにする工事、厨房の設備や看板を外す工事は、内容を伺ってから、できるかどうかをお答えします。",
        ],
      },
      {
        heading: "住まいのガイドラインは、そのまま使えない",
        body: [
          "国土交通省の原状回復のガイドラインは、賃貸住宅の退去のために作られたものです。店や事務所は、契約書の内容が基準になります。",
          "民法では、普通に使った傷みは借主が直す義務に入りません（第621条）。ただし、店や事務所の契約では、普通の傷みも借主が直すと決めていることがあります。金額が大きくなるので、工事を頼む前に、貸主と範囲を書面でそろえてください。",
        ],
      },
      {
        heading: "広さごとの、床と天井の費用",
        table: {
          head: ["広さ", "床（フロアタイル）", "床（クッションフロア）", "天井（壁紙）"],
          rows: (
            [
              ["10坪（約33m²）", 33],
              ["20坪（約66m²）", 66],
              ["30坪（約99m²）", 99],
            ] as const
          ).map(([label, m2]) => [label, countPrice(TILE_ROW, m2), countPrice(CUSHION_ROW, m2), countPrice(CEILING_ROW, m2)]),
        },
        after: ["壁は、壁の長さに高さを掛けて計算します。税込の目安で、いまある床や造作を外す費用は含みません。"],
      },
      {
        heading: "明け渡しの日から、逆に数える",
        steps: [
          "2か月前：契約書を読み、貸主か管理会社と、戻す範囲を書面で決めます。",
          "1か月前：現地を見せてください。工事ごとに分けた見積書をお出しします。",
          "2〜3週間前：建物に工事の申請を出します。作業できる時間、荷物の運び出し、養生の決まりを確かめます。",
          "店を閉めたあと：家具と機械を運び出してから、工事に入ります。",
          "明け渡しの前：貸主と一緒に、直した所を確かめます。",
        ],
        after: ["退去の日まで日数が無いときも、先に日にちをお知らせください。間に合う範囲をお返事します。"],
      },
      {
        heading: "工事の前の、調査と届け出",
        list: [
          "石綿（アスベスト）：壁・床・天井をはがす前に、工事をする会社が有無を調べる決まりです。工事の金額が100万円以上なら、結果を労働基準監督署と都道府県などに届け出ます",
          "消防署：東京消防庁は、店舗などの模様替えや間仕切りの変更は、着手する日の7日前までに届け出が必要だと案内しています。仕切りを外すときは、先に確かめてください",
          "建物の持ち主：指定の業者がいるか、夜間の作業ができるかを確かめます",
        ],
      },
      {
        heading: "座敷・小上がりのある店",
        body: [
          "畳は、使える状態なら、次の人に渡すか、貸主に残すかを先に決めます。外すときは、畳を引き取り、下の台を外して、床を平らに戻します。",
          "台を外すと、床の色の違いや、釘の穴が出ます。床の直しまでを1つの見積もりにしておくと、あとから費用が増えません。",
        ],
      },
    ],
    faqs: [
      { q: "壁紙と床だけでも頼めますか？", a: "はい。一部の工事だけでもお見積もりします。ほかの会社が仕切りを外したあとに入ることもできます。" },
      { q: "見積書を、貸主に見せられる形にできますか？", a: "はい。工事ごとに、広さと金額を分けて書きます。前と後の写真もお渡しします。" },
      { q: "営業しながら、少しずつ直せますか？", a: "閉店後や定休日に、使っていない所から進められます。においの出る工事は、休みの前の日に入れます。" },
      { q: "事務所の壁紙とカーペットの跡も直せますか？", a: "はい。壁の穴や、棚の跡は、下地を埋めてから貼ります。カーペットの下の床の状態は、めくって確かめます。" },
      { q: "請求書で払えますか？", a: "会社の方は、請求書でのお支払いをご相談いただけます。見積もりのときにお知らせください。" },
    ],
    sources: [INTERIOR_SOURCES.civilCode, SOURCES.mlit, INTERIOR_SOURCES.asbestosSmall, INTERIOR_SOURCES.fireNotice],
    contactTopic: "business",
    image: { src: `${R}/restoration-office-01.jpg`, alt: "事務所の仕切りを外す作業" },
    relatedServices: [CROSS, { label: "フロアタイル", href: "/interior/floor-tile" }, CUSHION, { label: "店舗・事務所の内装", href: "/interior/store-interior" }, PRICE],
    relatedPages: [
      { label: "飲食店・お店の座敷と小上がり", href: "/business/store" },
      { label: "見積もりから工事までの流れ", href: "/flow" },
      { label: "葛飾区で畳を処分するには", href: "/column/katsushika-tatami-shobun" },
    ],
    publishedAt: FIRST,
    updatedAt: CHECKED,
  },
} satisfies Record<string, ServiceGuide>;

export const RESTORATION_GUIDE_LIST: ServiceGuide[] = Object.values(RESTORATION_GUIDES);
