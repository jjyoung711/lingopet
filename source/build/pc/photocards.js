(() => {
  'use strict';

  const config = {
    "series": "LP01",
    "weights": [
      70,
      25,
      5
    ],
    "pets": [
      "maltese",
      "pom",
      "golden",
      "shihtzu",
      "greyhound",
      "yorkie",
      "jrt",
      "chihuahua",
      "white_poodle",
      "korshort",
      "ragdoll",
      "siamese",
      "british",
      "lop",
      "minirex",
      "hamster",
      "djungarian",
      "giraffe",
      "sloth",
      "capybara",
      "panda",
      "red_panda"
    ],
    "tiers": [
      [
        {
          "id": "hello",
          "title": "Hello!",
          "ko": "안녕!",
          "fill": "#F9D7CC"
        },
        {
          "id": "dream",
          "title": "Sweet Dreams",
          "ko": "좋은 꿈",
          "fill": "#D9D4F5"
        },
        {
          "id": "bubble",
          "title": "Portrait Pose",
          "ko": "얌전히 앉기",
          "fill": "#CFEBE6"
        },
        {
          "id": "snack",
          "title": "Quiet Moment",
          "ko": "조용히 생각하기",
          "fill": "#FFE5AF"
        },
        {
          "id": "towel",
          "title": "Big Stretch",
          "ko": "기지개",
          "fill": "#F6CFE5"
        },
        {
          "id": "smile",
          "title": "Big Smile",
          "ko": "활짝 웃기",
          "fill": "#FFE89F"
        },
        {
          "id": "curious",
          "title": "Curious?",
          "ko": "고개 갸웃",
          "fill": "#CBEAD3"
        },
        {
          "id": "win",
          "title": "Paw Up",
          "ko": "앞발 들기",
          "fill": "#D0E7F9"
        },
        {
          "id": "muscle",
          "title": "Ready to Play",
          "ko": "놀 준비",
          "fill": "#FFD4A8"
        },
        {
          "id": "jump",
          "title": "Jump for Joy",
          "ko": "깡충 뛰기",
          "fill": "#E4D3FA"
        },
        {
          "id": "love",
          "title": "Little Blink",
          "ko": "눈 깜빡",
          "fill": "#F5CDD8"
        },
        {
          "id": "walk",
          "title": "Little Steps",
          "ko": "사뿐사뿐",
          "fill": "#D8EAC0"
        }
      ],
      [
        {
          "id": "water",
          "title": "Sip of Water",
          "ko": "물 마시기"
        },
        {
          "id": "bed",
          "title": "Cozy Nap",
          "ko": "침대에서 낮잠"
        },
        {
          "id": "bowl",
          "title": "Snack Time",
          "ko": "밥그릇에서 먹기"
        },
        {
          "id": "swing",
          "title": "Garden Swing",
          "ko": "마당 그네"
        },
        {
          "id": "pool",
          "title": "Splash Time",
          "ko": "마당에서 물장구"
        },
        {
          "id": "sand",
          "title": "Sand Digging",
          "ko": "모래 파기"
        },
        {
          "id": "slide",
          "title": "Down the Slide",
          "ko": "미끄럼틀 타기"
        },
        {
          "id": "trampoline",
          "title": "Bounce!",
          "ko": "트램펄린 점프"
        },
        {
          "id": "toybox",
          "title": "Squeaky Duck",
          "ko": "장난감 상자와 삑삑이"
        },
        {
          "id": "hideout",
          "title": "Peekaboo",
          "ko": "집에서 빼꼼"
        },
        {
          "id": "tug",
          "title": "Tug Time",
          "ko": "터그 장난감 놀이"
        },
        {
          "id": "corner",
          "title": "My Favorite Spot",
          "ko": "좋아하는 자리"
        }
      ],
      [
        {
          "id": "starship",
          "title": "Starship Captain",
          "ko": "별빛 우주선 선장",
          "theme": "space"
        },
        {
          "id": "moonbase",
          "title": "Moon Base Explorer",
          "ko": "달 기지 탐험가",
          "theme": "space"
        },
        {
          "id": "saturn",
          "title": "Saturn Skyport",
          "ko": "토성의 우주 항구",
          "theme": "space"
        },
        {
          "id": "rose-palace",
          "title": "Rose Palace Princess",
          "ko": "장미 궁전의 공주",
          "theme": "princess"
        },
        {
          "id": "crystal-ballroom",
          "title": "Crystal Ballroom",
          "ko": "수정 궁전 무도회",
          "theme": "princess"
        },
        {
          "id": "lantern-garden",
          "title": "Lantern Garden",
          "ko": "등불 정원의 초대",
          "theme": "princess"
        },
        {
          "id": "brick-castle",
          "title": "Brick Castle Guard",
          "ko": "블록 성의 근위병",
          "theme": "brick"
        },
        {
          "id": "brick-playground",
          "title": "Brick Sky Park",
          "ko": "하늘 블록 놀이터",
          "theme": "brick"
        },
        {
          "id": "brick-fair",
          "title": "Brick Dreamland",
          "ko": "블록 놀이공원",
          "theme": "brick"
        },
        {
          "id": "versailles",
          "title": "Hall of Mirrors",
          "ko": "베르사유의 거울의 방",
          "theme": "baroque"
        },
        {
          "id": "royal-fountains",
          "title": "Royal Fountains",
          "ko": "베르사유의 분수 정원",
          "theme": "baroque"
        },
        {
          "id": "palace-knight",
          "title": "Baroque Palace Knight",
          "ko": "바로크 궁전의 기사",
          "theme": "baroque"
        }
      ]
    ]
  };
  const pets = new Set(config.pets);
  const setSize = 12;
  const rarityOf = record => record?.rarity === 2 || record?.rarity === 3 ? record.rarity : 1;
  const stageOf = stage => stage === 'baby' ? 'baby' : 'adult';
  const twoDigits = n => String(n).padStart(2, '0');

  const sceneTitles = {
    baby: [
      ["Peekaboo Present","선물 상자에서 쏙"],
      ["Duckling Splash","오리랑 첨벙"],
      ["Hello, Little Bee","꿀벌과 눈맞춤"],
      ["Wish Upon a Cloud","별을 안고 새근새근"],
      ["Down the Cake Slide","생크림 미끄럼틀"],
      ["Paper Plane Pals","종이비행기 소풍"],
      ["Bubble Buddies","비눗방울 속 인사"],
      ["One More Scoop","아이스크림 한 입"],
      ["Paper Crane Express","별빛 종이학"],
      ["Flower Blanket","꽃밭에 발라당"],
      ["Snuggle Time","이불 속 짝꿍"],
      ["Rainbow Express","무지개 꼬마 기차"]
    ],
    adult: [
      ["Heart Surprise","하트 속에서 짠"],
      ["Paper Boat Captain","종이배 선장"],
      ["Butterfly Kisses","코끝에 나비"],
      ["Crescent Catnap","초승달에 기대어"],
      ["Fruit Splash","과일을 와락"],
      ["Up, Up and Away","하늘 위 하트 풍선"],
      ["Umbrella Ahoy","우산 타고 첨벙"],
      ["Rainbow Pawprints","무지개 발도장"],
      ["Firefly Wishes","반딧불이와 연꽃등"],
      ["Lucky Me","네잎클로버를 꼭"],
      ["Love in the Mail","너에게 보내는 편지"],
      ["Popcorn Party","팝콘이 팡팡"]
    ]
  };

  // LingoCard 20-round expansion (Dec 2026): eight new 2-star scenes, 22 pets x baby/adult = 352 pictures in pc/expansion-01/.
  // Kept apart from the LP01 tiers on purpose: draw(), setSize and every saved album card keep their old numbers and meaning.
  const extension = {
    series: 'LP01X', path: 'pc/expansion-01/',
    scenes: [
      {"id": "honey-toast-picnic", "file": "s2-yellow-honey-toast", "color": "snack", "title": "Honey Toast Picnic", "ko": "꿀토스트 소풍"},
      {"id": "golden-autumn-leaf", "file": "s2-yellow-autumn-leaf", "color": "snack", "title": "Golden Autumn Leaf", "ko": "황금빛 가을 나뭇잎"},
      {"id": "snow-globe-wish", "file": "s2-snow-globe-wish", "color": "bath", "title": "Snow Globe Wish", "ko": "스노우볼의 소원"},
      {"id": "aquarium-bubbles", "file": "s2-blue-aquarium-bubbles", "color": "bath", "title": "Aquarium Bubbles", "ko": "수족관의 물방울"},
      {"id": "lavender-tea", "file": "s2-purple-lavender-tea", "color": "nap", "title": "Lavender Tea", "ko": "라벤더 티타임"},
      {"id": "amethyst-stargazing", "file": "s2-purple-amethyst-stars", "color": "nap", "title": "Amethyst Stargazing", "ko": "자수정 별구경"},
      {"id": "forest-mushroom", "file": "s2-green-mushroom", "color": "play", "title": "Forest Mushroom", "ko": "숲속 버섯 쉼터"},
      {"id": "greenhouse-seedling", "file": "s2-green-seedling", "color": "play", "title": "Greenhouse Seedling", "ko": "온실의 작은 새싹"}
    ]
  };
  function describeExtension(record) {
    const scene = extension.scenes.find(item => item.id === record?.m);
    if (!scene) return null;
    const pet = record.breed, stage = stageOf(record.st);
    return { rarity: 2, stage, no: scene.file, key: extension.series + '-' + pet + '-' + stage + '-' + scene.id, file: pets.has(pet) ? extension.path + pet + '/' + stage + '/' + scene.file + '.webp' : '',
      holo: false, id: scene.id, title: scene.title, ko: scene.ko, color: scene.color, extension: true };
  }

  function describe(record) {
    const extra = describeExtension(record);
    if (extra) return extra;
    const rarity = rarityOf(record);
    const list = config.tiers[rarity - 1];
    let index = list.findIndex(item => item.id === record.m);
    if (index < 0) index = 0;
    const scene = list[index];
    const pet = record.breed;
    const stage = stageOf(record.st);
    const no = twoDigits(index + 1);
    const key = config.series + '-' + pet + '-' + stage + '-s' + rarity + '-' + no;
    const file = pets.has(pet) ? 'pc/series-01/' + pet + '/' + stage + '/s' + rarity + '-' + no + '.webp' : '';
    if (rarity === 2) {
      const [title, ko] = sceneTitles[stage][index];
      return { rarity, stage, no, key, file, holo:false, ...scene, title, ko };
    }
    return { rarity, stage, no, key, file, holo:rarity === 3, ...scene };
  }

  // A streak award needs the same draw when a second tab completes the same day.
  function unit(seed, lane) {
    let value = 2166136261;
    for (const char of seed + '|' + lane) value = Math.imul(value ^ char.codePointAt(0), 16777619);
    value ^= value >>> 16;
    value = Math.imul(value, 0x7feb352d);
    value ^= value >>> 15;
    value = Math.imul(value, 0x846ca68b);
    return ((value ^ value >>> 16) >>> 0) / 0x100000000;
  }

  // opt.holo: 0 = 홀로 없음 (일반·희귀만) · 1 = 꼭 홀로 · 0~1 사이 = 그 확률로 홀로 (안 나오면 일반·희귀) · 없으면 기본 확률(70/25/5)
  function draw(grantKey, opt) {
    const seed = config.series + '|' + grantKey;
    const [common, uncommon, rare] = config.weights, h = opt && typeof opt.holo === 'number' ? opt.holo : null;
    let rarity;
    if (h === null) { const p = unit(seed, 'tier') * 100; rarity = p < common ? 1 : p < common + uncommon ? 2 : 3; }
    else if (h >= 1 || (h > 0 && unit(seed, 'holo') < h)) rarity = 3;
    else rarity = unit(seed, 'tier') * (common + uncommon) < common ? 1 : 2;      // 홀로가 아니면 일반 70 : 희귀 25 비율로
    const m = config.tiers[rarity - 1][Math.floor(unit(seed, 'scene') * setSize)].id;
    return { rarity, m };
  }

  window.LingoPhotocards = Object.freeze({ draw, describe, rarityOf, setSize, series:config.series, extension:Object.freeze(extension.scenes.map(scene => Object.freeze({ ...scene }))) });
})();
