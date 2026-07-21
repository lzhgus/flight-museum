import type { LocalText } from '../i18n';

// 站内文字导览（内容依据航空常识与公开资料改写）。

export interface ArticleSection {
  heading: LocalText;
  paragraphs: { zh: string; en: string }[];
}

export interface Article {
  id: string;
  title: LocalText;
  subtitle: LocalText;
  sections: ArticleSection[];
}

export const articles: Article[] = [
  {
    id: 'history',
    title: { zh: '飞机简史', en: 'A Short History of Flight' },
    subtitle: {
      zh: '从滑翔机模型到多功能战斗机的一百年',
      en: 'A century from glider models to multirole fighters',
    },
    sections: [
      {
        heading: { zh: '定翼思想的诞生', en: 'The fixed-wing idea' },
        paragraphs: [
          {
            zh: '1804 年，英国人乔治·凯利在旋转臂上试验了一种滑翔机模型，第一次将鸟类飞行原理进行人为的模仿，并提出了最早的"定翼"思想。',
            en: 'In 1804, Englishman George Cayley tested a model glider on a whirling arm — the first deliberate imitation of how birds fly, and the seed of the "fixed-wing" idea.',
          },
          {
            zh: '19 世纪末，日后享誉世界的莱特兄弟（威尔伯·莱特、奥维尔·莱特）进入了航空研究领域。兄弟俩在总结前人经验和教训的基础上，开始了滑翔飞行试验。很快，他们完全弄清了一架成功的飞机所应具备的三要素：升举、推进和控制。',
            en: 'By the late 19th century, Wilbur and Orville Wright had entered the field. Building on the lessons of their predecessors, they began glider experiments and soon pinned down the three essentials of a successful airplane: lift, propulsion, and control.',
          },
          {
            zh: '在 1890 年秋季到 1902 年秋季之间，莱特兄弟陆续制造了三架全尺寸双翼滑翔机，并利用自制风洞开展机翼翼型实验。其中第三号滑翔机空重约 53 千克，在 1902 年秋开始试验时取得了巨大成功，前后共计飞行了 700 余次，性能十分出色。',
            en: 'Between 1890 and 1902 the brothers built three full-size biplane gliders and ran airfoil experiments in a homemade wind tunnel. Their No. 3 glider, weighing about 53 kg empty, flew more than 700 times from autumn 1902 with outstanding performance.',
          },
        ],
      },
      {
        heading: { zh: '飞行者一号', en: 'The Wright Flyer' },
        paragraphs: [
          {
            zh: '经过几年的努力，莱特兄弟的第一架飞机——"飞行者一号"终于问世。1903 年 12 月 17 日，"飞行者一号"在北卡罗来纳州进行试飞。当天总共进行了 4 次飞行，世界公认的第一次自由飞行由奥维尔·莱特驾驶，飞机在空中用 59 秒的时间飞行了 260 米。',
            en: 'Years of work produced the Wright Flyer. On December 17, 1903 it flew four times at Kitty Hawk; the longest flight — 260 meters in 59 seconds, flown by Orville — is recognized as the first free flight of a powered airplane.',
          },
          {
            zh: '此次飞行留空时间很短，但这是一项伟大的成就：它是人类历史上有动力、载人、持续、稳定、可操纵的重于空气的飞行器的首次成功飞行。这次成功飞行具有十分伟大的历史意义，为人类征服天空揭开了新的一页，同时也标志着航空飞机时代的来临。',
            en: 'Short as it was, it was the first successful flight of a powered, crewed, sustained, stable and controlled heavier-than-air machine — a new page in the conquest of the sky, and the dawn of the airplane age.',
          },
        ],
      },
      {
        heading: { zh: '战争的催化', en: 'War as catalyst' },
        paragraphs: [
          {
            zh: '飞机出现后的最初几年，基本上是一种娱乐的工具，主要用于竞赛和表演。但当第一次世界大战爆发后，这个"会飞的机器"逐渐被派上了用场。1909 年，美国陆军装备了第一架军用飞机，机上装有 1 台 30 马力的发动机，最大速度 68 千米/时。',
            en: 'In its first years the airplane was mostly a toy for races and shows. World War I changed that. As early as 1909, the US Army had fielded its first military aircraft — a 30 hp machine with a top speed of 68 km/h.',
          },
          {
            zh: '"一战"初期，军用飞机主要负责侦察、运输、校正火炮等辅助任务。转入阵地战以后，交战双方的侦察机开始频繁活动。为了有效阻止敌方侦察机执行任务，各国开始研制适用于空战的飞机。',
            en: 'Early in the war, aircraft scouted, ferried and spotted for artillery. Once the front froze into trenches, reconnaissance planes grew busy — and every nation began building machines to stop them.',
          },
          {
            zh: '世界上公认的第一种战斗机是法国的莫拉纳·索尔尼埃 L 型飞机。随后，德国研制出了更加先进的"射击同步协调器"并安装在"福克"战斗机上，从根本上改变了空战的方式，并从此确立了战斗机这种武器的典型布置形式。',
            en: 'The French Morane-Saulnier L is generally regarded as the first fighter. Germany then perfected the interrupter gear and mounted it on the Fokker — a leap that transformed air combat and fixed the classic layout of the fighter.',
          },
        ],
      },
      {
        heading: { zh: '喷气时代', en: 'The jet age' },
        paragraphs: [
          {
            zh: '在第二次世界大战中，飞机开始成为战争的主角。到"二战"开始时，战机已经得到了很好的发展，各种不同作战用途的战机也应运而生，如截击机、歼击机、战斗轰炸机、俯冲轰炸机、鱼雷轰炸机等。',
            en: 'In World War II the airplane became a protagonist of war. Specialized types proliferated: interceptors, fighters, fighter-bombers, dive bombers, torpedo bombers.',
          },
          {
            zh: '"二战"末期，德国开始使用 Me 262 喷气式战斗机，最大飞行速度达 960 千米/时。战后，喷气式战斗机普遍代替了活塞式战斗机，飞行的速度和高度都得到了迅速提高。',
            en: 'Late in the war Germany fielded the Me 262 jet fighter, reaching 960 km/h. After the war, jets rapidly replaced piston fighters and both speed and altitude records climbed quickly.',
          },
          {
            zh: '20 世纪 50 年代初，首次出现了喷气式战斗机空战的场面。苏联制造的米格-15 和美国制造的 F-86"佩刀"都采用后掠翼布局，飞行速度都接近音速。20 世纪 60 年代以后，战斗机的最大速度已超过 2 倍音速，配备武器已从机炮、火箭发展为空对空导弹。',
            en: 'The early 1950s saw the first jet-versus-jet dogfights: the swept-wing MiG-15 and F-86 Sabre, both near-sonic. By the 1960s fighters exceeded Mach 2, trading guns and rockets for air-to-air missiles.',
          },
          {
            zh: '到了 21 世纪初，战斗机基本是多功能战斗机，更加强调作战的灵活性——既能同对手进行空战，又拥有强大的对地攻击火力，能以尽量少的架次完成尽量多的任务。',
            en: 'By the early 21st century the fighter had become a multirole machine, prized for flexibility — able to dogfight, strike the ground with precision, and do more in a single sortie.',
          },
        ],
      },
    ],
  },
  {
    id: 'classification',
    title: { zh: '飞机分类', en: 'How Aircraft Are Classified' },
    subtitle: {
      zh: '用途、构造、动力、速度、航程——五个维度看懂飞机家族',
      en: 'Purpose, structure, power, speed and range — five ways to read the aircraft family',
    },
    sections: [
      {
        heading: { zh: '按用途', en: 'By purpose' },
        paragraphs: [
          {
            zh: '以用途为标准分类，飞机可分为军用飞机与民用飞机两大类型。按不同的军事用途，军用飞机又可分为：战斗机（又叫歼击机）、攻击机（又叫强击机）、截击机、轰炸机、反潜机、侦察机、预警机、电子战机、军用运输机、空中加油机、无人机和靶机等。',
            en: 'By purpose, aircraft fall into military and civil types. Military roles include fighters, attackers (strike aircraft), interceptors, bombers, anti-submarine aircraft, reconnaissance, early-warning, electronic-warfare, transports, tankers, drones and target aircraft.',
          },
          {
            zh: '民用飞机则泛指一切非军事用途的飞机，包括客机、货机、邮政机、公务机、农林业用飞机、救火用飞机、救护机、试验研究机、教练机等。',
            en: 'Civil aircraft cover every non-military role: airliners, freighters, mail planes, business jets, agricultural and forestry aircraft, water bombers, air ambulances, research aircraft and trainers.',
          },
        ],
      },
      {
        heading: { zh: '按构造', en: 'By structure' },
        paragraphs: [
          {
            zh: '由于飞机构造复杂，因此按构造分类就会显得种类繁多。如按机翼的数量可以将飞机分为单翼机、双翼机和多翼机。按机翼平面形状分类可以分为平直翼飞机、后掠翼飞机、前掠翼飞机和三角翼飞机等。',
            en: 'Structure offers endless categories. Count the wings and you get monoplanes, biplanes and triplanes; read the planform and you get straight, swept, forward-swept and delta wings.',
          },
        ],
      },
      {
        heading: { zh: '按发动机', en: 'By engine' },
        paragraphs: [
          {
            zh: '以发动机类型为标准分类，飞机可分为螺旋桨飞机和喷气式飞机。螺旋桨飞机包括活塞螺旋桨式飞机和涡轮螺旋桨式飞机。喷气式飞机主要包括涡轮喷气式、涡轮风扇式和涡轮螺旋桨式，另外还有处于发展阶段的冲压式。',
            en: 'By engine type there are propeller aircraft (piston or turboprop) and jets (turbojet, turbofan, and the still-experimental ramjet).',
          },
          {
            zh: '以发动机数量为标准分类，飞机可分为单发（动机）飞机、双发（动机）飞机、三发（动机）飞机、四发（动机）飞机、六发（动机）飞机、八发（动机）飞机。',
            en: 'By engine count: single, twin, three-, four-, six- and even eight-engined aircraft.',
          },
        ],
      },
      {
        heading: { zh: '按飞行速度', en: 'By speed' },
        paragraphs: [
          {
            zh: '以飞行速度为标准分类，飞机可分为亚音速飞机和超音速飞机。亚音速飞机又分低亚音速飞机（飞行速度低于 400 千米/时）和高亚音速飞机（飞行速度为 0.8～0.9 马赫）。多数喷气式飞机为高亚音速飞机。超音速飞机则是指速度能超过音速的飞机。',
            en: 'By speed: subsonic and supersonic. Subsonic splits into low (under 400 km/h) and high (Mach 0.8–0.9, where most jets cruise). A supersonic aircraft is simply one that can outrun sound.',
          },
        ],
      },
      {
        heading: { zh: '按航程', en: 'By range' },
        paragraphs: [
          {
            zh: '以航程为标准分类，飞机可分为近程飞机、中程飞机和远程飞机。远程飞机的航程为 11000 千米左右，可以完成中途不着陆的洲际跨洋飞行。中程飞机的航程为 3000 千米左右，近程飞机的航程一般小于 1000 千米。',
            en: 'By range: short, medium and long haul. Long-range aircraft fly some 11,000 km — intercontinental, nonstop across oceans; medium-range about 3,000 km; short-range usually under 1,000 km.',
          },
          {
            zh: '近程飞机一般用于支线，因此又称为支线飞机。中、远程飞机一般用于国内干线和国际航线，又称为干线飞机。',
            en: 'Short-haul machines serve the regional "feeder" lines; medium- and long-haul aircraft work the trunk routes, domestic and international.',
          },
        ],
      },
    ],
  },
];

export function findArticle(id: string): Article | undefined {
  return articles.find((a) => a.id === id);
}
