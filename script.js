// FITLOG 메인 페이지 기능 (보안 점검 반영 최종본)
// 검색, 로그인, 회원가입, 장바구니, 관심상품, 결제 화면
//
// [보안 변경 요약]
// 1) innerHTML을 전혀 쓰지 않습니다. 글자는 textContent로, 화면 조각은 document.createElement로 만듭니다.
// 2) 비밀번호를 localStorage에 저장하지 않습니다. (이름과 이메일만 저장)
// 3) 장바구니에는 상품 번호(id)와 수량만 저장하고, 이름·가격·사진은 항상 PRODUCTS 목록에서 다시 가져옵니다.
"use strict";

// ============================================================
// 0. 공통 도구
// ============================================================

// id로 HTML 요소를 찾는 짧은 함수
function $(id) {
  return document.getElementById(id);
}

// 태그를 만들고 class와 글자를 넣어 주는 함수 (글자는 textContent라서 안전해요)
function make(tag, className, text) {
  const node = document.createElement(tag);
  if (className) {
    node.className = className;
  }
  if (text !== undefined) {
    node.textContent = text;
  }
  return node;
}

// 부모 안에 자식들을 차례로 넣는 함수
function put(parent) {
  for (let i = 1; i < arguments.length; i++) {
    parent.appendChild(arguments[i]);
  }
  return parent;
}

// type="button" 버튼 만들기 (id는 data-id에 넣어요)
function makeButton(className, text, id) {
  const button = make("button", className, text);
  button.type = "button";
  if (id !== undefined) {
    button.dataset.id = id;
  }
  return button;
}

// 화면 아래쪽에 안내 메시지를 보여주는 함수
function showMessage(message) {
  let toast = document.querySelector(".toast");

  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.add("show");

  setTimeout(function () {
    toast.classList.remove("show");
  }, 2000);
}

// localStorage에서 목록(배열)을 안전하게 읽어요. 값이 이상하면 빈 목록을 돌려줘요.
function readList(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : [];
  } catch (error) {
    return [];
  }
}

// 금액을 "39,200원" 모양으로 바꿔 주는 함수
function formatWon(number) {
  return number.toLocaleString() + "원";
}

// ============================================================
// 1. 상품 데이터 (p1~p4는 HTML에 있는 기존 상품)
// ============================================================
const PRODUCTS = [
  { id: "p1", name: "오버핏 데일리 후드티", price: 39200, original: 49000, category: "TOP · HOODIE", label: "20% OFF", reviews: 128,
    img: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=85" },
  { id: "p2", name: "베이직 코튼 맨투맨", price: 33900, original: 39900, category: "TOP · SWEATSHIRT", label: "15% OFF", reviews: 96,
    img: "https://images.unsplash.com/photo-1578681994506-b8f463449011?auto=format&fit=crop&w=800&q=85" },
  { id: "p3", name: "와이드 스트레이트 데님", price: 44100, original: 49000, category: "BOTTOM · DENIM", label: "10% OFF", reviews: 74,
    img: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=85" },
  { id: "p4", name: "데일리 캔버스 백", price: 28000, original: 0, category: "ACC · BAG", label: "NEW", reviews: 32,
    img: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=85" },

  // ↓ 전체 상품 보기를 눌렀을 때 추가로 보이는 상품들 (상품을 더 늘리고 싶으면 여기에 한 줄씩 추가하세요)
  { id: "p5", name: "베이직 오버핏 티셔츠", price: 19900, original: 0, category: "TOP · T-SHIRT", label: "BEST", reviews: 214,
    img: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=85" },
  { id: "p6", name: "릴렉스 핏 롱슬리브", price: 27900, original: 0, category: "TOP · LONG SLEEVE", label: "NEW", reviews: 41,
    img: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=800&q=85" },
  { id: "p7", name: "데일리 후드 집업", price: 41600, original: 52000, category: "TOP · HOODIE", label: "20% OFF", reviews: 87,
    img: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=800&q=85" },
  { id: "p8", name: "라이트 워싱 데님 팬츠", price: 46800, original: 52000, category: "BOTTOM · DENIM", label: "10% OFF", reviews: 63,
    img: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=85" },
  { id: "p9", name: "라이트 윈드브레이커", price: 56000, original: 70000, category: "TOP · OUTER", label: "20% OFF", reviews: 52,
    img: "https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=800&q=85" },
  { id: "p10", name: "로고 포인트 볼캡", price: 17900, original: 0, category: "ACC · CAP", label: "NEW", reviews: 29,
    img: "https://images.pexels.com/photos/13876038/pexels-photo-13876038.jpeg?auto=compress&cs=tinysrgb&w=800" },
  { id: "p11", name: "미니멀 블랙 볼캡", price: 16000, original: 20000, category: "ACC · CAP", label: "20% OFF", reviews: 58,
    img: "https://images.pexels.com/photos/18670550/pexels-photo-18670550.jpeg?auto=compress&cs=tinysrgb&w=800" },
  { id: "p12", name: "블랙 오버핏 셔츠", price: 35100, original: 39000, category: "TOP · SHIRT", label: "10% OFF", reviews: 37,
    img: "https://images.pexels.com/photos/9280916/pexels-photo-9280916.jpeg?auto=compress&cs=tinysrgb&w=800" }
];

// 사진이 안 열릴 때 대신 보여줄 사진
const FALLBACK_IMG = "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=85";

// 상품 번호로 상품 정보를 찾습니다.
function findProduct(id) {
  return PRODUCTS.find(function (item) {
    return item.id === id;
  });
}

// 상품 사진 태그 만들기 (사진이 안 열리면 대체 사진으로 바꿔요)
function makeProductImage(product) {
  const img = document.createElement("img");
  img.src = product.img;
  img.alt = product.name;
  img.addEventListener("error", function () {
    if (img.src !== FALLBACK_IMG) {
      img.src = FALLBACK_IMG;
    }
  });
  return img;
}

// ============================================================
// 2. 검색
// ============================================================
const searchButton = $("searchButton");
const searchPanel = $("searchPanel");
const searchInput = $("searchInput");
const productGrid = $("productGrid");
const moreLink = document.querySelector(".best-section .more-link");

searchButton.addEventListener("click", function () {
  searchPanel.classList.toggle("show");

  if (searchPanel.classList.contains("show")) {
    searchInput.focus();
  }
});

// 상품 더 보이기 / 접기
function setShowAll(show) {
  productGrid.classList.toggle("show-all", show);
  moreLink.textContent = show ? "상품 접기 ↑" : "전체 상품 보기 ↗";
}

// 검색 버튼을 누르면 상품 이름을 확인합니다.
function doSearch() {
  const keyword = searchInput.value.trim().toLowerCase();

  if (keyword === "") {
    showMessage("검색어를 입력해 주세요.");
    return;
  }

  const match = PRODUCTS.find(function (item) {
    return item.name.toLowerCase().includes(keyword);
  });

  if (!match) {
    showMessage("일치하는 상품이 없습니다. 다른 검색어를 입력해 주세요.");
    return;
  }

  clearCategoryFilter();   // 분류 보기 중이었다면 먼저 풀어요.

  // 숨겨진 상품(p5 이후)이면 자동으로 펼쳐서 보여줍니다.
  const isHidden = PRODUCTS.indexOf(match) >= 4;
  if (isHidden && !productGrid.classList.contains("show-all")) {
    setShowAll(true);
  }

  const card = productGrid.querySelector('[data-id="' + match.id + '"]');
  setTimeout(function () {
    if (card) {
      card.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, isHidden ? 150 : 0);

  showMessage("검색한 상품을 찾았습니다.");
}

$("searchSubmit").addEventListener("click", doSearch);

// 엔터 키로도 검색할 수 있도록 합니다.
searchInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    doSearch();
  }
});

// ============================================================
// 3. 상품 목록 (전체 상품 보기, 장바구니 담기, 하트)
// ============================================================

// p5 이후 상품 카드를 DOM으로 만듭니다. (처음에는 CSS로 숨겨져 있어요)
function makeProductCard(product) {
  const card = make("article", "product-card extra-product");
  card.dataset.id = product.id;

  const imageBox = make("div", "product-image");
  const heart = make("button", "heart-button", "♡");
  heart.type = "button";
  heart.setAttribute("aria-label", "찜하기");
  put(imageBox, makeProductImage(product), make("span", "sale-label", product.label), heart);

  const price = make("div", "price");
  price.appendChild(make("strong", "", formatWon(product.price)));
  if (product.original) {
    price.appendChild(make("del", "", formatWon(product.original)));
  }

  const fitInfo = make("p", "fit-info", "리뷰 " + product.reviews + "개 ");
  put(fitInfo, make("span", "", "·"), document.createTextNode(" 구매자 핏 정보"));

  put(card,
    imageBox,
    make("p", "product-category", product.category),
    make("h3", "", product.name),
    price,
    fitInfo,
    makeButton("add-cart-btn", "+ 장바구니 담기")
  );

  return card;
}

PRODUCTS.slice(4).forEach(function (product) {
  productGrid.appendChild(makeProductCard(product));
});

// 상품 카드 안의 버튼 처리 (장바구니 담기 / 하트) - 기존 4개와 추가 상품 모두 같은 방식
productGrid.addEventListener("click", function (event) {
  const card = event.target.closest(".product-card");
  if (!card) {
    return;
  }

  if (event.target.closest(".add-cart-btn")) {
    addToCartById(card.dataset.id);
    return;
  }

  if (event.target.closest(".heart-button")) {
    toggleWish(card.dataset.id);
  }
});

moreLink.addEventListener("click", function (event) {
  event.preventDefault();
  clearCategoryFilter();

  const willShow = !productGrid.classList.contains("show-all");
  setShowAll(willShow);

  if (willShow) {
    showMessage("전체 상품 " + PRODUCTS.length + "개를 보여드립니다.");
    document.querySelector(".extra-product").scrollIntoView({ behavior: "smooth", block: "center" });
  } else {
    $("best").scrollIntoView({ behavior: "smooth" });
  }
});

// ============================================================
// 4. 로그인 / 회원가입
//    ※ 비밀번호는 저장하지 않습니다. 이름과 이메일만 이 브라우저에 저장해요.
// ============================================================
const loginButton = $("loginButton");
const loginOverlay = $("loginOverlay");
const loginClose = $("loginClose");
const loginForm = $("loginForm");
const loginEmail = $("loginEmail");
const loginPassword = $("loginPassword");

const signupOverlay = $("signupOverlay");
const signupClose = $("signupClose");
const signupForm = $("signupForm");
const signupName = $("signupName");
const signupEmail = $("signupEmail");
const signupPassword = $("signupPassword");
const signupPasswordCheck = $("signupPasswordCheck");
const signupAgree = $("signupAgree");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// 비밀번호 규칙 확인: 영문 8자 이상 + 특수문자 1개 이상
function isValidPassword(password) {
  const alphabetCount = (password.match(/[a-zA-Z]/g) || []).length;
  const hasSpecial = /[^a-zA-Z0-9\s]/.test(password);
  return alphabetCount >= 8 && hasSpecial;
}

// 가입한 회원 목록 (이름, 이메일만 들어 있어요)
function getMembers() {
  const saved = readList("members");
  let changed = false;

  const cleaned = saved
    .filter(function (item) {
      return item && typeof item.email === "string";
    })
    .map(function (item) {
      // 예전 버전에 저장돼 있던 비밀번호가 있으면 여기서 지워요.
      if ("password" in item) {
        changed = true;
      }
      return { name: String(item.name || ""), email: item.email };
    });

  if (changed) {
    localStorage.setItem("members", JSON.stringify(cleaned));
  }

  return cleaned;
}

$("goSignup").addEventListener("click", function () {
  loginOverlay.classList.remove("show");
  signupOverlay.classList.add("show");
  signupName.focus();
});

$("goLogin").addEventListener("click", function () {
  signupOverlay.classList.remove("show");
  loginOverlay.classList.add("show");
  loginEmail.focus();
});

signupClose.addEventListener("click", function () {
  signupOverlay.classList.remove("show");
});

signupOverlay.addEventListener("click", function (event) {
  if (event.target === signupOverlay) {
    signupOverlay.classList.remove("show");
  }
});

signupForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const name = signupName.value.trim();
  const email = signupEmail.value.trim();
  const password = signupPassword.value;
  const passwordCheck = signupPasswordCheck.value;

  if (name === "") {
    showMessage("이름을 입력해 주세요.");
    signupName.focus();
    return;
  }

  if (!EMAIL_PATTERN.test(email)) {
    showMessage("올바른 이메일 주소를 입력해 주세요.");
    signupEmail.focus();
    return;
  }

  if (!isValidPassword(password)) {
    showMessage("비밀번호는 영문 8자 이상과 특수문자 1개 이상이 필요합니다.");
    signupPassword.focus();
    return;
  }

  if (password !== passwordCheck) {
    showMessage("비밀번호가 서로 다릅니다. 다시 확인해 주세요.");
    signupPasswordCheck.focus();
    return;
  }

  if (!signupAgree.checked) {
    showMessage("이용약관에 동의해 주세요.");
    return;
  }

  const members = getMembers();
  const alreadyJoined = members.some(function (item) {
    return item.email === email;
  });

  if (alreadyJoined) {
    showMessage("이미 가입된 이메일입니다.");
    signupEmail.focus();
    return;
  }

  // 비밀번호는 규칙 확인에만 쓰고 저장하지 않습니다.
  members.push({ name: name, email: email });
  localStorage.setItem("members", JSON.stringify(members));

  signupForm.reset();
  signupOverlay.classList.remove("show");
  loginOverlay.classList.add("show");
  loginEmail.value = email;
  loginPassword.focus();
  showMessage("회원가입이 완료되었습니다. 로그인해 주세요!");
});

// 로그인 상태 확인 (로그인 정보는 탭을 닫으면 사라지는 sessionStorage에만 둬요)
function isLoggedIn() {
  return sessionStorage.getItem("loginEmail") !== null;
}

function checkLogin() {
  loginButton.textContent = isLoggedIn() ? "LOGOUT" : "LOGIN";
}

loginButton.addEventListener("click", function () {
  if (isLoggedIn()) {
    sessionStorage.removeItem("loginEmail");
    checkLogin();
    showMessage("로그아웃되었습니다.");
  } else {
    loginOverlay.classList.add("show");
    loginEmail.focus();
  }
});

loginClose.addEventListener("click", function () {
  loginOverlay.classList.remove("show");
});

loginOverlay.addEventListener("click", function (event) {
  if (event.target === loginOverlay) {
    loginOverlay.classList.remove("show");
  }
});

loginForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const email = loginEmail.value.trim();
  const password = loginPassword.value;

  if (!EMAIL_PATTERN.test(email)) {
    showMessage("올바른 이메일 주소를 입력해 주세요.");
    loginEmail.focus();
    return;
  }

  if (!isValidPassword(password)) {
    showMessage("비밀번호는 영문 8자 이상과 특수문자 1개 이상이 필요합니다.");
    loginPassword.focus();
    return;
  }

  const member = getMembers().find(function (item) {
    return item.email === email;
  });

  if (!member) {
    showMessage("가입되지 않은 이메일입니다. 회원가입을 해주세요.");
    return;
  }

  // 과제용 화면이라 비밀번호는 저장하지 않으므로, 형식만 확인하고 로그인 처리합니다.
  sessionStorage.setItem("loginEmail", email);
  checkLogin();

  loginForm.reset();
  loginOverlay.classList.remove("show");
  showMessage(member.name + "님, 로그인되었습니다. 환영합니다!");
});

// ============================================================
// 5. 장바구니 (저장: 상품 번호 + 수량만)
// ============================================================
const cartButton = $("cartButton");
const cartCount = $("cartCount");
const cartOverlay = $("cartOverlay");
const cartClose = $("cartClose");
const cartContent = $("cartContent");
const cartClearBtn = $("cartClearBtn");

// 장바구니 목록: [{ id, qty }]
function getCart() {
  return readList("fitlog_cart")
    .filter(function (item) {
      return item && findProduct(String(item.id));
    })
    .map(function (item) {
      const qty = parseInt(item.qty, 10);
      return { id: String(item.id), qty: qty > 0 ? Math.min(qty, 99) : 1 };
    });
}

function saveCart(cart) {
  localStorage.setItem("fitlog_cart", JSON.stringify(cart));
  updateCartBadge();
}

// 총 개수와 총 금액 계산
function getTotals(cart) {
  let qty = 0;
  let price = 0;

  cart.forEach(function (item) {
    qty += item.qty;
    price += findProduct(item.id).price * item.qty;
  });

  return { qty: qty, price: price };
}

function updateCartBadge() {
  cartCount.textContent = getTotals(getCart()).qty;
}

// 상품 번호로 장바구니에 담는 함수
function addToCartById(id) {
  const product = findProduct(id);

  if (!product) {
    return;
  }

  const cart = getCart();
  const existing = cart.find(function (item) {
    return item.id === id;
  });

  if (existing) {
    existing.qty = Math.min(existing.qty + 1, 99);
  } else {
    cart.push({ id: id, qty: 1 });
  }

  saveCart(cart);
  showMessage("'" + product.name + "' 상품을 장바구니에 담았습니다.");
}

// "총 상품금액 ... 0원" 같은 한 줄 만들기
function makeSummaryRow(label, value, extraClass) {
  const row = make("div", "summary-row" + (extraClass ? " " + extraClass : ""));
  return put(row, make("span", "", label), make("span", "", value));
}

// 장바구니 상품 한 줄 만들기
function makeCartItem(item) {
  const product = findProduct(item.id);

  const info = make("div", "cart-item-info");
  put(info,
    make("small", "", product.category),
    make("h4", "", product.name),
    make("strong", "", formatWon(product.price * item.qty))
  );

  const left = make("div", "cart-item-left");
  put(left, makeProductImage(product), info);

  const qtyControl = make("div", "qty-control");
  put(qtyControl,
    makeButton("qty-minus", "-", item.id),
    make("span", "", String(item.qty)),
    makeButton("qty-plus", "+", item.id)
  );

  const removeBtn = makeButton("cart-remove-btn", "×", item.id);
  removeBtn.setAttribute("aria-label", "삭제");

  const right = make("div", "cart-item-right");
  put(right, qtyControl, removeBtn);

  return put(make("div", "cart-item"), left, right);
}

// 장바구니 화면 그리기
function renderCart() {
  const cart = getCart();
  cartContent.replaceChildren();

  if (cart.length === 0) {
    cartClearBtn.style.display = "none";

    const empty = make("div", "cart-empty");
    empty.appendChild(make("p", "", "장바구니에 담은 상품이 없습니다."));

    const actionBtn = makeButton("cart-empty-btn", isLoggedIn() ? "상품 보러가기" : "로그인하러 가기");
    actionBtn.id = "cartEmptyActionBtn";
    empty.appendChild(actionBtn);

    cartContent.appendChild(empty);
    return;
  }

  cartClearBtn.style.display = "inline-block";

  const list = make("div", "cart-list");
  cart.forEach(function (item) {
    list.appendChild(makeCartItem(item));
  });

  const totalText = formatWon(getTotals(cart).price);
  const summary = make("div", "cart-summary");
  const orderBtn = makeButton("cart-order-btn", "주문하기");
  orderBtn.id = "cartOrderBtn";

  put(summary,
    makeSummaryRow("총 상품금액", totalText),
    makeSummaryRow("배송비", "0원 (전 상품 무료배송)"),
    makeSummaryRow("총 결제예정금액", totalText, "total"),
    orderBtn
  );

  put(cartContent, list, summary);
}

// 장바구니 안의 버튼들 (수량 / 삭제 / 주문하기 / 빈 화면 버튼)
cartContent.addEventListener("click", function (event) {
  const minus = event.target.closest(".qty-minus");
  const plus = event.target.closest(".qty-plus");
  const remove = event.target.closest(".cart-remove-btn");

  if (minus || plus) {
    const id = (minus || plus).dataset.id;
    const cart = getCart();
    const target = cart.find(function (item) {
      return item.id === id;
    });

    if (target) {
      if (plus) {
        target.qty = Math.min(target.qty + 1, 99);
      } else {
        target.qty -= 1;
      }
      saveCart(cart.filter(function (item) {
        return item.qty > 0;
      }));
      renderCart();
    }
    return;
  }

  if (remove) {
    saveCart(getCart().filter(function (item) {
      return item.id !== remove.dataset.id;
    }));
    renderCart();
    showMessage("상품을 장바구니에서 삭제했습니다.");
    return;
  }

  if (event.target.closest("#cartEmptyActionBtn")) {
    cartOverlay.classList.remove("show");

    if (isLoggedIn()) {
      $("best").scrollIntoView({ behavior: "smooth" });
    } else {
      loginOverlay.classList.add("show");
      loginEmail.focus();
    }
    return;
  }

  if (event.target.closest("#cartOrderBtn")) {
    openCheckout();
  }
});

// 헤더 CART 버튼 클릭 시 장바구니 열기
cartButton.addEventListener("click", function () {
  renderCart();
  cartOverlay.classList.add("show");
});

cartClose.addEventListener("click", function () {
  cartOverlay.classList.remove("show");
});

cartOverlay.addEventListener("click", function (event) {
  if (event.target === cartOverlay) {
    cartOverlay.classList.remove("show");
  }
});

cartClearBtn.addEventListener("click", function () {
  saveCart([]);
  renderCart();
  showMessage("장바구니를 모두 비웠습니다.");
});

// ============================================================
// 6. 관심상품 (저장: 상품 번호 목록만)
// ============================================================
const wishButton = $("wishButton");
const wishCount = $("wishCount");
const wishOverlay = $("wishOverlay");
const wishClose = $("wishClose");
const wishContent = $("wishContent");
const wishClearBtn = $("wishClearBtn");

// 관심상품 번호 목록 (없는 상품 번호는 걸러내요)
function getWish() {
  return readList("fitlog_wish").filter(function (id) {
    return typeof id === "string" && findProduct(id);
  });
}

function saveWish(list) {
  localStorage.setItem("fitlog_wish", JSON.stringify(list));
  updateWishBadge();
  syncHearts();

  // 관심상품 창이 열려 있으면 화면도 새로 그립니다.
  if (wishOverlay.classList.contains("show")) {
    renderWish();
  }
}

// 하트 누르기: 있으면 빼고, 없으면 넣어요.
function toggleWish(id) {
  let wish = getWish();

  if (wish.includes(id)) {
    wish = wish.filter(function (item) {
      return item !== id;
    });
    showMessage("관심 상품에서 삭제했습니다.");
  } else {
    wish.push(id);
    showMessage("관심 상품에 추가했습니다.");
  }

  saveWish(wish);
}

// 헤더 WISH 옆 숫자
function updateWishBadge() {
  wishCount.textContent = getWish().length;
}

// 상품 카드의 하트 모양을 저장된 관심상품과 맞춥니다.
function syncHearts() {
  const wish = getWish();

  document.querySelectorAll(".product-card").forEach(function (card) {
    const heart = card.querySelector(".heart-button");

    if (!heart) {
      return;
    }

    const isOn = wish.includes(card.dataset.id);
    heart.classList.toggle("liked", isOn);
    heart.textContent = isOn ? "♥" : "♡";
  });
}

// 관심상품 한 줄 만들기
function makeWishItem(product) {
  const info = make("div", "cart-item-info");
  put(info,
    make("small", "", product.category),
    make("h4", "", product.name),
    make("strong", "", formatWon(product.price))
  );

  const left = make("div", "cart-item-left");
  put(left, makeProductImage(product), info);

  const removeBtn = makeButton("wish-remove-btn", "×", product.id);
  removeBtn.setAttribute("aria-label", "삭제");

  const right = make("div", "cart-item-right");
  put(right, makeButton("wish-add-btn", "장바구니 담기", product.id), removeBtn);

  return put(make("div", "cart-item"), left, right);
}

// 관심상품 화면 그리기
function renderWish() {
  const wish = getWish();
  wishContent.replaceChildren();

  if (wish.length === 0) {
    wishClearBtn.style.display = "none";

    const empty = make("div", "cart-empty");
    const message = make("p", "");
    put(message,
      document.createTextNode("관심 상품이 없습니다."),
      document.createElement("br"),
      document.createTextNode("마음에 드는 상품의 ♡를 눌러 보세요.")
    );
    const goShop = makeButton("cart-empty-btn", "상품 보러가기");
    goShop.id = "wishGoShopBtn";

    put(empty, message, goShop);
    wishContent.appendChild(empty);
    return;
  }

  wishClearBtn.style.display = "inline-block";

  const list = make("div", "cart-list");
  wish.forEach(function (id) {
    list.appendChild(makeWishItem(findProduct(id)));
  });
  wishContent.appendChild(list);
}

// 관심상품 창 안의 버튼들 (담기 / 삭제 / 상품 보러가기)
wishContent.addEventListener("click", function (event) {
  const addBtn = event.target.closest(".wish-add-btn");
  const removeBtn = event.target.closest(".wish-remove-btn");

  if (addBtn) {
    addToCartById(addBtn.dataset.id);
  }

  if (removeBtn) {
    saveWish(getWish().filter(function (item) {
      return item !== removeBtn.dataset.id;
    }));
    showMessage("관심 상품에서 삭제했습니다.");
  }

  if (event.target.closest("#wishGoShopBtn")) {
    wishOverlay.classList.remove("show");
    $("best").scrollIntoView({ behavior: "smooth" });
  }
});

wishButton.addEventListener("click", function () {
  renderWish();
  wishOverlay.classList.add("show");
});

wishClose.addEventListener("click", function () {
  wishOverlay.classList.remove("show");
});

wishOverlay.addEventListener("click", function (event) {
  if (event.target === wishOverlay) {
    wishOverlay.classList.remove("show");
  }
});

wishClearBtn.addEventListener("click", function () {
  saveWish([]);
  showMessage("관심 상품을 모두 비웠습니다.");
});

// ============================================================
// 7. 결제수단 선택 (주문하기)
//    ※ 과제용 화면이라 카드번호 같은 결제 정보는 받지도, 저장하지도 않아요.
// ============================================================
const checkoutOverlay = $("checkoutOverlay");
const checkoutClose = $("checkoutClose");
const checkoutContent = $("checkoutContent");

// 결제수단 목록 (sub: 추가로 고르는 항목)
const PAY_METHODS = [
  { id: "kakaopay", name: "카카오페이", desc: "카카오톡으로 간편 결제", badge: "K", sub: null },
  { id: "toss", name: "토스페이", desc: "토스 앱으로 간편 결제", badge: "T", sub: null },
  { id: "naverpay", name: "네이버페이", desc: "네이버 포인트 적립", badge: "N", sub: null },
  { id: "card", name: "신용/체크카드", desc: "국내 모든 카드", badge: "CARD", subLabel: "카드사",
    sub: ["NH농협카드", "KB국민카드", "신한카드", "삼성카드", "현대카드", "롯데카드", "하나카드", "BC카드"] },
  { id: "bank", name: "실시간 계좌이체", desc: "내 계좌에서 바로 이체", badge: "BANK", subLabel: "은행",
    sub: ["NH농협은행", "KB국민은행", "신한은행", "우리은행", "하나은행", "IBK기업은행", "카카오뱅크", "토스뱅크"] },
  { id: "phone", name: "휴대폰 결제", desc: "통신요금과 함께 결제", badge: "PHONE", subLabel: "통신사",
    sub: ["SKT", "KT", "LG U+", "알뜰폰"] }
];

// 지금 선택한 결제 정보
let payState = { method: null, sub: "", processing: false };

// "CHECKOUT" + 제목 + 점(.) 만들기
function makeCheckoutTitle(eyebrow, title) {
  const heading = make("h2", "", title);
  heading.appendChild(make("span", "", "."));
  return [make("p", "eyebrow", eyebrow), heading];
}

// "주문번호 ... FL2026..." 같은 한 줄 만들기
function makeInfoRow(label, value) {
  return put(make("div", ""), make("span", "", label), make("strong", "", value));
}

// 결제창 그리기
function renderCheckout() {
  const cart = getCart();
  const totals = getTotals(cart);
  const totalText = formatWon(totals.price);

  // 주문 상품 목록
  const itemList = make("ul", "co-items");
  cart.forEach(function (item) {
    const product = findProduct(item.id);
    const row = make("li", "");
    put(row,
      make("span", "", product.name + " × " + item.qty),
      make("strong", "", formatWon(product.price * item.qty))
    );
    itemList.appendChild(row);
  });

  const itemsTitle = make("h3", "co-title", "주문 상품");
  itemsTitle.appendChild(make("small", "", totals.qty + "개"));
  const itemsBlock = put(make("div", "co-block"), itemsTitle, itemList);

  // 결제 수단 버튼들
  const payGrid = make("div", "pay-grid");
  PAY_METHODS.forEach(function (method) {
    const option = makeButton("pay-option", "");
    option.dataset.method = method.id;

    const text = make("span", "");
    put(text, make("span", "pay-name", method.name), make("span", "pay-desc", method.desc));
    put(option, make("span", "pay-badge", method.badge), text);

    payGrid.appendChild(option);
  });

  const paySub = make("div", "pay-sub");
  paySub.id = "paySub";

  const methodBlock = put(make("div", "co-block"), make("h3", "co-title", "결제 수단"), payGrid, paySub);

  // 금액 요약
  const totalBlock = make("div", "co-block co-total");
  put(totalBlock,
    makeSummaryRow("총 상품금액", totalText),
    makeSummaryRow("배송비", "0원 (전 상품 무료배송)"),
    makeSummaryRow("최종 결제금액", totalText, "total")
  );

  const payNowBtn = makeButton("cart-order-btn", totalText + " 결제하기");
  payNowBtn.id = "payNowBtn";

  checkoutContent.replaceChildren();
  makeCheckoutTitle("CHECKOUT", "결제하기").forEach(function (node) {
    checkoutContent.appendChild(node);
  });
  put(checkoutContent,
    itemsBlock,
    methodBlock,
    totalBlock,
    payNowBtn,
    make("p", "login-demo-note", "※ 과제용 화면이며 실제 결제는 이루어지지 않습니다.")
  );
}

// 장바구니의 "주문하기"를 누르면 결제창을 엽니다.
function openCheckout() {
  // 로그인하지 않았으면 로그인 창으로 보냅니다.
  if (!isLoggedIn()) {
    cartOverlay.classList.remove("show");
    loginOverlay.classList.add("show");
    loginEmail.focus();
    showMessage("주문하려면 먼저 로그인해 주세요.");
    return;
  }

  if (getCart().length === 0) {
    return;
  }

  payState = { method: null, sub: "", processing: false };
  renderCheckout();
  cartOverlay.classList.remove("show");
  checkoutOverlay.classList.add("show");
}

// 결제 수단 선택 / 카드사·은행 선택 / 결제하기 / 완료 버튼
checkoutContent.addEventListener("click", function (event) {
  if (payState.processing) {
    return;
  }

  const option = event.target.closest(".pay-option");

  if (option) {
    payState.method = option.dataset.method;
    payState.sub = "";

    checkoutContent.querySelectorAll(".pay-option").forEach(function (item) {
      item.classList.toggle("selected", item === option);
    });

    const method = PAY_METHODS.find(function (item) {
      return item.id === payState.method;
    });
    const paySub = $("paySub");
    paySub.replaceChildren();

    if (method && method.sub) {
      const select = make("select", "pay-select");
      select.id = "paySelect";

      const placeholder = make("option", "", method.subLabel + " 선택");
      placeholder.value = "";
      select.appendChild(placeholder);

      method.sub.forEach(function (name) {
        const choice = make("option", "", name);
        choice.value = name;
        select.appendChild(choice);
      });

      paySub.appendChild(select);
    }
  }

  if (event.target.closest("#payNowBtn")) {
    startPayment();
  }

  if (event.target.closest("#coDoneBtn")) {
    checkoutOverlay.classList.remove("show");
    $("home").scrollIntoView({ behavior: "smooth" });
  }
});

checkoutContent.addEventListener("change", function (event) {
  if (event.target.id === "paySelect") {
    payState.sub = event.target.value;
  }
});

// 결제하기 버튼: 선택을 확인하고 결제 중 화면을 보여줍니다.
function startPayment() {
  if (payState.method === null) {
    showMessage("결제수단을 선택해 주세요.");
    return;
  }

  const method = PAY_METHODS.find(function (item) {
    return item.id === payState.method;
  });

  if (method.sub && !method.sub.includes(payState.sub)) {
    showMessage(method.subLabel + " 선택이 필요합니다.");
    return;
  }

  const payNowBtn = $("payNowBtn");
  payState.processing = true;
  payNowBtn.disabled = true;
  payNowBtn.textContent = "결제 진행 중...";

  // 실제 결제는 없어서 1.2초 뒤 바로 완료 처리합니다.
  setTimeout(function () {
    finishPayment(method);
  }, 1200);
}

// 결제 완료 화면
function finishPayment(method) {
  const totalPrice = getTotals(getCart()).price;

  const now = new Date();
  const dateText = now.getFullYear() + String(now.getMonth() + 1).padStart(2, "0") + String(now.getDate()).padStart(2, "0");
  const orderNumber = "FL" + dateText + String(Math.floor(Math.random() * 90000) + 10000);
  const methodText = payState.sub ? method.name + " (" + payState.sub + ")" : method.name;

  saveCart([]);
  payState.processing = false;

  const check = make("div", "co-check", "✓");
  const titles = makeCheckoutTitle("ORDER COMPLETE", "주문 완료");

  const info = make("div", "co-info");
  put(info,
    makeInfoRow("주문번호", orderNumber),
    makeInfoRow("결제수단", methodText),
    makeInfoRow("결제금액", formatWon(totalPrice))
  );

  const doneBtn = makeButton("cart-order-btn", "쇼핑 계속하기");
  doneBtn.id = "coDoneBtn";

  const done = make("div", "co-done");
  put(done,
    check,
    titles[0],
    titles[1],
    make("p", "co-done-desc", "주문해 주셔서 감사합니다. 결제가 정상적으로 완료되었습니다."),
    info,
    doneBtn,
    make("p", "login-demo-note", "※ 과제용 화면이며 실제 결제·주문은 이루어지지 않았습니다.")
  );

  checkoutContent.replaceChildren(done);
  showMessage("주문이 완료되었습니다! 감사합니다.");
}

// 결제창 닫기 (결제 진행 중에는 닫히지 않아요)
checkoutClose.addEventListener("click", function () {
  if (!payState.processing) {
    checkoutOverlay.classList.remove("show");
  }
});

checkoutOverlay.addEventListener("click", function (event) {
  if (event.target === checkoutOverlay && !payState.processing) {
    checkoutOverlay.classList.remove("show");
  }
});

// ============================================================
// 8. 메뉴 active 표시 + 처음 열릴 때 실행
// ============================================================
const navLinks = document.querySelectorAll(".main-nav a");
navLinks.forEach(function (link) {
  link.addEventListener("click", function () {
    navLinks.forEach(function (item) {
      item.classList.remove("active");
    });
    link.classList.add("active");

    // 펼침 메뉴 안의 항목(TOP, BOTTOM, TREND)을 누르면 위의 묶음 단어도 같이 표시해요.
    const group = link.closest(".nav-group");
    if (group) {
      group.querySelector(".nav-parent").classList.add("active");
    }
  });
});

getMembers();      // 예전에 저장된 비밀번호가 있으면 지워요.
checkLogin();
updateCartBadge();
updateWishBadge();
syncHearts();

// ============================================================
// 9. 요즘 FITLOG 고객은 (구글 설문 결과를 쇼핑몰 랭킹처럼 보여주기)
// ============================================================

// ★ 구글 시트 "웹에 게시 → CSV" 주소 (비워 두면 샘플 순위가 나와요)
const TREND_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRelyD-88SYodW8YFkvXIiobtnvfUUvyvU39qzXmw4T62MfmuFFW5MnG6ra379nF7tXh3X8RkqJWpSD/pub?gid=313452434&single=true&output=csv";

// 설문 질문과 보기 (구글 폼과 글자가 똑같아야 집계돼요. 띄어쓰기 차이는 무시해요)
const TREND_QUESTIONS = [
  {
    tag: "PURCHASE CYCLE",
    title: "고객들의 쇼핑 주기",
    options: ["일주일에 1회 이상", "한 달에 2~3회", "한 달에 1회", "몇 달에 1회", "거의 구매하지 않음"]
  },
  {
    tag: "KEY POINT",
    title: "옷 고를 때 가장 중요한 것",
    options: ["디자인 및 스타일", "가격", "품질 및 소재", "브랜드", "배송 속도"]
  },
  {
    tag: "MOST WANTED",
    title: "가장 사고 싶은 옷",
    options: ["상의 (티셔츠,셔츠 등)", "하의 (바지,치마 등)", "아우터 (코트,재킷 등)", "원피스", "액세서리"]
  },
  {
    tag: "PAIN POINT",
    title: "온라인 쇼핑 불편 TOP",
    options: ["실제 상품과 사진이 다름", "사이즈 선택이 어려움", "배송이 늦음", "교환 및 환불이 번거로움", "가격이 비쌈"]
  },
  {
    tag: "CUSTOMER REQUEST",
    title: "고객이 FITLOG에 바라는 기능 TOP",
    options: ["다양한 스타일의 의류 추가", "사이즈 추천 서비스", "할인 쿠폰 및 이벤트", "실제 착용 사진 및 후기 제공", "빠른 배송 서비스", "기타 (직접 입력하기)"]
  }
];

// 샘플 데이터 (시트 주소가 비어 있을 때만 사용)
const TREND_SAMPLE = {
  total: 20,
  counts: [[3, 8, 6, 2, 1], [7, 12, 6, 3, 2], [10, 5, 3, 1, 1], [6, 9, 3, 2, 0], [4, 5, 3, 7, 1, 0]]
};

const trendGrid = $("trendGrid");
const trendSummary = $("trendSummary");
const trendUpdated = $("trendUpdated");
const trendCaption = $("trendCaption");
const trendNote = $("trendNote");
const trendRefresh = $("trendRefresh");

// CSV 글자를 표(2차원 배열)로 바꾸는 함수 (따옴표 안의 쉼표·줄바꿈도 처리)
function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") {
        i++;
      }
      row.push(cell);
      cell = "";
      if (row.length > 1 || row[0] !== "") {
        rows.push(row);
      }
      row = [];
    } else {
      cell += ch;
    }
  }

  row.push(cell);
  if (row.length > 1 || row[0] !== "") {
    rows.push(row);
  }
  return rows;
}

// 표에서 질문별로 보기 개수를 세는 함수 (1번째 줄은 제목줄, 1번째 칸은 시간)
function countAnswers(rows) {
  const counts = TREND_QUESTIONS.map(function (q) {
    return q.options.map(function () { return 0; });
  });
  let total = 0;

  for (let r = 1; r < rows.length; r++) {
    total++;
    TREND_QUESTIONS.forEach(function (q, qi) {
      const answer = (rows[r][qi + 1] || "").trim();
      if (!answer) {
        return;
      }
      let index = q.options.findIndex(function (option) {
        return option.replace(/\s/g, "") === answer.replace(/\s/g, "");
      });
      if (index === -1 && qi === 4) {
        index = q.options.length - 1;   // 직접 입력한 답은 '기타'로 묶어요.
      }
      if (index !== -1) {
        counts[qi][index]++;
      }
    });
  }
  return { counts: counts, total: total };
}

// 보기를 많이 선택된 순서로 줄 세워요. (같은 수는 같은 순위)
function makeRanking(question, countList) {
  const sum = countList.reduce(function (a, b) { return a + b; }, 0);
  const items = question.options.map(function (name, i) {
    return { name: name, count: countList[i], percent: sum === 0 ? 0 : Math.round((countList[i] / sum) * 100) };
  });
  items.sort(function (a, b) { return b.count - a.count; });

  let rank = 0;
  let prevCount = null;
  items.forEach(function (item, i) {
    if (item.count !== prevCount) {
      rank = i + 1;
      prevCount = item.count;
    }
    item.rank = item.count > 0 ? rank : 0;
  });
  return { items: items, sum: sum };
}

// 맨 위 요약 칸 1개
function makeTile(label, value, sub, dark) {
  const tile = make("div", dark ? "trend-tile dark" : "trend-tile");
  return put(tile, make("small", "", label), make("strong", "", value), make("span", "", sub));
}

// 랭킹 한 줄
function makeRankRow(item, index) {
  const classes = ["trend-row"];
  if (item.rank === 1) {
    classes.push("first");
  }
  if (index >= 3) {
    classes.push("more");
  }

  const nameLine = make("div", "trend-name");
  nameLine.appendChild(make("span", "", item.name));
  if (item.rank === 1) {
    nameLine.appendChild(make("em", "trend-badge", "가장 많이 선택"));
  }

  const fill = make("i");
  fill.dataset.width = item.percent;

  const pct = make("span", "trend-pct", item.percent + "%");
  pct.appendChild(make("small", "", item.count + "명"));

  return put(
    make("li", classes.join(" ")),
    make("span", "trend-rank", item.rank > 0 ? String(item.rank) : "-"),
    put(make("div", "trend-info"), nameLine, put(make("div", "trend-bar"), fill)),
    pct
  );
}

// 화면 전체 그리기 (innerHTML 없이 createElement만 사용)
function drawTrend(counts, total) {
  const rankings = TREND_QUESTIONS.map(function (q, qi) {
    return makeRanking(q, counts[qi]);
  });

  // 1) 요약 4칸
  function topName(qi) {
    const first = rankings[qi].items[0];
    return first.count > 0 ? first.name : "집계 중";
  }
  trendSummary.replaceChildren(
    makeTile("참여 고객", total + "명", "설문에 참여한 고객 수", true),
    makeTile("가장 많은 쇼핑 주기", topName(0), "고객들의 쇼핑 습관"),
    makeTile("가장 중요하게 보는 것", topName(1), "옷 고를 때 1순위"),
    makeTile("가장 사고 싶은 옷", topName(2), "FITLOG 인기 카테고리")
  );

  // 2) 랭킹 카드
  trendGrid.replaceChildren();
  TREND_QUESTIONS.forEach(function (q, qi) {
    const ranking = rankings[qi];
    const isWide = qi === TREND_QUESTIONS.length - 1;
    const card = make("article", isWide ? "trend-card wide" : "trend-card");

    put(card, put(make("div", "trend-card-head"),
      put(make("div", ""), make("p", "", q.tag), make("h3", "", q.title)),
      make("span", "", ranking.sum + "명 응답")
    ));

    if (ranking.sum === 0) {
      put(card, make("div", "trend-empty", "아직 집계된 응답이 없어요."));
    } else {
      const list = make("ul", "trend-list");
      ranking.items.forEach(function (item, index) {
        list.appendChild(makeRankRow(item, index));
      });
      card.appendChild(list);

      const moreBtn = makeButton("trend-more-btn", "전체 순위 보기 ↓");
      moreBtn.addEventListener("click", function () {
        const open = card.classList.toggle("open");
        moreBtn.textContent = open ? "접기 ↑" : "전체 순위 보기 ↓";
      });
      card.appendChild(moreBtn);
    }

    trendGrid.appendChild(card);
  });

  // 3) 막대가 0에서 차오르는 효과
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      trendGrid.querySelectorAll(".trend-bar i").forEach(function (bar) {
        bar.style.width = bar.dataset.width + "%";
      });
    });
  });

  const now = new Date();
  const time = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
  trendUpdated.textContent = total + "명의 응답 기준 · " + time + " 업데이트";
}

function showTrendSample() {
  drawTrend(TREND_SAMPLE.counts, TREND_SAMPLE.total);
  trendNote.textContent = "※ 지금은 화면 확인용 샘플 순위입니다. 구글 시트 주소를 연결하면 실제 고객 응답으로 바뀝니다.";
}

// 구글 시트(CSV)에서 응답 가져오기
function loadTrend() {
  if (!TREND_CSV_URL) {
    showTrendSample();
    return;
  }

  trendNote.textContent = "";
  fetch(TREND_CSV_URL, { cache: "no-store" })
    .then(function (response) {
      if (!response.ok) {
        throw new Error("load failed");
      }
      return response.text();
    })
    .then(function (text) {
      const result = countAnswers(parseCsv(text));
      drawTrend(result.counts, result.total);
      trendNote.textContent = result.total === 0 ? "아직 응답이 없어요. 위 설문에 첫 번째로 참여해 보세요!" : "";
    })
    .catch(function () {
      trendGrid.replaceChildren();
      trendSummary.replaceChildren();
      trendUpdated.textContent = "";
      trendNote.textContent = "순위를 불러오지 못했어요. 잠시 후 '최신 순위 보기'를 눌러 다시 시도해 주세요.";
    });
}

trendRefresh.addEventListener("click", loadTrend);
loadTrend();


// ============================================================
// 10. 메뉴 기능: 분류 보기(TOP / BOTTOM / ACC) + REAL FIT 체형 찾기
//     ※ 입력한 키·몸무게는 저장하지 않아요. 화면에서만 잠깐 쓰고 끝나요.
// ============================================================

// ---- 10-1. 분류 보기 ----
const filterNote = $("filterNote");
const filterText = $("filterText");

// 분류 보기를 풀고 모든 상품을 다시 보여줘요.
function clearCategoryFilter() {
  productGrid.querySelectorAll(".product-card").forEach(function (card) {
    card.classList.remove("filtered-out");
  });
  filterNote.hidden = true;
}

// "TOP", "BOTTOM", "ACC" 상품만 보여줘요. (상품의 category 글자 앞부분으로 구분해요)
function applyCategoryFilter(group) {
  setShowAll(true);   // 12개 전체에서 골라야 하므로 먼저 펼쳐요.

  let count = 0;
  productGrid.querySelectorAll(".product-card").forEach(function (card) {
    const product = findProduct(card.dataset.id);
    const isMatch = Boolean(product) && product.category.split(" · ")[0] === group;
    card.classList.toggle("filtered-out", !isMatch);
    if (isMatch) {
      count++;
    }
  });

  filterText.textContent = group + " 상품 " + count + "개를 보고 있어요.";
  filterNote.hidden = false;
  $("best").scrollIntoView({ behavior: "smooth" });
}

document.querySelectorAll("[data-filter]").forEach(function (link) {
  link.addEventListener("click", function (event) {
    event.preventDefault();
    applyCategoryFilter(link.dataset.filter);
  });
});

$("filterReset").addEventListener("click", clearCategoryFilter);

// BEST 메뉴를 누르면 분류 보기를 풀고 기본 화면으로 돌아가요.
$("navBest").addEventListener("click", clearCategoryFilter);

// ---- 10-2. REAL FIT 체형 찾기 ----
const fitFinder = $("fitFinder");
const fitHeight = $("fitHeight");
const fitWeight = $("fitWeight");
const fitResult = $("fitResult");
const reviewGrid = document.querySelector(".review-grid");
const reviewCards = Array.from(reviewGrid.querySelectorAll(".review-card"));   // 처음 순서 그대로 기억
const FIT_RANGE = 5;   // 키 ±5cm, 몸무게 ±5kg 이내면 "비슷한 체형"
const FIT_DEFAULT_TEXT = fitResult.textContent;

// 앞에 붙였던 표시(배지, 차이 글자, 흐림)를 지워요.
function clearFitMarks() {
  reviewGrid.querySelectorAll(".fit-badge, .fit-diff").forEach(function (node) {
    node.remove();
  });
  reviewCards.forEach(function (card) {
    card.classList.remove("is-far");
  });
}

// +3, -2, ±0 처럼 차이를 글자로 바꿔요.
function signed(number) {
  if (number === 0) {
    return "±0";
  }
  return (number > 0 ? "+" : "") + number;
}

fitFinder.addEventListener("submit", function (event) {
  event.preventDefault();

  const height = Number(fitHeight.value);
  const weight = Number(fitWeight.value);
  const valid = fitHeight.value !== "" && fitWeight.value !== "" &&
    Number.isFinite(height) && Number.isFinite(weight) &&
    height >= 140 && height <= 210 && weight >= 35 && weight <= 150;

  if (!valid) {
    showMessage("키(140~210cm)와 몸무게(35~150kg)를 숫자로 입력해 주세요.");
    return;
  }

  clearFitMarks();

  const rows = reviewCards.map(function (card) {
    const diffHeight = Number(card.dataset.height) - height;
    const diffWeight = Number(card.dataset.weight) - weight;
    return {
      card: card,
      diffHeight: diffHeight,
      diffWeight: diffWeight,
      score: Math.abs(diffHeight) + Math.abs(diffWeight),
      isNear: Math.abs(diffHeight) <= FIT_RANGE && Math.abs(diffWeight) <= FIT_RANGE
    };
  });

  // 나와 가장 비슷한 후기가 맨 앞에 오도록 정렬해요.
  rows.sort(function (a, b) {
    return a.score - b.score;
  });

  let nearCount = 0;
  rows.forEach(function (row, index) {
    reviewGrid.appendChild(row.card);
    row.card.classList.toggle("is-far", !row.isNear);

    const content = row.card.querySelector(".review-content");
    if (row.isNear) {
      nearCount++;
      content.insertBefore(make("span", "fit-badge", index === 0 ? "나와 가장 비슷해요" : "비슷한 체형"), content.firstChild);
    } else if (index === 0) {
      content.insertBefore(make("span", "fit-badge", "가장 가까운 체형"), content.firstChild);
    }
    content.appendChild(make("p", "fit-diff",
      "나와 비교: 키 " + signed(row.diffHeight) + "cm · 몸무게 " + signed(row.diffWeight) + "kg"));
  });

  fitResult.textContent = nearCount > 0
    ? "키 " + height + "cm · 몸무게 " + weight + "kg와 비슷한 후기 " + nearCount + "개를 찾았어요. (키 ±" + FIT_RANGE + "cm, 몸무게 ±" + FIT_RANGE + "kg 이내)"
    : "키 ±" + FIT_RANGE + "cm, 몸무게 ±" + FIT_RANGE + "kg 이내의 후기가 없어서, 가장 가까운 후기를 맨 앞에 보여드려요.";
});

// 초기화: 처음 순서와 화면으로 되돌려요.
$("fitReset").addEventListener("click", function () {
  clearFitMarks();
  reviewCards.forEach(function (card) {
    reviewGrid.appendChild(card);
  });
  fitHeight.value = "";
  fitWeight.value = "";
  fitResult.textContent = FIT_DEFAULT_TEXT;
});


// ============================================================
// 11. 좁은 화면(휴대폰·태블릿)에서 메뉴 열고 닫기
// ============================================================
(function () {
  const toggle = $("menuToggle");
  const nav = $("mainNav");
  if (!toggle || !nav) {
    return;
  }

  function setMenu(open) {
    nav.classList.toggle("open", open);
    toggle.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
  }

  toggle.addEventListener("click", function () {
    setMenu(!nav.classList.contains("open"));
  });

  // 메뉴 항목을 누르면 메뉴를 닫아요.
  nav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      setMenu(false);
    });
  });

  // 화면이 다시 넓어지면 열려 있던 메뉴 상태를 정리해요.
  window.addEventListener("resize", function () {
    if (window.innerWidth > 900) {
      setMenu(false);
    }
  });

  // 키보드 Esc로 닫기
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      setMenu(false);
    }
  });
})();
