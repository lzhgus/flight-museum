import type { LocalText } from '../i18n';

// 展品与分类目录：数据驱动，新增飞机只需在此追加记录并实现对应模型工厂。

export interface Aircraft {
  /** 路由 id，如 'flyer-1903' */
  id: string;
  /** 中文名 */
  name: string;
  /** 英文/原文名 */
  nameEn: string;
  /** 所属分类 id */
  category: string;
  /** 首飞年份 */
  year: number;
  /** 研制国家（双语） */
  country: LocalText;
  /** 一句话简介（双语） */
  tagline: LocalText;
  /** 详细介绍段落（双语） */
  intro: { zh: string[]; en: string[] };
  /** 参数表（双语键值） */
  specs: { key: LocalText; value: LocalText }[];
  /** 模型注册表 key（src/models/registry.ts）；无模型则为 undefined（筹备中） */
  model?: string;
}

export interface Category {
  id: string;
  name: LocalText;
  desc: LocalText;
}

export const categories: Category[] = [
  {
    id: 'civil-heli',
    name: { zh: '民用直升机', en: 'Civil Helicopters' },
    desc: {
      zh: '垂直起降的灵活多面手：救援、警用、观光与通勤。',
      en: 'Agile all-rounders of vertical flight: rescue, police, sightseeing and shuttle.',
    },
  },
  {
    id: 'business-jet',
    name: { zh: '公务机', en: 'Business Jets' },
    desc: {
      zh: '为效率而生的空中办公室，连接城市与城市的时间机器。',
      en: 'Flying offices built for speed — time machines between cities.',
    },
  },
  {
    id: 'airliner',
    name: { zh: '民航客机', en: 'Airliners' },
    desc: {
      zh: '现代生活的空中动脉，把世界压缩成一天的旅程。',
      en: 'The arteries of modern life, shrinking the planet into a day’s journey.',
    },
  },
  {
    id: 'cargo',
    name: { zh: '民用货机', en: 'Cargo Aircraft' },
    desc: {
      zh: '全球贸易的无名英雄，夜色中往返于各大洲之间。',
      en: 'Unsung heroes of global trade, crossing continents through the night.',
    },
  },
  {
    id: 'fighter',
    name: { zh: '固定翼作战飞机', en: 'Combat Aircraft' },
    desc: {
      zh: '战斗机、攻击机、轰炸机——百年空战史的钢铁主角。',
      en: 'Fighters, attackers, bombers — the steel protagonists of a century of air combat.',
    },
  },
  {
    id: 'military-heli',
    name: { zh: '军用直升机', en: 'Military Helicopters' },
    desc: {
      zh: '树梢高度的战场出租车：运输、武装与反潜。',
      en: 'Battlefield taxis at treetop height: transport, gunships and submarine hunters.',
    },
  },
];

export const aircraftList: Aircraft[] = [
  {
    id: 'flyer-1903',
    name: '飞行者一号',
    nameEn: 'Wright Flyer I',
    category: 'milestone',
    year: 1903,
    country: { zh: '美国', en: 'United States' },
    tagline: {
      zh: '人类历史上第一架有动力、载人、持续、可操纵的重于空气的飞行器。',
      en: 'The first powered, crewed, sustained and controllable heavier-than-air flying machine in human history.',
    },
    intro: {
      zh: [
        '1903 年 12 月 17 日，北卡罗来纳州小鹰镇的海滩上，莱特兄弟制造的"飞行者一号"完成了人类首次有动力的持续飞行。当天共飞行 4 次，其中世界公认的第一次自由飞行由奥维尔·莱特驾驶，飞机在空中用 59 秒的时间飞行了 260 米。',
        '这架飞机采用鸭式双翼布局：升降舵装在机头之前，双螺旋桨装在机翼之后，通过链条由一台 12 马力的自制汽油发动机驱动，并且两个螺旋桨反向旋转以抵消扭矩。飞行员俯卧在下翼上，通过臀部滑架带动钢索扭转机翼来控制滚转——这就是著名的"机翼扭曲"技术。',
        '这次飞行留空时间很短，但它是人类历史上一项伟大的成就，为征服天空揭开了新的一页，也标志着航空飞机时代的来临。',
      ],
      en: [
        'On December 17, 1903, on the beach at Kitty Hawk, North Carolina, the Wright brothers’ Flyer made humanity’s first powered, sustained flights. Four flights were made that day; the longest, widely recognized as the first true free flight, covered 260 meters in 59 seconds with Orville Wright at the controls.',
        'The aircraft used a canard biplane layout: the elevator sat ahead of the wings, two pusher propellers behind them, chain-driven by a homemade 12-horsepower gasoline engine and counter-rotating to cancel torque. The pilot lay prone on the lower wing, sliding a hip cradle to twist the wings for roll control — the famous “wing warping”.',
        'The flight was brief, but it was a monumental achievement: it opened a new chapter in humanity’s conquest of the sky and marked the beginning of the airplane age.',
      ],
    },
    specs: [
      { key: { zh: '翼展', en: 'Wingspan' }, value: { zh: '12.3 米', en: '12.3 m' } },
      { key: { zh: '机长', en: 'Length' }, value: { zh: '6.4 米', en: '6.4 m' } },
      { key: { zh: '机高', en: 'Height' }, value: { zh: '2.7 米', en: '2.7 m' } },
      { key: { zh: '起飞重量', en: 'Takeoff weight' }, value: { zh: '约 274 千克', en: '~274 kg' } },
      {
        key: { zh: '发动机', en: 'Engine' },
        value: { zh: '12 马力 直列四缸汽油机', en: '12 hp inline-4 gasoline' },
      },
      { key: { zh: '最大速度', en: 'Max speed' }, value: { zh: '约 48 千米/时', en: '~48 km/h' } },
      {
        key: { zh: '首飞日期', en: 'First flight' },
        value: { zh: '1903 年 12 月 17 日', en: 'December 17, 1903' },
      },
      {
        key: { zh: '首飞地点', en: 'Location' },
        value: { zh: '美国北卡罗来纳州 小鹰镇', en: 'Kitty Hawk, North Carolina, USA' },
      },
    ],
    model: 'wrightFlyer',
  },
  {
    id: 'b2-spirit',
    name: 'B-2"幽灵"',
    nameEn: 'B-2 Spirit',
    category: 'fighter',
    year: 1989,
    country: { zh: '美国', en: 'United States' },
    tagline: {
      zh: '目前世界上唯一的隐身战略轰炸机——翼展 52 米的巨翼，在雷达上却只有一只鸟的回波。',
      en: 'The world’s only stealth strategic bomber: a 52-meter wing with the radar return of a bird.',
    },
    intro: {
      zh: [
        'B-2"幽灵"由格鲁曼公司研制，1989 年首飞。由于采用了先进奇特的外形结构与隐身涂层，B-2 的可探测性极低，使其能够在较危险的区域飞行，执行战略轰炸任务。',
        '该机航程超过 1 万千米，并安装有空中受油装置，具备空中加油能力，大大扩展了作战半径；每次执行任务的空中飞行时间一般不少于 10 小时。美国空军称其具有"全球到达"和"全球摧毁"的能力，可在接到命令后数小时内由美国本土起飞，攻击全球大部分地区的目标。',
        'B-2 有三种作战任务：一是不被发现地深入敌方腹地，高精度地投放炸弹或发射导弹，使武器系统具有最高效率；二是探测、发现并摧毁移动目标；三是建立威慑力量。',
      ],
      en: [
        'Developed by Northrop Grumman and first flown in 1989, the B-2 Spirit combines a radical flying-wing shape with radar-absorbent coating, giving it an extremely low observable signature — allowing it to fly strategic bombing missions deep inside heavily defended airspace.',
        'With a range beyond 10,000 km and aerial refueling capability, its combat radius is effectively global; missions routinely last more than ten hours. The US Air Force credits it with "global reach" and "global strike" — able to launch from the continental United States and hit targets almost anywhere within hours.',
        'The B-2 flies three kinds of missions: penetrating deep into enemy territory undetected to deliver bombs or missiles with high precision; finding and destroying mobile targets; and serving as a deterrent.',
      ],
    },
    specs: [
      { key: { zh: '制造商', en: 'Manufacturer' }, value: { zh: '格鲁曼公司', en: 'Northrop Grumman' } },
      { key: { zh: '机身长度', en: 'Length' }, value: { zh: '21 米', en: '21 m' } },
      { key: { zh: '机身高度', en: 'Height' }, value: { zh: '5.18 米', en: '5.18 m' } },
      { key: { zh: '翼展', en: 'Wingspan' }, value: { zh: '52.4 米', en: '52.4 m' } },
      { key: { zh: '乘员', en: 'Crew' }, value: { zh: '2 人', en: '2' } },
      { key: { zh: '空重', en: 'Empty weight' }, value: { zh: '71,700 千克', en: '71,700 kg' } },
      { key: { zh: '最大起飞重量', en: 'Max takeoff weight' }, value: { zh: '170,600 千克', en: '170,600 kg' } },
      { key: { zh: '最大速度', en: 'Max speed' }, value: { zh: '764 千米/时', en: '764 km/h' } },
      { key: { zh: '最大航程', en: 'Max range' }, value: { zh: '10,400 千米', en: '10,400 km' } },
      { key: { zh: '最大升限', en: 'Service ceiling' }, value: { zh: '15,000 米', en: '15,000 m' } },
    ],
    model: 'b2Spirit',
  },
  {
    id: 'bell-206',
    name: '贝尔 206',
    nameEn: 'Bell 206 JetRanger',
    category: 'civil-heli',
    year: 1967,
    country: { zh: '美国', en: 'United States' },
    tagline: {
      zh: '史上最成功的轻型直升机——从警用巡逻到单人环球飞行，无处不在。',
      en: 'The most successful light helicopter ever — from police patrols to a solo round-the-world flight.',
    },
    intro: {
      zh: [
        '贝尔 206"喷气突击者"（JetRanger）于 1967 年问世，是世界上产量最大、最受欢迎的轻型直升机之一，广泛用于公务通勤、警用巡逻、飞行培训与空中游览，全球累计交付超过 7000 架。',
        '它由一台罗尔斯·罗伊斯 250 系列涡轴发动机驱动两片式主旋翼，结构简单可靠、运营成本低廉。1994 年，美国商人罗恩·鲍尔驾驶一架贝尔 206B 单人完成环球飞行，途经 21 个国家，把直升机环球飞行纪录提前了近五天。',
      ],
      en: [
        'Introduced in 1967, the Bell 206 JetRanger is the most popular light helicopter ever built, serving in corporate transport, police patrol, flight training and sightseeing roles, with more than 7,000 delivered worldwide.',
        'A single Rolls-Royce 250-series turboshaft drives its two-blade main rotor — a simple, reliable and cheap-to-run formula. In 1994, Texas businessman Ron Bower flew a Bell 206B solo around the world across 21 countries, beating the previous helicopter record by nearly five days.',
      ],
    },
    specs: [
      { key: { zh: '制造商', en: 'Manufacturer' }, value: { zh: '贝尔直升机公司', en: 'Bell Helicopter' } },
      { key: { zh: '旋翼直径', en: 'Rotor diameter' }, value: { zh: '10.16 米', en: '10.16 m' } },
      { key: { zh: '机身长度', en: 'Length' }, value: { zh: '9.5 米', en: '9.5 m' } },
      { key: { zh: '载客', en: 'Capacity' }, value: { zh: '1 名飞行员 + 4 名乘客', en: '1 pilot + 4 passengers' } },
      { key: { zh: '发动机', en: 'Engine' }, value: { zh: '罗·罗 250-C20 涡轴（420 马力）', en: 'Rolls-Royce 250-C20 turboshaft (420 shp)' } },
      { key: { zh: '巡航速度', en: 'Cruise speed' }, value: { zh: '213 千米/时', en: '213 km/h' } },
      { key: { zh: '最大航程', en: 'Max range' }, value: { zh: '约 690 千米', en: '~690 km' } },
      { key: { zh: '最大起飞重量', en: 'Max takeoff weight' }, value: { zh: '1,451 千克', en: '1,451 kg' } },
    ],
    model: 'bell206',
  },
  {
    id: 'gulfstream-g650',
    name: '湾流 G650',
    nameEn: 'Gulfstream G650',
    category: 'business-jet',
    year: 2009,
    country: { zh: '美国', en: 'United States' },
    tagline: {
      zh: '超远程公务机的标杆——以 0.9 马赫把洲际距离变成日常通勤。',
      en: 'The benchmark ultra-long-range business jet — turning intercontinental distance into a daily commute at Mach 0.9.',
    },
    intro: {
      zh: [
        '湾流 G650 于 2009 年首飞、2012 年投入运营，是湾流全新设计的旗舰机型。它拥有公务机中最大的椭圆形机身截面、36° 后掠角的全新机翼，以及两台罗尔斯·罗伊斯 BR725 发动机。',
        '它能以 0.85～0.90 马赫巡航，航程近 1.3 万千米，可不间断连接纽约与香港、伦敦与布宜诺斯艾利斯。客舱最多容纳 19 名乘客，舱内气压高度为同级最低，并保持着 100 多项速度纪录。',
      ],
      en: [
        'First flown in 2009 and entering service in 2012, the Gulfstream G650 was a clean-sheet flagship: the largest oval fuselage cross-section in business aviation, an all-new 36° swept wing, and two Rolls-Royce BR725 engines.',
        'Cruising at Mach 0.85–0.90 with a range near 13,000 km, it links New York and Hong Kong or London and Buenos Aires nonstop. The cabin seats up to 19, with the lowest cabin altitude in its class, and the type holds more than 100 speed records.',
      ],
    },
    specs: [
      { key: { zh: '制造商', en: 'Manufacturer' }, value: { zh: '湾流宇航', en: 'Gulfstream Aerospace' } },
      { key: { zh: '机长', en: 'Length' }, value: { zh: '30.4 米', en: '30.4 m' } },
      { key: { zh: '翼展', en: 'Wingspan' }, value: { zh: '30.35 米', en: '30.35 m' } },
      { key: { zh: '机高', en: 'Height' }, value: { zh: '7.8 米', en: '7.8 m' } },
      { key: { zh: '最大起飞重量', en: 'Max takeoff weight' }, value: { zh: '45,178 千克', en: '45,178 kg' } },
      { key: { zh: '发动机', en: 'Engines' }, value: { zh: '2 × 罗·罗 BR725 涡扇', en: '2 × Rolls-Royce BR725' } },
      { key: { zh: '巡航速度', en: 'Cruise speed' }, value: { zh: '0.85–0.90 马赫', en: 'Mach 0.85–0.90' } },
      { key: { zh: '最大航程', en: 'Max range' }, value: { zh: '12,964 千米', en: '12,964 km' } },
      { key: { zh: '载客', en: 'Capacity' }, value: { zh: '最多 19 人', en: 'Up to 19 passengers' } },
    ],
    model: 'g650',
  },
  {
    id: 'boeing-747-400',
    name: '波音 747-400',
    nameEn: 'Boeing 747-400',
    category: 'airliner',
    year: 1988,
    country: { zh: '美国', en: 'United States' },
    tagline: {
      zh: '"空中女王"——带着标志性双层驼峰的巨无霸，定义了洲际旅行。',
      en: 'The "Queen of the Skies" — the double-deck jumbo that defined intercontinental travel.',
    },
    intro: {
      zh: [
        '波音 747-400 于 1988 年首飞，是 747 家族中产量最大的型号。它最鲜明的标志是机头后部的上层客舱"驼峰"和翼梢小翼，四台大涵道比涡扇发动机让它以 0.85 马赫巡航。',
        '自 1970 年投入运营以来，747 系列共交付超过 1500 架，把越洋飞行变成大众化的日常出行。直到近年，它仍是世界上辨识度最高的民航客机，并长期承担"空军一号"等特殊使命。',
      ],
      en: [
        'First flown in 1988, the 747-400 is the best-selling member of the 747 family, instantly recognized by its upper-deck hump and winglets. Four high-bypass turbofans cruise it at Mach 0.85.',
        'Since entering service in 1970, more than 1,500 747s have been delivered, turning ocean crossings into everyday mass travel. It remains the most recognizable airliner ever built — and has long served as Air Force One.',
      ],
    },
    specs: [
      { key: { zh: '制造商', en: 'Manufacturer' }, value: { zh: '波音', en: 'Boeing' } },
      { key: { zh: '机长', en: 'Length' }, value: { zh: '70.66 米', en: '70.66 m' } },
      { key: { zh: '翼展', en: 'Wingspan' }, value: { zh: '64.44 米', en: '64.44 m' } },
      { key: { zh: '机高', en: 'Height' }, value: { zh: '19.41 米', en: '19.41 m' } },
      { key: { zh: '最大起飞重量', en: 'Max takeoff weight' }, value: { zh: '396,890 千克', en: '396,890 kg' } },
      { key: { zh: '发动机', en: 'Engines' }, value: { zh: '4 × PW4056 / CF6 / RB211', en: '4 × PW4056 / CF6 / RB211' } },
      { key: { zh: '巡航速度', en: 'Cruise speed' }, value: { zh: '905 千米/时', en: '905 km/h' } },
      { key: { zh: '最大航程', en: 'Max range' }, value: { zh: '13,446 千米', en: '13,446 km' } },
      { key: { zh: '典型载客', en: 'Typical seats' }, value: { zh: '416 人', en: '416 passengers' } },
    ],
    model: 'b747',
  },
  {
    id: 'antonov-an124',
    name: '安-124"鲁斯兰"',
    nameEn: 'An-124 Ruslan',
    category: 'cargo',
    year: 1982,
    country: { zh: '苏联/乌克兰', en: 'USSR / Ukraine' },
    tagline: {
      zh: '量产货机中的巨无霸——150 吨载重，机头整扇上翻，连火车头都能吞下。',
      en: 'The heaviest production freighter ever — 150 tonnes of payload, swallowed through a nose that swings open like a drawbridge.',
    },
    intro: {
      zh: [
        '安-124"鲁斯兰"由安东诺夫设计局研制，1982 年首飞，是人类量产过的最大货机。它的货舱长 36.5 米、宽 6.4 米、高 4.4 米，容积超过 1000 立方米；机头整扇向上翻开、尾部设跳板式舱门，超大型货物可直接驶入。',
        '四台 D-18T 涡扇发动机让它在装载 40 吨货物时仍能飞行 1.15 万千米。无论是卫星、列车还是救援物资，安-124 常年承担"不可能的空运"，至今仍是全球超大件运输的主力。',
      ],
      en: [
        'Designed by Antonov and first flown in 1982, the An-124 Ruslan is the largest production freighter ever built. Its hold — 36.5 m long, 6.4 m wide, 4.4 m high — offers over 1,000 m³; the nose visor swings up and a rear ramp opens, so oversized cargo drives straight in.',
        'Four D-18T turbofans let it carry 40 tonnes over 11,500 km. From satellites to locomotives to disaster-relief supplies, the An-124 has spent decades flying the "impossible" loads and remains the backbone of outsize air cargo.',
      ],
    },
    specs: [
      { key: { zh: '制造商', en: 'Manufacturer' }, value: { zh: '安东诺夫设计局', en: 'Antonov' } },
      { key: { zh: '机长', en: 'Length' }, value: { zh: '69.1 米', en: '69.1 m' } },
      { key: { zh: '翼展', en: 'Wingspan' }, value: { zh: '73.3 米', en: '73.3 m' } },
      { key: { zh: '机高', en: 'Height' }, value: { zh: '20.78 米', en: '20.78 m' } },
      { key: { zh: '最大起飞重量', en: 'Max takeoff weight' }, value: { zh: '405,000 千克', en: '405,000 kg' } },
      { key: { zh: '最大载重', en: 'Max payload' }, value: { zh: '150 吨', en: '150 t' } },
      { key: { zh: '发动机', en: 'Engines' }, value: { zh: '4 × D-18T 涡扇', en: '4 × D-18T turbofans' } },
      { key: { zh: '巡航速度', en: 'Cruise speed' }, value: { zh: '800–850 千米/时', en: '800–850 km/h' } },
      { key: { zh: '货舱尺寸', en: 'Hold size' }, value: { zh: '36.5 × 6.4 × 4.4 米', en: '36.5 × 6.4 × 4.4 m' } },
    ],
    model: 'an124',
  },
  {
    id: 'ah64-apache',
    name: 'AH-64"阿帕奇"',
    nameEn: 'AH-64 Apache',
    category: 'military-heli',
    year: 1975,
    country: { zh: '美国', en: 'United States' },
    tagline: {
      zh: '武装直升机的代名词——树梢高度的坦克杀手。',
      en: 'The definitive attack helicopter — a tank hunter at treetop height.',
    },
    intro: {
      zh: [
        'AH-64"阿帕奇"于 1975 年首飞，是世界最著名的武装直升机。飞行员与武器官前后串坐，机头下方的 30 毫米链式机炮可随头盔瞄准具转动——飞行员看哪里，炮口就指向哪里。',
        '短翼下的挂架可携带"地狱火"反坦克导弹与火箭巢；两台涡轴发动机提供了充沛动力，并能在中弹后维持飞行。从海湾战争到今天，阿帕奇始终是低空战场上最令人畏惧的名字。',
      ],
      en: [
        'First flown in 1975, the AH-64 Apache is the world’s best-known attack helicopter. Pilot and weapons officer sit in tandem; the 30 mm chain gun under the nose slaves to the gunner’s helmet — wherever they look, the gun points.',
        'Stub-wing pylons carry Hellfire anti-tank missiles and rocket pods; twin turboshafts give it power to spare and battle-damage tolerance. From the Gulf War to today, the Apache remains the most feared name on the low-level battlefield.',
      ],
    },
    specs: [
      { key: { zh: '制造商', en: 'Manufacturer' }, value: { zh: '波音（原休斯）', en: 'Boeing (Hughes)' } },
      { key: { zh: '旋翼直径', en: 'Rotor diameter' }, value: { zh: '14.6 米', en: '14.6 m' } },
      { key: { zh: '机长', en: 'Length' }, value: { zh: '17.7 米', en: '17.7 m' } },
      { key: { zh: '乘员', en: 'Crew' }, value: { zh: '2 人', en: '2' } },
      { key: { zh: '发动机', en: 'Engines' }, value: { zh: '2 × GE T700 涡轴', en: '2 × GE T700 turboshafts' } },
      { key: { zh: '最大速度', en: 'Max speed' }, value: { zh: '293 千米/时', en: '293 km/h' } },
      { key: { zh: '作战半径', en: 'Combat radius' }, value: { zh: '约 480 千米', en: '~480 km' } },
      { key: { zh: '最大起飞重量', en: 'Max takeoff weight' }, value: { zh: '10,433 千克', en: '10,433 kg' } },
      { key: { zh: '主要武器', en: 'Main armament' }, value: { zh: '30mm 链炮 + "地狱火"导弹', en: '30 mm chain gun + Hellfire missiles' } },
    ],
    model: 'ah64',
  },
];

export function findAircraft(id: string): Aircraft | undefined {
  return aircraftList.find((a) => a.id === id);
}
