
/*
========================================================
SKELETON LOADING
--------------------------------------------------------
Creates placeholder cards while products are loading
from the API
========================================================
*/

const loader = document.getElementById("loader");

for(let i=0;i<8;i++){
loader.innerHTML += '<div class="skeleton"></div>';
}

/*Dark mode preference*/
if(localStorage.getItem("theme") === "dark"){
document.body.classList.add("dark-mode");
}


/*
========================================================
GLOBAL PRODUCT STORAGE
--------------------------------------------------------
All products fetched from API will be stored here
========================================================
*/

let products = [];


/*
========================================================
FETCH PRODUCTS FROM API
--------------------------------------------------------
1. Call FakeStore API
2. Store data in "products"
3. Hide loader
4. Display products
========================================================
*/

fetch("https://fakestoreapi.com/products")
.then(res => res.json())
.then(data => {

products = data;

loader.style.display = "none";

displayProducts(products);

});



/*
========================================================
DISPLAY PRODUCTS
--------------------------------------------------------
Creates product cards dynamically and inserts them
into the product grid
========================================================
*/

function displayProducts(productsList){

const container = document.getElementById("productContainer");

container.innerHTML = "";

productsList.forEach((product,index) => {

let card = document.createElement("div");
card.className = "product";

card.innerHTML = `

<div class="product-card">

<div class="discount-badge">
🔥 ${Math.floor(Math.random()*40)+10}% OFF
</div>

<img src="${product.image}" 
class="product-img"
onclick="viewProduct(${index})">

<div class="product-hover">

<button 
class="wishlist-btn"
onclick="event.stopPropagation();toggleWishlist(this,${index})">
🤍
</button>

<button onclick="event.stopPropagation();openQuickView(${index})">👁</button>

<button onclick="event.stopPropagation();addToCart(${index})">🛒</button>

</div>

<h3>${product.title.substring(0,40)}</h3>

<p>₹${(product.price*83).toFixed(0)}</p>

</div>

`;

container.appendChild(card);

});

}



/*
========================================================
QUICK VIEW MODAL
--------------------------------------------------------
Shows product information in a popup without opening
the product page
========================================================
*/

function openQuickView(index){

const product = products[index];

document.getElementById("quickImg").src = product.image;

document.getElementById("quickTitle").innerText = product.title;

document.getElementById("quickPrice").innerText =
"₹" + (product.price * 83).toFixed(0);

document.getElementById("quickRating").innerText =
"⭐ " + product.rating.rate + " (" + product.rating.count + " reviews)";

document.getElementById("quickCartBtn").onclick = function(){
addToCart(index);
};

document.getElementById("quickViewModal").style.display = "flex";

}

function closeQuickView(){
document.getElementById("quickViewModal").style.display = "none";
}



/*
========================================================
TOAST NOTIFICATION
--------------------------------------------------------
Displays a small message at the bottom of the screen
Example:
✔ Product added to cart
❤️ Added to wishlist
========================================================
*/

function showToast(message){

const toast = document.getElementById("toast");
const msg = document.getElementById("toastMsg");

msg.innerText = message;

toast.classList.add("show");

setTimeout(()=>{
toast.classList.remove("show");
},2000);

}



/*
========================================================
ADD PRODUCT TO CART
--------------------------------------------------------
1. Read cart from localStorage
2. Add selected product
3. Save updated cart
4. Update cart counter
5. Trigger flying animation
========================================================
*/

function addToCart(index){

let cart = JSON.parse(localStorage.getItem("cart")) || [];

cart.push(products[index]);

localStorage.setItem("cart", JSON.stringify(cart));

updateCartCount();



/*
--------------------------------------------------------
FLYING PRODUCT ANIMATION
Product image flies into cart icon
--------------------------------------------------------
*/

const productImages = document.querySelectorAll(".product-img");
const cartIcon = document.getElementById("cartIcon");

const img = productImages[index].cloneNode(true);

const rect = productImages[index].getBoundingClientRect();

img.style.position = "fixed";
img.style.left = rect.left + "px";
img.style.top = rect.top + "px";
img.style.width = "80px";
img.style.transition = "all 0.8s ease";
img.style.zIndex = "1000";

document.body.appendChild(img);

const cartRect = cartIcon.getBoundingClientRect();

setTimeout(()=>{

img.style.left = cartRect.left + "px";
img.style.top = cartRect.top + "px";
img.style.width = "20px";
img.style.opacity = "0.5";

},10);

setTimeout(()=>{
img.remove();
},800);

showToast("✔ Product added to cart");

}



/*
========================================================
CATEGORY FILTER
--------------------------------------------------------
Filters products based on category
========================================================
*/

function filterCategory(category){

if(category === "all"){
displayProducts(products);
return;
}

let filtered = products.filter(p => p.category === category);

displayProducts(filtered);

}



/*
========================================================
WISHLIST TOGGLE
--------------------------------------------------------
Adds or removes product from wishlist
and changes heart icon
========================================================
*/

function toggleWishlist(button,index){

let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];

const product = products[index];

const existing = wishlist.find(p => p.id === product.id);

if(existing){

wishlist = wishlist.filter(p => p.id !== product.id);

button.innerText = "🤍";

showToast("Removed from wishlist");

}
else{

wishlist.push(product);

button.innerText = "❤️";

showToast("Added to wishlist");

}

localStorage.setItem("wishlist", JSON.stringify(wishlist));

updateWishlistCount();

}



/*
========================================================
VIEW PRODUCT PAGE
--------------------------------------------------------
Stores selected product in localStorage
and opens product.html
========================================================
*/

function viewProduct(index){

const product = products[index];

localStorage.setItem("selectedProduct",JSON.stringify(product));

let recent = JSON.parse(localStorage.getItem("recentProducts")) || [];

recent = recent.filter(p => p.id !== product.id);

recent.unshift(product);

recent = recent.slice(0,4);

localStorage.setItem("recentProducts",JSON.stringify(recent));

window.location.href = "product.html";

}



/*
========================================================
UPDATE CART COUNTER
========================================================
*/

function updateCartCount(){

let cart = JSON.parse(localStorage.getItem("cart")) || [];

document.getElementById("cartCount").innerText = cart.length;

}



/*
========================================================
UPDATE WISHLIST COUNTER
========================================================
*/

function updateWishlistCount(){

let wishlist = JSON.parse(localStorage.getItem("wishlist")) || [];

document.getElementById("wishlistCount").innerText = wishlist.length;

}

updateCartCount();
updateWishlistCount();



/*
========================================================
SEARCH SYSTEM
--------------------------------------------------------
Filters products based on search input
========================================================
*/

const suggestionsBox = document.getElementById("suggestions");

document.getElementById("search").addEventListener("input", function(){

let value = this.value.toLowerCase();

suggestionsBox.innerHTML = "";

if(value.length === 0){
suggestionsBox.style.display = "none";
return;
}

let matches = products.filter(p =>
p.title.toLowerCase().includes(value)
).slice(0,5);

matches.forEach(product => {

let div = document.createElement("div");

div.innerText = product.title;

div.onclick = function(){

document.getElementById("search").value = product.title;

displayProducts([product]);

suggestionsBox.style.display = "none";

};

suggestionsBox.appendChild(div);

});

suggestionsBox.style.display = "block";

});



/*
========================================
DARK MODE TOGGLE (INDEX PAGE)
----------------------------------------
1. Toggle dark mode
2. Save theme preference
========================================
*/

const toggle = document.getElementById("darkToggle");

if(toggle){

toggle.addEventListener("click", function(){

document.body.classList.toggle("dark-mode");

if(document.body.classList.contains("dark-mode")){
localStorage.setItem("theme","dark");
}else{
localStorage.setItem("theme","light");
}

});

}

/*
========================================
APPLY SAVED THEME ON PAGE LOAD
========================================
*/

if(localStorage.getItem("theme") === "dark"){
document.body.classList.add("dark-mode");
}



/*
========================================
OPEN CART DRAWER
========================================
*/

function openCartDrawer(){

const drawer = document.getElementById("cartDrawer");

drawer.classList.add("open");

loadDrawerItems();

}


/*
========================================
LOAD CART ITEMS INTO DRAWER
========================================
*/

function loadDrawerItems(){

let cart = JSON.parse(localStorage.getItem("cart")) || [];

const container = document.getElementById("drawerItems");

const totalBox = document.getElementById("drawerTotal");

container.innerHTML = "";

let total = 0;

cart.forEach(item => {

let price = item.price * 83;

total += price;

container.innerHTML += `

<div class="drawer-item">

<img src="${item.image}">

<div>
<p>${item.title.substring(0,20)}</p>
<p>₹${price.toFixed(0)}</p>
</div>

</div>

`;

});

totalBox.innerText = "Total: ₹" + total.toFixed(0);

}


/*
========================================
GO TO FULL CART PAGE
========================================
*/

function goToCart(){

window.location.href="cart.html";

}

document.addEventListener("click", function(e){

const drawer = document.getElementById("cartDrawer");
const cartIcon = document.getElementById("cartIcon");

if(!drawer.contains(e.target) && !cartIcon.contains(e.target)){
drawer.classList.remove("open");
}

});

/*sort products by price*/
document.getElementById("sortSelect").addEventListener("change",function(){

let value = this.value;

let sorted = [...products];

if(value === "low"){
sorted.sort((a,b)=>a.price - b.price);
}

else if(value === "high"){
sorted.sort((a,b)=>b.price - a.price);
}

else if(value === "rating"){
sorted.sort((a,b)=>b.rating.rate - a.rating.rate);
}

displayProducts(sorted);

});

/*
========================================================
RECENTLY VIEWED PRODUCTS*/
let recent = JSON.parse(localStorage.getItem("recentProducts")) || [];

const recentContainer = document.getElementById("recentProducts");

recent.forEach(item => {

recentContainer.innerHTML += `

<div class="product"
onclick="localStorage.setItem('selectedProduct',JSON.stringify(item));
window.location.href='product.html'">

<img src="${item.image}">

<h4>${item.title.substring(0,25)}</h4>

<p>₹${(item.price*83).toFixed(0)}</p>

</div>

`;

});