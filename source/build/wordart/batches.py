# -*- coding: utf-8 -*-
"""Word pictures to be drawn by ChatGPT: every word of the app, grouped into 3 x 3 sheets (cells in reading order).
   (ko, en, what to draw).  python3 batches.py → checks that every app word is covered once and writes manifest.json"""
BATCHES = [
 ('01', '직업 ①', [
  ('선생님', 'teacher', 'a friendly teacher standing beside a green chalkboard, holding a pointer'),
  ('학생', 'student', 'a school student wearing a backpack and holding a book'),
  ('대학생', 'college student', 'a young adult student with a tote bag and a laptop under one arm, a small campus building behind'),
  ('기자', 'reporter', 'a news reporter holding a microphone and a notepad'),
  ('의사', 'doctor', 'a doctor in a white coat with a stethoscope'),
  ('간호사', 'nurse', 'a nurse in light blue scrubs holding a clipboard'),
  ('경찰', 'police officer', 'a friendly police officer in a simple blue uniform and cap, saluting (no badge text)'),
  ('요리사', 'cook', 'a chef in a white chef hat and apron holding a frying pan'),
  ('회사원', 'office worker', 'an office worker in a shirt and tie with an ID lanyard, carrying a briefcase')]),
 ('02', '직업 ② · 사람', [
  ('배우', 'actor', 'an actor on a small stage under a spotlight, holding a comedy mask and a tragedy mask'),
  ('가수', 'singer', 'a singer singing into a microphone with a few music notes around'),
  ('프로그래머', 'programmer', 'a programmer typing on a laptop, the screen showing coloured lines of code (no readable text)'),
  ('운동선수', 'athlete', 'an athlete in sportswear running, with a gold medal around the neck'),
  ('가이드', 'guide', 'a tour guide in a cap holding up a small plain flag and pointing the way'),
  ('아이', 'child', 'a small smiling child waving hello'),
  ('아빠', 'dad', 'a dad carrying his small child on his shoulders'),
  ('사람', 'person', 'one ordinary adult person standing and smiling, plain casual clothes, nothing in the hands'),
  ('사라 씨', 'Ms. Sarah', 'a friendly young woman waving hello, with a blank name tag on her shirt')]),
 ('03', '교실 ①', [
  ('교실', 'classroom', 'a small classroom scene: a chalkboard, a teacher desk and two student desks with chairs'),
  ('창문', 'window', 'a window with curtains and blue sky behind the glass'),
  ('책상', 'desk', 'a wooden study desk with one drawer'),
  ('의자', 'chair', 'a simple wooden chair'),
  ('컴퓨터', 'computer', 'a desktop computer: monitor, keyboard and mouse'),
  ('시계', 'clock', 'a round wall clock with simple tick marks instead of numbers'),
  ('가방', 'bag', 'a school backpack'),
  ('책', 'book', 'one closed book with a ribbon bookmark (blank cover)'),
  ('공책', 'notebook', 'a spiral notebook with a blank cover')]),
 ('04', '교실 ② · 물건', [
  ('연필', 'pencil', 'a yellow pencil with a pink eraser tip'),
  ('볼펜', 'ballpoint pen', 'a blue ballpoint pen with a clip'),
  ('지우개', 'eraser', 'a white eraser in a blue paper sleeve with a few eraser crumbs'),
  ('필통', 'pencil case', 'a zip pencil case, half open, with pencils and a ruler peeking out'),
  ('가위', 'scissors', 'a pair of scissors with coloured handles'),
  ('테이프', 'tape', 'a roll of clear sticky tape in a tape dispenser'),
  ('휴대폰', 'cell phone', 'a smartphone showing colourful app icons (no text)'),
  ('카메라', 'camera', 'a camera with a large lens'),
  ('라디오', 'radio', 'a retro radio with an antenna and two dials')]),
 ('05', '집 ①', [
  ('집', 'house', 'a cosy house with a red roof, a door, two windows and a chimney'),
  ('방', 'room', 'a tidy room corner: floor, two walls, a window, a rug and a small lamp'),
  ('부엌', 'kitchen', 'a small kitchen scene: stove with a pot, sink and cabinets'),
  ('화장실', 'bathroom', 'a small bathroom scene: toilet, sink and mirror'),
  ('침대', 'bed', 'a bed with a pillow and a blanket'),
  ('텔레비전', 'television', 'a flat-screen TV on a low stand, the screen showing a simple landscape'),
  ('노트북', 'laptop', 'an open laptop computer'),
  ('에어컨', 'air conditioner', 'a wall-mounted air conditioner blowing cool air, with a small snowflake'),
  ('세탁기', 'washing machine', 'a front-loading washing machine with a few soap bubbles')]),
 ('06', '집 ② · 생활용품', [
  ('냉장고', 'refrigerator', 'a two-door refrigerator, one door slightly open showing food inside'),
  ('샤워', 'shower', 'a shower head spraying water, with a little steam'),
  ('비누', 'soap', 'a bar of soap on a soap dish with bubbles'),
  ('휴지', 'tissue', 'a roll of toilet tissue next to a tissue box with one tissue sticking out'),
  ('우산', 'umbrella', 'an open umbrella with a few raindrops'),
  ('약', 'medicine', 'a medicine bottle with capsules and tablets beside it (no text)'),
  ('공', 'ball', 'a soccer ball'),
  ('요요', 'yo-yo', 'a yo-yo with its string'),
  ('옷', 'clothes', 'clothes together: a T-shirt, a pair of trousers and a dress on hangers')]),
 ('07', '옷 · 몸 · 탈것', [
  ('모자', 'hat', 'a baseball cap'),
  ('바지', 'pants', 'a pair of blue jeans'),
  ('이', 'tooth', 'one clean white tooth with a small sparkle'),
  ('코', 'nose', 'a simple friendly face in close-up with the nose clearly highlighted by a soft glow'),
  ('귀', 'ear', 'a simple friendly face seen from the side with the ear clearly highlighted by a soft glow'),
  ('손', 'hand', 'an open hand, palm facing forward, five fingers'),
  ('기차', 'train', 'a train: a locomotive pulling two carriages on a short piece of track'),
  ('차', 'car, tea', 'two things side by side: a small car and a cup of hot tea (the word has both meanings)'),
  ('나무', 'tree', 'a leafy green tree')]),
 ('08', '장소 · 자연', [
  ('회사', 'company', 'a modern office building with rows of windows'),
  ('카페', 'café', 'a café shopfront with a striped awning and a coffee-cup sign (no text)'),
  ('영화관', 'movie theater', 'a cinema: a big screen, a few red seats and a box of popcorn'),
  ('은행', 'bank', 'a bank building with columns and a coin symbol above the door (no text)'),
  ('나라', 'country', 'a globe on a stand with a small plain flag pinned on it'),
  ('고향', 'hometown', 'a cosy little village: a few houses, hills and a tree, with a small heart above'),
  ('바다', 'sea', 'a sea scene: blue waves, a strip of beach and a sun'),
  ('꽃', 'flower', 'a pink flower with a stem and two leaves'),
  ('달', 'moon', 'a glowing crescent moon with two small stars')]),
 ('09', '마실 것 · 음식 ①', [
  ('음료수', 'drink', 'three drinks together: a soda can, a bottle and a cup with a straw (no text)'),
  ('차', 'tea', 'a cup of hot green tea with a small teapot'),
  ('우유', 'milk', 'a glass of milk beside a plain milk carton'),
  ('주스', 'juice', 'a glass of orange juice with a straw and an orange slice'),
  ('물', 'water', 'a clear glass of water'),
  ('커피', 'coffee', 'a cup of hot coffee on a saucer with steam'),
  ('빵', 'bread', 'a loaf of bread and a bread roll'),
  ('샌드위치', 'sandwich', 'a triangle sandwich with lettuce, ham and cheese'),
  ('음식', 'food', 'a meal on a tray: a bowl of rice, a bowl of soup and three small side dishes')]),
 ('10', '과일 · 채소', [
  ('과일', 'fruit', 'a basket of mixed fruit'),
  ('사과', 'apple', 'a red apple with a leaf'),
  ('딸기', 'strawberry', 'a strawberry'),
  ('수박', 'watermelon', 'a whole watermelon with one cut slice in front'),
  ('바나나', 'banana', 'a bunch of two bananas'),
  ('포도', 'grapes', 'a bunch of purple grapes'),
  ('자두', 'plum', 'a dark red plum with a leaf, and one cut half showing the stone'),
  ('토마토', 'tomato', 'a red tomato with a green stem'),
  ('오이', 'cucumber', 'a green cucumber with two cut slices')]),
 ('11', '음식 ②', [
  ('고기', 'meat', 'a juicy grilled steak on a wooden board'),
  ('치즈', 'cheese', 'a wedge of yellow cheese with holes'),
  ('피자', 'pizza', 'a slice of pizza with stretchy cheese'),
  ('과자', 'snack', 'cookies and crackers on a small plate'),
  ('라면', 'ramen', 'a bowl of ramen noodles with an egg and chopsticks'),
  ('밥', 'rice, meal', 'a bowl of steamed white rice with a spoon and chopsticks beside it'),
  ('찌개', 'stew', 'a Korean stew bubbling in a black earthenware pot, with tofu and green onion'),
  ('요리', 'cooking', 'cooking in progress: a frying pan with vegetables on a stove, a ladle and a pot beside it (no person)'),
  ('짜다', 'salty', 'a person making a puckered too-salty face after tasting soup, a salt shaker beside the bowl')]),
 ('12', '동물 ①', [
  ('개', 'dog', 'a happy dog sitting'),
  ('토끼', 'rabbit', 'a white rabbit'),
  ('여우', 'fox', 'an orange fox with a bushy tail'),
  ('사자', 'lion', 'a lion with a big mane'),
  ('하마', 'hippo', 'a hippo'),
  ('코끼리', 'elephant', 'an elephant'),
  ('곰', 'bear', 'a brown bear'),
  ('돼지', 'pig', 'a pink pig'),
  ('새', 'bird', 'a small bird perched on a twig')]),
 ('13', '숫자 ①', [
  ('하나', 'one', 'the digit 1 as a big, friendly, rounded number on a pastel rounded-square tile'),
  ('둘', 'two', 'the digit 2 in the same tile style, a different pastel colour'),
  ('셋', 'three', 'the digit 3 in the same tile style, a different pastel colour'),
  ('넷', 'four', 'the digit 4 in the same tile style, a different pastel colour'),
  ('다섯', 'five', 'the digit 5 in the same tile style, a different pastel colour'),
  ('여섯', 'six', 'the digit 6 in the same tile style, a different pastel colour'),
  ('일곱', 'seven', 'the digit 7 in the same tile style, a different pastel colour'),
  ('여덟', 'eight', 'the digit 8 in the same tile style, a different pastel colour'),
  ('아홉', 'nine', 'the digit 9 in the same tile style, a different pastel colour')]),
 ('14', '숫자 ② · 동물 ② · 기타', [
  ('열', 'ten', 'the number 10 as big, friendly, rounded digits on a pastel rounded-square tile (same style as a number-tile set)'),
  ('몇', 'how many', 'a child counting a small pile of apples on the fingers, with a question mark above'),
  ('원', 'Korean currency (won)', 'Korean won money: a few silver coins and a banknote, each showing only the ₩ symbol'),
  ('비싸다', 'expensive', 'a sparkling diamond ring in a display box with a big price tag covered in coin symbols, and a shocked face beside it'),
  ('게', 'crab', 'a red crab'),
  ('나비', 'butterfly', 'a colourful butterfly'),
  ('직업', 'job', 'three job symbols together: a chef hat, a stethoscope and a briefcase'),
  ('노래', 'song', 'music notes flowing out of a pair of headphones (no person)'),
  ('이야기', 'story', 'an open storybook with a tiny castle and stars rising from its pages')]),
 ('15', '위치 ①', [
  ('앞', 'front', 'a small orange kitten sitting IN FRONT OF a closed cardboard box'),
  ('뒤', 'back, behind', 'the same kitten peeking out from BEHIND the closed cardboard box'),
  ('옆', 'side, next to', 'the same kitten sitting right NEXT TO the closed cardboard box, side by side'),
  ('위', 'top, on', 'the same kitten sitting ON TOP OF the closed cardboard box'),
  ('아래', 'below, under', 'the cardboard box on a wall shelf, and the same kitten on the floor BELOW it, looking up'),
  ('밑', 'under, bottom', 'the same kitten hiding directly UNDER a small table, the cardboard box on the table'),
  ('안', 'inside', 'the same kitten sitting INSIDE the open cardboard box, only its head and paws showing'),
  ('밖', 'outside', 'the open, empty cardboard box, and the same kitten clearly OUTSIDE it, walking away'),
  ('누구', 'who', 'a grey silhouette of an unknown person with a big question mark above')]),
 ('16', '위치 ② · 말 ①', [
  ('여기', 'here', 'a child pointing down at a red map pin that is right at their own feet'),
  ('거기', 'there', 'the same child pointing at a red map pin that is a few steps away'),
  ('저기', 'over there', 'the same child pointing with a stretched arm at a tiny red map pin far away on a distant hill'),
  ('왼쪽', 'left', 'a bold rounded arrow pointing to the LEFT side of the picture'),
  ('오른쪽', 'right', 'the same bold rounded arrow, pointing to the RIGHT side of the picture'),
  ('우리', 'we, our', 'three friends with their arms around each other, smiling'),
  ('드라마', 'TV drama', 'a TV screen showing two characters in a romantic scene, a box of tissues beside the TV'),
  ('아주', 'very', 'a happy person stretching both arms out as wide as possible, with sparkle lines (so much!)'),
  ('너무', 'too, so', 'an ice-cream cone with far too many scoops, toppling over, and a surprised face beside it')]),
 ('17', '동사 ①', [
  ('보다', 'to see, to watch', 'a person watching a movie screen with wide, interested eyes'),
  ('읽다', 'to read', 'a person reading an open book'),
  ('먹다', 'to eat', 'a person eating a meal with a spoon'),
  ('마시다', 'to drink', 'a person drinking a glass of water'),
  ('사다', 'to buy', 'a person paying at a shop counter and holding a shopping bag'),
  ('만나다', 'to meet', 'two friends meeting and waving at each other'),
  ('전화하다', 'to call', 'a person talking on a smartphone'),
  ('좋아하다', 'to like', 'a person hugging a teddy bear with small hearts floating around'),
  ('공부하다', 'to study', 'a student studying alone at a desk with a book and a pencil')]),
 ('18', '동사 ② · 표현', [
  ('배우다', 'to learn', 'a student listening to a teacher at a chalkboard, a light bulb above the student'),
  ('일하다', 'to work', 'a person working at an office desk with a laptop and papers'),
  ('아르바이트하다', 'to work part-time', 'a young person in a café apron and cap serving a cup of coffee over the counter'),
  ('운동하다', 'to exercise', 'a person jogging in sportswear with a small dumbbell in each hand'),
  ('네.', 'Yes.', 'a person nodding with a smile and a thumbs-up, a green check mark beside them'),
  ('아니요.', 'No.', 'a person shaking their head with arms crossed in an X, a red X mark beside them'),
  ('아니에요.', "No, it isn't.", 'a person politely waving one hand "no" while pointing at a picture card of an apple that has a small red X on it'),
  ('그래.', 'Okay.', 'a relaxed, smiling person making an OK hand sign'),
  ('왜요?', 'Why?', 'a puzzled person tilting their head and shrugging, two question marks above')]),
 ('19', '남은 것 (+ 선택: 브라질)', [
  ('뭐 해요?', 'What are you doing?', 'one person peeking curiously over the shoulder of a friend who is drawing at a desk, a question mark above'),
  ('브라질', 'Brazil', 'the national flag of Brazil, waving on a short pole, accurate official design and colours (the band across the globe may be left plain white)')]),
 ('20', '나라 (선택)', [
  ('프랑스', 'France', 'the national flag of France, waving on a short pole, accurate official design and colours'),
  ('몽골', 'Mongolia', 'the national flag of Mongolia, waving on a short pole, accurate official design and colours'),
  ('러시아', 'Russia', 'the national flag of Russia, waving on a short pole, accurate official design and colours'),
  ('중국', 'China', 'the national flag of China, waving on a short pole, accurate official design and colours'),
  ('한국', 'Korea', 'the national flag of South Korea (Taegeukgi), waving on a short pole, accurate official design and colours'),
  ('일본', 'Japan', 'the national flag of Japan, waving on a short pole, accurate official design and colours'),
  ('베트남', 'Vietnam', 'the national flag of Vietnam, waving on a short pole, accurate official design and colours'),
  ('말레이시아', 'Malaysia', 'the national flag of Malaysia, waving on a short pole, accurate official design and colours'),
  ('미국', 'the United States', 'the national flag of the United States, waving on a short pole, accurate official design and colours')]),
]
REUSE = { '오': ('13', 5) }          # 오 (five) uses the picture of 다섯 (digit 5)

if __name__ == '__main__':
    import json
    d = json.load(open('/tmp/words.json'))
    app = {}
    for t in d['topics']:
        for w in t['words']: app.setdefault(w['ko'], set()).add(w['en'])
    for u in d['units']:
        for w in u['words']: app.setdefault(w['ko'], set()).add(w['en'])
    for r in d['review']:
        for w in r['words']: app.setdefault(w['ko'], set()).add(w['en'])
    drawn = {}
    for bid, title, items in BATCHES:
        assert 1 <= len(items) <= 9, bid
        for i, (ko, en, desc) in enumerate(items): drawn.setdefault(ko, []).append((bid, i + 1, en))
    missing = [k for k in app if k not in drawn and k not in REUSE]
    extra = [k for k in drawn if k not in app]
    dup = {k: v for k, v in drawn.items() if len(v) > 1}
    print('app words', len(app), 'pictures', sum(len(b[2]) for b in BATCHES), 'sheets', len(BATCHES))
    print('missing', missing); print('not in app', extra); print('drawn twice', dup)
    print('sizes', [(b[0], len(b[2])) for b in BATCHES])
    man = [{'batch': bid, 'title': title, 'cells': [{'cell': i + 1, 'id': f'b{bid}-{i + 1}', 'ko': ko, 'en': en, 'draw': desc} for i, (ko, en, desc) in enumerate(items)]} for bid, title, items in BATCHES]
    json.dump({'grid': [3, 3], 'order': 'left to right, top to bottom', 'reuse': {k: f'b{v[0]}-{v[1]}' for k, v in REUSE.items()}, 'batches': man}, open('manifest.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    # English meanings as the app has them (to compare)
    diff = [(k, sorted(app[k]), [x[2] for x in drawn[k]]) for k in drawn if k in app and not any(x[2] in app[k] or app[k] & {x[2]} for x in drawn[k])]
    print('en differs', diff)
