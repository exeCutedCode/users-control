
// ==========================================
// CONFIGURATION
// ==========================================

const SUPABASE_URL = "https://eanwivmserkkppsuprxo.supabase.co";

let db = null;


// ==========================================
// LOGIN PAGE
// ==========================================

const loginForm = document.getElementById("loginForm");

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./service-worker.js")
            .then(() => console.log("Service Worker registered"))
            .catch(error => console.error("SW error:", error));
    });
}

if (loginForm) {

    loginForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const key = document
            .getElementById("supabaseKey")
            .value.trim();
        
        console.log("Довжина ключа:", key.length);
        console.log("Ключ ASCII:", /^[\x00-\x7F]+$/.test(key));

        if (!key) return;

        // Create Supabase client
        db = supabase.createClient(
            SUPABASE_URL,
            key
        );

        // Save key for navigation between pages
        sessionStorage.setItem("supabaseKey", key);

        // Open dashboard
        window.location.href = "index.html";

    });

}


// ==========================================
// DASHBOARD INITIALIZATION
// ==========================================

const devicesList = document.getElementById("devicesList");

if (devicesList) {

    const savedKey = sessionStorage.getItem("supabaseKey");

    if (!savedKey) {

        window.location.href = "login.html";

    } else {

        db = supabase.createClient(
            SUPABASE_URL,
            savedKey
        );

        loadDevices();

    }

}


// ==========================================
// LOAD DEVICES
// ==========================================

/*async function loadDevices() {

    if (!db) return;

    const message = document.getElementById("message");
    const count = document.getElementById("deviceCount");

    message.textContent = "Завантаження...";
    devicesList.replaceChildren();

    try {

        const { data, error } = await db
            .from("devices")
            .select("id, device, android_version, created_at, status")
            .order("created_at", {
                ascending: false
            });

        if (error) throw error;

        renderDevices(data);

        count.textContent = data.length + " пристроїв";

        message.textContent = "Дані успішно завантажено.";

    } catch (error) {

        console.error(error);

        message.textContent =
            "Помилка: " + error.message;

    }

}*/

async function loadDevices() {
    console.log("Починаємо завантаження пристроїв...");

    const { data, error } = await db
        .from("devices")
        .select("*");

    if (error) {
        console.error("Помилка Supabase:", error);
        alert("Помилка завантаження: " + error.message);
        return;
    }

    console.log("Отримані дані:", data);
    console.log("Кількість записів:", data.length);

    renderDevices(data);
}


// ==========================================
// RENDER DEVICES
// ==========================================

function renderDevices(devices) {

    devicesList.replaceChildren();

    const statusNames = {
        pending: "Очікує",
        approved: "Дозволено",
        rejected: "Заборонено"
    };

    devices.forEach(device => {

        const row = document.createElement("tr");

        // ID
        const idCell = document.createElement("td");
        idCell.textContent = device.id ?? "Невідомо";

        // DEVICE
        const deviceCell = document.createElement("td");
        deviceCell.textContent = device.device ?? "Невідомо";

        // ANDROID
        const androidCell = document.createElement("td");
        androidCell.textContent =
            device.android_version ?? "Невідомо";

        // DATE
        const dateCell = document.createElement("td");

        dateCell.textContent = device.created_at
            ? new Date(device.created_at).toLocaleString("uk-UA")
            : "Невідомо";

        // STATUS
        const statusCell = document.createElement("td");

        const status = device.status ?? "pending";

        const statusElement = document.createElement("span");

        statusElement.className = "status " + status;

        statusElement.textContent =
            statusNames[status] ?? status;

        statusCell.appendChild(statusElement);

        // ACTIONS
        const actionsCell = document.createElement("td");

        if (status !== "approved") {

            const allowButton = document.createElement("button");

            allowButton.className = "allow-button";
            allowButton.textContent = "Дозволити";

            allowButton.onclick = () =>
                updateStatus(device.id, "approved");

            actionsCell.appendChild(allowButton);

        }

        if (status !== "rejected") {

            const denyButton = document.createElement("button");

            denyButton.className = "deny-button";
            denyButton.textContent = "Заборонити";

            denyButton.onclick = () =>
                updateStatus(device.id, "rejected");

            actionsCell.appendChild(denyButton);

        }

        row.append(
            idCell,
            deviceCell,
            androidCell,
            dateCell,
            statusCell,
            actionsCell
        );

        devicesList.appendChild(row);

    });

}


// ==========================================
// UPDATE STATUS
// ==========================================

async function updateStatus(id, newStatus) {

    if (!db) return;

    if (!["approved", "rejected"].includes(newStatus)) {
        return;
    }

    const action = newStatus === "approved"
        ? "дозволити"
        : "заборонити";

    if (!confirm(`Ви дійсно хочете ${action} доступ?`)) {
        return;
    }

    const message = document.getElementById("message");

    message.textContent = "Оновлення статусу...";

    try {

        const { error } = await db
            .from("devices")
            .update({
                status: newStatus
            })
            .eq("id", id);

        if (error) throw error;

        await loadDevices();

    } catch (error) {

        console.error(error);

        message.textContent =
            "Помилка: " + error.message;

    }

}


// ==========================================
// REFRESH BUTTON
// ==========================================

const refreshButton = document.getElementById("refreshButton");

if (refreshButton) {

    refreshButton.addEventListener("click", loadDevices);

}


// ==========================================
// LOGOUT
// ==========================================

const logoutButton = document.getElementById("logoutButton");

if (logoutButton) {

    logoutButton.addEventListener("click", function() {

        sessionStorage.removeItem("supabaseKey");

        db = null;

        window.location.href = "login.html";

    });

}
