import type { Dictionary } from "./ru";

// Японский
const ja: Dictionary = {
  meta: {
    title: "AURA — タシケントの塗料・コーティング・塗装用具",
    description: "室内・外壁用塗料、装飾用左官材、工具と機器。調色サービス、タシケント配送、ポイント還元。",
  },
  common: {
    currency: "スム", home: "ホーム", catalog: "カタログ", search: "検索", searchPlaceholder: "商品・ブランド・品番で検索",
    showAll: "すべて見る", more: "詳しく見る", back: "戻る", close: "閉じる", save: "保存", cancel: "キャンセル", delete: "削除",
    loading: "読み込み中…", required: "必須項目", pieces: "個", total: "合計", from: "から", to: "まで", yes: "はい", no: "いいえ",
    demo: "デモ版", notFoundTitle: "ページが見つかりません", notFoundText: "削除されたか、アドレスが間違っている可能性があります。",
    toHome: "ホームへ", errorTitle: "エラーが発生しました", retry: "再試行",
  },
  header: {
    city: "タシケント", callback: "折り返し電話", promo: "最大5%ポイント還元 · 500 000スム以上で送料無料",
    favorites: "お気に入り", compare: "比較", cart: "カート", account: "マイページ", login: "ログイン", menu: "メニュー", language: "言語",
    allCategories: "すべてのカテゴリ", brands: "ブランド", sale: "セール", novelties: "新商品", tinting: "調色", loyalty: "ポイント",
  },
  footer: {
    customers: "お客様へ", documents: "規約", contacts: "お問い合わせ", subscribeTitle: "セールと新商品をいち早く",
    subscribePlaceholder: "電話番号またはメール", subscribeButton: "登録", subscribeDone: "ありがとうございます。登録が完了しました。",
    subscribeConsent: "登録によりプライバシーポリシーに同意したものとみなされます", rights: "無断転載を禁じます", news: "ニュース",
  },
  home: {
    heroKicker: "色 · 素材 · 空間", heroTitle1: "空間は", heroTitle2: "色から始まる。",
    heroText: "室内・外壁から大規模現場まで対応する塗料、装飾コーティング、プロ用工具。", heroCta: "カタログを見る", heroCta2: "色を選ぶ",
    textureKicker: "テクスチャーコレクション", textureTitle1: "触れる", textureTitle2: "ミニマリズム。", textureText: "シルク、砂、コンクリート——光とともに表情を変える仕上げ。",
    textureCta: "テクスチャーを見る", categoriesKicker: "カタログナビ", categoriesTitle: "ぴったりの一品を", productsKicker: "AURAのおすすめ",
    productsTitle: "いま人気の商品", tabHits: "人気", tabNew: "新商品", tabSale: "割引", productOfDay: "本日の特価",
    deliveryTitle1: "今日届く材料で、", deliveryTitle2: "長持ちする仕上がりを。", deliveryText: "タシケント市内2〜3時間でお届け。技術相談、使用量計算、コンピューター調色。",
    loyaltyKicker: "ポイントプログラム", loyaltyTitle: "最大5%還元", loyaltyText: "お買い物ごとにポイントが貯まり、ご注文の30%まで支払いに使えます。",
    loyaltyCta: "仕組みを見る", brandsTitle: "ブランド", newsTitle: "ニュースとサービス", advantages1: "1 000点以上の在庫",
    advantages2: "調色 — 10 000色以上", advantages3: "当日配送", advantages4: "卸売・職人向け特別条件",
  },
  catalog: {
    title: "商品カタログ", subcategories: "サブカテゴリ", products: "商品数", filters: "絞り込み", price: "価格（スム）", brand: "ブランド", color: "色",
    finish: "ツヤ", country: "原産国", inStock: "在庫ありのみ", onlySale: "割引商品", onlyNew: "新商品", apply: "表示", reset: "リセット",
    sort: "並び替え", sortPopular: "人気順", sortPriceAsc: "価格の安い順", sortPriceDesc: "価格の高い順", sortNew: "新着順", sortName: "名前順",
    sortDiscount: "割引率順", perPage: "表示件数", nothingFound: "該当する商品はありません", nothingFoundHint: "絞り込み条件や検索語を変えてお試しください。",
    searchTitle: "検索結果", searchFor: "「{q}」", brandsTitle: "ブランド", brandProducts: "ブランドの商品", saleTitle: "セール・割引", newTitle: "新商品",
    prev: "前へ", next: "次へ", faq: "よくある質問",
  },
  product: {
    inStock: "在庫あり", fewLeft: "残りわずか", outOfStock: "在庫切れ", addToCart: "カートに入れる", inCart: "カートに追加済み", added: "カートに追加しました",
    buyOneClick: "ワンクリック注文", toCompare: "比較に追加", inCompare: "比較中", toFavorites: "お気に入りに追加", inFavorites: "お気に入り済み",
    sku: "品番", brand: "ブランド", packing: "容量", quantity: "数量", description: "商品説明", usage: "使用方法", specs: "仕様", reviews: "レビュー",
    accessories: "一緒に購入されている商品", similar: "類似商品", tintable: "調色対応", tintColor: "調色カラーコード（NCS、RAL）", new: "新商品", sale: "割引",
    cashback: "+{n}ポイント", pricePer: "{unit}あたりの価格", share: "共有", delivery: "タシケント市内当日配送、500 000スム以上で送料無料",
    noReviews: "まだレビューはありません。最初のレビューを書きませんか？", writeReview: "レビューを書く", yourName: "お名前", yourRating: "評価", yourReview: "レビュー",
    sendReview: "送信", reviewSent: "ありがとうございます。審査後に掲載されます。", endsIn: "{date}までのセール", oneClickTitle: "かんたん注文",
    oneClickText: "電話番号を残していただければ、担当者が折り返しご注文を承ります。", oneClickDone: "受け付けました！注文番号：{n}",
  },
  cart: {
    title: "カート", empty: "カートは空です", emptyText: "カタログをご覧ください。", toCatalog: "カタログへ", item: "商品", price: "価格", qty: "数量",
    sum: "小計", remove: "削除", clear: "カートを空にする", subtotal: "商品代金", discount: "割引", delivery: "送料", bonus: "ポイント利用",
    total: "合計", checkout: "注文手続きへ", promo: "プロモコード", promoApply: "適用", promoRemove: "解除", promoApplied: "プロモコードを適用しました",
    useBonus: "ポイントを使う", bonusAvailable: "{n}ポイント保有、最大{max}まで利用可能", bonusLogin: "ログインするとポイントが貯まり、使えます",
    willEarn: "{n}ポイント獲得予定", freeDeliveryLeft: "あと{sum}で送料無料", freeDelivery: "タシケント市内送料無料", autoDiscount: "セール", bonusSpend: "{n}ポイントを使用します", promoNotFound: "プロモコードが見つかりません", promoExpired: "プロモコードの有効期限が切れています", promoLimit: "プロモコードの利用上限に達しました", promoMinAmount: "{sum}以上のご注文で利用できます", promoFirstOrder: "初回注文のみ利用できるコードです", promoUsed: "このコードはすでに利用済みです", promoWholesale: "卸売のお客様専用のコードです。ログインしてください", promoNotApplicable: "カート内の商品には適用されません", goToCart: "カートを見る", stockLimit: "在庫は残り{n}点です",
  },
  checkout: {
    title: "ご注文手続き", contacts: "連絡先", name: "氏名", phone: "電話番号", email: "メール（任意）", deliveryTitle: "配送方法",
    PICKUP: "店頭受け取り", COURIER: "タシケント市内配送", EXPRESS: "2〜3時間の急ぎ便", REGION: "地方への配送", free: "無料",
    regionNote: "送料は担当者が計算します", city: "都市", address: "住所", comment: "ご注文に関する備考", paymentTitle: "お支払い方法",
    paymentNote: "代金引換または請求書払い——デモ版ではオンライン決済は利用できません。", CASH: "現金", CARD: "カード", CLICK: "Click",
    BANK_TRANSFER: "法人振込", consent: "個人情報の取り扱いに同意し、公開オファーの条件を承諾します", submit: "注文を確定する",
    successTitle: "ご注文ありがとうございます！", successText: "注文番号 {n}。確認のため担当者からご連絡します。",
    successAccount: "注文状況はマイページで確認できます。", continue: "買い物を続ける", errBonus: "ポイントが不足しています。カートを更新してください", summary: "ご注文内容", errName: "お名前を入力してください", errEmail: "メールアドレスをご確認ください", errAddress: "配送先住所を入力してください", errStock: "在庫切れの商品があります。カートの数量をご確認ください", errEmpty: "カートは空です",
  },
  account: {
    title: "マイページ", profile: "プロフィール", orders: "注文履歴", bonuses: "ポイント", favorites: "お気に入り", addresses: "住所", logout: "ログアウト",
    hello: "{name}さん、こんにちは！", noOrders: "注文はまだありません", order: "注文", date: "日付", status: "ステータス", sum: "金額", details: "注文内容",
    balance: "ポイント残高", level: "現在のランク", nextLevel: "「{level}」ランクまであと{sum}", maxLevel: "最上位ランクです", history: "ポイント履歴",
    expires: "{date}に失効", noFavorites: "お気に入りはまだありません", addAddress: "住所を追加", addressTitle: "名称（自宅、オフィスなど）",
    makeDefault: "既定に設定", default: "既定", saved: "保存しました", wholesale: "卸売のお客様", deleteAccount: "アカウントを削除",
    deleteConfirm: "アカウントとすべての個人データを削除しますか？この操作は取り消せません。", changePassword: "パスワード変更", currentPassword: "現在のパスワード", newPassword: "新しいパスワード", passwordChanged: "パスワードを変更しました。他の端末はログアウトされました。", errCurrentPassword: "パスワードが正しくありません", errLimit: "保存できる住所は最大10件です", errStaff: "スタッフのアカウントは管理者のみ削除できます", street: "番地・建物名", apartment: "部屋番号 / オフィス", addressComment: "配達員へのメモ", city: "市区町村", noAddresses: "登録済みの住所はありません", noBonuses: "ポイントの履歴はまだありません", lifetime: "累計購入額", deleteText: "注文は会計のため店舗に残りますが、氏名・電話番号・住所は削除されます。ポイント、住所、お気に入りは削除されます。", deletePassword: "確認のためパスワードを入力してください", email: "メールアドレス", recentOrders: "最近の注文", allOrders: "すべての注文", open: "開く", entryTypes: { EARNED: "付与", SPENT: "利用", EXPIRED: "失効", ADJUSTMENT: "調整", REFUNDED: "返還", },
  },
  orderStatus: { NEW: "新規", CONFIRMED: "確認済み", PROCESSING: "準備中", READY_FOR_DELIVERY: "受け取り可能", DELIVERING: "配送中", COMPLETED: "完了", CANCELLED: "キャンセル" },
  auth: {
    loginTitle: "ログイン", registerTitle: "新規登録", phone: "電話番号", password: "パスワード", password2: "パスワード（確認）", name: "お名前",
    login: "ログイン", register: "登録する", noAccount: "アカウントをお持ちでない方", haveAccount: "アカウントをお持ちの方", toRegister: "新規登録", toLogin: "ログイン",
    consent: "個人情報の取り扱いに同意します", welcomeBonus: "登録で20 000ポイントプレゼント", errInvalid: "電話番号またはパスワードが正しくありません",
    errPhoneTaken: "この番号は登録済みです", errPasswordShort: "パスワードは6文字以上", errPasswordMatch: "パスワードが一致しません",
    errPhone: "+998 XX XXX XX XX の形式で入力してください", errConsent: "個人情報の取り扱いへの同意が必要です", errBlocked: "アカウントは停止されています", loginText: "電話番号とパスワードでログインしてください。", registerText: "アカウントを作成してポイントを貯め、注文履歴を確認しましょう。", demoHint: "デモ用：+998 90 123 45 67、パスワード demo123",
  },
  loyalty: { title: "ポイントプログラム", levels: "ランク", from: "{sum}以上", cashback: "{n}%還元", rules: "プログラム規約", intro: "塗料や工具を購入してポイントを貯め、次回のお支払いに使えます。1ポイント＝1スム。", howTitle: "ご利用方法", earnTitle: "貯める", earnText: "注文完了後、ランクに応じて1〜5%をポイントで還元します。送料とポイント支払い分は対象外です。", spendTitle: "使う", spendText: "商品代金の最大{percent}%までポイントで支払えます。セールやプロモコードと併用できます。", expireTitle: "有効期限", expireText: "ポイントは付与から{days}日間有効で、その後失効します。", levelsText: "ランクは完了した注文の累計金額で決まり、自動的に上がります。", wholesaleTitle: "職人・施工チーム向け", wholesaleText: "卸売のお客様は全商品が常時{n}%オフ（セールとは併用不可、最もお得な価格を適用）。", joinCta: "ログイン・新規登録", },
  compare: { title: "商品比較", empty: "カタログから比較する商品を追加してください", clear: "クリア", param: "項目", remove: "削除", price: "価格", limitNote: "一度に比較できるのは{n}点までです", },
  callback: { title: "折り返し電話", text: "電話番号を残していただければ、営業時間内に15分以内にお電話します。", name: "お名前", phone: "電話番号", topic: "ご質問（任意）", submit: "電話を待つ", done: "ありがとうございます。まもなくお電話します。" },
  legal: { updated: "更新日", version: "版", ruOnly: "本文書はロシア語版のみとなります。" },
  cookie: { text: "カートとマイページの動作のためにCookieを使用しています。", accept: "OK", policy: "詳細" },
};

export default ja;
