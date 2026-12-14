import type { Dictionary } from "./ru";

// Китайский (упрощённый)
const zh: Dictionary = {
  meta: {
    title: "AURA — 塔什干涂料、涂层与油漆工具",
    description: "室内外涂料、装饰灰泥、工具与设备。调色服务，塔什干配送，积分返现。",
  },
  common: {
    currency: "苏姆", home: "首页", catalog: "商品目录", search: "搜索", searchPlaceholder: "搜索商品、品牌和货号",
    showAll: "查看全部", more: "了解更多", back: "返回", close: "关闭", save: "保存", cancel: "取消", delete: "删除",
    loading: "加载中…", required: "必填项", pieces: "件", total: "合计", from: "从", to: "至", yes: "是", no: "否",
    demo: "演示版", notFoundTitle: "页面未找到", notFoundText: "该页面可能已被删除，或地址输入有误。", toHome: "返回首页",
    errorTitle: "出错了", retry: "重试",
  },
  header: {
    city: "塔什干", callback: "回电", promo: "最高 5% 积分返现 · 满 500 000 苏姆免运费", favorites: "收藏",
    compare: "对比", cart: "购物车", account: "个人中心", login: "登录", menu: "菜单", language: "语言",
    allCategories: "全部分类", brands: "品牌", sale: "促销", novelties: "新品", tinting: "调色", loyalty: "积分",
  },
  footer: {
    customers: "顾客服务", documents: "法律文件", contacts: "联系方式", subscribeTitle: "抢先获取促销与新品",
    subscribePlaceholder: "电话或电子邮箱", subscribeButton: "订阅", subscribeDone: "谢谢！订阅成功。",
    subscribeConsent: "订阅即表示您同意隐私政策", rights: "版权所有", news: "新闻",
  },
  home: {
    heroKicker: "色彩 · 材料 · 空间", heroTitle1: "空间之美", heroTitle2: "始于色调。",
    heroText: "适用于室内、外墙及各类工程的涂料、装饰涂层和专业工具。", heroCta: "进入商品目录", heroCta2: "挑选颜色",
    textureKicker: "质感系列", textureTitle1: "触感", textureTitle2: "极简主义。", textureText: "丝绸、细砂与清水混凝土——随光线变化的涂层。",
    textureCta: "查看质感涂层", categoriesKicker: "目录导航", categoriesTitle: "找到您所需", productsKicker: "AURA 精选",
    productsTitle: "当前热门", tabHits: "热销", tabNew: "新品", tabSale: "折扣", productOfDay: "今日特惠",
    deliveryTitle1: "今日备料，", deliveryTitle2: "效果持久。", deliveryText: "塔什干市内 2–3 小时送达。技术顾问咨询、用量计算与电脑调色。",
    loyaltyKicker: "会员计划", loyaltyTitle: "最高 5% 返现", loyaltyText: "每次购物积累积分，可抵扣订单金额的 30%。", loyaltyCta: "了解规则",
    brandsTitle: "品牌", newsTitle: "新闻与服务", advantages1: "1 000 多种商品现货", advantages2: "调色 — 10 000+ 种颜色",
    advantages3: "当日送达", advantages4: "批发及工匠专属优惠",
  },
  catalog: {
    title: "商品目录", subcategories: "子分类", products: "商品数", filters: "筛选", price: "价格（苏姆）", brand: "品牌",
    color: "颜色", finish: "光泽度", country: "产地", inStock: "仅显示有货", onlySale: "折扣商品", onlyNew: "新品",
    apply: "显示", reset: "重置", sort: "排序", sortPopular: "按人气", sortPriceAsc: "价格从低到高", sortPriceDesc: "价格从高到低",
    sortNew: "最新上架", sortName: "按名称", sortDiscount: "按折扣力度", perPage: "每页", nothingFound: "未找到相关商品",
    nothingFoundHint: "请尝试调整筛选条件或搜索词。", searchTitle: "搜索结果", searchFor: "关键词「{q}」", brandsTitle: "品牌",
    brandProducts: "品牌商品", saleTitle: "促销与折扣", newTitle: "新品", prev: "上一页", next: "下一页", faq: "常见问题",
  },
  product: {
    inStock: "有货", fewLeft: "库存紧张", outOfStock: "缺货", addToCart: "加入购物车", inCart: "已在购物车", added: "已加入购物车",
    buyOneClick: "一键购买", toCompare: "加入对比", inCompare: "已加入对比", toFavorites: "收藏", inFavorites: "已收藏",
    sku: "货号", brand: "品牌", packing: "规格", quantity: "数量", description: "商品描述", usage: "使用方法", specs: "规格参数",
    reviews: "评价", accessories: "搭配购买", similar: "相似商品", tintable: "支持调色", tintColor: "调色色号（NCS、RAL）",
    new: "新品", sale: "折扣", cashback: "+{n} 积分", pricePer: "{unit} 单价", share: "分享",
    delivery: "塔什干市内当日送达，满 500 000 苏姆免运费", noReviews: "暂无评价，快来抢先评价吧！", writeReview: "写评价",
    yourName: "您的姓名", yourRating: "评分", yourReview: "评价内容", sendReview: "提交", reviewSent: "谢谢！评价审核通过后将显示。",
    endsIn: "促销截至 {date}", oneClickTitle: "快速下单", oneClickText: "留下电话，客服将回电为您下单。", oneClickDone: "已收到申请！订单号：{n}",
  },
  cart: {
    title: "购物车", empty: "购物车为空", emptyText: "去商品目录看看吧。", toCatalog: "去逛逛", item: "商品", price: "单价",
    qty: "数量", sum: "小计", remove: "删除", clear: "清空购物车", subtotal: "商品金额", discount: "优惠", delivery: "运费",
    bonus: "积分抵扣", total: "合计", checkout: "去结算", promo: "优惠码", promoApply: "使用", promoRemove: "移除",
    promoApplied: "优惠码已生效", useBonus: "使用积分", bonusAvailable: "可用 {n} 积分，最多可抵扣 {max}",
    bonusLogin: "登录后即可累积和使用积分", willEarn: "您将获得 {n} 积分", freeDeliveryLeft: "再购 {sum} 即可免运费",
    freeDelivery: "塔什干市内免运费", autoDiscount: "促销", bonusSpend: "将使用 {n} 积分", promoNotFound: "未找到该优惠码", promoExpired: "优惠码已过期", promoLimit: "优惠码使用次数已达上限", promoMinAmount: "订单满 {sum} 可使用该优惠码", promoFirstOrder: "该优惠码仅限首单使用", promoUsed: "您已使用过该优惠码", promoWholesale: "该优惠码仅限批发客户，请登录账户", promoNotApplicable: "该优惠码不适用于购物车中的商品", goToCart: "前往购物车", stockLimit: "库存仅剩 {n} 件",
  },
  checkout: {
    title: "确认订单", contacts: "联系信息", name: "姓名", phone: "电话", email: "电子邮箱（选填）", deliveryTitle: "配送方式",
    PICKUP: "门店自提", COURIER: "塔什干快递", EXPRESS: "2–3 小时急送", REGION: "外省配送", free: "免费",
    regionNote: "运费由客服计算", city: "城市", address: "地址", comment: "订单备注", paymentTitle: "支付方式",
    paymentNote: "货到付款或开票付款——演示版未接入在线支付。", CASH: "现金", CARD: "银行卡", CLICK: "Click",
    BANK_TRANSFER: "对公转账", consent: "我同意处理个人数据并接受公开要约条款", submit: "提交订单", successTitle: "下单成功！",
    successText: "订单号 {n}。客服将与您联系确认。", successAccount: "您可在个人中心查看订单状态。", continue: "继续购物", errBonus: "积分不足，请刷新购物车", summary: "您的订单", errName: "请输入姓名", errEmail: "请检查电子邮箱", errAddress: "请填写收货地址", errStock: "部分商品库存不足，请检查购物车中的数量", errEmpty: "购物车为空",
  },
  account: {
    title: "个人中心", profile: "个人资料", orders: "我的订单", bonuses: "积分", favorites: "收藏", addresses: "收货地址",
    logout: "退出登录", hello: "您好，{name}！", noOrders: "暂无订单", order: "订单", date: "日期", status: "状态", sum: "金额",
    details: "订单明细", balance: "积分余额", level: "您的等级", nextLevel: "距离「{level}」等级还差 {sum}", maxLevel: "您已是最高等级",
    history: "积分记录", expires: "{date} 过期", noFavorites: "收藏夹为空", addAddress: "添加地址", addressTitle: "名称（家、办公室…）",
    makeDefault: "设为默认", default: "默认", saved: "已保存", wholesale: "批发客户", deleteAccount: "注销账户",
    deleteConfirm: "确定注销账户并删除所有个人数据吗？此操作无法撤销。", changePassword: "修改密码", currentPassword: "当前密码", newPassword: "新密码", passwordChanged: "密码已修改，其他设备已退出登录。", errCurrentPassword: "密码错误", errLimit: "最多可保存 10 个地址", errStaff: "员工账户只能由管理员删除", street: "街道、门牌号", apartment: "公寓 / 办公室", addressComment: "给快递员的备注", city: "城市", noAddresses: "暂无地址", noBonuses: "暂无积分记录", lifetime: "累计消费", deleteText: "订单将以匿名形式保留用于会计核算，不含您的姓名、电话和地址。积分、地址和收藏将被删除。", deletePassword: "请输入密码以确认", email: "电子邮箱", recentOrders: "最近订单", allOrders: "全部订单", open: "查看", entryTypes: { EARNED: "发放", SPENT: "使用", EXPIRED: "过期", ADJUSTMENT: "调整", REFUNDED: "退回", },
  },
  orderStatus: { NEW: "新订单", CONFIRMED: "已确认", PROCESSING: "备货中", READY_FOR_DELIVERY: "待取货", DELIVERING: "配送中", COMPLETED: "已完成", CANCELLED: "已取消" },
  auth: {
    loginTitle: "登录", registerTitle: "注册", phone: "手机号", password: "密码", password2: "确认密码", name: "姓名",
    login: "登录", register: "注册", noAccount: "还没有账户？", haveAccount: "已有账户？", toRegister: "立即注册", toLogin: "去登录",
    consent: "我同意处理个人数据", welcomeBonus: "注册即送 20 000 积分", errInvalid: "手机号或密码错误",
    errPhoneTaken: "该号码已注册", errPasswordShort: "密码至少 6 位", errPasswordMatch: "两次输入的密码不一致",
    errPhone: "请按 +998 XX XXX XX XX 格式输入号码", errConsent: "需同意处理个人数据", errBlocked: "账户已被冻结", loginText: "使用手机号和密码登录。", registerText: "创建账户即可积累积分并查看订单记录。", demoHint: "演示账户：+998 90 123 45 67，密码 demo123",
  },
  loyalty: { title: "会员计划", levels: "会员等级", from: "满 {sum}", cashback: "返现 {n}%", rules: "完整规则", intro: "购买涂料和工具即可获得积分，并用积分支付后续订单。1 积分 = 1 苏姆。", howTitle: "规则说明", earnTitle: "积累", earnText: "订单完成后以积分形式返现 1%–5%，取决于会员等级。运费和积分支付部分不计入。", spendTitle: "使用", spendText: "积分最多可抵扣购物车商品金额的 {percent}%，可与促销和优惠码同时使用。", expireTitle: "注意有效期", expireText: "积分自发放之日起 {days} 天内有效，逾期作废。", levelsText: "等级取决于累计已完成订单金额，自动升级。", wholesaleTitle: "工匠与施工队", wholesaleText: "批发客户享受全场 {n}% 固定折扣（不与促销叠加，按最优价格计算）。", joinCta: "登录或注册", },
  compare: { title: "商品对比", empty: "请从商品目录添加对比商品", clear: "清空", param: "参数", remove: "移除", price: "价格", limitNote: "最多可同时比较 {n} 件商品", },
  callback: { title: "请回电", text: "留下电话，工作时间内 15 分钟内回电。", name: "称呼", phone: "电话", topic: "问题（选填）", submit: "等待来电", done: "谢谢！我们将尽快回电。" },
  legal: { updated: "更新于", version: "版本", ruOnly: "本文件仅提供俄语版本。" },
  cookie: { text: "我们使用 cookie 以保证购物车和个人中心正常运行。", accept: "知道了", policy: "详情" },
};

export default zh;
