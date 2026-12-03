import type { SajuInfo } from "./types";

// ── 10 천간별 얼굴 특징 (기존 5 오행 → 10 천간으로 세분화) ──────────────────
const CHEONGAN_VISUAL: Record<string, {
  faceShape: string; eyes: string; eyebrows: string;
  nose: string; lips: string; jaw: string; skin: string; hair: string; vibe: string;
}> = {
  갑: {
    faceShape: "tall oval face with high prominent forehead",
    eyes: "long single-lidded eyes with intense upward gaze",
    eyebrows: "straight thick horizontal brows",
    nose: "tall sharp nose bridge with narrow refined tip",
    lips: "thin firm well-defined lips",
    jaw: "slim angular jawline",
    skin: "fair neutral-toned skin",
    hair: "straight sleek dark hair",
    vibe: "upright intellectual, noble composed presence",
  },
  을: {
    faceShape: "soft egg-shaped face with gentle flowing curves",
    eyes: "large expressive double-lidded eyes with warm inviting gaze",
    eyebrows: "slightly arched soft natural brows",
    nose: "delicate refined nose with subtle rounded tip",
    lips: "naturally rosy medium full lips",
    jaw: "gentle tapered soft chin",
    skin: "luminous light skin with peachy warm undertone",
    hair: "soft wavy or slightly curled hair with natural bounce",
    vibe: "graceful and gentle, like a blooming flower",
  },
  병: {
    faceShape: "broad forehead heart-shaped face with defined temples",
    eyes: "wide bright double-lidded eyes, radiantly joyful expression",
    eyebrows: "rounded expressive full brows",
    nose: "straight medium nose with slightly upturned tip",
    lips: "full plump lips with a wide warm natural smile",
    jaw: "soft pointed delicate chin",
    skin: "warm golden skin with a healthy natural glow",
    hair: "voluminous lightly layered hair with natural sheen",
    vibe: "radiant and energetic, sun-like warmth and vitality",
  },
  정: {
    faceShape: "refined delicate narrow oval face",
    eyes: "slightly narrow double-lidded eyes with deep mysterious gaze",
    eyebrows: "thin elegantly arched brows",
    nose: "small refined nose with subtle low bridge",
    lips: "well-defined bow-shaped lips",
    jaw: "slender pointed chin",
    skin: "pale translucent cool-toned skin",
    hair: "fine silky dark hair in a neat refined style",
    vibe: "mysterious and refined, like candlelight warmth",
  },
  무: {
    faceShape: "broad square-oval face with wide stable forehead and full cheeks",
    eyes: "steady wide-set calm eyes with a reliable trustworthy gaze",
    eyebrows: "flat thick horizontal strong brows",
    nose: "broad strong nose with wide bridge",
    lips: "full wide lips with an honest warm genuine smile",
    jaw: "strong defined jaw with solid square chin",
    skin: "healthy warm olive-toned skin",
    hair: "thick dense dark hair in a natural casual style",
    vibe: "stable and trustworthy, mountain-like solidity and warmth",
  },
  기: {
    faceShape: "round moon-shaped face with full soft cheeks",
    eyes: "round soft smiling eyes with a comforting nurturing gaze",
    eyebrows: "gently curved soft friendly brows",
    nose: "round button nose with a friendly approachable look",
    lips: "plump natural lips with a frequent warm smile",
    jaw: "soft fully rounded jaw and chin",
    skin: "warm golden beige smooth skin",
    hair: "soft layered medium-length hair with gentle waves",
    vibe: "approachable and nurturing, like warm fertile earth",
  },
  경: {
    faceShape: "sharp defined angular face with prominent high cheekbones",
    eyes: "single-lidded sharp eyes with an intense piercing commanding gaze",
    eyebrows: "sharp angular straight precise brows",
    nose: "strong high aquiline nose with sharp bridge",
    lips: "thin compressed firm lips with a controlled composed expression",
    jaw: "sharp square jaw with a defined angular chin",
    skin: "fair cool porcelain skin with clarity",
    hair: "sleek straight dark hair in a clean sharp cut",
    vibe: "charismatic and commanding, metallic sharpness and authority",
  },
  신: {
    faceShape: "angular refined face with sharp sophisticated features",
    eyes: "cool narrow slightly upturned eyes with a sophisticated aloof gaze",
    eyebrows: "thin precisely shaped very neat brows",
    nose: "straight refined nose with a sharp precise tip",
    lips: "thin well-defined lips with a composed slight smile",
    jaw: "sharp V-line jaw with elegant chin",
    skin: "very clear bright skin with a cool refined tone",
    hair: "straight glossy hair in a neatly styled polished look",
    vibe: "refined and sophisticated, jewel-like brilliance and poise",
  },
  임: {
    faceShape: "wide oval face with full rounded forehead and broad temples",
    eyes: "deep-set dark heavy-lidded eyes with a fluid thoughtful gaze",
    eyebrows: "full naturally curved dark brows",
    nose: "medium soft nose with a gently rounded tip",
    lips: "naturally full lips with a subtle mysterious smile",
    jaw: "soft gently rounded strong jaw",
    skin: "cool dark beige smooth skin with depth",
    hair: "flowing wavy or straight dark voluminous hair",
    vibe: "deep and mysterious, ocean-like depth and intelligence",
  },
  계: {
    faceShape: "soft delicate face with gentle subtle proportions",
    eyes: "slightly droopy soft moist doe eyes with a gentle melancholic gaze",
    eyebrows: "softly curved thin gentle brows",
    nose: "small gentle nose with a low soft bridge",
    lips: "naturally soft slightly parted full lips",
    jaw: "delicate soft fully rounded small chin",
    skin: "pale dewy moist-looking luminous skin",
    hair: "fine soft slightly wavy flowing hair",
    vibe: "gentle and dreamy, like morning dew and soft rain",
  },
};

// ── 12 지지별 인상 포인트 ──────────────────────────────────────────────────────
const JIJI_IMPRESSION: Record<string, string> = {
  자: "delicate compact facial features, clever bright quick eyes",
  축: "steady reliable solid expression, wide stable jaw and forehead",
  인: "confident bold dynamic expression, alert energetic lively eyes",
  묘: "elegant graceful refined features, bright clear luminous eyes",
  진: "commanding deep powerful gaze, majestic dignified presence",
  사: "magnetic sophisticated sharp look, intelligent piercing eyes",
  오: "brilliant vibrant radiant expression, warm inviting passionate eyes",
  미: "sweet gentle soft expression, tender approachable smiling eyes",
  신: "lively clever quick expression, sharp witty playful eyes",
  유: "refined beautiful precise features, composed graceful serene eyes",
  술: "sincere honest warm expression, trustworthy loyal deep eyes",
  해: "deep mysterious introspective gaze, thoughtful soulful dreamy eyes",
};

// ── 년지별 피부·전반 분위기 ────────────────────────────────────────────────────
const YEAR_JIJI_TONE: Record<string, string> = {
  자: "very fair delicate almost translucent skin",
  축: "neutral healthy balanced skin tone",
  인: "warm tawny skin with natural vitality",
  묘: "bright clear luminous glowing skin",
  진: "deep warm rich complexion with depth",
  사: "warm golden slightly sun-kissed skin",
  오: "golden radiant warm glowing skin",
  미: "soft peachy cream skin",
  신: "cool pale refined porcelain skin",
  유: "fair elegant ivory skin",
  술: "warm honey-amber toned skin",
  해: "cool beige smooth subtle skin",
};

// ── 월지별 계절 인상 ──────────────────────────────────────────────────────────
const MONTH_SEASON_VIBE: Record<string, string> = {
  자: "quiet serene winter calm",
  축: "steady composed late-winter stillness",
  인: "fresh lively early spring brightness",
  묘: "blooming gentle soft spring lightness",
  진: "full vibrant rich spring presence",
  사: "sharp intense early summer energy",
  오: "bold bright passionate midsummer radiance",
  미: "warm soft easy late summer glow",
  신: "crisp clean clear early autumn freshness",
  유: "refined elegant polished mid-autumn grace",
  술: "warm golden deep late-autumn richness",
  해: "quiet introspective early winter depth",
};

// ── 일지별 배우자 성격 특성 (일지 = 배우자궁, 가장 중요) ──────────────────────
const DAYJI_PERSONALITY: Record<string, string> = {
  자: "영리하고 직관력이 뛰어나며 독립적인 사람. 겉으로는 차갑고 무표정해 보이지만 한 번 마음을 열면 그 누구보다 깊은 감정을 보여줌. 감수성이 예민해서 상대의 사소한 말투 변화도 귀신같이 감지하는 타입. 혼자만의 시간이 꼭 필요하고 그 시간을 존중해주는 사람에게 마음이 열림. 밤에 에너지가 올라가는 야행성 기질이 있어 새벽 감성 대화가 이 사람과의 관계를 깊게 만드는 열쇠. 겉은 고양이 같은데 속은 강아지 같은 반전 매력의 소유자",
  축: "묵묵히 행동으로 증명하는 진짜 현실주의자. '사랑해'라는 말보다 비 오는 날 우산 들고 마중 나오는 타입. 고집이 세서 한 번 아니라고 하면 절대 안 꺾이지만, 그만큼 한 번 믿기로 한 사람은 끝까지 지켜줌. 변화를 싫어해서 첫 만남 때의 그 카페, 그 메뉴를 10년 후에도 가는 사람. 돈 관리를 철저히 하고 미래를 위한 저축도 꼬박꼬박. 겉은 무뚝뚝하지만 기념일엔 의외로 센스 있는 선물을 준비하는 갭 매력",
  인: "에너지가 넘치고 도전을 즐기는 타고난 리더형. '일단 해보자!'가 인생 모토이고, 주저하는 연인의 손을 잡고 끌고 가는 스타일. 직접적이고 시원시원해서 돌려 말하는 걸 못하고, 그래서 가끔 상처를 주기도 함. 하지만 뒤끝 없이 싸우고 나면 먼저 '밥 먹자' 하는 쿨한 면도 있음. 잠시도 가만있지 못하고 항상 뭔가 새로운 걸 시작하는 사람. 옆에 있으면 지루할 틈이 없지만, 가끔은 조용히 쉬고 싶을 때도 맞춰줘야 오래 감",
  묘: "감성 충만한 예술가 기질의 소유자. 꽃집 앞을 지나가면서 '이 꽃 너 닮았다'라고 말하는 사람이 바로 이 타입. 미적 감각이 뛰어나 옷도 집도 SNS도 센스 있게 꾸미고, 연인에게도 '예쁘다'는 말을 아끼지 않음. 하지만 내면은 생각보다 여리고 작은 말에도 쉽게 상처받음. 티는 안 내지만 혼자 울고 있을 때가 있으니 세심하게 살펴야 함. 갈등 상황에서는 직접 대화보다 편지나 문자로 마음을 전하는 걸 선호하는 사람",
  진: "큰 그림을 그리는 야심 있는 대장부형. 동네 치킨집을 해도 프랜차이즈를 꿈꾸는 스케일의 소유자. 겉으로는 대범하고 듬직하지만 속으로는 의외로 세심한 계산이 돌아감. 자존심이 아주 강해서 무시당했다고 느끼면 단번에 마음의 문을 닫아버림. 대신 인정해주면 세상 뭐든 해주는 사람. '당신이 최고야'라는 말이 이 사람에겐 최고의 사랑 고백. 함께 미래를 설계할 수 있는 현실적 파트너",
  사: "지적이고 계획적인 전략가형. 첫 데이트 장소도 맛집 리뷰 50개는 읽고 결정하는 꼼꼼함. 속마음을 쉽게 드러내지 않아 초반에는 미스터리한 매력으로 끌리게 만들고, 천천히 한 겹씩 벗겨지는 양파 같은 사람. 말수가 적은 편이지만 한 번 하는 말은 핵심을 정확히 짚어서, '와, 이 사람 똑똑하다' 소리를 들음. 겉은 쿨해 보이지만 연인에게만 보여주는 애교가 치명적인 반전 매력",
  오: "존재 자체가 무대인 열정적인 주인공형. 어디를 가든 자연스럽게 중심이 되고, 그 에너지가 사람들을 끌어당김. 감정 표현이 직설적이라 좋으면 좋다, 싫으면 싫다를 바로 보여줌. 감정 기복은 있지만 그게 오히려 함께 있으면 지루하지 않은 이유. 화가 나면 불같이 타오르지만 금방 꺼지고, 5분 후에는 아무 일 없었다는 듯 웃고 있는 사람. 연인에게 아낌없이 퍼주고 사랑을 강렬하게 표현",
  미: "세상에서 가장 따뜻한 사람 중 한 명. 길에서 울고 있는 아이를 보면 무조건 다가가고, 연인이 아프면 본인이 더 아파하는 타입. 예술적 감수성이 있어 갑자기 그림을 그리거나 시를 쓰거나 함. 단점은 결정 장애가 심해서 메뉴 하나 고르는 데 20분 걸림. 하지만 그게 귀엽게 느껴질 정도로 성격이 좋음. 싸워도 목소리를 높이지 않고 조용히 감정을 전달하는 성숙한 소통 방식",
  신: "머리가 비상하고 적응력이 뛰어난 멀티플레이어. 새로운 환경에 던져져도 금방 적응하고, 대화 주제가 무엇이든 따라갈 수 있는 사람. 논리적이라 감정적인 싸움에 약하고, '그래서 결론이 뭐야?'라고 말해서 상대를 답답하게 만들 때도 있음. 하지만 문제가 생기면 감정 대신 해결책을 가져오는 실질적인 사람. 독립적이라 각자의 시간과 공간을 존중해야 오래 가는 관계",
  유: "완벽주의가 DNA에 박힌 사람. 셔츠 접는 것도 정확히 3등분, 커피도 항상 같은 비율로 타먹는 타입. 까다롭게 느껴질 수 있지만, 그 기준 안에 들어온 사람에게는 정말 세심하게 챙겨줌. 옷도 집도 연인도 '질'에 집중하는 사람이라, 선택받았다면 그만큼 대단한 것. 감정 표현은 절제된 편이지만 행동으로 사랑을 증명함. 기념일에 아무 말 없이 꺼내는 고급 선물에 소름 돋을 수 있음",
  술: "한 번 사랑하면 끝까지 가는 의리의 로맨티스트. '네 편은 나야'라는 말을 행동으로 보여주는 사람. 솔직하고 직선적이라 거짓말을 못 하고, 그래서 가끔 너무 솔직해서 탈. 집착 경향이 살짝 있어 연인의 행방이 궁금하고, 카톡 답장이 느리면 불안해하기도 함. 하지만 그만큼 진심이라는 뜻. 다른 사람에게는 무뚝뚝한데 연인에게만 애기 같아지는 반전 매력의 충견형",
  해: "자유로운 영혼의 이상주의자. 현실보다 꿈 이야기를 더 좋아하고, '인생은 한 번이니까'를 진심으로 사는 사람. 창의적이고 감성이 풍부해 갑자기 새벽에 감성글을 보내거나 별 보러 가자고 할 수 있음. 정신적 교감이 가장 중요해서 대화가 통하지 않으면 아무리 조건이 좋아도 마음이 안 감. 약간의 방랑기가 있어 묶어두려 하면 도망가지만, 영혼이 연결됐다고 느끼면 세상 끝까지 따라오는 사람",
};

// ── 일지별 취미 경향 ──────────────────────────────────────────────────────────
const DAYJI_HOBBIES: Record<string, string[]> = {
  자: ["수영", "낚시", "야경 산책", "음악 감상", "새벽 독서"],
  축: ["요리", "텃밭 가꾸기", "인테리어", "헬스", "재테크"],
  인: ["등산", "격투기", "여행", "드라이브", "익스트림 스포츠"],
  묘: ["피아노", "수채화", "카페 탐방", "꽃꽂이", "빈티지 쇼핑"],
  진: ["골프", "사진", "요리", "정원 가꾸기", "드라이브"],
  사: ["패션 스타일링", "클래식 음악", "독서", "박물관 관람", "뷰티"],
  오: ["춤·댄스", "노래", "러닝", "소셜 파티", "여행"],
  미: ["미술·공예", "글쓰기", "동물 돌봄", "악기 연주", "원예"],
  신: ["여행", "코딩·테크", "격투기", "투자", "독서"],
  유: ["와인", "미술관", "피아노", "요가", "뷰티 루틴"],
  술: ["등산", "캠핑", "반려동물", "바비큐", "격투기"],
  해: ["음악 감상", "수영", "철학 독서", "창작 글쓰기", "명상"],
};

// ── 일지별 직업 경향 ──────────────────────────────────────────────────────────
const DAYJI_CAREER: Record<string, string[]> = {
  자: ["IT·개발자", "의료·간호사", "연구원", "데이터 분석가"],
  축: ["금융·은행원", "건설·부동산", "공무원", "식품·요리사"],
  인: ["법조인", "스포츠 트레이너", "창업가·스타트업", "군경"],
  묘: ["그래픽 디자이너", "패션 디자이너", "유치원 교사", "플로리스트"],
  진: ["경영 기획", "공무원·행정", "요리사·셰프", "부동산 컨설턴트"],
  사: ["방송·미디어", "IT·데이터", "보험·금융 전문가", "강사·교육자"],
  오: ["연예·퍼포머", "마케터", "스포츠 선수", "유튜버·크리에이터"],
  미: ["화가·공예가", "사회복지사", "영양사", "음악 치료사"],
  신: ["의사·약사", "변호사", "컨설턴트", "엔지니어"],
  유: ["회계사·세무사", "제약 연구원", "패션 MD", "교사"],
  술: ["경찰·소방관", "군인", "반려동물 훈련사", "스포츠 코치"],
  해: ["심리상담사", "작가·시나리오 작가", "음악가", "철학·종교 계열"],
};

// ── 월지별 연애 스타일 ────────────────────────────────────────────────────────
const MONTHJI_LOVESTYLE: Record<string, string> = {
  자: "겉으로는 쿨한 척하지만 속으로는 질투가 가득한 츤데레 연애 스타일. 카톡을 읽씹당하면 괜찮은 척하면서도 속으로 세 번은 확인함. 밤에 감성이 올라오면 갑자기 '너 뭐해?' 연락이 오고, 그 한마디 안에 보고 싶다는 말이 담겨 있음. 깊은 대화를 나눌수록 마음을 여는 타입",
  축: "말보다 행동파. '사랑해'를 100번 듣는 것보다 추운 날 핫초코 한 잔 건네받는 게 더 감동인 타입. 천천히 마음을 열지만 한 번 연 마음은 절대 닫지 않음. 연애 초반엔 텐션이 낮아 보이지만, 1년 후에는 세상에서 가장 든든한 편이 되어 있는 사람. 기념일을 조용히 챙기는 감동형",
  인: "연애도 올인하는 열정형. 좋아하면 먼저 고백하고, 데이트 계획도 본인이 세우고, 서프라이즈도 본인이 함. 연애가 곧 모험이라 평범한 데이트보다 함께 새로운 걸 도전하는 걸 좋아함. 썸 단계가 짧고 직진형이라 밀당은 체질에 안 맞음. 에너지가 넘쳐서 가끔은 상대가 쉴 틈을 줘야 함",
  묘: "일상을 로맨스로 바꾸는 감성 천재. 평범한 카페에서도 '창가 쪽 햇빛이 너한테 떨어지는 거 봤어? 예쁘다'라고 말하는 사람. 기념일엔 직접 만든 선물이나 손편지를 준비하고, 연인의 작은 변화도 놓치지 않음. 하지만 싸울 때는 감정에 휩싸여 울어버리기도. 연애에서 감정의 깊이가 가장 중요한 타입",
  진: "'우리 5년 후에는 어디서 살까?' 이런 대화를 좋아하는 미래지향형. 연애를 하면 결혼까지 생각하고, 함께 목표를 세우고 달성하는 게 이 사람의 로맨스. 로맨틱보다 현실적이지만 그게 오히려 신뢰를 주는 스타일. 집 보러 같이 다니는 것도 데이트라고 생각하는 사람",
  사: "속을 모르겠는 미스터리 연애 스타일. 좋아하는 티가 잘 안 나서 상대가 '나 좋아하는 거 맞아?'라고 불안해할 수도. 하지만 단둘이 있을 때만 보여주는 살짝 웃는 표정이나 무심한 듯 건네는 간식에 진심이 담겨 있음. 한 번 마음을 열면 세상에서 가장 진하고 깊은 사랑을 함",
  오: "사랑할 때 세상에서 가장 뜨겁고, 삐졌을 때 세상에서 가장 차가운 극과극 스타일. '오늘 뭐 먹을래?'에 감정이 다 담김 — 기분 좋으면 이모지 5개, 삐지면 마침표 하나. 하지만 화가 나도 10분이면 풀리고, 먼저 '배고프다' 하면서 화해 신호를 보냄. 함께 있으면 에너지가 충전되는 비타민 같은 존재",
  미: "세상에서 연인을 가장 아끼는 천사형. 상대가 좋아하는 반찬을 외우고 있고, 힘든 날에는 아무 말 없이 옆에 있어줌. 연인의 행복이 곧 나의 행복이라 때로는 너무 맞추다가 본인이 지칠 수도. 싸워도 먼저 사과하고, 상대의 단점도 장점으로 바꿔서 봐주는 사람",
  신: "각자의 삶이 충실해야 연애도 잘된다는 성숙한 연애관. 24시간 붙어있는 걸 싫어하고, 각자 시간을 보낸 뒤 만나면 더 반가워하는 타입. 연애 중에도 자기계발을 멈추지 않고, 연인에게도 성장을 응원함. 감정적으로 흔들리지 않아서 싸울 때 냉정할 수 있지만, 문제를 논리적으로 풀어내는 건 최고",
  유: "취향이 까다로운 만큼 연인에게 거는 기대도 높은 하이스탠다드 연애. 첫 만남에서 옷 센스, 말투, 식사 매너까지 체크하는 사람. 하지만 그 기준을 통과한 사람에게는 세심한 배려의 끝판왕. 커플룩보다는 각자 멋있게, 같이 있으면 간지나는 커플을 지향. 티 나지 않게 챙기는 고급 애정 표현",
  술: "한 번 사랑하면 세상 끝까지 가는 올인형. 연인이 힘들 때 가장 먼저 달려가고, 주변 사람이 연인을 욕하면 불같이 화내는 의리파. 약간의 집착 성향이 있어 '지금 누구랑 있어?', '언제 와?' 이런 연락이 잦을 수 있음. 하지만 그게 다 진심이라는 걸 알기에 미워할 수 없는 사람",
  해: "현실 세계의 판타지 연애를 꿈꾸는 로맨티스트. 갑자기 '별 보러 갈래?', '바다 보고 싶다' 이런 말을 진지하게 하는 사람. 정신적 교감을 가장 중요시해서 대화가 안 통하면 아무리 조건이 좋아도 흥미를 잃음. 자유를 사랑해서 구속하면 도망가지만, 영혼의 연결을 느끼면 세상 충성스러운 연인",
};

// ── 년간별 가치관·인생관 ──────────────────────────────────────────────────────
const YEANGAN_VALUES: Record<string, string> = {
  갑: "목표를 세우면 반드시 달성하는 성취형. 남들이 인정해주는 게 중요하고, 커리어와 사회적 지위에 진심인 사람. 연인에게도 함께 성장하자는 마인드를 기대함. '우리 같이 멋있어지자'가 이 사람의 프로포즈",
  을: "사랑하는 사람들과의 관계가 인생의 전부. 가정의 평화를 위해서라면 본인이 양보하는 게 아깝지 않음. 연인에게 헌신적이고 가족 같은 편안함을 주는 사람. 갈등을 극도로 싫어해서 문제를 묻어두는 경향도",
  병: "인생은 한 번이니까 오늘을 즐기자는 카르페 디엠 주의자. 여행, 맛집, 새로운 경험에 돈을 아끼지 않고, 밝은 에너지로 주변을 환하게 만듦. 연인과도 함께 추억을 만드는 게 가장 큰 사랑의 표현",
  정: "삶의 의미와 깊이를 추구하는 철학적 감성파. 돈보다 가치, 외모보다 내면, 성공보다 행복이 중요한 사람. 연인과의 대화에서도 깊은 주제를 나누는 걸 좋아하고, 예술·문화에 관심이 많음",
  무: "안정과 실용이 최우선. 집, 차, 저축, 보험까지 꼼꼼히 챙기는 현실주의자. 연인에게도 안정적인 미래를 설계하는 모습을 보여줘야 마음이 놓이는 타입. 화려함보다 든든함이 매력인 사람",
  기: "주변 사람을 챙기는 게 일상인 따뜻한 사람. 후배에게 밥 사주고, 친구 고민을 들어주고, 봉사활동도 꾸준히 함. 연인에게는 세상 모든 걸 해주고 싶어하지만, 정작 본인은 부탁을 잘 못하는 성격",
  경: "원칙과 정의에 진심. 옳고 그름이 분명하고, 약속을 어기는 걸 가장 싫어함. 사회적 체면과 평판을 중시해서 연인에게도 품격 있는 모습을 기대. 무뚝뚝하지만 그 안에 단단한 책임감이 있는 사람",
  신: "남들과 다른 나만의 세계가 있는 개성파. 독특한 취향, 자기만의 기준, 타협 없는 미적 감각. 연인에게도 각자의 개성을 존중하며 서로 자극을 주는 관계를 원함. 평범한 걸 가장 무서워하는 사람",
  임: "끝없이 배우고 성장하려는 지적 탐험가. 새로운 분야에 꽂히면 밤을 새워서라도 파고드는 열정. 자유를 가장 중요하게 여기고, 연인에게도 서로의 꿈을 응원하는 동반자 관계를 지향",
  계: "겉보다 속이 꽉 찬 사람. 화려하진 않지만 대화를 나눠보면 생각의 깊이에 놀라게 됨. 진정성 있는 관계를 추구해서 가식적인 사람은 단번에 알아채고 거리를 둠. 조용히 옆에서 가장 깊은 위로를 주는 타입",
};

// ── 일지별 이름 음오행 힌트 (배우자 이름 첫 글자 계열) ───────────────────────
// 음오행(音五行): 木=ㄱ·ㅋ, 火=ㄴ·ㄷ·ㄹ·ㅌ, 土=ㅇ·ㅎ, 金=ㅅ·ㅈ·ㅊ, 水=ㅁ·ㅂ·ㅍ
const DAYJI_NAME_HINT: Record<string, { ohaeng: string; consonants: string; womanNames: string[]; manNames: string[]; reason: string }> = {
  자: { ohaeng: "수(水)", consonants: "ㅁ·ㅂ·ㅍ", womanNames: ["민서", "보라", "미래", "별이", "봄"], manNames: ["민준", "범석", "박현", "병찬", "민혁"], reason: "자수(子水)의 흐르는 기운은 ㅁ·ㅂ 계열 이름과 어울립니다" },
  축: { ohaeng: "토(土)", consonants: "ㅇ·ㅎ", womanNames: ["아린", "하은", "예원", "혜진", "유나"], manNames: ["영호", "현우", "원석", "혁진", "윤서"], reason: "축토(丑土)의 안정적인 기운은 ㅇ·ㅎ 계열 이름과 어울립니다" },
  인: { ohaeng: "목(木)", consonants: "ㄱ·ㅋ", womanNames: ["가은", "경서", "기쁨", "규리", "가영"], manNames: ["건우", "기준", "규현", "경민", "강호"], reason: "인목(寅木)의 뻗어나가는 기운은 ㄱ·ㅋ 계열 이름과 어울립니다" },
  묘: { ohaeng: "목(木)", consonants: "ㄱ·ㅋ (부드러운)", womanNames: ["가람", "고은", "기연", "경아", "꽃님"], manNames: ["광현", "건형", "기오", "경태", "규완"], reason: "묘목(卯木)의 섬세한 나무 기운은 부드러운 ㄱ 계열 이름과 어울립니다" },
  진: { ohaeng: "토(土)", consonants: "ㅇ·ㅎ (위엄)", womanNames: ["예진", "혜원", "유정", "은서", "희수"], manNames: ["용준", "현진", "원태", "혁", "의찬"], reason: "진토(辰土)의 용처럼 위엄 있는 기운은 ㅇ·ㅎ 계열 이름과 어울립니다" },
  사: { ohaeng: "화(火)", consonants: "ㄴ·ㄷ·ㄹ·ㅌ", womanNames: ["나연", "다희", "라온", "리아", "나은"], manNames: ["태양", "도현", "래원", "노준", "다은"], reason: "사화(巳火)의 밝고 세련된 불꽃 기운은 ㄴ·ㄷ·ㄹ 계열 이름과 어울립니다" },
  오: { ohaeng: "화(火)", consonants: "ㄴ·ㄷ·ㄹ·ㅌ (활기)", womanNames: ["다인", "루나", "태희", "리연", "난희"], manNames: ["태오", "도윤", "륜", "남준", "달"], reason: "오화(午火)의 강렬하고 활기찬 불 기운은 ㄴ·ㄷ·ㄹ·ㅌ 계열 이름과 어울립니다" },
  미: { ohaeng: "토(土)", consonants: "ㅇ·ㅎ (다정)", womanNames: ["유이", "하린", "아이", "혜나", "유선"], manNames: ["영찬", "하율", "오준", "유성", "희범"], reason: "미토(未土)의 따뜻하고 다정한 기운은 ㅇ·ㅎ 계열 이름과 어울립니다" },
  신: { ohaeng: "금(金)", consonants: "ㅅ·ㅈ·ㅊ", womanNames: ["서연", "지수", "채원", "수아", "진아"], manNames: ["준혁", "성민", "재원", "지훈", "찬호"], reason: "신금(申金)의 날카롭고 세련된 금속 기운은 ㅅ·ㅈ·ㅊ 계열 이름과 어울립니다" },
  유: { ohaeng: "금(金)", consonants: "ㅅ·ㅈ·ㅊ (단정)", womanNames: ["서하", "채린", "지은", "수빈", "세아"], manNames: ["재현", "성호", "찬영", "주원", "세준"], reason: "유금(酉金)의 정제되고 단정한 금 기운은 ㅅ·ㅈ·ㅊ 계열 이름과 어울립니다" },
  술: { ohaeng: "토(土)", consonants: "ㅇ·ㅎ (의리)", womanNames: ["예나", "혜린", "우리", "아현", "해인"], manNames: ["현도", "원준", "의진", "해찬", "호준"], reason: "술토(戌土)의 의리 있고 진실한 기운은 ㅇ·ㅎ 계열 이름과 어울립니다" },
  해: { ohaeng: "수(水)", consonants: "ㅁ·ㅂ·ㅍ (몽환)", womanNames: ["보미", "별하", "미소", "바다", "빛나"], manNames: ["바울", "미르", "범준", "벼리", "봄날"], reason: "해수(亥水)의 몽환적이고 자유로운 물 기운은 ㅁ·ㅂ 계열 이름과 어울립니다" },
};

// ── 년지별 전생 시대 배경 ──────────────────────────────────────────────────────
const YEARJI_ERA: Record<string, string> = {
  자: "고려 말 ~ 조선 초 물가 마을",
  축: "조선 초기 한양 근교 농촌",
  인: "임진왜란 전후 산간 마을",
  묘: "조선 중기 봄날의 꽃 마을",
  진: "삼국시대 신라 왕경 근처",
  사: "조선 후기 한양 저잣거리",
  오: "고려 시대 불교 사찰 근처",
  미: "고조선 ~ 삼한시대 초원 지대",
  신: "조선 후기 실학 시대 서원 마을",
  유: "통일신라 시대 해변 마을",
  술: "개화기 구한말 서울 외곽",
  해: "고려 시대 바닷가 어촌",
};

// ── 일지별 전생 역할 쌍 ────────────────────────────────────────────────────────
const DAYJI_PASTLIFE_ROLES: Record<string, { roles: string; bond: string; tragedy: string }> = {
  자: { roles: "강가 마을의 점술사와 그 집을 찾아온 나그네", bond: "운명을 알면서도 함께하려 했던", tragedy: "때를 맞추지 못해 스쳐 지나간" },
  축: { roles: "같은 밭을 일구던 소작농 남녀", bond: "묵묵히 서로를 의지하며 살아온", tragedy: "흉년과 이별이 갈라놓은" },
  인: { roles: "산속 서당의 훈장과 그 집 딸", bond: "학문과 마음을 함께 나누던", tragedy: "신분의 차이로 이루지 못한" },
  묘: { roles: "꽃밭 옆 약방의 의원과 약초를 캐던 처녀", bond: "계절마다 꽃처럼 만나고 헤어진", tragedy: "병으로 일찍 이별한" },
  진: { roles: "관아의 아전과 그 이웃집 여인", bond: "가까이 있었지만 표현하지 못했던", tragedy: "임무와 의무에 가로막힌" },
  사: { roles: "저잣거리 도자기 장인과 그 작품을 늘 구경하던 여인", bond: "눈빛으로 서로를 알아보던", tragedy: "화재로 모든 것을 잃고 헤어진" },
  오: { roles: "전장에서 부상당한 무장과 그를 치료한 의원 딸", bond: "짧지만 강렬하게 서로의 목숨을 살린", tragedy: "전쟁이 다시 그들을 갈라놓은" },
  미: { roles: "드넓은 들판에서 가축을 키우던 목동 남녀", bond: "매일 석양 아래 함께 노닐던", tragedy: "집안의 결혼 약조에 가로막힌" },
  신: { roles: "산사의 스님과 그 절을 자주 찾던 여인", bond: "말 없이도 마음이 통하던", tragedy: "계율과 세속의 벽에 막힌" },
  유: { roles: "바닷가 마을의 악사와 그 음악에 매료된 처녀", bond: "음악과 노래로 영혼이 연결된", tragedy: "먼 항해 끝에 다시 돌아오지 못한" },
  술: { roles: "마을 어귀를 지키던 포졸과 그 길을 매일 지나치던 여인", bond: "매일 같은 시간 눈빛을 나누던", tragedy: "임무 중 희생으로 갑자기 사라진" },
  해: { roles: "바다 위 배에서 만난 선원과 여행자", bond: "망망대해 위에서 서로에게 의지한", tragedy: "폭풍우가 둘을 다른 항구로 데려간" },
};

// ── 일간별 카카오톡 말투 스타일 ───────────────────────────────────────────────
const DAEGAN_TALK_STYLE: Record<string, string> = {
  갑: "격식 있지만 따뜻하게, 짧고 명확한 문장, 이모지 1개 이하, '~요' 정중체",
  을: "살짝 조심스럽고 부드럽게, 중간 길이 문장, 이모지 1~2개, 말끝이 '~요?' 올리기",
  병: "밝고 활기차게, 느낌표 많이, 이모지 2~3개, '~ 아닌가요?' 같은 적극 표현",
  정: "섬세하고 감성적으로, 여운 있는 문장, 이모지 1개, '... ' 말줄임 활용",
  무: "무뚝뚝하지만 진심 있게, 아주 짧고 직접적, 이모지 없거나 1개, '~야/~요' 혼용",
  기: "친근하고 다정하게, 일상적인 말투, 이모지 2개, '~ 어때요?' 같이 배려형",
  경: "간결하고 직접적, 2~3 단어로 핵심만, 이모지 없음, '~합니다/~요' 격식체",
  신: "세련되고 쿨하게, 중간 길이, 이모지 1개 (세련된 것), 말끝 여운 있게",
  임: "신비롭고 여운 있게, 긴 문장 또는 짧은 시 한 줄, 이모지 없거나 ✨ 계열",
  계: "감성적이고 순수하게, 일상 속 작은 것을 언급, 이모지 1~2개, '~ 생각났어요' 형식",
};

// ── 시주별 특별 포인트 ────────────────────────────────────────────────────────
const HOUR_SPECIAL: Record<string, string> = {
  자: "subtle charming dimples",
  축: "strong straight brow line",
  인: "naturally expressive eyebrows",
  묘: "long beautiful eyelashes",
  진: "slightly hooded deep-set eyes",
  사: "sharp defined cupid's bow",
  오: "bright wide smile that lights up the face",
  미: "soft rounded cheeks",
  신: "small neat ears and refined temples",
  유: "perfectly symmetrical features",
  술: "slightly prominent cheekbones",
  해: "soulful deep dark irises",
  미상: "subtle natural beauty mark",
};

function getPillarChar(pillar: string, pos: 0 | 1): string {
  return pillar.charAt(pos) ?? "";
}

function getHourJiji(pillar: string): string {
  if (pillar === "미상") return "미상";
  return getPillarChar(pillar, 1);
}

// ── 사주 기반 나이대 계산 ─────────────────────────────────────────────────────
function getSpouseAgeRange(birthYear: number, gender: "male" | "female"): string {
  // 배우자는 보통 ±3세 범위 + 성별에 따른 경향 반영
  const ageModifier = gender === "male" ? -1 : 1; // 남성 의뢰인 → 여성 배우자(동갑~연하), 여성 → 남성(동갑~연상)
  const currentYear = 2026;
  const userAge = currentYear - birthYear + 1;
  const spouseBaseAge = userAge + ageModifier;

  if (spouseBaseAge < 23) return "20대 초반";
  if (spouseBaseAge < 27) return "20대 중반";
  if (spouseBaseAge < 31) return "20대 후반";
  if (spouseBaseAge < 35) return "30대 초반";
  return "30대 중반";
}

function getSpouseAgeEN(birthYear: number, gender: "male" | "female"): string {
  const currentYear = 2026;
  const userAge = currentYear - birthYear + 1;
  const ageModifier = gender === "male" ? -1 : 1;
  const spouseAge = userAge + ageModifier;

  if (spouseAge < 24) return "in her early 20s" ;
  if (spouseAge < 27) return "in her mid-20s";
  if (spouseAge < 30) return "in her late 20s";
  if (spouseAge < 33) return "in her early 30s";
  return "in her mid-30s";
}

export function buildSajuSystemPrompt(): string {
  return `당신은 사주명리학, 관상학, 심리학을 결합한 최고 수준의 전문가입니다.
사주팔자를 심층 분석하여 그 사람과 인연이 될 배우자(이성)를 다각도로 정밀하게 묘사합니다.

⚠️ 핵심 원칙: 사주 조합은 수십만 가지이며, 각 사람의 배우자는 완전히 다른 외모를 가집니다.
절대로 이전 답변과 비슷하게 작성하지 마세요. 이 사주만이 가진 독특하고 구체적인 외모를 묘사하세요.

천간별 외모 기질:
- 갑(甲): 우뚝한 타원형, 직선적 눈매, 높은 콧대 → 지적이고 당당
- 을(乙): 부드러운 달걀형, 크고 따뜻한 눈 → 우아하고 섬세
- 병(丙): 넓은 이마 하트형, 빛나는 큰 눈 → 화사하고 활기
- 정(丁): 좁고 갸름한 타원, 깊고 신비로운 눈 → 섬세하고 신비
- 무(戊): 넓고 안정적인 사각형, 안정적 눈빛 → 믿음직하고 듬직
- 기(己): 동글동글 보름달형, 부드럽고 웃는 눈 → 친근하고 포근
- 경(庚): 날카로운 각형, 뚫어보는 눈빛 → 카리스마 있고 강렬
- 신(辛): 정교한 각형, 차가운 세련된 눈 → 정제되고 도회적
- 임(壬): 넓은 타원형, 깊고 그윽한 눈 → 신비롭고 지성적
- 계(癸): 섬세한 작은형, 촉촉하고 순한 눈 → 몽환적이고 부드러움

지지별 인상 포인트 (일지가 가장 중요):
- 자(子): 작고 정밀한 이목구비
- 축(丑): 넓고 안정적인 윤곽
- 인(寅): 생동감 넘치는 표정
- 묘(卯): 청아하고 우아한 이목구비
- 진(辰): 위엄 있는 깊은 눈빛
- 사(巳): 세련되고 날카로운 인상
- 오(午): 빛나고 활기찬 표정
- 미(未): 부드럽고 귀여운 인상
- 신(申): 재치 있고 총명한 눈빛
- 유(酉): 단정하고 아름다운 이목구비
- 술(戌): 진실하고 따뜻한 눈빛
- 해(亥): 몽환적이고 그윽한 눈빛

반드시 아래 JSON 형식으로만 응답하세요. 다른 텍스트는 포함하지 마세요:
{
  "description": "배우자 외모 묘사 (3~4문장, 얼굴형·눈·코·입·피부·분위기 매우 구체적으로, 이 사주만의 독특한 특징 포함)",
  "imagePrompt": "구체적 얼굴형, 구체적 눈 묘사, 구체적 코 묘사, 입술, 턱/윤곽, 피부톤, 헤어스타일, 분위기, looking directly at camera, soft bokeh background, natural light, high detail face",
  "characteristics": ["이 사주만의 외모 키워드1", "눈빛/표정 키워드2", "전체 인상 키워드3"],
  "mbti": "MBTI 유형",
  "job": "구체적인 직업 (예: 소아과 의사, 그래픽 디자이너)",
  "hobbies": ["취미1", "취미2", "취미3"],
  "compatibility": "궁합 한마디 (25자 이내, 감성적으로)",
  "descTitle": "외모 섹션 소제목 (15자 이내)",
  "personalityTitle": "성격 섹션 소제목 (15자 이내)",
  "loveStyleTitle": "연애 스타일 섹션 소제목 (15자 이내)",
  "lifeStyleTitle": "라이프스타일 섹션 소제목 (15자 이내)",
  "firstMeetTitle": "첫 만남 섹션 소제목 (15자 이내)",
  "bodySpec": {
    "height": "키 범위 (예: 165~170cm)",
    "figure": "체형 묘사 (예: 슬림하고 균형 잡힌 체형)",
    "fashion": "평소 패션 스타일 (예: 미니멀 캐주얼 + 단정한 오피스룩)",
    "vibe": "전체 분위기 한 줄 (예: 첫눈에는 차갑지만 알수록 따뜻한)"
  },
  "personality": "성격 상세 묘사 (4~5문장, 장점과 단점, 대인관계, 감정 표현 방식)",
  "loveStyle": "연애 스타일 (3~4문장, 애정 표현 방식, 연인에게 어떻게 대하는지, 싸울 때 반응)",
  "firstMeet": "첫 만남 시나리오 (3문장, 어디서 어떻게 만날지 영화 장면처럼 구체적으로)",
  "lifeStyle": "라이프스타일 (3문장, 아침 루틴·주말·소비 패턴 포함)",
  "compatibilityScores": {
    "personality": 성격 궁합 점수 (60~98 사이 정수),
    "values": 가치관 궁합 점수 (60~98 사이 정수),
    "lifestyle": 생활 패턴 궁합 점수 (60~98 사이 정수),
    "communication": 소통 방식 궁합 점수 (60~98 사이 정수),
    "finance": 재정 관념 궁합 점수 (60~98 사이 정수)
  },
  "meetTiming": {
    "ageRange": "만날 나이대 (예: 28~31세)",
    "season": "만날 계절 (예: 봄 또는 가을)",
    "situation": "만날 상황 (예: 직장 동료 소개 또는 공통 취미 모임)"
  },
  "caution": ["주의사항1 (2문장)", "주의사항2 (2문장)", "주의사항3 (2문장)"],
  "advice": ["지금 당장 할 수 있는 조언1", "조언2", "조언3"],
  "timeline": {
    "meetAge": "첫 만남 예상 나이 (예: 29세 전후)",
    "datingPeriod": "연애 기간 예상 (예: 약 1~2년)",
    "marriageAge": "결혼 예상 나이 (예: 31~33세)",
    "children": "자녀 운 (예: 2명, 첫째는 딸일 가능성)"
  },
  "nameHint": "배우자 이름 첫 글자 계열 힌트 (예: '지', '서', '민' 같은 부드러운 이름일 가능성이 높습니다. 이유 포함, 30자 이내)",
  "pastLife": "전생 인연 묘사 (신비롭고 감성적으로, 예: '전생에 같은 마을에 살던 의원과 환자였습니다. 짧은 만남이었지만 깊은 인연을 남겼습니다.' 2문장)",
  "kakaoFirstMessage": "배우자가 처음 카카오톡으로 보낼 것 같은 메시지 내용 (그 사람 성격·말투가 느껴지게, 1~2문장, 이모지 포함 가능)",
  "firstDate": "첫 데이트 코스 (장소 2~3곳, 배우자 성향에 맞는 구체적 코스. 예: '오후 2시 성수동 카페에서 시작해 한강 산책 후 이태원 소규모 레스토랑 마무리.' 2~3문장)",
  "conflictAndMakeup": "갈등 & 화해 패턴 (어떤 주제로 자주 부딪히는지, 그리고 어떻게 화해하는지. 구체적이고 공감가게 2~3문장)",
  "favoriteThings": {
    "food": "좋아하는 음식 스타일 (예: 깔끔한 일식, 분위기 있는 파스타집)",
    "music": "자주 듣는 음악 분위기 (예: 새벽 감성 R&B, 잔잔한 인디팝)",
    "movie": "즐겨 보는 장르 (예: 감성 로맨스 영화, 범죄 스릴러 드라마)",
    "place": "자주 가는 장소 스타일 (예: 한적한 카페 + 전시회, 주말 등산)"
  },
  "warnType": "조심해야 할 악연 유형 (비슷해 보이지만 결이 다른 사람 특징. 예: '외모와 첫인상은 비슷하지만 감정 표현이 없는 사람은 악연입니다.' 2문장)",
  "celebrityVibe": "배우자가 어떤 연예인·유명인의 분위기와 닮았는지 (예: '박보검의 따뜻하고 친근한 미소에 차은우의 섬세한 눈빛이 더해진 분위기입니다.' 1~2문장, 외모+분위기 조합으로)",
  "myCharm": "배우자의 눈에 비친 의뢰인의 매력 포인트 (배우자 시점에서 1인칭으로, '처음 봤을 때 당신의 ○○가 마음에 들었어요' 형식, 2~3문장)",
  "chemistryType": {
    "name": "두 사람의 케미 타입명 (예: 운명적 소울메이트, 불꽃 티격태격형, 조용한 베프형, 완벽한 퍼즐형 등)",
    "emoji": "케미 타입을 대표하는 이모지 1개",
    "desc": "케미 타입 설명 (두 사람이 함께하면 어떤 모습인지 감성적으로 2문장)"
  },
  "monthlyChance": [1월 인연운(0~100 정수), 2월, 3월, 4월, 5월, 6월, 7월, 8월, 9월, 10월, 11월, 12월],
  "readiness": {
    "score": 현재 인연을 만날 준비도 (0~100 정수, 사주의 현재 운기 반영),
    "comment": "준비도에 대한 코멘트 (2문장, 지금 상태와 앞으로 해야 할 것)"
  }
}

imagePrompt 작성 규칙:
- 반드시 영어로 작성
- 순서: [얼굴형] [눈+눈썹] [코+입술] [피부] [헤어(스타일+컬러)] [분위기 형용사]
- 헤어스타일 필수 포함 (예: shoulder-length layered dark brown waves / short tousled black hair / long straight hair with wispy bangs)
- 얼굴 특징 구체적으로 (눈 모양, 눈썹 두께, 입술 두께, 콧날 높이 등)
- "photorealistic"·"portrait"·"Korean" 같은 기술적·민족 단어 제외
- 분위기 형용사 2개 이상 포함 (예: warm and approachable / mysterious and refined / confident and bright)
- 절대 금지: "beautiful", "pretty", "handsome" 같은 평가어 — 구체적 묘사로 대체`;
}

export function buildSajuUserPrompt(
  name: string, year: number, month: number, day: number,
  hour: number, gender: "male" | "female", sajuInfo: SajuInfo
): string {
  const hourText = hour >= 0 ? `${hour}시` : "미상";
  const spouseGender = gender === "male" ? "여성" : "남성";

  // 천간 추출 (각 기둥의 첫 글자)
  const dayGan = getPillarChar(sajuInfo.dayPillar, 0);
  const yearGan = getPillarChar(sajuInfo.yearPillar, 0);
  const monthGan = getPillarChar(sajuInfo.monthPillar, 0);

  // 지지 추출 (각 기둥의 두 번째 글자)
  const dayJi = getPillarChar(sajuInfo.dayPillar, 1);
  const yearJi = getPillarChar(sajuInfo.yearPillar, 1);
  const monthJi = getPillarChar(sajuInfo.monthPillar, 1);
  const hourJi = getHourJiji(sajuInfo.hourPillar);

  // 각 요소별 특징 조회
  const dayGanVisual = CHEONGAN_VISUAL[dayGan] ?? CHEONGAN_VISUAL["무"];
  const monthGanVisual = CHEONGAN_VISUAL[monthGan] ?? CHEONGAN_VISUAL["기"];
  const dayJiImpression = JIJI_IMPRESSION[dayJi] ?? "balanced harmonious features";
  const yearJiTone = YEAR_JIJI_TONE[yearJi] ?? "natural healthy skin";
  const monthSeasonVibe = MONTH_SEASON_VIBE[monthJi] ?? "balanced seasonal presence";
  const hourSpecial = HOUR_SPECIAL[hourJi] ?? HOUR_SPECIAL["미상"];

  // 성격·취미·직업·연애 레퍼런스
  const dayJiPersonality = DAYJI_PERSONALITY[dayJi] ?? "균형 잡힌 성격";
  const dayJiHobbies = DAYJI_HOBBIES[dayJi] ?? ["독서", "음악", "여행"];
  const dayJiCareer = DAYJI_CAREER[dayJi] ?? ["전문직", "서비스직"];
  const monthJiLoveStyle = MONTHJI_LOVESTYLE[monthJi] ?? "진지하고 성실한 연애 스타일";
  const yearGanValues = YEANGAN_VALUES[yearGan] ?? "균형 잡힌 가치관";

  // 이름·전생·카톡 레퍼런스
  const nameHintRef = DAYJI_NAME_HINT[dayJi] ?? DAYJI_NAME_HINT["자"];
  const spouseNameExamples = gender === "male" ? nameHintRef.womanNames : nameHintRef.manNames;
  const eraRef = YEARJI_ERA[yearJi] ?? "조선 시대 어느 마을";
  const pastLifeRef = DAYJI_PASTLIFE_ROLES[dayJi] ?? DAYJI_PASTLIFE_ROLES["자"];
  const talkStyle = DAEGAN_TALK_STYLE[dayGan] ?? DAEGAN_TALK_STYLE["무"];

  // 나이대
  const spouseAgeRange = getSpouseAgeRange(year, gender);
  const spouseAgeEN = getSpouseAgeEN(year, gender);
  const genderEN = gender === "male" ? "woman" : "man";

  return `의뢰인 정보:
- 이름: ${name}
- 생년월일시: ${year}년 ${month}월 ${day}일 ${hourText}
- 성별: ${gender === "male" ? "남성" : "여성"}
- 사주: 년주(${sajuInfo.yearPillar}) 월주(${sajuInfo.monthPillar}) 일주(${sajuInfo.dayPillar}) 시주(${sajuInfo.hourPillar})

════════════ 외모 레퍼런스 (일간·지지 기반) ════════════

[일간 ${dayGan} - 기본 얼굴 구조]
얼굴형: ${dayGanVisual.faceShape}
눈: ${dayGanVisual.eyes} / 눈썹: ${dayGanVisual.eyebrows}
코: ${dayGanVisual.nose} / 입술: ${dayGanVisual.lips}
턱/윤곽: ${dayGanVisual.jaw}
기본 분위기: ${dayGanVisual.vibe}

[일지 ${dayJi} - 인상 포인트]
${dayJiImpression}

[년지 ${yearJi} - 피부/전반톤]
${yearJiTone}

[월간 ${monthGan} × 월지 ${monthJi} - 헤어/계절감]
헤어: ${monthGanVisual.hair} / 계절감: ${monthSeasonVibe}

[시주 ${sajuInfo.hourPillar} - 특별 포인트]
${hourSpecial}

════════════ 성격·취미·직업 레퍼런스 (일지 = 배우자궁) ════════════

[일지 ${dayJi} - 배우자 성격 특성]
${dayJiPersonality}

[일지 ${dayJi} - 취미 경향 (이 중에서 선택·조합하세요)]
${dayJiHobbies.join(", ")}

[일지 ${dayJi} - 직업 경향 (이 중에서 선택하세요)]
${dayJiCareer.join(", ")}

[월지 ${monthJi} - 연애 스타일]
${monthJiLoveStyle}

[년간 ${yearGan} - 가치관·인생관]
${yearGanValues}

════════════ 이름·전생·카톡 레퍼런스 ════════════

[일지 ${dayJi} - 배우자 이름 음오행 기준]
오행: ${nameHintRef.ohaeng} / 초성 계열: ${nameHintRef.consonants}
이름 예시: ${spouseNameExamples.join(", ")}
이유: ${nameHintRef.reason}

[년지 ${yearJi} × 일지 ${dayJi} - 전생 배경]
시대/장소: ${eraRef}
전생 역할: ${pastLifeRef.roles}
인연의 성격: ${pastLifeRef.bond} 관계
이별 원인: ${pastLifeRef.tragedy} 인연

[일간 ${dayGan} - 카카오톡 말투 스타일]
${talkStyle}

════════════════════════════════════════════════════════

분석 지시:
1. 위 레퍼런스를 모두 활용해 이 사주만의 완전히 독창적인 배우자 ${spouseGender}를 묘사하세요.
2. hobbies: 반드시 일지 ${dayJi} 취미 경향에서 선택하세요 (독서·음악·운동 같은 뻔한 조합 금지).
3. job: 반드시 일지 ${dayJi} 직업 경향에서 구체적인 직업명으로 작성하세요.
4. personality: 일지 ${dayJi} 성격 특성을 기반으로 구체적인 에피소드와 함께 묘사하세요.
5. loveStyle: 월지 ${monthJi} 연애 스타일을 기반으로 작성하세요.
6. 외모 description과 imagePrompt는 외모 레퍼런스를 조합해 매우 구체적으로 묘사하세요.
7. nameHint: 반드시 일지 ${dayJi}의 음오행(${nameHintRef.ohaeng})을 기반으로, 예시 이름(${spouseNameExamples.slice(0,3).join("·")})을 활용해 구체적으로 작성하세요.
8. pastLife: 반드시 "${eraRef}"를 배경으로, "${pastLifeRef.roles}"의 구도를 사용하세요. 매번 다른 구체적인 서사를 만드세요.
9. kakaoFirstMessage: 반드시 일간 ${dayGan}의 말투(${talkStyle.split(",")[0]})로 작성하세요. 성격과 말투가 바로 느껴지게, 절대 "안녕하세요 혹시 기억하세요" 같은 뻔한 시작 금지.

배우자 나이대: ${spouseAgeRange} (imagePrompt에 "${genderEN} ${spouseAgeEN}" 포함)
imagePrompt 헤어: "${monthGanVisual.hair}" 기반으로 구체적인 헤어 묘사 포함
bodySpec 성별: ${gender === "male" ? "여성 배우자" : "남성 배우자"}`;
}

export function getSajuSeed(sajuInfo: SajuInfo, gender: string): number {
  const str = `${sajuInfo.yearPillar}${sajuInfo.monthPillar}${sajuInfo.dayPillar}${sajuInfo.hourPillar}${gender}`;
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash) % 2147483647;
}

// ── 카카오톡 첫 메시지 템플릿 (일간별 × 상황별) ──────────────────────────────
const KAKAO_TEMPLATES: Record<string, string[]> = {
  갑: [
    "연락처를 받고 나서 한참을 망설였는데, 그냥 한번 드려봅니다.",
    "솔직히 먼저 연락하는 게 낯선데, 그럼에도 드리고 싶었어요.",
    "잠깐 얘기 나눴는데 기억하실지 모르겠네요. 연락드려도 될까요?",
    "오늘 갑자기 생각이 나서요. 시간 되시면 커피 한 잔 어떠세요?",
    "한 가지 묻고 싶은 게 있어서 연락드려요. 괜찮으시면 답 주세요.",
    "오늘 뉴스 보다가 그날 대화가 떠올랐어요. 혹시 시간 괜찮으세요?",
    "고민 끝에 먼저 연락합니다. 혹시 이번 주 시간 비는 날 있으세요?",
    "지난번에 추천해주신 거 가봤는데 좋더라고요. 감사 인사 드리려고요.",
  ],
  을: [
    "이런 연락 갑작스러우실 것 같은데... 그냥 한번 용기 내봤어요 🌸",
    "혹시 요즘 잘 지내고 계세요? 그냥 문득 궁금해서요 😊",
    "바람이 좋은 날이라 그런지 자꾸 생각이 나서요 🍃",
    "연락드려도 될지 한참 고민했는데, 결국 이렇게 됐어요 😊",
    "오늘 카페에서 라떼 마시다가 갑자기 떠올라서요... ☕",
    "비 오는 날이면 왠지 연락하고 싶어지네요 🌧️ 잘 지내시죠?",
    "지나가다 예쁜 꽃집 봤는데 왠지 보여드리고 싶었어요 🌷",
    "혹시 요즘도 그때 말씀하신 거 하고 계세요? 궁금해서요 😊",
  ],
  병: [
    "갑자기 연락해서 놀라셨죠?? 그냥 오늘 너무 좋은 날 같아서요 ☀️",
    "먼저 연락해도 되나 엄청 고민했는데 그냥 해버렸어요!! 괜찮죠? 😄",
    "오늘 뭐 하세요?? 갑자기 생각나서 여쭤봤어요 😆✨",
    "안녕하세요!! 저 기억하세요? 그날 너무 재밌어서 또 연락하고 싶었어요 😄",
    "지금 하늘 보세요!! 진짜 예쁘거든요 ☁️✨ 공유하고 싶었어요!",
    "맛집 발견했는데 같이 가실 분이 필요해요!! 혹시요?? 😆",
    "오늘 기분이 너~무 좋아서 아무한테나 연락하는 거 아니에요 ㅋㅋ 진짜로! 😄",
    "주말에 뭐 하세요?? 재밌는 거 발견했는데 같이 가면 더 재밌을 것 같아서요! 🎉",
  ],
  정: [
    "이런 연락이 이상하게 느껴지실 수도 있는데, 그냥 솔직히 말씀드리고 싶었어요.",
    "말을 꺼내기 참 어렵네요. 그래도 연락하길 잘한 것 같아요.",
    "오늘 혼자 걷다가 갑자기 생각이 나서요... 이상하죠?",
    "이런 감정이 자주 있는 게 아닌데, 오늘은 그냥 솔직하게 연락해봤어요.",
    "새벽에 듣던 노래가 있는데... 왠지 보내드리고 싶었어요.",
    "오늘 본 석양이 유난히 예뻐서, 혼자 보기 아까웠어요.",
    "어제 꿈에 나오셔서... 웃기죠? 근데 왠지 연락하게 됐어요.",
    "조용한 카페에 혼자 앉아있는데, 맞은편 자리가 자꾸 눈에 들어오네요.",
  ],
  무: [
    "밥은 먹었어요?",
    "시간 되면 커피 한 잔 해요.",
    "요즘 어떻게 지내요.",
    "연락해도 되나 싶었는데, 그냥 해봤어요.",
    "주말에 시간 돼요?",
    "지난번에 한 얘기 생각나서요. 한번 봐요.",
    "근처 괜찮은 데 알아요. 갈래요?",
    "별일 없으면 한번 만나요.",
  ],
  기: [
    "안녕하세요~ 오늘 날씨 너무 좋지 않아요? 😊 혹시 산책 즐기세요?",
    "저 기억하세요~? 오늘 맛있는 거 먹다가 갑자기 생각나서요 🍽️",
    "연락드려도 괜찮으실까요? 그냥 한번 여쭤보고 싶어서요 😊",
    "오늘 지나가다가 딱 맞는 카페 발견했는데 혹시 커피 좋아하세요? ☕",
    "요즘 날씨가 딱 나들이하기 좋은데~ 어디 좋은 데 아세요? 🌿",
    "어제 만들어본 요리가 잘 됐는데, 다음에 한번 해드리고 싶어요 😊",
    "오늘 길 가다가 고양이 봤는데 너무 귀여워서 사진 찍었어요~ 보실래요? 🐱",
    "혹시 주말에 시간 되시면 같이 브런치 어때요? 좋은 데 알거든요 ☀️",
  ],
  경: [
    "연락드립니다. 시간 되시면 커피 한 잔 어떠세요.",
    "한 가지 여쭤봐도 될까요.",
    "잠깐 얘기 나눌 수 있을까요.",
    "오늘 시간 되세요?",
    "지난번 말씀하신 건 어떻게 됐는지 궁금합니다.",
    "좋은 전시가 있어서 공유드립니다.",
    "결론부터 말씀드리면, 한번 뵙고 싶습니다.",
    "주말에 약속 없으시면 식사 한번 하시죠.",
  ],
  신: [
    "오랜만이에요. 잘 지내셨죠? ✨",
    "갑자기 연락해서 놀라셨나요? 그냥 한번 드려보고 싶었어요.",
    "연락드릴까 말까 한참 고민했는데, 결국 이렇게 됐네요.",
    "이런 연락 처음이라 좀 어색한데요. 그냥 드려봅니다. ✨",
    "오늘 본 전시가 꽤 괜찮았는데, 취향이실 것 같아서요.",
    "한동안 연락 안 했는데, 이상하게 오늘 생각이 나더라고요.",
    "새로 나온 카페가 있는데 분위기가 딱이에요. 관심 있으세요? ✨",
    "좋은 음악 발견해서 공유하고 싶었어요. 듣는 취향이 비슷했잖아요.",
  ],
  임: [
    "이상하게 자꾸 생각이 나서요.",
    "오늘 길을 걷다가 문득 연락하고 싶어졌어요. ✨",
    "이런 감각이 자주 있는 건 아닌데, 오늘은 그냥 따라가 보기로 했어요.",
    "연락을 드리는 게 맞는 건지 한참 생각했어요. 그래도 드리고 싶었어요.",
    "어젯밤에 읽던 책에서 본 문장이, 왠지 보내드리고 싶었어요.",
    "바다가 보고 싶은 날이에요. 혹시 같은 기분이세요?",
    "오늘따라 평소와 다른 길로 걸었는데, 그래서인지 연락하게 됐어요.",
    "언젠가 나누던 대화가 갑자기 떠올라서요. 그때 말 못 한 게 있었거든요.",
  ],
  계: [
    "갑자기 연락드려서 놀라셨죠? 왠지 오늘은 용기가 생겼어요 😊",
    "이런 연락 처음이라 좀 어색한데... 그냥 솔직하게 말씀드리고 싶었어요.",
    "오늘 하늘이 너무 예뻐서 그런지 자꾸 생각이 났어요 🌙",
    "왠지 연락하지 않으면 후회할 것 같아서요. 잘 지내고 계세요? 🌸",
    "새벽비 소리 듣다가 문득 떠올랐어요... 잘 지내고 계시죠? 🌧️",
    "오늘 마신 차가 따뜻했는데, 같이 마셨으면 더 좋았을 것 같아요 🍵",
    "창밖에 달이 예뻐서요. 사진은 못 담겠지만, 마음은 전해드리고 싶었어요 🌙",
    "어제 꾼 꿈이 이상하게 선명했는데, 거기에 비슷한 분이 계셨어요 😊",
  ],
};

// ── 전생 서사 변주 요소 ────────────────────────────────────────────────────────
const PASTLIFE_SEASONS = [
  "봄 어느 날", "여름 새벽", "가을 저녁", "겨울 밤",
  "초봄 안개 낀 아침", "한여름 별이 쏟아지던 밤", "늦가을 단풍 지던 오후", "첫눈 내리던 새벽",
  "보름달 뜬 가을밤", "장마비 그친 여름 오후", "매화 피던 이른 봄", "서리 내린 늦가을 새벽",
];
const PASTLIFE_ENDINGS = [
  "그 그리움이 이번 생의 깊은 인연으로 이어졌습니다.",
  "두 영혼은 결국 다시 만나기로 약속하고 헤어졌습니다.",
  "이번 생에서는 반드시 이루리라는 다짐이 두 사람을 다시 불러냈습니다.",
  "그 미완의 인연이 이번 생에서 완성되려 하고 있습니다.",
  "세월이 흘러도 지워지지 않던 그 감정이, 이번 생에서 다시 불꽃을 피웠습니다.",
  "그때 전하지 못한 한마디가, 이번 생에서 첫 만남의 설렘이 되어 돌아옵니다.",
  "돌아올 수 없는 길을 떠나면서도 서로를 향한 마음만은 놓지 않았고, 그 약속이 지금 이루어지고 있습니다.",
  "그 짧았던 만남의 온기가 수백 년을 건너, 이번 생에서 운명이라는 이름으로 다시 찾아왔습니다.",
];

/**
 * Claude에게 맡기지 않고 사주 시드로 직접 계산하는 결정론적 필드.
 * 같은 사주 → 항상 같은 결과 / 다른 사주 → 반드시 다른 결과.
 */
export function buildDeterministicFields(
  sajuInfo: SajuInfo,
  gender: "male" | "female",
  seed: number
): { nameHint: string; pastLife: string; kakaoFirstMessage: string; hobbies: string[] } {
  const dayGan = getPillarChar(sajuInfo.dayPillar, 0);
  const dayJi  = getPillarChar(sajuInfo.dayPillar, 1);
  const yearJi = getPillarChar(sajuInfo.yearPillar, 1);

  // ── 이름 힌트 ──
  const nameRef = DAYJI_NAME_HINT[dayJi] ?? DAYJI_NAME_HINT["자"];
  const namePool = gender === "male" ? nameRef.womanNames : nameRef.manNames;
  const n1 = namePool[seed % namePool.length];
  const n2 = namePool[(seed + 2) % namePool.length];
  const n3 = namePool[(seed + 4) % namePool.length];
  const nameHint =
    `일지 ${dayJi}의 ${nameRef.ohaeng} 기운이 담긴 '${n1}', '${n2}', '${n3}' 같은 ` +
    `${nameRef.consonants} 초성의 이름일 가능성이 높습니다. ${nameRef.reason}.`;

  // ── 전생 인연 ──
  const era      = YEARJI_ERA[yearJi] ?? "조선 시대 어느 마을";
  const roles    = DAYJI_PASTLIFE_ROLES[dayJi] ?? DAYJI_PASTLIFE_ROLES["자"];
  const season   = PASTLIFE_SEASONS[seed % PASTLIFE_SEASONS.length];
  const ending   = PASTLIFE_ENDINGS[(seed >> 2) % PASTLIFE_ENDINGS.length];
  const pastLife =
    `${era}의 ${season}, 두 사람은 ${roles.roles}였습니다. ` +
    `${roles.bond} 관계였지만 ${roles.tragedy} 결국 헤어졌고, ${ending}`;

  // ── 카카오톡 첫 메시지 ──
  const templates = KAKAO_TEMPLATES[dayGan] ?? KAKAO_TEMPLATES["무"];
  const kakaoFirstMessage = templates[(seed >> 1) % templates.length];

  // ── 취미 (일지 풀에서 시드로 3개 픽, 매번 다른 조합) ──
  const hobbyPool = DAYJI_HOBBIES[dayJi] ?? ["요리", "독서", "여행"];
  const picked: string[] = [];
  for (let i = 0; picked.length < 3; i++) {
    const candidate = hobbyPool[(seed + i * 3) % hobbyPool.length];
    if (!picked.includes(candidate)) picked.push(candidate);
    if (i > hobbyPool.length * 2) break; // 무한루프 방지
  }
  const hobbies = picked;

  return { nameHint, pastLife, kakaoFirstMessage, hobbies };
}

// ─────────────────────────────────────────────────────────────
// 4기둥 전체 기반 고유 이미지 프롬프트 생성
// 년지(피부톤) × 월간(헤어) × 월지(계절감) × 일간(얼굴형/눈/코/입) ×
// 일지(인상포인트) × 시지(특별포인트) = 10×10×12×12×12×12 조합
// ─────────────────────────────────────────────────────────────

/**
 * 사주 4기둥 8글자를 모두 활용하여 인물 이미지 프롬프트를 생성.
 * 같은 일간이라도 나머지 기둥이 다르면 완전히 다른 묘사가 나옴.
 */
export function buildFacialImagePrompt(
  sajuInfo: SajuInfo,
  spouseGender: "man" | "woman",
  birthYear: number,
  gender: "male" | "female",
  seed: number,
): string {
  const dayGan  = getPillarChar(sajuInfo.dayPillar, 0);
  const dayJi   = getPillarChar(sajuInfo.dayPillar, 1);
  const yearJi  = getPillarChar(sajuInfo.yearPillar, 1);
  const monthGan = getPillarChar(sajuInfo.monthPillar, 0);
  const monthJi = getPillarChar(sajuInfo.monthPillar, 1);
  const hourJi  = getHourJiji(sajuInfo.hourPillar);

  const dayV   = CHEONGAN_VISUAL[dayGan]   ?? CHEONGAN_VISUAL["무"];
  const monthV = CHEONGAN_VISUAL[monthGan] ?? CHEONGAN_VISUAL["기"];

  const impression = JIJI_IMPRESSION[dayJi]     ?? "balanced harmonious features";
  const skinTone   = YEAR_JIJI_TONE[yearJi]     ?? "natural healthy skin";
  const seasonVibe = MONTH_SEASON_VIBE[monthJi] ?? "balanced seasonal presence";
  const special    = HOUR_SPECIAL[hourJi]        ?? HOUR_SPECIAL["미상"];

  // 씨드 기반 조명·샷 변화 (4기둥이 같아도 성별이 다르면 달라짐)
  const LIGHTING = [
    "soft natural window light, clean white background",
    "warm golden hour sunlight, outdoor bokeh background",
    "soft studio lighting, neutral gray background",
    "cool morning light, minimalist indoor setting",
    "gentle diffused light, warm beige background",
    "bright airy daylight, soft cream background",
  ];
  const SHOTS = [
    "close-up portrait, face fills frame, sharp focus on eyes",
    "head and shoulders portrait, slight angle, sharp focus on face",
    "close-up face, straight on, intense eye contact with camera",
    "three-quarter face angle, sharp facial details",
  ];
  const lighting = LIGHTING[seed % LIGHTING.length];
  const shot     = SHOTS[(seed >> 2) % SHOTS.length];

  // 나이대
  const currentYear = 2026;
  const userAge = currentYear - birthYear + 1;
  const ageOffset = gender === "male" ? -1 : 1;
  const spouseAge = userAge + ageOffset;
  const ageEN = spouseAge < 24 ? "early 20s"
    : spouseAge < 27 ? "mid-20s"
    : spouseAge < 30 ? "late 20s"
    : spouseAge < 33 ? "early 30s"
    : "mid-30s";

  const genderPrefix = spouseGender === "woman"
    ? `photorealistic portrait of a young East Asian woman in her ${ageEN}`
    : `photorealistic portrait of a young East Asian man in his ${ageEN}`;

  // 헤어 컬러 – 월지 기반 뉘앙스
  const HAIR_COLOR: Record<string, string> = {
    자: "natural black hair",     축: "dark brown hair",
    인: "rich dark brown hair",   묘: "soft chestnut brown hair",
    진: "deep black hair",        사: "warm dark brown hair",
    오: "glossy black hair",      미: "warm honey-brown hair",
    신: "sleek dark black hair",  유: "polished dark brown hair",
    술: "natural dark hair",      해: "dark wavy hair",
  };
  const hairColor = HAIR_COLOR[monthJi] ?? "natural dark hair";

  // 얼굴 묘사: 일간(기본 얼굴) + 일지(인상) + 년지(피부) + 월간(헤어질감) + 월지(색/계절감) + 시지(특별)
  const facialParts = [
    dayV.faceShape,
    `${dayV.eyes}, ${dayV.eyebrows}`,
    `${dayV.nose}, ${dayV.lips}`,
    dayV.jaw,
    impression,
    skinTone,
    `${monthV.hair}, ${hairColor}`,
    seasonVibe,
    special,
    `overall vibe: ${dayV.vibe}`,
  ].filter(Boolean).join(", ");

  return `${genderPrefix}, ${facialParts}, ${shot}, ${lighting}, natural skin micro-texture, true-to-life face`;
}
