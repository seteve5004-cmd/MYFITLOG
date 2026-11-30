// FITLOG 메인 페이지 기능 (검색, 로그인, 회원가입, 장바구니, 찜하기)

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

// 검색창 열기와 닫기
const searchButton = document.getElementById("searchButton");
const searchPanel = document.getElementById("searchPanel");
const searchInput = document.getElementById("searchInput");

searchButton.addEventListener("click", function () {
  searchPanel.classList.toggle("show");

  if (searchPanel.classList.contains("show")) {
    searchInput.focus();
  }
});

// 검색 버튼을 누르면 상품 이름을 확인합니다.
document.getElementById("searchSubmit").addEventListener("click", function () {
  const keyword = searchInput.value.trim();

  if (keyword === "") {
    showMessage("검색어를 입력해 주세요.");
    return;
  }

  const products = document.querySelectorAll(".product-card");
  let found = false;

  products.forEach(function (product) {
    const name = product.dataset.name;

    if (name.includes(keyword)) {
      found = true;
      product.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  });

  if (found) {
    showMessage("검색한 상품을 찾았습니다.");
  } else {
    showMessage("일치하는 상품이 없습니다. 다른 검색어를 입력해 주세요.");
  }
});

// 엔터 키로도 검색할 수 있도록 합니다.
searchInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    document.getElementById("searchSubmit").click();
  }
});

// 로그인 창에 필요한 HTML 요소
const loginButton = document.getElementById("loginButton");
const loginOverlay = document.getElementById("loginOverlay");
const loginClose = document.getElementById("loginClose");
const loginForm = document.getElementById("loginForm");
const loginEmail = document.getElementById("loginEmail");
const loginPassword = document.getElementById("loginPassword");

// ===== 회원가입 기능 =====
const signupOverlay = document.getElementById("signupOverlay");
const signupClose = document.getElementById("signupClose");
const signupForm = document.getElementById("signupForm");
const signupName = document.getElementById("signupName");
const signupEmail = document.getElementById("signupEmail");
const signupPassword = document.getElementById("signupPassword");
const signupPasswordCheck = document.getElementById("signupPasswordCheck");
const signupAgree = document.getElementById("signupAgree");

function getMembers() {
  const saved = localStorage.getItem("members");
  if (saved === null) {
    return [];
  }
  return JSON.parse(saved);
}

document.getElementById("goSignup").addEventListener("click", function () {
  loginOverlay.classList.remove("show");
  signupOverlay.classList.add("show");
  signupName.focus();
});

document.getElementById("goLogin").addEventListener("click", function () {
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

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    showMessage("올바른 이메일 주소를 입력해 주세요.");
    signupEmail.focus();
    return;
  }

  const alphabetCount = (password.match(/[a-zA-Z]/g) || []).length;
  const specialPattern = /[^a-zA-Z0-9\s]/;

  if (alphabetCount < 8 || !specialPattern.test(password)) {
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

  members.push({ name: name, email: email, password: password });
  localStorage.setItem("members", JSON.stringify(members));

  signupForm.reset();
  signupOverlay.classList.remove("show");
  loginOverlay.classList.add("show");
  loginEmail.value = email;
  loginPassword.focus();
  showMessage("회원가입이 완료되었습니다. 로그인해 주세요!");
});

// 로그인 상태 확인
function checkLogin() {
  const savedEmail = sessionStorage.getItem("loginEmail");
  if (savedEmail !== null) {
    loginButton.textContent = "LOGOUT";
  } else {
    loginButton.textContent = "LOGIN";
  }
}

loginButton.addEventListener("click", function () {
  const savedEmail = sessionStorage.getItem("loginEmail");

  if (savedEmail !== null) {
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

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    showMessage("올바른 이메일 주소를 입력해 주세요.");
    loginEmail.focus();
    return;
  }

  const alphabetCount = (password.match(/[a-zA-Z]/g) || []).length;
  const specialPattern = /[^a-zA-Z0-9\s]/;

  if (alphabetCount < 8 || !specialPattern.test(password)) {
    showMessage("비밀번호는 영문 8자 이상과 특수문자 1개 이상이 필요합니다.");
    loginPassword.focus();
    return;
  }

  const members = getMembers();
  const member = members.find(function (item) {
    return item.email === email;
  });

  if (!member) {
    showMessage("가입되지 않은 이메일입니다. 회원가입을 해주세요.");
    return;
  }

  if (member.password !== password) {
    showMessage("비밀번호가 일치하지 않습니다.");
    loginPassword.focus();
    return;
  }

  sessionStorage.setItem("loginEmail", email);
  checkLogin();

  loginForm.reset();
  loginOverlay.classList.remove("show");
  showMessage(member.name + "님, 로그인되었습니다. 환영합니다!");
});

checkLogin();

// ===== 장바구니 기능 (무신사 스토어 장바구니 UI/UX 반영) =====
const cartButton = document.getElementById("cartButton");
const cartCount = document.getElementById("cartCount");
const cartOverlay = document.getElementById("cartOverlay");
const cartClose = document.getElementById("cartClose");
const cartContent = document.getElementById("cartContent");
const cartClearBtn = document.getElementById("cartClearBtn");

function getCart() {
  const saved = localStorage.getItem("fitlog_cart");
  return saved ? JSON.parse(saved) : [];
}

function saveCart(cart) {
  localStorage.setItem("fitlog_cart", JSON.stringify(cart));
  updateCartBadge();
}

function updateCartBadge() {
  const cart = getCart();
  const totalQty = cart.reduce(function (sum, item) {
    return sum + item.qty;
  }, 0);
  cartCount.textContent = totalQty;
}

// 장바구니 화면 그리기
function renderCart() {
  const cart = getCart();
  const isLoggedIn = sessionStorage.getItem("loginEmail") !== null;

  if (cart.length === 0) {
    cartClearBtn.style.display = "none";
    cartContent.innerHTML = `
      <div class="cart-empty">
        <p>장바구니에 담은 상품이 없습니다.</p>
        ${
          isLoggedIn
            ? '<button type="button" class="cart-empty-btn" id="cartGoShopBtn">상품 보러가기</button>'
            : '<button type="button" class="cart-empty-btn" id="cartGoLoginBtn">로그인하러 가기</button>'
        }
      </div>
    `;

    const goLoginBtn = document.getElementById("cartGoLoginBtn");
    if (goLoginBtn) {
      goLoginBtn.addEventListener("click", function () {
        cartOverlay.classList.remove("show");
        loginOverlay.classList.add("show");
        loginEmail.focus();
      });
    }

    const goShopBtn = document.getElementById("cartGoShopBtn");
    if (goShopBtn) {
      goShopBtn.addEventListener("click", function () {
        cartOverlay.classList.remove("show");
        document.getElementById("best").scrollIntoView({ behavior: "smooth" });
      });
    }
    return;
  }

  cartClearBtn.style.display = "inline-block";
  let totalPrice = 0;
  let itemsHtml = '<div class="cart-list">';

  cart.forEach(function (item) {
    const itemTotal = item.price * item.qty;
    totalPrice += itemTotal;
    itemsHtml += `
      <div class="cart-item">
        <div class="cart-item-left">
          <img src="${item.img}" alt="${item.name}">
          <div class="cart-item-info">
            <small>${item.category}</small>
            <h4>${item.name}</h4>
            <strong>${itemTotal.toLocaleString()}원</strong>
          </div>
        </div>
        <div class="cart-item-right">
          <div class="qty-control">
            <button type="button" class="qty-minus" data-id="${item.id}">-</button>
            <span>${item.qty}</span>
            <button type="button" class="qty-plus" data-id="${item.id}">+</button>
          </div>
          <button type="button" class="cart-remove-btn" data-id="${item.id}" aria-label="삭제">×</button>
        </div>
      </div>
    `;
  });

  itemsHtml += "</div>";
  itemsHtml += `
    <div class="cart-summary">
      <div class="summary-row">
        <span>총 상품금액</span>
        <span>${totalPrice.toLocaleString()}원</span>
      </div>
      <div class="summary-row">
        <span>배송비</span>
        <span>0원 (전 상품 무료배송)</span>
      </div>
      <div class="summary-row total">
        <span>총 결제예정금액</span>
        <span>${totalPrice.toLocaleString()}원</span>
      </div>
      <button type="button" class="cart-order-btn" id="cartOrderBtn">주문하기</button>
    </div>
  `;

  cartContent.innerHTML = itemsHtml;

  // 수량 감소
  document.querySelectorAll(".qty-minus").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const id = btn.dataset.id;
      const currentCart = getCart();
      const target = currentCart.find(function (i) { return i.id === id; });
      if (target) {
        if (target.qty > 1) {
          target.qty -= 1;
        } else {
          const idx = currentCart.indexOf(target);
          currentCart.splice(idx, 1);
        }
        saveCart(currentCart);
        renderCart();
      }
    });
  });

  // 수량 증가
  document.querySelectorAll(".qty-plus").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const id = btn.dataset.id;
      const currentCart = getCart();
      const target = currentCart.find(function (i) { return i.id === id; });
      if (target) {
        target.qty += 1;
        saveCart(currentCart);
        renderCart();
      }
    });
  });

  // 개별 삭제
  document.querySelectorAll(".cart-remove-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const id = btn.dataset.id;
      const updated = getCart().filter(function (i) { return i.id !== id; });
      saveCart(updated);
      renderCart();
      showMessage("상품을 장바구니에서 삭제했습니다.");
    });
  });

  // 주문하기 버튼
  document.getElementById("cartOrderBtn").addEventListener("click", function () {
    const loggedEmail = sessionStorage.getItem("loginEmail");
    if (!loggedEmail) {
      cartOverlay.classList.remove("show");
      loginOverlay.classList.add("show");
      loginEmail.focus();
      showMessage("주문하려면 먼저 로그인해 주세요.");
      return;
    }

    saveCart([]);
    renderCart();
    cartOverlay.classList.remove("show");
    showMessage("주문이 완료되었습니다! 감사합니다.");
  });
}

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

// 상품 카드의 "+ 장바구니 담기" 버튼 클릭 이벤트
document.querySelectorAll(".add-cart-btn").forEach(function (btn) {
  btn.addEventListener("click", function () {
    const card = btn.closest(".product-card");
    const id = card.dataset.id;
    const name = card.dataset.name;
    const price = Number(card.dataset.price);
    const category = card.dataset.category;
    const img = card.dataset.img;

    const cart = getCart();
    const existing = cart.find(function (item) {
      return item.id === id;
    });

    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({
        id: id,
        name: name,
        price: price,
        category: category,
        img: img,
        qty: 1
      });
    }

    saveCart(cart);
    showMessage("'" + name + "' 상품을 장바구니에 담았습니다.");
  });
});

// 초기 로드 시 장바구니 숫자 업데이트
updateCartBadge();

// 상품 카드의 하트 버튼을 누르면 색상이 바뀝니다.
const heartButtons = document.querySelectorAll(".heart-button");

heartButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    button.classList.toggle("liked");

    if (button.classList.contains("liked")) {
      button.textContent = "♥";
      showMessage("관심 상품에 추가했습니다.");
    } else {
      button.textContent = "♡";
      showMessage("관심 상품에서 삭제했습니다.");
    }
  });
});

// 네비게이션 메뉴 클릭 시 active 표시 변경
const navLinks = document.querySelectorAll(".main-nav a");
navLinks.forEach(function (link) {
  link.addEventListener("click", function () {
    navLinks.forEach(function (item) {
      item.classList.remove("active");
    });
    link.classList.add("active");
  });
});

// ============================================================
// [추가] 상품 목록 / 전체 상품 보기 / 관심상품 / 결제수단 선택
// ============================================================

// ---------- 1. 상품 데이터 (p1~p4는 HTML에 있는 기존 상품) ----------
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

// 금액을 "39,200원" 모양으로 바꿔 주는 함수
function formatWon(number) {
  return number.toLocaleString() + "원";
}

// 상품 번호(id)로 장바구니에 담는 함수
function addToCartById(id) {
  const product = PRODUCTS.find(function (item) {
    return item.id === id;
  });

  if (!product) {
    return;
  }

  const cart = getCart();
  const existing = cart.find(function (item) {
    return item.id === id;
  });

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      category: product.category,
      img: product.img,
      qty: 1
    });
  }

  saveCart(cart);
  showMessage("'" + product.name + "' 상품을 장바구니에 담았습니다.");
}

// ---------- 2. 전체 상품 보기 ----------
const productGrid = document.getElementById("productGrid");
const moreLink = document.querySelector(".best-section .more-link");

// p5 이후 상품을 만들어서 상품 목록에 붙입니다. (처음에는 CSS로 숨겨져 있어요)
PRODUCTS.slice(4).forEach(function (product) {
  const card = document.createElement("article");
  card.className = "product-card extra-product";
  card.dataset.id = product.id;
  card.dataset.name = product.name;
  card.dataset.price = product.price;
  card.dataset.category = product.category;
  card.dataset.img = product.img;

  const priceHtml = product.original
    ? "<strong>" + formatWon(product.price) + "</strong><del>" + formatWon(product.original) + "</del>"
    : "<strong>" + formatWon(product.price) + "</strong>";

  card.innerHTML =
    '<div class="product-image">' +
      '<img src="' + product.img + '" alt="' + product.name + '" onerror="this.onerror=null;this.src=\'' + FALLBACK_IMG + '\'">' +
      '<span class="sale-label">' + product.label + "</span>" +
      '<button class="heart-button" aria-label="찜하기">♡</button>' +
    "</div>" +
    '<p class="product-category">' + product.category + "</p>" +
    "<h3>" + product.name + "</h3>" +
    '<div class="price">' + priceHtml + "</div>" +
    '<p class="fit-info">리뷰 ' + product.reviews + '개 <span>·</span> 구매자 핏 정보</p>' +
    '<button type="button" class="add-cart-btn">+ 장바구니 담기</button>';

  productGrid.appendChild(card);
});

// 추가된 상품의 "장바구니 담기" 버튼 (기존 4개 상품은 원래 코드가 처리해요)
productGrid.addEventListener("click", function (event) {
  const button = event.target.closest(".extra-product .add-cart-btn");

  if (!button) {
    return;
  }

  addToCartById(button.closest(".product-card").dataset.id);
});

// 상품 더 보이기 / 접기
function setShowAll(show) {
  productGrid.classList.toggle("show-all", show);
  moreLink.textContent = show ? "상품 접기 ↑" : "전체 상품 보기 ↗";
}

moreLink.addEventListener("click", function (event) {
  event.preventDefault();

  const willShow = !productGrid.classList.contains("show-all");
  setShowAll(willShow);

  if (willShow) {
    showMessage("전체 상품 " + PRODUCTS.length + "개를 보여드립니다.");
    document.querySelector(".extra-product").scrollIntoView({ behavior: "smooth", block: "center" });
  } else {
    document.getElementById("best").scrollIntoView({ behavior: "smooth" });
  }
});

// 검색한 상품이 숨겨진 상품이면 자동으로 펼쳐서 보여줍니다.
document.getElementById("searchSubmit").addEventListener("click", function () {
  const keyword = searchInput.value.trim();

  if (keyword === "" || productGrid.classList.contains("show-all")) {
    return;
  }

  const visibleMatch = Array.from(productGrid.querySelectorAll(".product-card:not(.extra-product)")).some(function (card) {
    return card.dataset.name.includes(keyword);
  });

  const hiddenCard = Array.from(productGrid.querySelectorAll(".extra-product")).find(function (card) {
    return card.dataset.name.includes(keyword);
  });

  if (!visibleMatch && hiddenCard) {
    setShowAll(true);
    setTimeout(function () {
      hiddenCard.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 150);
  }
});

// ---------- 3. 관심상품 ----------
const wishButton = document.getElementById("wishButton");
const wishCount = document.getElementById("wishCount");
const wishOverlay = document.getElementById("wishOverlay");
const wishClose = document.getElementById("wishClose");
const wishContent = document.getElementById("wishContent");
const wishClearBtn = document.getElementById("wishClearBtn");

// 관심상품 번호 목록을 가져옵니다. (없으면 빈 배열)
function getWish() {
  const saved = localStorage.getItem("fitlog_wish");
  return saved ? JSON.parse(saved) : [];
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

// 하트 버튼 클릭 처리
// ※ 기존 하트 코드보다 먼저 실행되도록 capture(true)를 썼어요. 기존 하트 코드는 그대로 둬도 돼요.
document.addEventListener("click", function (event) {
  const heart = event.target.closest(".heart-button");

  if (!heart) {
    return;
  }

  event.stopPropagation();

  const card = heart.closest(".product-card");

  if (!card) {
    return;
  }

  const id = card.dataset.id;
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
}, true);

// 관심상품 화면 그리기
function renderWish() {
  const wish = getWish();

  if (wish.length === 0) {
    wishClearBtn.style.display = "none";
    wishContent.innerHTML =
      '<div class="cart-empty">' +
        "<p>관심 상품이 없습니다.<br>마음에 드는 상품의 ♡를 눌러 보세요.</p>" +
        '<button type="button" class="cart-empty-btn" id="wishGoShopBtn">상품 보러가기</button>' +
      "</div>";
    return;
  }

  wishClearBtn.style.display = "inline-block";

  let html = '<div class="cart-list">';

  wish.forEach(function (id) {
    const product = PRODUCTS.find(function (item) {
      return item.id === id;
    });

    if (!product) {
      return;
    }

    html +=
      '<div class="cart-item">' +
        '<div class="cart-item-left">' +
          '<img src="' + product.img + '" alt="' + product.name + '" onerror="this.onerror=null;this.src=\'' + FALLBACK_IMG + '\'">' +
          '<div class="cart-item-info">' +
            "<small>" + product.category + "</small>" +
            "<h4>" + product.name + "</h4>" +
            "<strong>" + formatWon(product.price) + "</strong>" +
          "</div>" +
        "</div>" +
        '<div class="cart-item-right">' +
          '<button type="button" class="wish-add-btn" data-id="' + product.id + '">장바구니 담기</button>' +
          '<button type="button" class="wish-remove-btn" data-id="' + product.id + '" aria-label="삭제">×</button>' +
        "</div>" +
      "</div>";
  });

  html += "</div>";
  wishContent.innerHTML = html;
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
    document.getElementById("best").scrollIntoView({ behavior: "smooth" });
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

// ---------- 4. 결제수단 선택 (주문하기) ----------
const checkoutOverlay = document.getElementById("checkoutOverlay");
const checkoutClose = document.getElementById("checkoutClose");
const checkoutContent = document.getElementById("checkoutContent");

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

// 결제창 그리기
function renderCheckout() {
  const cart = getCart();
  let totalPrice = 0;
  let totalQty = 0;
  let itemsHtml = "";

  cart.forEach(function (item) {
    totalPrice += item.price * item.qty;
    totalQty += item.qty;
    itemsHtml +=
      "<li><span>" + item.name + " × " + item.qty + "</span><strong>" + formatWon(item.price * item.qty) + "</strong></li>";
  });

  let methodsHtml = "";

  PAY_METHODS.forEach(function (method) {
    methodsHtml +=
      '<button type="button" class="pay-option" data-method="' + method.id + '">' +
        '<span class="pay-badge">' + method.badge + "</span>" +
        "<span><span class=\"pay-name\">" + method.name + '</span><span class="pay-desc">' + method.desc + "</span></span>" +
      "</button>";
  });

  checkoutContent.innerHTML =
    '<p class="eyebrow">CHECKOUT</p>' +
    "<h2>결제하기<span>.</span></h2>" +
    '<div class="co-block">' +
      '<h3 class="co-title">주문 상품<small>' + totalQty + "개</small></h3>" +
      '<ul class="co-items">' + itemsHtml + "</ul>" +
    "</div>" +
    '<div class="co-block">' +
      '<h3 class="co-title">결제 수단</h3>' +
      '<div class="pay-grid">' + methodsHtml + "</div>" +
      '<div class="pay-sub" id="paySub"></div>' +
    "</div>" +
    '<div class="co-block co-total">' +
      '<div class="summary-row"><span>총 상품금액</span><span>' + formatWon(totalPrice) + "</span></div>" +
      '<div class="summary-row"><span>배송비</span><span>0원 (전 상품 무료배송)</span></div>' +
      '<div class="summary-row total"><span>최종 결제금액</span><span>' + formatWon(totalPrice) + "</span></div>" +
    "</div>" +
    '<button type="button" class="cart-order-btn" id="payNowBtn">' + formatWon(totalPrice) + " 결제하기</button>" +
    '<p class="login-demo-note">※ 과제용 화면이며 실제 결제는 이루어지지 않습니다.</p>';
}

// 장바구니의 "주문하기"를 누르면 결제창을 엽니다.
// ※ 기존 주문하기 코드보다 먼저 실행되도록 capture(true)를 썼어요. 기존 주문하기 코드는 그대로 둬도 돼요.
document.addEventListener("click", function (event) {
  if (!event.target.closest("#cartOrderBtn")) {
    return;
  }

  event.stopPropagation();

  // 로그인하지 않았으면 로그인 창으로 보냅니다.
  if (sessionStorage.getItem("loginEmail") === null) {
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
}, true);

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
    const paySub = document.getElementById("paySub");

    if (method.sub) {
      let optionsHtml = '<option value="">' + method.subLabel + " 선택</option>";
      method.sub.forEach(function (name) {
        optionsHtml += '<option value="' + name + '">' + name + "</option>";
      });
      paySub.innerHTML = '<select class="pay-select" id="paySelect">' + optionsHtml + "</select>";
    } else {
      paySub.innerHTML = "";
    }
  }

  if (event.target.closest("#payNowBtn")) {
    startPayment();
  }

  if (event.target.closest("#coDoneBtn")) {
    checkoutOverlay.classList.remove("show");
    document.getElementById("home").scrollIntoView({ behavior: "smooth" });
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

  if (method.sub && payState.sub === "") {
    showMessage(method.subLabel + " 선택이 필요합니다.");
    return;
  }

  const payNowBtn = document.getElementById("payNowBtn");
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
  const cart = getCart();
  let totalPrice = 0;

  cart.forEach(function (item) {
    totalPrice += item.price * item.qty;
  });

  const now = new Date();
  const dateText = now.getFullYear() + String(now.getMonth() + 1).padStart(2, "0") + String(now.getDate()).padStart(2, "0");
  const orderNumber = "FL" + dateText + String(Math.floor(Math.random() * 90000) + 10000);
  const methodText = payState.sub ? method.name + " (" + payState.sub + ")" : method.name;

  saveCart([]);
  payState.processing = false;

  checkoutContent.innerHTML =
    '<div class="co-done">' +
      '<div class="co-check">✓</div>' +
      '<p class="eyebrow">ORDER COMPLETE</p>' +
      "<h2>주문 완료<span>.</span></h2>" +
      '<p class="co-done-desc">주문해 주셔서 감사합니다. 결제가 정상적으로 완료되었습니다.</p>' +
      '<div class="co-info">' +
        "<div><span>주문번호</span><strong>" + orderNumber + "</strong></div>" +
        "<div><span>결제수단</span><strong>" + methodText + "</strong></div>" +
        "<div><span>결제금액</span><strong>" + formatWon(totalPrice) + "</strong></div>" +
      "</div>" +
      '<button type="button" class="cart-order-btn" id="coDoneBtn">쇼핑 계속하기</button>' +
      '<p class="login-demo-note">※ 과제용 화면이며 실제 결제·주문은 이루어지지 않았습니다.</p>' +
    "</div>";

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

// ---------- 5. 처음 열릴 때 ----------
updateWishBadge();
syncHearts();
