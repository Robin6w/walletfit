import { catalogCards, categories, isDiscontinued, isInfoInsufficient } from "@/domain/engine/loadCatalog";
import type { CatalogListing } from "@/domain/types/catalog";
import benefitStatus from "@data/catalog/benefit-status.json";

export { catalogCards, categories, isDiscontinued };

export const catalogBySourceId = new Map<number, CatalogListing>(catalogCards.map((c) => [c.sourceId, c]));

export const CATEGORY_LABEL: Record<string, string> = Object.fromEntries(categories.map((c) => [c.id, c.label]));

/** 화면용 짧은 이름(카페·디저트처럼 / 대신 ·) */
export function catLabel(id: string): string {
  return (CATEGORY_LABEL[id] ?? id).replace(/\//g, "·");
}

/** 기본으로 보여주는 지출 항목. 나머지는 '다른 데도 쓰나요?'에서 추가 */
export const MAIN_CATEGORIES = ["convenience", "cafe", "transport", "mobile", "onlineShopping", "mart", "dining", "gas"];

/**
 * 특수상황 카드(2026-11-29 사용자 결정으로 규칙 하나로 정리).
 * 발급 대상이 정해진 카드는 '새 카드 추천'에 넣지 않는다: 새 카드 후보, '꼭 넣을 카드', 카드 비교의 '넣어서 지갑 다시 짜기'.
 * 사용자가 '내 카드'로 직접 담으면 그 카드는 그대로 계산한다(실제로 가진 카드이므로).
 * 전체 카드 목록·카드 상세에는 그대로 보인다.
 *  - 군 장병(나라사랑), 정부 바우처(국민행복·아이행복·지역화폐), 청소년·키즈, 선불, 학생증, 외국인 전용,
 *    개인사업자·사업자 카드, 서민금융(햇살론), 직업훈련(내일배움), 모임통장 카드, 경차·하이패스 전용, 거주 지역·기존 회원 한정
 */
// 2026-11-03: 경차 보유자 전용(유류세 환급)·하이패스 전용 카드도 뺀다. 일반 사용자에게 추천되면 받을 수 없는 혜택이 커 보인다
// 청소년: '\bteens?\b'라서 'My TeenS'·'Hi teen'은 걸리고 'SEVENTEEN'(위버스 카드)은 안 걸린다
const SPECIAL = /(나라사랑|국민행복|아이행복|청소년|틴즈|틴업|\bteens?\b|선불|키즈|\bkids?\b|바우처|학생증|외국인|개인사업자|경차전용|경차사랑|하이패스)/i;
/** 이름으로는 안 걸리는 특수상황 카드. 모두 원문 발급 대상 문구로 확인 */
const SPECIAL_IDS = new Set([
  2934, // 하나 나라사랑카드(병역 의무자)
  712, // 신한 국민행복(정부 바우처)
  713, // 신한 국민행복 체크(정부 바우처)
  2192, // 국민행복 체크(정부 바우처)
  2857, // 신한 처음(선불, 만 14~18세)
  2887, // 신한카드 처음 체크(10대)
  2889, // 신한카드 처음 체크(냐한남자)(10대)
  3019, // zgm 스스로카드(미성년 자녀)
  1202, // 부산 동백전 체크(부산 가맹점 한정)
  // 2026-10-07 전수검사
  2060, // 롯데체크카드(만 12~18세)
  2639, // 카드의정석 DON CHECK(만 12~18세)
  2665, // 폼 체크카드(만 12~18세)
  2419, // 삼성 iD POCKET(청소년, 부모가 신청)
  546, // 다둥이 행복카드(서울 거주 2자녀 이상)
  2756, // the Purple(기존 the Purple 회원 전용)
  2668, // 탐나는전 체크카드(제주 지역화폐)
  // 2026-11-07 최종 실험 점검: 10대 전용
  679, // 샘 쏘영 체크카드(만 12~18세)
  680, // 쏘영 체크카드(만 12~18세)
  686, // 카카오뱅크 mini카드(mini 보유자, 만 14~18세)
  // 2026-11-29 새 카드 후보 1,107장 원문 발급 대상 전수 확인
  2323, // 아이부자 카드(아이 용돈 앱, 하나카드 선불카드 약관)
  2399, // 리브 NEXT카드(신청자격: 만 14~18세)
  2917, // IBK BUDDY CHECK(외국인 실명확인증표 보유 외국인)
  2920, // 커넥트 하나로 체크카드(외국인등록증 보유자)
  2253, // SOHO 다사로이카드(개인사업자 전용)
  2254, // SOHO 다사로이+카드(개인사업자 전용)
  2366, // SOHO 다사로이OIL카드(개인사업자 전용)
  2965, // LOCA Biz(개인사업자 대상)
  2966, // LOCA Biz+(개인사업자 대상)
  2481, // 신한 햇살론카드(서민금융진흥원 지원 대상 확정자)
  2814, // 카카오뱅크 모임 체크카드(모임통장 계좌)
  2456, // 토스뱅크 모임카드(모임 통장)
  2530, // 총무 체크카드(모임 총무용)
  // 2026-11-29 새 카드 추천 결과 점검: 발급 대상 문구는 없지만 혜택이 사업자용(사업성 경비·부가세 환급·사업자등록번호 기준)
  568, // 부릉 삼성카드 BIZ(사업자카드)
  780, // 삼성카드 BIZ LEADERS(사업자카드)
  2324, // 삼성 BIZ iD BENEFIT카드(사업자카드)
  697, // 탄탄대로 Biz 카드(사업자번호 가입·부가세 신고 지원)
  1294, // 가온 Biz카드(사업지원영역·부가세 환급)
  1013, // 신한카드 Hi-Point MyShop(사업성경비 적립)
  1198, // IKEA for Business with 신한카드(사업성 경비 할인)
  2938, // 현대카드MY BUSINESS M F&B(구매·운영경비)
  2939, // 현대카드MY BUSINESS M Retail(구매·운영경비)
  2940, // 현대카드MY BUSINESS M E-seller(구매·운영경비)
  3016, // 케이뱅크 BUSINESS 현대카드(사업성 경비)
  367, // 내일배움체크카드(국민내일배움카드, 정부 직업훈련 지원 대상자)
]);

export function isRestricted(entry: CatalogListing): boolean {
  return SPECIAL_IDS.has(entry.sourceId) || SPECIAL.test(entry.name);
}

/** 특수상황 카드인지(카드 번호로). 새 카드로 추천·제안하지 않는다. 내 카드로 담은 건 계산한다 */
export function isSpecialCard(sid: number): boolean {
  const e = catalogBySourceId.get(sid);
  return !!e && isRestricted(e);
}

const VERIFIED = (benefitStatus as { verified: Record<string, string> }).verified;
const UNREAD = new Set<number>((benefitStatus as { unread?: number[] }).unread ?? []);

/** 자동 변환에서 혜택을 하나도 못 읽은 카드. 0원은 '혜택 없음'이 아니라 '아직 못 읽음'이라 화면에서 따로 표시한다 */
export function isUnread(sid: number): boolean {
  return UNREAD.has(sid);
}

/** 혜택 표를 원문과 대조한 카드(정답표·AI 추출 검수). 나머지는 혜택 요약 한 줄을 자동 변환한 카드 */
export function isVerified(entry: CatalogListing): boolean {
  return String(entry.sourceId) in VERIFIED;
}

/**
 * 새 카드 추천 후보. 기본은 검수한 카드만 쓴다.
 * 자동 변환 카드는 실적 조건을 거의 못 읽어서(발급 중 1,088장 중 1,051장이 '실적 조건 없음') 섞으면 원문대로 계산한 카드가 밀린다.
 */
export function issuableCards(opts: { includeUnverified?: boolean } = {}): CatalogListing[] {
  return catalogCards.filter(
    (e) =>
      !isInfoInsufficient(e) && !isDiscontinued(e) && !isRestricted(e) && (opts.includeUnverified || isVerified(e)),
  );
}

/** 카탈로그 혜택 요약을 칩 몇 개로 */
export function summaryChips(entry: CatalogListing | undefined, max = 3): string[] {
  if (!entry?.benefitSummary) return [];
  return entry.benefitSummary
    .split(/,\s+|\s*\|\s*/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, max)
    .map((s) => (s.length > 18 ? `${s.slice(0, 17)}…` : s));
}

export function cardTypeLabel(entry: CatalogListing | undefined): string {
  if (!entry) return "";
  return entry.category === "체크" ? "체크" : entry.category === "신용" ? "신용" : entry.category;
}

export function feeLabel(entry: CatalogListing | undefined): string {
  const fee = entry?.annualFee ?? 0;
  return fee > 0 ? `연 ${fee.toLocaleString("ko-KR")}원` : "연회비 없음";
}
