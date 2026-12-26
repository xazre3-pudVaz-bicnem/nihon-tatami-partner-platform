import { countPrice, sixMatPrice, sumPrice, unitPrice } from "@/lib/guide";
import { KATSUSHIKA_SOURCES } from "@/data/katsushika-facts";
import { SOURCES } from "@/data/problems-tatami";
import type { ServiceGuide } from "@/data/service-guides";

/**
 * 葛飾区 × 工事のページ（/area/katsushika/tatami-omotegae など9ページ）。
 *
 * 工事そのものの説明は /services・/fusuma・/shoji・/restoration・/interior に任せる。
 * ここには、葛飾区の住まい・団地の決まり・区の手数料のように、葛飾区でしか使えないことを書く。
 * 書くときの決まりは data/problems-tatami.ts の先頭と同じ。区の数字は data/katsushika-facts.ts の資料で確かめたことだけを書く。
 * 直しどき：粗大ごみの手数料（一覧表の改定）、住宅・土地統計調査（5年ごと。次の住宅基本計画で数字が変わる）
 */
const T = "/images/nihon-tatami/tatami";
const F = "/images/nihon-tatami/fusuma";
const S = "/images/nihon-tatami/shoji";
const R = "/images/nihon-tatami/restoration";
const I = "/images/nihon-tatami/interior";
const CHECKED = "2026-12-26";
const FIRST = "2026-06-21";

const URA = "畳 裏返し";
const CHINA = "畳 表替え（中国産い草）";
const IGUSA = "畳 表替え（国産い草・機械すき）";
const IGUSA_TOP = "畳 表替え（国産い草・手刈り）";
const WASHI = "畳 表替え（和紙畳）";
const RESIN = "畳 表替え（樹脂畳）";
const NEW = "畳 新調（建材床・国産い草）";
const NEW_WASHI = "畳 新調（建材床・和紙畳）";
const NEW_WARA = "畳 新調（わら床・国産い草）";
const HERI_WASHI = "縁なし畳（和紙・半畳）";
const HERI_RESIN = "縁なし畳（樹脂・半畳）";
const RYUKYU = "琉球畳（七島い草）";
const FUSUMA = "ふすま張替え（量産紙）";
const FUSUMA_TOP = "ふすま張替え（上級・鳥の子）";
const SHOJI = "障子張替え（普通紙）";
const SHOJI_STRONG = "障子張替え（強化・プラ障子紙）";
const AMIDO = "網戸張替え（標準ネット）";
const AMIDO_TOP = "網戸張替え（ペット・防虫・防塵）";
const ONE_ROOM = "賃貸退去後の原状回復（1R・畳含む）";
const ONE_LDK = "賃貸退去後の原状回復（1LDK）";
const TWO_DK = "賃貸退去後の原状回復（2DK・畳2室）";
const WALL = "クロス張替え（壁・量産）";
const CEILING = "クロス張替え（天井）";
const CUSHION = "クッションフロア張替え";
const TILE = "フロアタイル張替え";
const FLOOR_OVER = "フローリング張替え（上貼り）";

const WARD = { label: "葛飾区の畳・襖・障子の張替え", href: "/area/katsushika" };
const PRICE_GUIDE = { label: "葛飾区の畳の料金", href: "/area/katsushika/guide-tatami-price" };
const PUBLIC = { label: "都営・UR・公社の畳と襖の張替え", href: "/area/katsushika/public-housing" };
const KAIGO = { label: "介護保険で、畳を板の床に替える", href: "/area/katsushika/kaigo-jutaku-kaishu" };
const SHOBUN = { label: "葛飾区で畳を処分するには", href: "/column/katsushika-tatami-shobun" };
const MANSHON = { label: "マンションの和室の畳替え", href: "/column/katsushika-manshon-tatami" };
const TENANT = { label: "賃貸の退去で、畳・襖の費用は誰が払う？", href: "/column/rental-tatami-guide-tenant" };
const link = (slug: string, label: string) => ({ label, href: `/area/katsushika/${slug}` });
const W_OMOTEGAE = link("tatami-omotegae", "葛飾区の畳の表替え");
const W_SHINCHOU = link("tatami-shinchou", "葛飾区の畳の新調");
const W_URAGAESHI = link("tatami-uragaeshi", "葛飾区の畳の裏返し");
const W_HERINASHI = link("herinashi-tatami", "葛飾区の縁なし畳");
const W_FUSUMA = link("fusuma", "葛飾区の襖の張替え");
const W_SHOJI = link("shoji", "葛飾区の障子の張替え");
const W_AMIDO = link("amido", "葛飾区の網戸の張替え");
const W_RESTORATION = link("restoration", "葛飾区の原状回復");
const W_INTERIOR = link("interior", "葛飾区の壁紙と床の張替え");

const own = (slug: string) => ({ slug, path: `/area/katsushika/${slug}`, place: "東京都葛飾区", publishedAt: FIRST, updatedAt: CHECKED });

/** 畳の枚数ごとの費用の行 */
const byMats = (rows: readonly string[]) =>
  ([["4畳半", 4.5], ["6畳", 6], ["8畳", 8]] as const).map(([room, count]) => [room, ...rows.map((row) => countPrice(row, count))]);

export const KATSUSHIKA_SERVICES = {
  omotegae: {
    ...own("tatami-omotegae"),
    title: "葛飾区の畳の表替え",
    metaTitle: `葛飾区の畳の表替え｜1枚${unitPrice(CHINA)}・6畳${sixMatPrice(CHINA)}と、頼む順番`,
    description: `葛飾区で畳の表替えを頼むときの費用は、1枚${unitPrice(CHINA)}（税込の目安）。4畳半・6畳・8畳の費用、マンション・木造・都営やURの部屋で先に確かめること、引き取りから敷き戻しまでの日数を説明します。見積もりは無料です。`,
    answer: [
      `葛飾区での畳の表替えは、1枚あたり、中国産のい草が${unitPrice(CHINA)}、国産が${unitPrice(IGUSA)}です（税込の目安）。国産のい草なら、6畳で${sixMatPrice(IGUSA)}になります。`,
      "区内のどの町にも伺います。畳を引き取り、張り替えて、翌日〜2日ほどで敷き戻します。踏んで沈む畳だけは、表替えでは直りません。",
    ],
    pricesFirst: true,
    prices: [
      { row: CHINA, when: "貸す部屋、費用を抑えたい部屋" },
      { row: IGUSA, when: "住まいの標準。い草の香りがほしい部屋" },
      { row: IGUSA_TOP, when: "床の間のある客間、仏間" },
      { row: WASHI, when: "日当たりがよく、色が変わりやすい部屋" },
      { row: RESIN, when: "水拭きをしたい部屋、お店の座敷" },
    ],
    priceNote: "標準の縁は、この金額に含みます。エレベーターの無い上の階は、運ぶ費用が加わることがあります。",
    sections: [
      {
        heading: "部屋の広さごとの費用",
        table: { head: ["部屋", "中国産のい草", "国産のい草", "和紙"], rows: byMats([CHINA, IGUSA, WASHI]) },
        after: ["1枚の金額に枚数を掛けた目安です（4畳半は4.5枚で計算）。葛飾区の中なら、町によって1枚の金額は変わりません。"],
      },
      {
        heading: "葛飾区の住まいごとに、先に確かめること",
        body: ["葛飾区の住まいは、3階建て以上の共同住宅が48.2%、一戸建てが35.3%です（平成30年）。区は、23区の平均より一戸建ての割合が高いとしています。表替えの前に確かめることは、住まいの形で変わります。"],
        table: {
          head: ["住まい", "先に確かめること", "くわしいページ"],
          rows: [
            ["駅の近くの分譲マンション", "工事の届け出、エレベーターに畳が入るか、車を停める場所。厚みが2〜3cmの薄い畳かどうか", "[マンションの和室の畳替え](/column/katsushika-manshon-tatami)"],
            ["木造の戸建て・長屋", "部屋ごとに畳の寸法が違うので、1枚ずつ測る。2階なら、階段の幅と曲がり角", "[畳の大きさの違い](/column/tatami-size-guide)"],
            ["都営住宅・UR・公社", "表替えの費用は、住んでいる人の負担。床が沈むときは、先に窓口へ連絡する", "[都営・UR・公社の畳と襖](/area/katsushika/public-housing)"],
            ["民間の賃貸", "替える前に、貸主か管理会社の了解をもらう", "[賃貸の退去で、費用は誰が払う？](/column/rental-tatami-guide-tenant)"],
            ["お店の座敷", "休みの日と、次に席を使う日。水拭きをするなら樹脂の畳表", "[店舗・飲食店の座敷](/business/store)"],
          ],
        },
      },
      {
        heading: "表替えで足りるか、新調になるか",
        body: [
          "踏んで沈まなければ、表替えで足ります。畳の芯は、10〜20年が替えどきの目安です。",
          "葛飾区の持ち家は、約35%が建ってから30年以上たっています（平成30年）。建てたときの畳のまま、表だけを替えてきた家では、芯がへたっていることがあります。伺ったときに畳を1枚上げて、芯と床板を見てからお答えします。",
        ],
        after: ["芯から作り替えるときの費用は、[葛飾区の畳の新調](/area/katsushika/tatami-shinchou)にまとめています。"],
      },
      {
        heading: "頼んでから、敷き戻すまで",
        steps: [
          "お住まいの町、畳の枚数、部屋の写真を、フォームから送ってください。概算をお返事します。",
          "伺って、畳を1枚上げて芯を見ます。畳表と縁は、見本を部屋に置いて選びます。見積もりは無料です。",
          "工事の日に、畳を引き取ります。家具は、前の日までに動かしておいてください。",
          "張り替えて、翌日〜2日ほどで敷き戻します。枚数が少なければ、その日のうちに戻せることもあります。",
        ],
      },
    ],
    faqs: [
      { q: "葛飾区の、どの町まで来てもらえますか？", a: "全部の町に伺います。亀有・金町・柴又・高砂・青戸・立石・四つ木・堀切・お花茶屋・新小岩・奥戸・水元と、そのまわりの町です。町ごとの案内は、[葛飾区のページ](/area/katsushika)にあります。" },
      { q: "エレベーターの無い建物の、上の階でも頼めますか？", a: "はい。階段で運びます。畳は1枚ずつ運び出せるので、たいていの階段を通ります。階数と、踊り場の写真を送っていただくと、運ぶ費用まで入れて概算をお返事できます。" },
      { q: "寝る部屋の畳です。夜までに戻りますか？", a: "枚数が少なければ、その日のうちに敷き戻せることもありますが、お約束はしていません。ほかの部屋で一晩寝られる日を選ぶと安心です。" },
      { q: "はがした古い畳表は、どうなりますか？", a: "持ち帰ります。表替えでは芯をそのまま使うので、捨てる畳は出ません。" },
      { q: "何部屋かを、続けて替えられますか？", a: "はい。家具を隣の部屋に移しながら、1部屋ずつ替えることができます。部屋の数と、使いたい日をお知らせください。" },
    ],
    sources: [KATSUSHIKA_SOURCES.housing, SOURCES.toei, SOURCES.ur, SOURCES.jkk],
    contactTopic: "omotegae",
    image: { src: `${T}/tatami-craftsman-01.jpg`, alt: "畳の縁を合わせる作業" },
    relatedServices: [{ label: "畳の表替え（工事のくわしい説明）", href: "/services/tatami-omotegae" }, W_URAGAESHI, W_SHINCHOU, W_FUSUMA, W_SHOJI],
    relatedPages: [WARD, PRICE_GUIDE, MANSHON, PUBLIC],
  },
  shinchou: {
    ...own("tatami-shinchou"),
    title: "葛飾区の畳の新調",
    metaTitle: `葛飾区の畳の新調｜1枚${unitPrice(NEW)}・6畳${sixMatPrice(NEW)}と、古い畳の処分`,
    description: `葛飾区で畳を芯から作り替える費用は、1枚${unitPrice(NEW)}、6畳で${sixMatPrice(NEW)}（税込の目安）。新調になりやすい住まい、葛飾区での古い畳の捨て方と手数料、測ってから敷くまでの流れを説明します。`,
    answer: [
      `葛飾区での畳の新調は、建材の芯と国産のい草で、1枚${unitPrice(NEW)}、6畳で${sixMatPrice(NEW)}です（税込の目安）。測ってから作るので、数日かかります。`,
      "古い畳は、工事と一緒に引き取れます。区の粗大ごみに自分で出すと、1畳1,300円、6畳で7,800円です。",
    ],
    pricesFirst: true,
    prices: [
      { row: NEW, when: "住まいの標準。軽くて、2階にも運びやすい" },
      { row: NEW_WASHI, when: "日当たりのよい部屋、子どもの部屋" },
      { row: NEW_WARA, when: "昔からの座敷、お寺の広間。重く、踏みごたえがある" },
      { row: HERI_WASHI, when: "縁の無い半畳に作り替える" },
    ],
    priceNote: "古い畳の処分と、床板の直しが要るときは、お見積もりで分けて書きます。",
    sections: [
      {
        heading: "部屋の広さごとの費用",
        table: { head: ["部屋", "建材の芯・国産い草", "建材の芯・和紙", "わらの芯・国産い草"], rows: byMats([NEW, NEW_WASHI, NEW_WARA]) },
        after: ["1枚の金額に枚数を掛けた目安です（4畳半は4.5枚で計算）。"],
      },
      {
        heading: "葛飾区で、新調になりやすい畳",
        body: ["葛飾区の調査では、区内の分譲マンション922棟のうち、419棟（約45%）が、建ってから30年以上たっています（令和4年6月）。芯の替えどきは10〜20年なので、一度も芯を替えていない部屋は、新調を考える時期です。"],
        table: {
          head: ["住まい", "起きていること", "新調の前にすること"],
          rows: [
            ["建ってから30年以上の家", "芯がへたって沈む。家が動いて、畳のあいだにすき間ができた", "畳を上げて、床板と根太を見る"],
            ["1階の、北側の和室", "芯の裏にカビ。表だけを替えても、また出る", "[湿気の元](/problems/tatami-mold)を直す"],
            ["マンションの窓ぎわ", "冬の結露が垂れて、窓ぎわの1〜2枚だけが傷む", "結露の対策をして、傷んだ畳だけを替える"],
            ["大雨で水につかった部屋", "芯が水を吸い、乾かしても戻らない", "片づける前に写真を撮る（[水につかった畳](/problems/tatami-flood-damage)）"],
            ["長く空いていた家", "湿気と虫。畳が波打つ", "風を通してから測る"],
          ],
        },
      },
      {
        heading: "古い畳の捨て方と、葛飾区の手数料",
        table: {
          head: ["捨て方", "1畳", "6畳", "気をつけること"],
          rows: [
            ["工事と一緒に引き取る", "見積もりに分けて書く", "同じ", "運び出しも任せられる"],
            ["区に収集に来てもらう", "1,300円", "7,800円", "先に申し込む。外まで自分で出す"],
            ["自分で区の施設に持ち込む", "700円", "4,200円", "先に申し込む。車と、2人の手が要る"],
          ],
        },
        after: ["区の手数料は、家庭から出る畳の金額です。お店、事務所、お寺の畳は、区の粗大ごみに出せません。申し込み先と持ち込む場所は、[葛飾区で畳を処分するには](/column/katsushika-tatami-shobun)にまとめています。"],
      },
      {
        heading: "測ってから、敷くまで",
        steps: [
          "伺って、部屋の四隅の角度と、畳を敷く所の長さを測ります。家の部屋は、真四角ではないことが多いためです。",
          "芯、畳表、縁を選びます。",
          "1枚ずつ、敷く場所に合わせて作ります。数日かかります。古い畳は、入れ替えの日まで使えます。",
          "入れ替えの日に、古い畳を運び出し、床板に掃除機をかけてから、新しい畳を敷きます。",
        ],
      },
    ],
    faqs: [
      { q: "1枚だけ、芯から替えられますか？", a: "はい。沈むのが入口の1枚だけなら、その1枚を作り替えます。まわりの畳と厚みをそろえて作ります。" },
      { q: "古い畳だけを、引き取ってもらえますか？", a: "引き取りは、畳替えと一緒のときにお受けしています。捨てるだけのときは、区の粗大ごみに出すか、許可を持つ業者に頼んでください。" },
      { q: "床板が傷んでいたら、どうなりますか？", a: "畳を上げた所で写真を撮って、お伝えします。直す範囲と費用を決めてから進めます。都営住宅やURの部屋では、床板は貸している側が直すので、先に窓口に連絡していただきます。" },
      { q: "畳をやめて、板の床にする費用とくらべたいです。", a: "[和室リフォーム](/interior/house-renovation)のページで、畳のまま・縁なし畳・板の床の3つの費用を、6畳でくらべています。" },
      { q: "水につかった畳は、手数料が安くなりますか？", a: "災害を受けた方は、葛飾区の粗大ごみの手数料が減ることがあります。片づける前に写真を撮り、申し込む前に清掃事務所に相談してください。" },
    ],
    sources: [SOURCES.katsushikaBulkyList, SOURCES.katsushikaBulky, KATSUSHIKA_SOURCES.mansion],
    contactTopic: "shinchou",
    image: { src: `${T}/tatami-room-house-01.jpg`, alt: "板の床の部屋に続く和室" },
    relatedServices: [{ label: "畳の新調（芯の選び方）", href: "/services/tatami-shinchou" }, W_OMOTEGAE, W_HERINASHI, W_INTERIOR],
    relatedPages: [WARD, SHOBUN, { label: "畳が沈む・ふかふかする", href: "/problems/tatami-sunken" }, PRICE_GUIDE],
  },
  uragaeshi: {
    ...own("tatami-uragaeshi"),
    title: "葛飾区の畳の裏返し",
    metaTitle: `葛飾区の畳の裏返し｜1枚${unitPrice(URA)}・6畳${sixMatPrice(URA)}。できる住まい`,
    description: `葛飾区で畳の裏返しを頼むと、1枚${unitPrice(URA)}、6畳で${sixMatPrice(URA)}（税込の目安）。できるのは、新しくしてから2〜3年の畳に1回だけ。新築・団地・貸している部屋で、裏返しができるかの見分け方を説明します。`,
    answer: [
      `葛飾区での畳の裏返しは、1枚${unitPrice(URA)}、6畳で${sixMatPrice(URA)}です（税込の目安）。縁は新しくなります。引き取ってから、翌日〜2日ほどで敷き戻します。`,
      "できるのは、新しくしてから2〜3年の畳に1回だけです。い草のくずが服に付く畳は、裏の面も傷んでいるので、表替えになります。",
    ],
    pricesFirst: true,
    prices: [
      { row: URA, when: "新しくしてから2〜3年。い草のくずが付かない畳" },
      { row: CHINA, when: "裏の面が使えなかったときの、費用を抑えた表替え" },
      { row: IGUSA, when: "裏の面が使えなかったときの、標準の表替え" },
    ],
    priceNote: "標準の縁は、この金額に含みます。",
    sections: [
      {
        heading: "葛飾区の住まいで、裏返しができるとき",
        table: {
          head: ["住まい", "裏返しができる目安", "気をつけること"],
          rows: [
            ["新築で引っ越してきた家", "入居して2〜3年。日の当たる所だけ色が変わった", "和紙・樹脂の畳は、裏返しができないものもある"],
            ["都営住宅・UR・公社", "入居の前に表替えがしてあって、2〜3年", "裏返しの費用も、住んでいる人の負担（[負担の表](/area/katsushika/public-housing)）"],
            ["貸している部屋", "前の人が1〜2年で退去した", "次の人を迎えるための裏返しは、貸主の負担"],
            ["前に、いつ替えたか分からない家", "できないことが多い", "縁を少しめくると、裏の面の色が見える"],
          ],
        },
        after: ["伺ったときに縁を少しほどいて、裏の面を見てからお答えします。使えなければ、その場で表替えの見積もりに切り替えます。"],
      },
      {
        heading: "部屋の広さごとの費用",
        table: { head: ["部屋", "裏返し", "表替え（中国産のい草）", "表替え（国産のい草）"], rows: byMats([URA, CHINA, IGUSA]) },
        after: ["裏返しと、中国産のい草の表替えの差は、6畳で7,200円です。3年より長く使った畳は、裏返しをとばして表替えにするほうが、次に替えるまでが長くなります。"],
      },
      {
        heading: "頼むのによい時期",
        body: ["春と秋の、晴れて乾いた日が続くころが向いています。畳を上げるあいだに、床板にも風を通せます。梅雨の前に済ませると、夏の湿気が芯に残りにくくなります。"],
      },
    ],
    faqs: [
      { q: "表の面にシミがあります。裏返せば隠れますか？", a: "裏まで通っていないシミなら、隠れます。飲み物をこぼしてすぐ拭いたくらいなら、通っていないことが多いです。伺って、裏の面を見てからお答えします。" },
      { q: "裏返しのあと、何年使えますか？", a: "2〜3年が目安です。その次は、畳表を新しくする表替えになります。" },
      { q: "6畳のうち、3枚だけでも頼めますか？", a: "はい。ただ、裏の面は青いので、しばらくは残りの3枚と色の差が出ます。部屋の全部を一緒にするほうが、見た目がそろいます。" },
      { q: "裏返しと一緒に、襖も頼めますか？", a: "はい。畳を引き取る日に、襖や障子もお預かりします。費用は[葛飾区の襖の張替え](/area/katsushika/fusuma)をご覧ください。" },
    ],
    sources: [SOURCES.mlit, SOURCES.toei, SOURCES.ur],
    contactTopic: "omotegae",
    image: { src: `${T}/tatami-room-rental-01.jpg`, alt: "押入れのある、空いた和室" },
    relatedServices: [{ label: "畳の裏返し（できる畳の見分け方）", href: "/services/tatami-uragaeshi" }, W_OMOTEGAE, W_SHINCHOU],
    relatedPages: [WARD, { label: "裏返し・表替え・新調の違い", href: "/compare/omotegae-uragaeshi-shinchou" }, PUBLIC, PRICE_GUIDE],
  },
  herinashi: {
    ...own("herinashi-tatami"),
    title: "葛飾区の縁なし畳・琉球畳",
    metaTitle: `葛飾区の縁なし畳・琉球畳｜半畳1枚${unitPrice(HERI_WASHI)}・6畳の費用`,
    description: `葛飾区で和室を縁なし畳にする費用は、和紙の半畳が1枚${unitPrice(HERI_WASHI)}、6畳（12枚）で${countPrice(HERI_WASHI, 12)}（税込の目安）。マンションの薄い畳、ゆがみのある木造の部屋、琉球畳との違いと費用を説明します。`,
    answer: [
      `縁の無い半畳の畳は、和紙で1枚${unitPrice(HERI_WASHI)}、樹脂で${unitPrice(HERI_RESIN)}です（税込の目安）。6畳の部屋には12枚を敷くので、和紙で${countPrice(HERI_WASHI, 12)}になります。`,
      "マンションのリビングに続く和室から、木造の6畳間まで、部屋を測って割り付けます。測ってから作るので、数日かかります。",
    ],
    pricesFirst: true,
    prices: [
      { row: HERI_WASHI, when: "色を選びたい部屋、リビングの隣の和室" },
      { row: HERI_RESIN, when: "水拭きをしたい部屋、ペットのいる部屋、お店の小上がり" },
      { row: RYUKYU, when: "七島い草で織った、本来の琉球畳" },
    ],
    priceNote: "芯の種類と、古い畳の処分で変わります。",
    sections: [
      {
        heading: "部屋の広さと、枚数・費用",
        table: {
          head: ["部屋", "半畳の枚数", "和紙", "樹脂"],
          rows: ([["4畳半", 9], ["6畳", 12], ["8畳", 16]] as const).map(([room, n]) => [room, `${n}枚`, countPrice(HERI_WASHI, n), countPrice(HERI_RESIN, n)]),
        },
        after: ["4畳半なら9枚で、中央に1枚を置く形にもできます。古い畳の処分と、床の高さの調整が要るときは、別にお見積もりします。"],
      },
      {
        heading: "葛飾区の住まいごとの、作り方の違い",
        table: {
          head: ["住まい", "起きやすいこと", "作り方"],
          rows: [
            ["マンションの、リビングに続く和室", "隣の板の床と高さをそろえるため、2〜3cmの薄い畳が入っている", "同じ厚みで作り、段差を出さない"],
            ["木造の6畳間", "部屋の四隅が直角ではなく、まっすぐ敷くと端がすく", "壁ぎわの畳だけ、部屋の形に合わせて切る"],
            ["2階の部屋、階段の狭い家", "1畳の畳が、階段を曲がりにくい", "半畳なので運びやすい"],
            ["お店の小上がり", "靴下や座布団で、角が擦れる", "樹脂を選び、傷んだ1枚だけを替えられるようにする"],
          ],
        },
        after: ["縁のある畳から縁なし畳に替えた、実際の部屋の前と後の写真は、[縁なし畳のページ](/services/herinashi-tatami)にあります。"],
      },
      {
        heading: "「琉球畳」を頼みたいとき",
        body: [
          `お店によって、縁の無い半畳の畳をすべて「琉球畳」と呼ぶことがあります。もとは、七島い草という草で織った丈夫な畳のことです。七島い草の畳は、1枚${unitPrice(RYUKYU)}（税込の目安）で、和紙や樹脂の縁なし畳とは値段も手ざわりも違います。`,
          "見た目をすっきりさせたいだけなら、和紙の縁なし畳で足ります。ざらっとした手ざわりと草の香りがほしいなら、七島い草です。",
        ],
        after: ["3つの畳の見分け方は、[琉球畳のページ](/services/ryukyu-tatami)で説明しています。"],
      },
    ],
    faqs: [
      { q: "今の畳の芯を使って、縁だけ無くせますか？", a: "できないことがほとんどです。縁なし畳は、畳表を角で折って張るため、芯の角がしっかりしている必要があります。1畳の畳を半畳に切っても、寸法が合いません。" },
      { q: "市松模様は、2色の畳を敷いているのですか？", a: "1色でも市松に見えます。畳の目の向きを1枚ごとに変えると、光の当たり方で色が違って見えます。2色を組み合わせることもできます。" },
      { q: "見本は見せてもらえますか？", a: "はい。伺うときに、色と織り方の見本をお持ちします。朝と夜、床や壁の近くで見てから決めてください。" },
      { q: "洋室の一角だけに敷けますか？", a: "敷けます。置くだけの薄い畳を並べる方法と、枠を作って小上がりにする方法があります。敷きたい広さと、床の写真を送ってください。" },
    ],
    contactTopic: "herinashi",
    image: { src: `${T}/tatami-room-herinashi-01.jpg`, alt: "縁の無い半畳の畳を、向きを変えて敷いた和室" },
    relatedServices: [{ label: "縁なし畳（材料の選び方と実際の写真）", href: "/services/herinashi-tatami" }, { label: "琉球畳", href: "/services/ryukyu-tatami" }, { label: "色のある畳", href: "/services/color-tatami" }, W_SHINCHOU],
    relatedPages: [WARD, MANSHON, { label: "今の暮らしに合う和室にする", href: "/purpose/modern-japanese-room" }, PRICE_GUIDE],
  },
  fusuma: {
    ...own("fusuma"),
    title: "葛飾区の襖の張替え",
    metaTitle: `葛飾区の襖の張替え｜1枚${unitPrice(FUSUMA)}・押入れ2枚${countPrice(FUSUMA, 2)}`,
    description: `葛飾区で襖の張替えを頼むと、標準の襖紙で1枚${unitPrice(FUSUMA)}、押入れの2枚で${countPrice(FUSUMA, 2)}（税込の目安）。場所ごとの枚数と費用、団地・木造・マンションの襖の違い、古い襖の捨て方を説明します。1枚から伺います。`,
    answer: [
      `葛飾区での襖の張替えは、標準の襖紙で1枚${unitPrice(FUSUMA)}です（税込の目安）。押入れの2枚なら${countPrice(FUSUMA, 2)}、部屋の仕切りの4枚なら${countPrice(FUSUMA, 4)}になります。`,
      "1枚からお見積もりします。襖を引き取って張り替え、数日でお返しします。都営住宅・UR・公社の部屋の襖紙は、住んでいる人が替えるものなので、直接ご依頼いただけます。",
    ],
    pricesFirst: true,
    prices: [
      { row: FUSUMA, when: "無地や、落ち着いた柄。住まいと貸す部屋の標準" },
      { row: FUSUMA_TOP, when: "客間や仏間、手ざわりにこだわるとき" },
    ],
    priceNote: "片面か両面か、縁と引手を替えるかで変わるため、お見積もりでは分けて書きます。",
    sections: [
      {
        heading: "場所ごとの、枚数と費用",
        table: {
          head: ["場所", "枚数", "費用（標準の襖紙）"],
          rows: [
            ["押入れ", "2枚", countPrice(FUSUMA, 2)],
            ["押入れと、上の小さな襖", "4枚", countPrice(FUSUMA, 4)],
            ["隣の部屋との仕切り", "4枚", countPrice(FUSUMA, 4)],
            ["6畳間の全部（押入れ2枚と仕切り4枚）", "6枚", countPrice(FUSUMA, 6)],
          ],
        },
        after: ["押入れの上の小さな襖（天袋）も、1枚と数えます。"],
      },
      {
        heading: "葛飾区の住まいごとの、襖の違い",
        table: {
          head: ["住まい", "多い襖", "頼む前に確かめること"],
          rows: [
            ["昔からの木造の家", "木の骨に紙を重ねた襖。何度でも張り替えられる", "敷居が下がって、閉めたときに三角のすき間ができていないか"],
            ["都営住宅・UR・公社", "板の襖が多い。洋室の側は壁紙のことがある", "襖紙は住んでいる人の負担。骨や縁は、住宅ごとに分かれる（[負担の表](/area/katsushika/public-housing)）"],
            ["分譲マンション", "軽い芯の襖。骨が無く、貼り重ねると反ることがある", "側面に縁の木があるか。横から見た写真があると分かる"],
            ["貸している部屋", "前の張替えの紙が、下に残っている", "日焼けは貸主、穴や落書きは借りていた人の負担"],
          ],
        },
        after: ["襖の種類が分からないときは、引手のまわりと、横から見た写真を送ってください。写真から、張り替えられるかをお答えします。"],
      },
      {
        heading: "張り替えずに、襖ごと替えるとき",
        body: ["骨が折れている、反って閉まらない、紙を何度も重ねて重くなった襖は、襖ごと作り替えるほうがよいことがあります。"],
        after: ["葛飾区で古い襖を捨てるときは、粗大ごみで1枚300円です。自分で区の施設に持ち込むと無料になります。どちらも先に申し込みが要ります。"],
      },
    ],
    faqs: [
      { q: "襖1枚だけでも、葛飾区の中なら来てもらえますか？", a: "はい。1枚からお見積もりします。ほかに破れた障子や網戸があれば、同じ日に見るほうが、伺う回数が減ります。" },
      { q: "張り替えているあいだ、押入れが丸見えになりませんか？", a: "お返しするまで、開いたままになります。見られたくない物があるときは、突っぱり棒と布で隠しておくと安心です。" },
      { q: "柄は選べますか？", a: "はい。見本帳をお持ちします。隣の部屋の襖と柄をそろえたいときは、今の柄の写真を送ってください。同じ柄が無いときは、近いものを選びます。" },
      { q: "猫が破ります。丈夫な紙はありますか？", a: "表面が樹脂の襖紙は、爪が通りにくく、汚れを拭けます。まったく破れないわけではないので、下のほうだけ板を張る方法もあります。" },
    ],
    sources: [SOURCES.toei, SOURCES.ur, SOURCES.jkk, SOURCES.katsushikaBulkyList],
    contactTopic: "fusuma",
    image: { src: `${F}/fusuma-installation-02.jpg`, alt: "作業台で、襖に紙を張る" },
    relatedServices: [{ label: "襖の張替え（襖の作りと張替え方）", href: "/fusuma" }, W_SHOJI, W_AMIDO, W_OMOTEGAE],
    relatedPages: [WARD, PUBLIC, { label: "襖に穴があいた・破れた", href: "/problems/fusuma-hole" }, { label: "襖紙の種類と選び方", href: "/column/fusuma-type-material-guide" }],
  },
  shoji: {
    ...own("shoji"),
    title: "葛飾区の障子の張替え",
    metaTitle: `葛飾区の障子の張替え｜1枚${unitPrice(SHOJI)}・4枚${countPrice(SHOJI, 4)}と、日数`,
    description: `葛飾区で障子の張替えを頼むと、普通の障子紙で1枚${unitPrice(SHOJI)}、4枚で${countPrice(SHOJI, 4)}（税込の目安）。結露するマンションの窓、木造の縁側、猫のいる部屋での紙の選び方と、団地での負担を説明します。1枚から伺います。`,
    answer: [
      `葛飾区での障子の張替えは、普通の障子紙で1枚${unitPrice(SHOJI)}、4枚で${countPrice(SHOJI, 4)}です（税込の目安）。1枚からお見積もりします。`,
      "引き取って、古い紙と、のりを落としてから張り、数日でお返しします。破れやすい部屋には、強い紙も選べます。",
    ],
    pricesFirst: true,
    prices: [
      { row: SHOJI, when: "明るく、張り替えやすい標準の紙" },
      { row: SHOJI_STRONG, when: "猫や子どものいる部屋、結露する窓の内側" },
    ],
    priceNote: "桟（さん）が折れているときの直しは、別にお見積もりします。",
    sections: [
      {
        heading: "枚数ごとの費用",
        table: {
          head: ["場所", "枚数", "費用（普通の障子紙）"],
          rows: [
            ["腰の高さの窓", "2枚", countPrice(SHOJI, 2)],
            ["ベランダや庭に出る窓", "4枚", countPrice(SHOJI, 4)],
            ["6畳間の、窓2か所", "6枚", countPrice(SHOJI, 6)],
          ],
        },
        after: ["下の半分が上がる障子（雪見障子）は、上げ下げする小さな障子も1枚と数えます。"],
      },
      {
        heading: "葛飾区の住まいごとの、紙の選び方",
        table: {
          head: ["住まい・部屋", "起きやすいこと", "選び方"],
          rows: [
            ["マンションの、北側の窓", "冬の結露で、下のほうの紙がはがれ、黒い点が出る", "水に強い紙にする。朝、窓の水を拭く"],
            ["木造の、縁側や広縁", "日に焼けて黄ばむ。桟が細かい", "普通の紙。のりを水で落とせるので、次も張り替えやすい"],
            ["都営住宅・UR・公社", "入居したときの紙のまま、黄ばんでいる", "障子紙は住んでいる人の負担（[負担の表](/area/katsushika/public-housing)）"],
            ["猫・小さい子どものいる部屋", "指や爪で、すぐ穴があく", "[破れにくい障子紙](/shoji/strong-paper)。上のほうだけ普通の紙にする方法もある"],
          ],
        },
      },
      {
        heading: "自分で張るか、頼むか",
        body: [
          "2〜4枚で、桟が折れていなければ、自分でも張れます。古い紙を水ではがし、桟を1日乾かしてから、のりで張ります。",
          "6枚より多い、桟が細かい、天井に近い高い障子、強い紙をはがすのが大変、という場合は、頼むほうが早く終わります。",
        ],
        after: ["葛飾区で古い障子を捨てるときは、粗大ごみで1枚300円、自分で持ち込むと無料です。先に申し込みが要ります。"],
      },
    ],
    faqs: [
      { q: "年末に、間に合うように頼めますか？", a: "12月は、障子と襖の張替えが重なる時期です。11月のうちに枚数と写真を送っていただくと、日を選びやすくなります。" },
      { q: "破れた1か所だけ、直せますか？", a: "はい。桟で囲まれた1マスだけなら、同じ紙を切って張ることができます。まわりが黄ばんでいると目立つので、その障子の全部を張り替えるほうが、きれいに見えます。" },
      { q: "預けているあいだ、外から部屋が見えますか？", a: "障子の無い窓だけになります。通りに面した部屋は、カーテンか布を用意しておいてください。" },
      { q: "カーテンに替えたいので、障子を外すだけでも頼めますか？", a: "外した障子は、葛飾区の粗大ごみで1枚300円です。カーテンのレールを付ける工事は、窓の写真を見てからお答えします。" },
    ],
    sources: [SOURCES.toei, SOURCES.ur, SOURCES.jkk, SOURCES.katsushikaBulkyList],
    contactTopic: "fusuma",
    image: { src: `${S}/shoji-installation-02.jpg`, alt: "障子に紙を張る" },
    relatedServices: [{ label: "障子の張替え（紙と形の説明）", href: "/shoji" }, W_FUSUMA, W_AMIDO, W_OMOTEGAE],
    relatedPages: [WARD, PUBLIC, { label: "障子が破れた", href: "/problems/shoji-tear" }, { label: "障子紙の種類と選び方", href: "/column/shoji-type-material-guide" }],
  },
  amido: {
    ...own("amido"),
    title: "葛飾区の網戸の張替え",
    metaTitle: `葛飾区の網戸の張替え｜1枚${unitPrice(AMIDO)}・4枚${countPrice(AMIDO, 4)}。1枚から`,
    description: `葛飾区で網戸の張替えを頼むと、標準の網で1枚${unitPrice(AMIDO)}、4枚で${countPrice(AMIDO, 4)}（税込の目安）。網だけ替えるか枠ごと替えるかの見分け方、マンションの上の階、都営やURの部屋、猫や小さな虫のための網を説明します。`,
    answer: [
      `葛飾区での網戸の張替えは、標準の網で1枚${unitPrice(AMIDO)}、4枚で${countPrice(AMIDO, 4)}です（税込の目安）。1枚からお見積もりします。`,
      "枠が曲がっていなければ、網を張り替えて使い続けられます。網を押して、白い粉が付く、たるんだまま戻らないなら、替えどきです。",
    ],
    pricesFirst: true,
    prices: [
      { row: AMIDO, when: "ふだん使いの窓" },
      { row: AMIDO_TOP, when: "猫や犬がいる窓、小さな虫を減らしたい窓" },
    ],
    priceNote: "玄関の網戸や、巻き取り式、折りたたむ形の網戸は、写真を見てからお答えします。",
    sections: [
      {
        heading: "網だけ替えるか、網戸ごと替えるか",
        table: {
          head: ["見るところ", "網だけ替える", "網戸ごと替える"],
          rows: [
            ["枠", "まっすぐで、すき間なく閉まる", "曲がっている。角がはずれている"],
            ["動き", "軽く動く。または、戸車だけが重い", "戸車を替えても、レールから外れる"],
            ["網", "破れ、たるみ、白い粉", "—"],
            ["押さえのゴム", "硬くなっていたら、網と一緒に替える", "—"],
          ],
        },
        after: ["網戸ごと替えるときは、窓のメーカーと型番が分かると、合うものを探せます。窓の枠の隅に貼ってあるシールの写真を送ってください。"],
      },
      {
        heading: "葛飾区の住まいごとに、気をつけること",
        table: {
          head: ["住まい", "気をつけること"],
          rows: [
            ["マンションの上の階", "外すときに落とすと危険です。自分で外さず、付いたままの写真を送ってください"],
            ["都営住宅・UR・公社", "URと公社の一般賃貸では、網の張替えは住んでいる人の負担です。都営住宅は、頼む前に窓口で確かめてください（[負担の表](/area/katsushika/public-housing)）"],
            ["木造の家", "窓の大きさがそろっていないので、1枚ずつ測ります。柱が動いて、網戸が閉まりにくいこともあります"],
            ["川や公園に近い家", "目の細かい網にすると、小さな虫が入りにくくなります。風は少し弱まります"],
          ],
        },
      },
      {
        heading: "頼むのによい時期",
        body: ["虫が増える前の、4月から5月までに済ませると、窓を開けたい日に間に合います。真夏は、網戸の無いあいだ窓を開けにくくなります。"],
        after: ["葛飾区で古い網戸を捨てるときは、粗大ごみで1枚300円、自分で区の施設に持ち込むと無料です。先に申し込みが要ります。"],
      },
    ],
    faqs: [
      { q: "網戸1枚だけでも頼めますか？", a: "はい。窓の大きさが分かる写真を送ってください。襖や障子も気になっていれば、同じ日に見るほうが、伺う回数が減ります。" },
      { q: "網の種類は、どう選べばいいですか？", a: "ふだん使いなら標準の網、小さな虫が気になる窓は細かい網、猫や犬が前足をかける窓は糸の太い網です。違いは[網戸の網の種類](/column/amido-replacement-guide)の表で見られます。" },
      { q: "猫が網戸を開けて、外に出ないか心配です。", a: "網を強くしても、網戸が横に動けば出てしまいます。網戸の動きを止める金具を一緒に付けると安心です。窓の形で使えるものが違うので、写真でお知らせください。" },
      { q: "網を替えたのに、虫が入ります。", a: "網戸と窓のあいだの毛がすり減っているか、網戸を窓の左側に置いて、窓を半分だけ開けているときに、すき間ができます。部屋の中から見て右側に網戸を置いてください。" },
    ],
    sources: [SOURCES.ur, SOURCES.jkk, SOURCES.katsushikaBulkyList],
    contactTopic: "fusuma",
    image: { src: `${S}/shoji-installation-03.jpg`, alt: "窓のそばで、建具を入れる作業" },
    relatedServices: [{ label: "襖・障子・網戸の張替え", href: "/services/fusuma-shoji-amido" }, W_SHOJI, W_FUSUMA],
    relatedPages: [WARD, { label: "網戸の網の種類と、張替えの時期", href: "/column/amido-replacement-guide" }, PUBLIC],
  },
  restoration: {
    ...own("restoration"),
    title: "葛飾区の原状回復（畳・襖・壁紙・床）",
    metaTitle: `葛飾区の原状回復｜1R ${unitPrice(ONE_ROOM)}・2DK ${unitPrice(TWO_DK)}。畳だけでも`,
    description: `葛飾区の貸している部屋の原状回復は、畳を含む1Rで${unitPrice(ONE_ROOM)}、2DKで${unitPrice(TWO_DK)}（税込の目安）。木造アパート・マンション・貸家で先に確かめること、退去から次の入居までの日数、写真付きの報告書を説明します。`,
    answer: [
      `葛飾区の賃貸の原状回復は、畳を含む1Rで${unitPrice(ONE_ROOM)}、1LDKで${unitPrice(ONE_LDK)}、和室が2部屋ある2DKで${unitPrice(TWO_DK)}が目安です（税込・一式）。`,
      `畳だけ、襖だけでもお受けします。6畳の表替えと襖4枚なら、${sumPrice([[CHINA, 6], [FUSUMA, 4]])}です。工事ごとに分けた見積書と、前と後の写真の報告書をお出しします。`,
    ],
    pricesFirst: true,
    prices: [
      { row: ONE_ROOM, when: "畳の表替え、襖、壁紙の一部をまとめて" },
      { row: ONE_LDK, when: "壁紙、床の傷み、建具をまとめて" },
      { row: TWO_DK, when: "畳12枚、襖、障子、壁紙をまとめて" },
      { row: CHINA, when: "貸す部屋の畳の標準" },
    ],
    priceNote: "一式の金額は、傷みの範囲で変わります。ハウスクリーニング、設備の交換、残った荷物の処分は含みません。",
    sections: [
      {
        heading: "葛飾区の貸す部屋で、先に確かめること",
        body: ["葛飾区の住まいの32.2%は民間の賃貸で、その約30%が、建ってから30年以上たっています（平成30年）。古い建物ほど、畳を上げたあとに分かることが多くなります。"],
        table: {
          head: ["建物", "先に確かめること"],
          rows: [
            ["木造のアパート", "畳の下の床板。砂壁に壁紙を貼れるか。2006年より前の建物は、壁や床をはがす前の石綿の調査"],
            ["鉄骨・コンクリートのマンション", "工事の届け出と、作業できる曜日。エレベーターの養生"],
            ["一戸建ての貸家", "和室の数と、襖・障子の枚数。長く住んだあとは、畳の芯まで傷んでいることがある"],
            ["店・事務所のあった所", "契約書に書かれた、戻す範囲（[店舗・事務所の原状回復](/restoration/store)）"],
          ],
        },
        after: ["畳だけを替えるときは、石綿の調査は要りません。壁紙や床をはがすときの決まりは、[賃貸の原状回復](/restoration/rental)で説明しています。"],
      },
      {
        heading: "退去から、次の入居まで",
        steps: [
          "部屋番号、間取り、退去の日、次の入居の日をお知らせください。空く前でも、写真があれば概算をお返事します。",
          "空いたら伺います。立ち会いが難しいときは、鍵をお預かりするか、キーボックスを使います。",
          "工事ごとに分けた見積書をお出しします。借りていた人に求める分は、畳は枚数、壁紙は面ごとに分けて書きます。",
          "壁紙、床、襖と障子、畳の順に直します。1部屋の壁紙と畳なら、1〜2日が目安です。",
          "前と後の写真を付けた報告書をお渡しします。",
        ],
      },
      {
        heading: "立場ごとのご案内",
        list: [
          "管理会社の方：複数の部屋の進め方、写真の報告書、請求の分け方（[管理会社の方へ](/business/property-management)）",
          "持ち主の方：どこを直すと、次の入居につながるか（[賃貸のオーナーの方へ](/business/rental-owner)）",
          "借りている方：退去の費用の、分かれ方（[賃貸の退去で、費用は誰が払う？](/column/rental-tatami-guide-tenant)）",
        ],
      },
    ],
    faqs: [
      { q: "葛飾区の中なら、1部屋でも頼めますか？", a: "はい。1部屋の畳だけ、襖の数枚だけでもお見積もりします。同じ建物の何部屋かをまとめると、伺う回数と運ぶ手間が減ります。" },
      { q: "次の入居まで、10日しかありません。", a: "壁紙と畳だけなら、間に合うことがあります。部屋の写真と、入居の日を先に送ってください。できる範囲と順番をお返事します。" },
      { q: "空室が長く続いている和室を、どうするか迷っています。", a: "和室のまま直す、縁なし畳にする、板の床にする、の3つの費用を[空室が続く部屋の直し方](/business/vacancy-measures)でくらべています。" },
      { q: "葛飾区の外にも、部屋を持っています。", a: "隣の足立区・江戸川区・墨田区や、松戸市・三郷市・八潮市もご相談ください。住所と部屋数をお知らせいただければ、まとめて予定を組みます。" },
    ],
    sources: [KATSUSHIKA_SOURCES.housing, SOURCES.mlit],
    contactTopic: "restoration",
    image: { src: `${R}/restoration-vacant-check-02.jpg`, alt: "空いた部屋を確かめる" },
    relatedServices: [{ label: "賃貸の原状回復（負担の分け方）", href: "/restoration/rental" }, W_OMOTEGAE, W_FUSUMA, W_INTERIOR],
    relatedPages: [WARD, TENANT, { label: "管理会社の方へ", href: "/business/property-management" }, { label: "賃貸のオーナーの方へ", href: "/business/rental-owner" }],
  },
  interior: {
    ...own("interior"),
    title: "葛飾区の壁紙と床の張替え・和室リフォーム",
    metaTitle: `葛飾区の壁紙・床の張替え｜6畳の壁${countPrice(WALL, 30)}・床${countPrice(CUSHION, 9.3)}`,
    description: `葛飾区で壁紙や床の張替えを頼む費用は、6畳の壁で${countPrice(WALL, 30)}、クッションフロアの床で${countPrice(CUSHION, 9.3)}（税込の目安）。マンションの床の音の決まり、古い木造の床下、団地の申請、介護保険が使える工事を説明します。`,
    answer: [
      `葛飾区での壁紙の張替えは、6畳の部屋の壁（約30m²）で${countPrice(WALL, 30)}、床は、6畳のクッションフロアで${countPrice(CUSHION, 9.3)}です（税込の目安）。`,
      "壁1面だけ、トイレの床だけでもお見積もりします。畳・襖・障子と一緒に頼むと、家具を動かすのが1回で済みます。",
    ],
    pricesFirst: true,
    prices: [
      { row: WALL, when: "部屋の壁の標準" },
      { row: CEILING, when: "天井も一緒に明るくするとき" },
      { row: CUSHION, when: "台所、洗面所、トイレ、貸す部屋" },
      { row: TILE, when: "玄関、店の床。傷が付きにくい" },
      { row: FLOOR_OVER, when: "今の床の上に、薄い板の床を貼る" },
    ],
    priceNote: "はがした材料の処分、下地の直し、家具の移動が要るときは、別にお見積もりします。",
    sections: [
      {
        heading: "葛飾区の住まいごとに、先に確かめること",
        table: {
          head: ["住まい", "先に確かめること", "くわしいページ"],
          rows: [
            ["分譲マンション", "工事の届け出と、床の材料の決まり。畳を板の床に替えると、下の階への音の決まりにかかることがある", "[マンションの和室](/column/katsushika-manshon-tatami)"],
            ["古い木造の家", "床下の湿気と、根太の傷み。砂壁に壁紙を貼るための下地。石綿の調査", "[和室リフォーム](/interior/house-renovation)"],
            ["都営住宅・UR・公社", "壁紙や床を替える前に、窓口に確かめる。畳を板の床に替えるのは、認められないことがある", "[都営・UR・公社の決まり](/area/katsushika/public-housing)"],
            ["要支援・要介護の方がいる家", "畳を滑りにくい床に替える工事は、20万円まで介護保険の対象。申請は工事の前", "[介護保険で床を替える](/area/katsushika/kaigo-jutaku-kaishu)"],
            ["店・事務所", "休みの日と、消防への届け出。燃えにくい材料の決まり", "[店舗・事務所の内装](/interior/store-interior)"],
          ],
        },
      },
      {
        heading: "6畳の部屋を直すときの費用",
        table: {
          head: ["直すところ", "広さの目安", "費用"],
          rows: [
            ["壁の1面だけ", "約8m²", countPrice(WALL, 8)],
            ["壁の全部", "約30m²", countPrice(WALL, 30)],
            ["壁の全部と天井", "約39m²", sumPrice([[WALL, 30], [CEILING, 9.3]])],
            ["床（クッションフロア）", "約9.3m²", countPrice(CUSHION, 9.3)],
            ["床（フロアタイル）", "約9.3m²", countPrice(TILE, 9.3)],
            ["床（今の床に板を上貼り）", "約9.3m²", countPrice(FLOOR_OVER, 9.3)],
          ],
        },
        after: ["壁の広さは、窓や戸を引く前の目安です。ほかの広さは、[壁紙](/interior/cross)、[床](/interior/floor)のページの表をご覧ください。"],
      },
      {
        heading: "和室を直すときの順番",
        steps: [
          "畳を上げて、床板と床下を見ます。",
          "天井と壁の、下地を直して壁紙を貼ります。",
          "床を貼るか、畳を入れます。",
          "襖と障子を入れて、開け閉めを確かめます。",
        ],
        after: ["畳のまま直す、縁なし畳にする、板の床にする、の3つの費用は、[和室リフォーム](/interior/house-renovation)でくらべています。"],
      },
    ],
    faqs: [
      { q: "住みながら、壁紙を張り替えられますか？", a: "はい。6畳の壁と天井で、1日ほどです。家具を部屋の中央に集めて、布をかけて進めます。1部屋ずつ、日を分けることもできます。" },
      { q: "トイレや洗面所の床だけでも頼めますか？", a: "はい。半日〜1日で終わります。便器を外さずに張れるかは、写真を見てお答えします。" },
      { q: "お風呂や台所の設備も替えられますか？", a: "お風呂・台所・トイレの設備の交換は、当店の工事には入っていません。設備の工事のあとの、壁紙と床の張替えはお受けします。" },
      { q: "何社かの見積もりを、くらべてもいいですか？", a: "はい。壁紙は「m」と「m²」が混ざると、安く見えることがあります。単位をそろえてくらべてください。見方は[壁紙の張替え](/interior/cross)で説明しています。" },
    ],
    sources: [SOURCES.kaigo, SOURCES.toei],
    contactTopic: "interior",
    image: { src: `${I}/interior-residential-workers-01.jpg`, alt: "部屋の壁と床を仕上げる作業" },
    relatedServices: [{ label: "和室リフォーム", href: "/interior/house-renovation" }, { label: "壁紙の張替え", href: "/interior/cross" }, { label: "床の張替え", href: "/interior/floor" }, W_HERINASHI],
    relatedPages: [WARD, KAIGO, PUBLIC, W_RESTORATION],
  },
} as const satisfies Record<string, ServiceGuide>;

/** 葛飾区 × 工事のページの一覧（サイトマップ・区のページの案内・自動投稿の内部リンクに使う） */
export const KATSUSHIKA_SERVICE_LIST: ServiceGuide[] = Object.values(KATSUSHIKA_SERVICES);
