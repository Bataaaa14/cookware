const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbySghu3mTEHmAadK4Of1_X1Xd3qXE0je3X2QiQdf1IHpUYd5hDdQJ5e7jPFdiQO3DD-FA/exec";

const form = document.getElementById("inventoryForm");
const table = document.getElementById("inventoryTable");

const itemID = document.getElementById("itemID");
const nameInput = document.getElementById("name");
const categoryInput = document.getElementById("category");
const materialInput = document.getElementById("material");
const quantityInput = document.getElementById("quantity");
const priceInput = document.getElementById("price");

const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelEdit");

const formTitle = document.getElementById("formTitle");

const totalProducts = document.getElementById("totalProducts");
const totalStock = document.getElementById("totalStock");
const inventoryValue = document.getElementById("inventoryValue");

const search = document.getElementById("search");

let inventory = [];

// ==============================
// Load Inventory
// ==============================

window.onload = () => {
    loadInventory();
};

// ==============================
// Load Data
// ==============================

function loadInventory() {

    fetch(WEB_APP_URL, {
        method: "POST",
        body: JSON.stringify({
            action: "get"
        })
    })
        .then(res => res.json())
        .then(data => {

            inventory = data.items || [];

            displayInventory(inventory);
            updateDashboard(inventory);

        })
        .catch(err => {

            console.error(err);
            alert("Unable to load inventory.");

        });

}

// ==============================
// Display Inventory
// ==============================

function displayInventory(items) {

    table.innerHTML = "";

    items.forEach(item => {

        table.innerHTML += `

        <tr>

            <td>${item.id}</td>

            <td>${item.name}</td>

            <td>${item.category}</td>

            <td>${item.material}</td>

            <td>${item.quantity}</td>

            <td>₱${Number(item.price).toLocaleString()}</td>

            <td>

                <button
                    class="btn btn-warning btn-sm me-2"
                    onclick="editItem('${item.id}')">

                    Edit

                </button>

                <button
                    class="btn btn-danger btn-sm"
                    onclick="deleteItem('${item.id}')">

                    Delete

                </button>

            </td>

        </tr>

        `;

    });

}

// ==============================
// Dashboard
// ==============================

function updateDashboard(items) {

    totalProducts.textContent = items.length;

    let stock = 0;
    let value = 0;

    items.forEach(item => {

        stock += Number(item.quantity);

        value += Number(item.quantity) * Number(item.price);

    });

    totalStock.textContent = stock;

    inventoryValue.textContent =
        "₱" + value.toLocaleString();

}

// ==============================
// Add / Update
// ==============================

form.addEventListener("submit", function (e) {

    e.preventDefault();

    if (
        nameInput.value.trim() === "" ||
        categoryInput.value === "" ||
        materialInput.value === "" ||
        quantityInput.value <= 0 ||
        priceInput.value <= 0
    ) {

        alert("Please complete all fields.");
        return;

    }

    const action = itemID.value === ""
        ? "add"
        : "update";

    fetch(WEB_APP_URL, {

        method: "POST",

        body: JSON.stringify({

            action: action,

            id: itemID.value,

            name: nameInput.value,

            category: categoryInput.value,

            material: materialInput.value,

            quantity: quantityInput.value,

            price: priceInput.value

        })

    })

        .then(res => res.json())

        .then(data => {

            alert(data.message);

            resetForm();

            loadInventory();

        })

        .catch(err => {

            console.error(err);

        });

});

// ==============================
// Edit
// ==============================

function editItem(id) {

    const item = inventory.find(i => i.id === id);

    if (!item) return;

    itemID.value = item.id;
    nameInput.value = item.name;
    categoryInput.value = item.category;
    materialInput.value = item.material;
    quantityInput.value = item.quantity;
    priceInput.value = item.price;

    submitBtn.textContent = "Update Item";

    formTitle.textContent = "Edit Cookware";

    cancelBtn.style.display = "inline-block";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}

// ==============================
// Cancel Edit
// ==============================

cancelBtn.addEventListener("click", function () {

    resetForm();

});

// ==============================
// Reset Form
// ==============================

function resetForm() {

    form.reset();

    itemID.value = "";

    submitBtn.textContent = "Add Item";

    formTitle.textContent = "Add Cookware";

    cancelBtn.style.display = "none";

}

// ==============================
// Delete
// ==============================

function deleteItem(id) {

    if (!confirm("Delete this cookware item?")) return;

    fetch(WEB_APP_URL, {

        method: "POST",

        body: JSON.stringify({

            action: "delete",

            id: id

        })

    })

        .then(res => res.json())

        .then(data => {

            alert(data.message);

            loadInventory();

        })

        .catch(err => {

            console.error(err);

        });

}

// ==============================
// Search
// ==============================

search.addEventListener("keyup", function () {

    const keyword = this.value.toLowerCase();

    const filtered = inventory.filter(item =>

        item.name.toLowerCase().includes(keyword) ||

        item.category.toLowerCase().includes(keyword) ||

        item.material.toLowerCase().includes(keyword) ||

        item.id.toLowerCase().includes(keyword)

    );

    displayInventory(filtered);

});