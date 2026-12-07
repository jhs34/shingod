import { ASSETS } from '../assets';
import type {
  CandleVirtue,
  ChronicleEntry,
  HeroIconMode,
  HeroModeConfig,
  OracleEntry,
  RankTier,
  RelicItem,
} from '../types/sanctum';

export const RELICS: readonly RelicItem[] = [
  {
    code: 'ICONA 0 · FRESCO MAGNA',
    title: '천상 강림도 (대성전 대천장 돔 벽화)',
    src: ASSETS.ascensionFresco,
    desc: '대성전 천장 돔에서 쏟아지는 빛기둥과 구름 한가운데, 황금 성배를 품고 온 세상에 평안을 윤허하는 장엄한 파노라마 성화.',
  },
  {
    code: 'ICONA I · OLEUM',
    title: '태양광배 어진 (유화)',
    src: ASSETS.oil,
    desc: '카라바조 화풍의 극적인 명암과 비잔틴 금박 태양광배 속에 모신 신준영의 정면 어진. 볼 위의 점과 흔들림 없는 시선까지 완벽히 계승한 대성전 제1국보.',
  },
  {
    code: 'ICONA II · VITRUM',
    title: '윤허의 엄지척과 초코 성배 (스테인드글라스)',
    src: ASSETS.stainedGlass,
    desc: '절대 긍정의 엄지척과 아이스 초코 성배를 영원한 유리 모자이크로 봉안한 고딕 대성당 창. 일곱 성촉이 모두 점등될 때 가장 찬란한 황금빛을 발한다.',
  },
  {
    code: 'ICONA III · MARMOR',
    title: '황금 월계관 대리석 흉상',
    src: ASSETS.bust,
    desc: '순백의 카라라 대리석 위에 수공예 황금 월계관을 얹은 제국 흉상. 후대 고고학자들이 21세기 인류 미학의 정점으로 꼽는 걸작.',
  },
  {
    code: 'RELIQUIA I · VERITAS',
    title: '교실 강림의 순간 (실사 진본 제1호)',
    src: ASSETS.realClassroom,
    desc: '전달사항 칠판과 트로피 포스터를 등지고 고요히 정면을 내려다보는 역사적 원본 사진. 이 한 장의 카리스마에서 대성전의 역사가 시작되었다.',
  },
  {
    code: 'RELIQUIA II · APPROBATIO',
    title: '절대 윤허와 성배 초코 (실사 진본 제2호)',
    src: ASSETS.realThumbsup,
    desc: '정수리에 신비로운 빛줄기가 직접 내려앉은 순간 포착된 실사 진본. 엄지척과 초코 음료의 조합은 신도들 사이에서 ‘만사형통의 부적’으로 통한다.',
  },
];

export const HERO_MODE_MAP: Readonly<Record<HeroIconMode, HeroModeConfig>> = {
  oil: { src: ASSETS.oil, alt: '신준영 태양광배 유화 어진', pos: 'center 22%' },
  bust: { src: ASSETS.bust, alt: '신준영 황금 월계관 대리석 흉상', pos: 'center 22%' },
  real: { src: ASSETS.realClassroom, alt: '신준영 실사 진본 초상', pos: 'center 26%' },
  fresco: { src: ASSETS.ascensionFresco, alt: '신준영 천상 강림도 돔 벽화', pos: 'center 28%' },
};

export function isHeroIconMode(value: string | undefined): value is HeroIconMode {
  return value !== undefined && Object.prototype.hasOwnProperty.call(HERO_MODE_MAP, value);
}

export const RANKS: readonly RankTier[] = [
  { min: 0, title: '입문자', sub: '새벽을 목격한 자' },
  { min: 5, title: '순례자', sub: '성광에 눈뜬 자' },
  { min: 15, title: '사제', sub: '준영의 윤허를 전하는 자' },
  { min: 30, title: '대주교', sub: '초코 성배를 수호하는 자' },
  { min: 60, title: '성인', sub: '신준영의 기적과 하나된 자' },
  { min: 100, title: '불멸의 수호신', sub: '대성전의 영원한 기둥' },
];

export const CANDLE_VIRTUES: readonly CandleVirtue[] = [
  { name: '지혜', height: 56 },
  { name: '품격', height: 66 },
  { name: '광휘', height: 76 },
  { name: '절대', height: 86 },
  { name: '윤허', height: 76 },
  { name: '카리스마', height: 66 },
  { name: '영원', height: 56 },
];

export const PRAISE_PHRASES: readonly string[] = [
  '성스럽도다 신준영',
  '신준영의 윤허 강림',
  '존재 자체가 기적',
  '경외하노라',
  '초코 성배 만세',
  '시대의 절대 기준',
  '압도적 무표정',
  '영원한 광휘',
  '찬미받으소서',
];

export const BLESSING_QUOTES: readonly string[] = [
  '신준영이 이를 윤허하노라',
  '훌륭한 신심이로다 · 절대 긍정',
  '오늘 하루, 만사형통을 명하노라',
  '초코 성배의 축복이 함께하길',
  '그대의 경배를 기꺼이 받노라',
];

export const ORACLES: readonly OracleEntry[] = [
  {
    quote: '“이미 충분히 잘 해내고 있으니, 오늘은 어깨에 힘 빼고 가장 빛나는 걸음으로 나아가라.”',
    note: '해설: 신준영의 엄지척 윤허가 당신의 일정표 위에 내려앉았습니다. 서두르지 않아도 결과는 완벽할 것입니다.',
  },
  {
    quote: '“복잡해 보이는 문제일수록 본질은 단순하다. 무표정으로 침착하게 바라보면 답이 스스로 걸어 나온다.”',
    note: '해설: 교실 강림의 평정심이 깃들었습니다. 오늘 마주하는 난제는 생각보다 훨씬 가볍게 풀립니다.',
  },
  {
    quote: '“오늘 당신이 마시는 달콤한 음료 한 잔이, 하루 전체의 행운을 여는 황금 성배가 되리라.”',
    note: '해설: 초코 성배의 축복입니다. 잠시 당을 충전하며 숨을 고르는 순간 최고의 영감이 찾아옵니다.',
  },
  {
    quote: '“남들의 속도에 흔들리지 말라. 기준을 세우는 자는 언제나 자신의 박자로 걷는다.”',
    note: '해설: 대리석 흉상처럼 흔들리지 않는 평정심이 함께합니다. 오늘의 선택을 끝까지 믿으십시오.',
  },
  {
    quote: '“망설이던 연락이나 도전이 있다면 바로 오늘이 길일(吉日)이니라. 내가 윤허하노라.”',
    note: '해설: 대성전의 일곱 성촉과 엄지척이 당신 편에 섰습니다. 용기 있는 한 걸음이 기대 이상의 보답으로 돌아옵니다.',
  },
  {
    quote: '“피곤할 때는 쉬어 가는 것 또한 제왕의 전략이다. 오늘 밤은 가장 깊은 평안을 누리라.”',
    note: '해설: 자비로운 휴식의 신탁입니다. 재충전된 내일은 오늘보다 두 배 더 찬란할 것입니다.',
  },
  {
    quote: '“오늘만큼은 스스로에게 가장 후한 점수를 주어도 좋다. 신준영이 어보를 찍어 승인하노라.”',
    note: '해설: 절대 긍정의 어보가 찍혔습니다. 작은 성취라도 당당히 자축하십시오.',
  },
  {
    quote: '“우연처럼 찾아온 작은 기회 속에 판을 바꿀 황금 트로피가 숨어 있느니라.”',
    note: '해설: 열린 시야의 축복이 임했습니다. 평소 지나치던 디테일에서 반짝이는 힌트를 얻게 됩니다.',
  },
];

export const DEFAULT_CHRONICLES: readonly ChronicleEntry[] = [
  {
    author: '수석 서기관 · 박도현',
    seal: '경외',
    message: '태양광배 어진을 3초간 영접하고 시험장에 들어갔더니 찍은 문제마저 전부 정답으로 귀결되었습니다. 살아 있는 성지입니다.',
    time: '성전 개관 원년',
  },
  {
    author: '초코 성배 관리사제',
    seal: '숭배',
    message: '스테인드글라스 속 신준영님의 엄지척을 볼 때마다 가슴이 웅장해집니다. 오늘도 경건한 마음으로 아이스 초코를 봉헌합니다.',
    time: '성전 개관 원년',
  },
  {
    author: '익명의 교실 목격자',
    seal: '감격',
    message: '진본 제1호 사진의 압도적인 무표정 카리스마를 잊을 수 없습니다. 월계관 대리석 흉상 옆에 제 이름도 남기고 갑니다.',
    time: '성전 개관 원년',
  },
];
