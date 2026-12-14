import type { Dictionary } from "./ru";

// Корейский
const ko: Dictionary = {
  meta: {
    title: "AURA — 타슈켄트 페인트·코팅·도장 공구",
    description: "실내·외벽 페인트, 장식 미장재, 공구와 장비. 조색 서비스, 타슈켄트 배송, 포인트 적립.",
  },
  common: {
    currency: "숨", home: "홈", catalog: "카탈로그", search: "검색", searchPlaceholder: "상품, 브랜드, 품번 검색",
    showAll: "전체 보기", more: "자세히", back: "뒤로", close: "닫기", save: "저장", cancel: "취소", delete: "삭제",
    loading: "불러오는 중…", required: "필수 항목", pieces: "개", total: "합계", from: "부터", to: "까지", yes: "예", no: "아니요",
    demo: "데모 버전", notFoundTitle: "페이지를 찾을 수 없습니다", notFoundText: "삭제되었거나 주소가 잘못되었을 수 있습니다.",
    toHome: "홈으로", errorTitle: "문제가 발생했습니다", retry: "다시 시도",
  },
  header: {
    city: "타슈켄트", callback: "전화 요청", promo: "최대 5% 포인트 적립 · 500 000숨 이상 무료 배송",
    favorites: "찜", compare: "비교", cart: "장바구니", account: "마이페이지", login: "로그인", menu: "메뉴", language: "언어",
    allCategories: "전체 카테고리", brands: "브랜드", sale: "할인", novelties: "신상품", tinting: "조색", loyalty: "포인트",
  },
  footer: {
    customers: "고객 안내", documents: "약관", contacts: "연락처", subscribeTitle: "할인과 신상품 소식을 가장 먼저",
    subscribePlaceholder: "전화번호 또는 이메일", subscribeButton: "구독", subscribeDone: "감사합니다! 구독되었습니다.",
    subscribeConsent: "구독 시 개인정보 처리방침에 동의하게 됩니다", rights: "모든 권리 보유", news: "소식",
  },
  home: {
    heroKicker: "색 · 소재 · 공간", heroTitle1: "공간은", heroTitle2: "색에서 시작됩니다.",
    heroText: "실내, 외벽, 모든 규모의 현장을 위한 페인트, 장식 코팅, 전문 공구.", heroCta: "카탈로그 보기", heroCta2: "색상 고르기",
    textureKicker: "텍스처 컬렉션", textureTitle1: "촉감의", textureTitle2: "미니멀리즘.", textureText: "실크, 모래, 콘크리트 — 빛에 따라 달라지는 마감.",
    textureCta: "텍스처 보기", categoriesKicker: "카탈로그 둘러보기", categoriesTitle: "원하는 것을 찾아보세요", productsKicker: "AURA 추천",
    productsTitle: "지금 인기 있는 상품", tabHits: "인기", tabNew: "신상품", tabSale: "할인", productOfDay: "오늘의 특가",
    deliveryTitle1: "자재는 오늘,", deliveryTitle2: "결과는 오래도록.", deliveryText: "타슈켄트 시내 2~3시간 배송. 기술 상담, 사용량 계산, 컴퓨터 조색.",
    loyaltyKicker: "멤버십 프로그램", loyaltyTitle: "최대 5% 적립", loyaltyText: "구매할 때마다 포인트를 모아 주문 금액의 30%까지 사용하세요.",
    loyaltyCta: "이용 방법", brandsTitle: "브랜드", newsTitle: "소식과 서비스", advantages1: "1 000개 이상 재고 보유",
    advantages2: "조색 — 10 000가지 이상 색상", advantages3: "당일 배송", advantages4: "도매 및 기술자 특별 조건",
  },
  catalog: {
    title: "상품 카탈로그", subcategories: "하위 카테고리", products: "상품 수", filters: "필터", price: "가격(숨)", brand: "브랜드", color: "색상",
    finish: "광택도", country: "원산지", inStock: "재고 있는 상품만", onlySale: "할인 상품", onlyNew: "신상품", apply: "보기", reset: "초기화",
    sort: "정렬", sortPopular: "인기순", sortPriceAsc: "낮은 가격순", sortPriceDesc: "높은 가격순", sortNew: "최신순", sortName: "이름순",
    sortDiscount: "할인율순", perPage: "페이지당", nothingFound: "검색 결과가 없습니다", nothingFoundHint: "필터나 검색어를 바꿔 보세요.",
    searchTitle: "검색 결과", searchFor: "「{q}」", brandsTitle: "브랜드", brandProducts: "브랜드 상품", saleTitle: "할인 및 프로모션", newTitle: "신상품",
    prev: "이전", next: "다음", faq: "자주 묻는 질문",
  },
  product: {
    inStock: "재고 있음", fewLeft: "품절 임박", outOfStock: "품절", addToCart: "장바구니 담기", inCart: "장바구니에 있음", added: "장바구니에 담았습니다",
    buyOneClick: "원클릭 구매", toCompare: "비교하기", inCompare: "비교 중", toFavorites: "찜하기", inFavorites: "찜한 상품",
    sku: "품번", brand: "브랜드", packing: "용량", quantity: "수량", description: "상품 설명", usage: "사용 방법", specs: "사양", reviews: "리뷰",
    accessories: "함께 구매한 상품", similar: "비슷한 상품", tintable: "조색 가능", tintColor: "조색 색상 코드(NCS, RAL)", new: "신상품", sale: "할인",
    cashback: "+{n} 포인트", pricePer: "{unit}당 가격", share: "공유", delivery: "타슈켄트 당일 배송, 500 000숨 이상 무료",
    noReviews: "아직 리뷰가 없습니다. 첫 리뷰를 남겨 주세요!", writeReview: "리뷰 쓰기", yourName: "이름", yourRating: "평점", yourReview: "리뷰",
    sendReview: "보내기", reviewSent: "감사합니다! 검토 후 게시됩니다.", endsIn: "{date}까지 할인", oneClickTitle: "빠른 주문",
    oneClickText: "전화번호를 남기시면 담당자가 연락드려 주문을 도와드립니다.", oneClickDone: "접수되었습니다! 주문 번호: {n}",
  },
  cart: {
    title: "장바구니", empty: "장바구니가 비어 있습니다", emptyText: "카탈로그를 둘러보세요.", toCatalog: "카탈로그로", item: "상품", price: "가격", qty: "수량",
    sum: "금액", remove: "삭제", clear: "장바구니 비우기", subtotal: "상품 금액", discount: "할인", delivery: "배송비", bonus: "포인트 사용",
    total: "합계", checkout: "주문하기", promo: "프로모션 코드", promoApply: "적용", promoRemove: "해제", promoApplied: "프로모션 코드가 적용되었습니다",
    useBonus: "포인트 사용", bonusAvailable: "{n} 포인트 보유, 최대 {max} 사용 가능", bonusLogin: "로그인하면 포인트를 적립하고 사용할 수 있습니다",
    willEarn: "{n} 포인트 적립 예정", freeDeliveryLeft: "무료 배송까지 {sum} 남음", freeDelivery: "타슈켄트 무료 배송", autoDiscount: "할인", bonusSpend: "{n} 포인트를 사용합니다", promoNotFound: "프로모션 코드를 찾을 수 없습니다", promoExpired: "프로모션 코드가 만료되었습니다", promoLimit: "프로모션 코드 사용 한도를 초과했습니다", promoMinAmount: "{sum} 이상 주문 시 사용 가능합니다", promoFirstOrder: "첫 주문에만 사용할 수 있는 코드입니다", promoUsed: "이미 사용한 코드입니다", promoWholesale: "도매 고객 전용 코드입니다. 로그인하세요", promoNotApplicable: "장바구니 상품에는 적용되지 않는 코드입니다", goToCart: "장바구니로 이동", stockLimit: "재고가 {n}개만 남았습니다",
  },
  checkout: {
    title: "주문서 작성", contacts: "연락처 정보", name: "이름", phone: "전화번호", email: "이메일(선택)", deliveryTitle: "배송 방법",
    PICKUP: "매장 픽업", COURIER: "타슈켄트 택배", EXPRESS: "2~3시간 특급 배송", REGION: "지방 배송", free: "무료",
    regionNote: "배송비는 담당자가 계산합니다", city: "도시", address: "주소", comment: "주문 메모", paymentTitle: "결제 방법",
    paymentNote: "수령 시 결제 또는 청구서 결제 — 데모 버전에서는 온라인 결제를 지원하지 않습니다.", CASH: "현금", CARD: "카드", CLICK: "Click",
    BANK_TRANSFER: "법인 계좌이체", consent: "개인정보 처리에 동의하며 공개 청약 조건을 수락합니다", submit: "주문 확정",
    successTitle: "주문이 완료되었습니다!", successText: "주문 번호 {n}. 확인을 위해 담당자가 연락드립니다.",
    successAccount: "주문 상태는 마이페이지에서 확인할 수 있습니다.", continue: "쇼핑 계속하기", errBonus: "포인트가 부족합니다. 장바구니를 새로고침하세요", summary: "주문 내역", errName: "이름을 입력하세요", errEmail: "이메일을 확인하세요", errAddress: "배송 주소를 입력하세요", errStock: "일부 상품의 재고가 부족합니다. 장바구니 수량을 확인하세요", errEmpty: "장바구니가 비어 있습니다",
  },
  account: {
    title: "마이페이지", profile: "프로필", orders: "주문 내역", bonuses: "포인트", favorites: "찜", addresses: "배송지", logout: "로그아웃",
    hello: "{name}님, 안녕하세요!", noOrders: "주문 내역이 없습니다", order: "주문", date: "날짜", status: "상태", sum: "금액", details: "주문 상세",
    balance: "포인트 잔액", level: "회원 등급", nextLevel: "「{level}」 등급까지 {sum} 남음", maxLevel: "최고 등급입니다", history: "포인트 내역",
    expires: "{date} 소멸", noFavorites: "찜한 상품이 없습니다", addAddress: "배송지 추가", addressTitle: "이름(집, 사무실 등)",
    makeDefault: "기본 배송지로 설정", default: "기본", saved: "저장되었습니다", wholesale: "도매 고객", deleteAccount: "계정 삭제",
    deleteConfirm: "계정과 모든 개인정보를 삭제하시겠습니까? 되돌릴 수 없습니다.", changePassword: "비밀번호 변경", currentPassword: "현재 비밀번호", newPassword: "새 비밀번호", passwordChanged: "비밀번호가 변경되었습니다. 다른 기기에서는 로그아웃되었습니다.", errCurrentPassword: "비밀번호가 올바르지 않습니다", errLimit: "주소는 최대 10개까지 저장할 수 있습니다", errStaff: "직원 계정은 관리자만 삭제할 수 있습니다", street: "도로명, 건물 번호", apartment: "호수 / 사무실", addressComment: "배송 기사 메모", city: "도시", noAddresses: "저장된 주소가 없습니다", noBonuses: "포인트 내역이 없습니다", lifetime: "누적 구매액", deleteText: "주문은 회계 목적으로 보관되지만 이름, 전화번호, 주소는 삭제됩니다. 포인트, 주소, 찜 목록은 삭제됩니다.", deletePassword: "확인을 위해 비밀번호를 입력하세요", email: "이메일", recentOrders: "최근 주문", allOrders: "전체 주문", open: "열기", entryTypes: { EARNED: "적립", SPENT: "사용", EXPIRED: "소멸", ADJUSTMENT: "조정", REFUNDED: "반환", },
  },
  orderStatus: { NEW: "신규", CONFIRMED: "확인됨", PROCESSING: "준비 중", READY_FOR_DELIVERY: "픽업 가능", DELIVERING: "배송 중", COMPLETED: "완료", CANCELLED: "취소됨" },
  auth: {
    loginTitle: "로그인", registerTitle: "회원가입", phone: "전화번호", password: "비밀번호", password2: "비밀번호 확인", name: "이름",
    login: "로그인", register: "가입하기", noAccount: "계정이 없으신가요?", haveAccount: "이미 계정이 있으신가요?", toRegister: "회원가입", toLogin: "로그인",
    consent: "개인정보 처리에 동의합니다", welcomeBonus: "가입 시 20 000 포인트 지급", errInvalid: "전화번호 또는 비밀번호가 올바르지 않습니다",
    errPhoneTaken: "이미 등록된 번호입니다", errPasswordShort: "비밀번호는 6자 이상", errPasswordMatch: "비밀번호가 일치하지 않습니다",
    errPhone: "+998 XX XXX XX XX 형식으로 입력하세요", errConsent: "개인정보 처리 동의가 필요합니다", errBlocked: "정지된 계정입니다", loginText: "전화번호와 비밀번호로 로그인하세요.", registerText: "계정을 만들고 포인트를 적립하며 주문 내역을 확인하세요.", demoHint: "데모 계정: +998 90 123 45 67, 비밀번호 demo123",
  },
  loyalty: { title: "멤버십 프로그램", levels: "등급", from: "{sum} 이상", cashback: "{n}% 적립", rules: "프로그램 전체 약관", intro: "페인트와 공구를 구매하고 포인트를 적립해 다음 주문 결제에 사용하세요. 1포인트 = 1숨.", howTitle: "이용 방법", earnTitle: "적립", earnText: "주문 완료 후 등급에 따라 1~5%를 포인트로 적립합니다. 배송비와 포인트 결제 금액은 제외됩니다.", spendTitle: "사용", spendText: "상품 금액의 최대 {percent}%까지 포인트로 결제할 수 있으며 할인·프로모션 코드와 함께 사용 가능합니다.", expireTitle: "유효기간", expireText: "포인트는 적립일로부터 {days}일간 유효하며 이후 소멸됩니다.", levelsText: "등급은 완료된 주문의 누적 금액에 따라 자동으로 올라갑니다.", wholesaleTitle: "전문가·시공팀 전용", wholesaleText: "도매 고객은 전 상품 상시 {n}% 할인(할인 행사와 중복 불가, 가장 유리한 가격 적용).", joinCta: "로그인 또는 회원가입", },
  compare: { title: "상품 비교", empty: "카탈로그에서 비교할 상품을 추가하세요", clear: "비우기", param: "항목", remove: "제거", price: "가격", limitNote: "최대 {n}개 상품까지 비교할 수 있습니다", },
  callback: { title: "전화 요청", text: "번호를 남기시면 영업시간 내 15분 이내에 연락드립니다.", name: "성함", phone: "전화번호", topic: "문의 내용(선택)", submit: "전화 기다리기", done: "감사합니다! 곧 연락드리겠습니다." },
  legal: { updated: "업데이트", version: "버전", ruOnly: "문서 본문은 러시아어로만 제공됩니다." },
  cookie: { text: "장바구니와 마이페이지 이용을 위해 쿠키를 사용합니다.", accept: "확인", policy: "자세히" },
};

export default ko;
