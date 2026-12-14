import type { Dictionary } from "./ru";

// Тайский
const th: Dictionary = {
  meta: {
    title: "AURA — สี วัสดุเคลือบ และอุปกรณ์ทาสีในทาชเคนต์",
    description: "สีภายในและภายนอก ปูนฉาบตกแต่ง เครื่องมือและอุปกรณ์ บริการผสมสี จัดส่งในทาชเคนต์ และเงินคืนเป็นแต้ม",
  },
  common: {
    currency: "ซุม", home: "หน้าแรก", catalog: "แคตตาล็อก", search: "ค้นหา", searchPlaceholder: "ค้นหาสินค้า แบรนด์ และรหัสสินค้า",
    showAll: "ดูทั้งหมด", more: "ดูเพิ่มเติม", back: "ย้อนกลับ", close: "ปิด", save: "บันทึก", cancel: "ยกเลิก", delete: "ลบ",
    loading: "กำลังโหลด…", required: "จำเป็นต้องกรอก", pieces: "ชิ้น", total: "รวม", from: "ตั้งแต่", to: "ถึง", yes: "ใช่", no: "ไม่",
    demo: "เวอร์ชันสาธิต", notFoundTitle: "ไม่พบหน้านี้", notFoundText: "หน้านี้อาจถูกลบหรือที่อยู่ไม่ถูกต้อง",
    toHome: "กลับหน้าแรก", errorTitle: "เกิดข้อผิดพลาด", retry: "ลองอีกครั้ง",
  },
  header: {
    city: "ทาชเคนต์", callback: "ขอให้โทรกลับ", promo: "รับเงินคืนเป็นแต้มสูงสุด 5% · ส่งฟรีเมื่อซื้อครบ 500 000 ซุม",
    favorites: "รายการโปรด", compare: "เปรียบเทียบ", cart: "ตะกร้า", account: "บัญชีของฉัน", login: "เข้าสู่ระบบ", menu: "เมนู", language: "ภาษา",
    allCategories: "หมวดหมู่ทั้งหมด", brands: "แบรนด์", sale: "โปรโมชัน", novelties: "สินค้าใหม่", tinting: "ผสมสี", loyalty: "แต้ม",
  },
  footer: {
    customers: "สำหรับลูกค้า", documents: "เอกสาร", contacts: "ติดต่อเรา", subscribeTitle: "รู้ก่อนใครเรื่องโปรโมชันและสินค้าใหม่",
    subscribePlaceholder: "โทรศัพท์หรืออีเมล", subscribeButton: "สมัครรับข่าวสาร", subscribeDone: "ขอบคุณ! สมัครเรียบร้อยแล้ว",
    subscribeConsent: "การสมัครถือว่าคุณยอมรับนโยบายความเป็นส่วนตัว", rights: "สงวนลิขสิทธิ์", news: "ข่าวสาร",
  },
  home: {
    heroKicker: "สี · วัสดุ · พื้นที่", heroTitle1: "ทุกพื้นที่", heroTitle2: "เริ่มต้นจากเฉดสี",
    heroText: "สี วัสดุเคลือบตกแต่ง และเครื่องมือมืออาชีพ สำหรับงานภายใน ภายนอก และโครงการทุกขนาด", heroCta: "ไปที่แคตตาล็อก", heroCta2: "เลือกสี",
    textureKicker: "คอลเลกชันพื้นผิว", textureTitle1: "มินิมอล", textureTitle2: "ที่สัมผัสได้", textureText: "ผ้าไหม ทราย และคอนกรีต — พื้นผิวที่เปลี่ยนไปตามแสง",
    textureCta: "ดูพื้นผิว", categoriesKicker: "นำทางแคตตาล็อก", categoriesTitle: "ค้นหาสิ่งที่ใช่", productsKicker: "AURA แนะนำ", productsTitle: "ยอดนิยมตอนนี้",
    tabHits: "ขายดี", tabNew: "สินค้าใหม่", tabSale: "ลดราคา", productOfDay: "สินค้าประจำวัน", deliveryTitle1: "วัสดุพร้อมวันนี้", deliveryTitle2: "ผลลัพธ์ที่ยาวนาน",
    deliveryText: "จัดส่งในทาชเคนต์ภายใน 2–3 ชั่วโมง ปรึกษาผู้เชี่ยวชาญ คำนวณปริมาณ และผสมสีด้วยคอมพิวเตอร์",
    loyaltyKicker: "โปรแกรมสมาชิก", loyaltyTitle: "เงินคืนสูงสุด 5%", loyaltyText: "สะสมแต้มทุกการซื้อ และใช้จ่ายได้สูงสุด 30% ของคำสั่งซื้อ",
    loyaltyCta: "วิธีการใช้งาน", brandsTitle: "แบรนด์", newsTitle: "ข่าวสารและบริการ", advantages1: "สินค้าพร้อมส่งกว่า 1 000 รายการ",
    advantages2: "ผสมสีได้กว่า 10 000 เฉด", advantages3: "จัดส่งภายในวันที่สั่ง", advantages4: "ขายส่งและเงื่อนไขพิเศษสำหรับช่าง",
  },
  catalog: {
    title: "แคตตาล็อกสินค้า", subcategories: "หมวดหมู่ย่อย", products: "สินค้า", filters: "ตัวกรอง", price: "ราคา (ซุม)", brand: "แบรนด์", color: "สี",
    finish: "ระดับความเงา", country: "ประเทศ", inStock: "เฉพาะที่มีสินค้า", onlySale: "ลดราคา", onlyNew: "สินค้าใหม่", apply: "แสดง", reset: "ล้างค่า",
    sort: "เรียงตาม", sortPopular: "ความนิยม", sortPriceAsc: "ราคาต่ำไปสูง", sortPriceDesc: "ราคาสูงไปต่ำ", sortNew: "ใหม่ล่าสุด", sortName: "ชื่อสินค้า",
    sortDiscount: "ส่วนลดมากสุด", perPage: "ต่อหน้า", nothingFound: "ไม่พบสินค้าที่ค้นหา", nothingFoundHint: "ลองเปลี่ยนตัวกรองหรือคำค้นหา",
    searchTitle: "ผลการค้นหา", searchFor: "สำหรับ “{q}”", brandsTitle: "แบรนด์", brandProducts: "สินค้าของแบรนด์", saleTitle: "โปรโมชันและส่วนลด",
    newTitle: "สินค้าใหม่", prev: "ก่อนหน้า", next: "ถัดไป", faq: "คำถามที่พบบ่อย",
  },
  product: {
    inStock: "มีสินค้า", fewLeft: "ใกล้หมด", outOfStock: "สินค้าหมด", addToCart: "ใส่ตะกร้า", inCart: "อยู่ในตะกร้า", added: "เพิ่มลงตะกร้าแล้ว",
    buyOneClick: "ซื้อด้วย 1 คลิก", toCompare: "เปรียบเทียบ", inCompare: "อยู่ในรายการเปรียบเทียบ", toFavorites: "เพิ่มในรายการโปรด", inFavorites: "อยู่ในรายการโปรด",
    sku: "รหัสสินค้า", brand: "แบรนด์", packing: "ขนาดบรรจุ", quantity: "จำนวน", description: "รายละเอียด", usage: "วิธีใช้", specs: "คุณสมบัติ", reviews: "รีวิว",
    accessories: "มักซื้อคู่กัน", similar: "สินค้าที่คล้ายกัน", tintable: "ผสมสีได้", tintColor: "รหัสสี (NCS, RAL)", new: "ใหม่", sale: "ลดราคา",
    cashback: "+{n} แต้ม", pricePer: "ราคาต่อ {unit}", share: "แชร์", delivery: "จัดส่งในทาชเคนต์ภายในวันที่สั่ง ส่งฟรีเมื่อซื้อครบ 500 000 ซุม",
    noReviews: "ยังไม่มีรีวิว เป็นคนแรกที่รีวิว!", writeReview: "เขียนรีวิว", yourName: "ชื่อของคุณ", yourRating: "คะแนน", yourReview: "รีวิว", sendReview: "ส่ง",
    reviewSent: "ขอบคุณ! รีวิวจะแสดงหลังผ่านการตรวจสอบ", endsIn: "โปรโมชันถึง {date}", oneClickTitle: "สั่งซื้อด่วน",
    oneClickText: "ฝากเบอร์โทรไว้ เจ้าหน้าที่จะโทรกลับเพื่อสั่งซื้อให้", oneClickDone: "ได้รับคำขอแล้ว! หมายเลขคำสั่งซื้อ: {n}",
  },
  cart: {
    title: "ตะกร้าสินค้า", empty: "ตะกร้าว่างเปล่า", emptyText: "ลองดูสินค้าในแคตตาล็อก", toCatalog: "ไปที่แคตตาล็อก", item: "สินค้า", price: "ราคา", qty: "จำนวน",
    sum: "รวม", remove: "ลบ", clear: "ล้างตะกร้า", subtotal: "ค่าสินค้า", discount: "ส่วนลด", delivery: "ค่าจัดส่ง", bonus: "ชำระด้วยแต้ม",
    total: "ยอดรวม", checkout: "สั่งซื้อ", promo: "โค้ดส่วนลด", promoApply: "ใช้โค้ด", promoRemove: "นำออก", promoApplied: "ใช้โค้ดส่วนลดแล้ว",
    useBonus: "ใช้แต้ม", bonusAvailable: "มี {n} แต้ม ใช้ได้สูงสุด {max}", bonusLogin: "เข้าสู่ระบบเพื่อสะสมและใช้แต้ม",
    willEarn: "คุณจะได้รับ {n} แต้ม", freeDeliveryLeft: "ซื้อเพิ่มอีก {sum} เพื่อส่งฟรี", freeDelivery: "ส่งฟรีในทาชเคนต์", autoDiscount: "โปรโมชัน", bonusSpend: "จะใช้ {n} แต้ม", promoNotFound: "ไม่พบโค้ดส่วนลด", promoExpired: "โค้ดส่วนลดหมดอายุแล้ว", promoLimit: "โค้ดส่วนลดถูกใช้ครบจำนวนแล้ว", promoMinAmount: "ใช้โค้ดได้เมื่อสั่งซื้อตั้งแต่ {sum}", promoFirstOrder: "ใช้โค้ดได้เฉพาะคำสั่งซื้อแรกเท่านั้น", promoUsed: "คุณใช้โค้ดนี้ไปแล้ว", promoWholesale: "โค้ดสำหรับลูกค้าขายส่งเท่านั้น กรุณาเข้าสู่ระบบ", promoNotApplicable: "โค้ดนี้ใช้ไม่ได้กับสินค้าในตะกร้า", goToCart: "ไปที่ตะกร้า", stockLimit: "เหลือในสต็อกเพียง {n} ชิ้น",
  },
  checkout: {
    title: "ยืนยันคำสั่งซื้อ", contacts: "ข้อมูลติดต่อ", name: "ชื่อ-นามสกุล", phone: "โทรศัพท์", email: "อีเมล (ไม่บังคับ)", deliveryTitle: "วิธีจัดส่ง",
    PICKUP: "รับที่ร้าน", COURIER: "ส่งด่วนในทาชเคนต์", EXPRESS: "ส่งด่วนพิเศษ 2–3 ชั่วโมง", REGION: "จัดส่งต่างจังหวัด", free: "ฟรี",
    regionNote: "เจ้าหน้าที่จะคำนวณค่าส่ง", city: "เมือง", address: "ที่อยู่", comment: "หมายเหตุคำสั่งซื้อ", paymentTitle: "วิธีชำระเงิน",
    paymentNote: "ชำระเงินเมื่อรับสินค้าหรือตามใบแจ้งหนี้ — เวอร์ชันสาธิตไม่รองรับการชำระเงินออนไลน์", CASH: "เงินสด", CARD: "บัตร", CLICK: "Click",
    BANK_TRANSFER: "โอนเงินสำหรับนิติบุคคล", consent: "ฉันยินยอมให้ประมวลผลข้อมูลส่วนบุคคลและยอมรับเงื่อนไขข้อเสนอสาธารณะ", submit: "ยืนยันคำสั่งซื้อ",
    successTitle: "สั่งซื้อสำเร็จ!", successText: "หมายเลขคำสั่งซื้อ {n} เจ้าหน้าที่จะติดต่อเพื่อยืนยัน",
    successAccount: "ติดตามสถานะคำสั่งซื้อได้ในบัญชีของคุณ", continue: "เลือกซื้อสินค้าต่อ", errBonus: "แต้มไม่พอ กรุณารีเฟรชตะกร้า", summary: "คำสั่งซื้อของคุณ", errName: "กรุณาระบุชื่อ", errEmail: "กรุณาตรวจสอบอีเมล", errAddress: "กรุณาระบุที่อยู่จัดส่ง", errStock: "สินค้าบางรายการหมด กรุณาตรวจสอบจำนวนในตะกร้า", errEmpty: "ตะกร้าว่างเปล่า",
  },
  account: {
    title: "บัญชีของฉัน", profile: "โปรไฟล์", orders: "คำสั่งซื้อของฉัน", bonuses: "แต้ม", favorites: "รายการโปรด", addresses: "ที่อยู่", logout: "ออกจากระบบ",
    hello: "สวัสดีคุณ {name}!", noOrders: "ยังไม่มีคำสั่งซื้อ", order: "คำสั่งซื้อ", date: "วันที่", status: "สถานะ", sum: "ยอดเงิน", details: "รายการสินค้า",
    balance: "แต้มคงเหลือ", level: "ระดับของคุณ", nextLevel: "อีก {sum} เพื่อเลื่อนเป็นระดับ “{level}”", maxLevel: "คุณอยู่ในระดับสูงสุดแล้ว",
    history: "ประวัติแต้ม", expires: "หมดอายุ {date}", noFavorites: "ยังไม่มีรายการโปรด", addAddress: "เพิ่มที่อยู่", addressTitle: "ชื่อ (บ้าน ที่ทำงาน…)",
    makeDefault: "ตั้งเป็นค่าเริ่มต้น", default: "ค่าเริ่มต้น", saved: "บันทึกแล้ว", wholesale: "ลูกค้าขายส่ง", deleteAccount: "ลบบัญชี",
    deleteConfirm: "ลบบัญชีและข้อมูลส่วนบุคคลทั้งหมดหรือไม่? ไม่สามารถย้อนกลับได้", changePassword: "เปลี่ยนรหัสผ่าน", currentPassword: "รหัสผ่านปัจจุบัน", newPassword: "รหัสผ่านใหม่", passwordChanged: "เปลี่ยนรหัสผ่านแล้ว อุปกรณ์อื่นถูกออกจากระบบ", errCurrentPassword: "รหัสผ่านไม่ถูกต้อง", errLimit: "บันทึกที่อยู่ได้สูงสุด 10 รายการ", errStaff: "บัญชีพนักงานลบได้โดยผู้ดูแลระบบเท่านั้น", street: "ถนน, บ้านเลขที่", apartment: "ห้อง / สำนักงาน", addressComment: "หมายเหตุถึงพนักงานส่ง", city: "เมือง", noAddresses: "ยังไม่มีที่อยู่", noBonuses: "ยังไม่มีรายการแต้ม", lifetime: "ยอดซื้อสะสม", deleteText: "คำสั่งซื้อจะถูกเก็บไว้เพื่อการบัญชี แต่ไม่มีชื่อ เบอร์โทร และที่อยู่ของคุณ แต้ม ที่อยู่ และรายการโปรดจะถูกลบ", deletePassword: "กรอกรหัสผ่านเพื่อยืนยัน", email: "อีเมล", recentOrders: "คำสั่งซื้อล่าสุด", allOrders: "คำสั่งซื้อทั้งหมด", open: "เปิด", entryTypes: { EARNED: "ได้รับ", SPENT: "ใช้", EXPIRED: "หมดอายุ", ADJUSTMENT: "ปรับปรุง", REFUNDED: "คืน", },
  },
  orderStatus: { NEW: "ใหม่", CONFIRMED: "ยืนยันแล้ว", PROCESSING: "กำลังจัดเตรียม", READY_FOR_DELIVERY: "พร้อมรับสินค้า", DELIVERING: "กำลังจัดส่ง", COMPLETED: "สำเร็จ", CANCELLED: "ยกเลิก" },
  auth: {
    loginTitle: "เข้าสู่ระบบ", registerTitle: "สมัครสมาชิก", phone: "หมายเลขโทรศัพท์", password: "รหัสผ่าน", password2: "ยืนยันรหัสผ่าน", name: "ชื่อ",
    login: "เข้าสู่ระบบ", register: "สมัครสมาชิก", noAccount: "ยังไม่มีบัญชี?", haveAccount: "มีบัญชีอยู่แล้ว?", toRegister: "สมัครสมาชิก", toLogin: "เข้าสู่ระบบ",
    consent: "ฉันยินยอมให้ประมวลผลข้อมูลส่วนบุคคล", welcomeBonus: "รับ 20 000 แต้มต้อนรับเมื่อสมัคร", errInvalid: "หมายเลขโทรศัพท์หรือรหัสผ่านไม่ถูกต้อง",
    errPhoneTaken: "หมายเลขนี้ลงทะเบียนแล้ว", errPasswordShort: "รหัสผ่านอย่างน้อย 6 ตัวอักษร", errPasswordMatch: "รหัสผ่านไม่ตรงกัน",
    errPhone: "กรอกหมายเลขในรูปแบบ +998 XX XXX XX XX", errConsent: "ต้องยินยอมให้ประมวลผลข้อมูล", errBlocked: "บัญชีถูกระงับ", loginText: "เข้าสู่ระบบด้วยเบอร์โทรและรหัสผ่าน", registerText: "สร้างบัญชีเพื่อสะสมแต้มและดูประวัติคำสั่งซื้อ", demoHint: "บัญชีทดลอง: +998 90 123 45 67 รหัสผ่าน demo123",
  },
  loyalty: { title: "โปรแกรมสมาชิก", levels: "ระดับสมาชิก", from: "ตั้งแต่ {sum}", cashback: "เงินคืน {n}%", rules: "กติกาโปรแกรมฉบับเต็ม", intro: "ซื้อสีและเครื่องมือ สะสมแต้ม และใช้แต้มชำระคำสั่งซื้อครั้งถัดไป 1 แต้ม = 1 ซูม", howTitle: "วิธีการทำงาน", earnTitle: "สะสม", earnText: "รับเงินคืนเป็นแต้มเมื่อคำสั่งซื้อเสร็จสมบูรณ์ 1–5% ตามระดับสมาชิก ไม่รวมค่าจัดส่งและส่วนที่ชำระด้วยแต้ม", spendTitle: "ใช้แต้ม", spendText: "ชำระด้วยแต้มได้สูงสุด {percent}% ของราคาสินค้า ใช้ร่วมกับโปรโมชันและโค้ดส่วนลดได้", expireTitle: "อย่าลืม", expireText: "แต้มมีอายุ {days} วันนับจากวันที่ได้รับ จากนั้นจะหมดอายุ", levelsText: "ระดับขึ้นอยู่กับยอดคำสั่งซื้อที่เสร็จสมบูรณ์สะสม และปรับขึ้นอัตโนมัติ", wholesaleTitle: "สำหรับช่างและทีมงาน", wholesaleText: "ลูกค้าขายส่งรับส่วนลดถาวร {n}% ทุกสินค้า (ไม่รวมกับโปรโมชัน ใช้ราคาที่ดีที่สุด)", joinCta: "เข้าสู่ระบบหรือสมัครสมาชิก", },
  compare: { title: "เปรียบเทียบสินค้า", empty: "เพิ่มสินค้าเพื่อเปรียบเทียบจากแคตตาล็อก", clear: "ล้าง", param: "คุณสมบัติ", remove: "นำออก", price: "ราคา", limitNote: "เปรียบเทียบได้สูงสุด {n} รายการพร้อมกัน", },
  callback: { title: "ขอให้โทรกลับ", text: "ฝากเบอร์ไว้ เราจะโทรกลับภายใน 15 นาทีในเวลาทำการ", name: "ชื่อของคุณ", phone: "โทรศัพท์", topic: "คำถาม (ไม่บังคับ)", submit: "รอสายโทรกลับ", done: "ขอบคุณ! เราจะโทรกลับเร็ว ๆ นี้" },
  legal: { updated: "อัปเดต", version: "ฉบับ", ruOnly: "เนื้อหาเอกสารมีให้บริการเป็นภาษารัสเซียเท่านั้น" },
  cookie: { text: "เราใช้คุกกี้เพื่อให้ตะกร้าและบัญชีผู้ใช้ทำงานได้", accept: "รับทราบ", policy: "รายละเอียด" },
};

export default th;
