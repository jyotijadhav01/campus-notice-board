// PHP REST API endpoint. Keep this folder inside your web server directory.
const API_URL = "api/notices.php";
const noticeForm = document.getElementById("noticeForm");
const titleInput = document.getElementById("title");
const messageInput = document.getElementById("message");
const noticeList = document.getElementById("noticeList");
const statusMessage = document.getElementById("statusMessage");
const saveButton = document.getElementById("saveButton");
const cancelButton = document.getElementById("cancelButton");
const refreshButton = document.getElementById("refreshButton");
let editingId = null;
function showMessage(message, isError = false) {
statusMessage.textContent = message;
statusMessage.classList.toggle("error", isError);
}
async function apiRequest(url, options = {}) {
const response = await fetch(url, {
headers: { "Content-Type": "application/json" },
...options
});
const data = await response.json();
if (!response.ok) {
throw new Error(data.error || "Something went wrong.");
}
return data;
}
async function loadNotices() {
noticeList.innerHTML = '<p class="empty-message">Loading notices...</p>';
try {
const notices = await apiRequest(API_URL);
renderNotices(notices);
} catch (error) {
noticeList.innerHTML = '<p class="empty-message">Could not load notices. Check the PHP server and database.</p>';
showMessage(error.message, true);
}
}
function renderNotices(notices) {
noticeList.replaceChildren();
if (notices.length === 0) {
const empty = document.createElement("p");
empty.className = "empty-message";
empty.textContent = "No notices available. Add the first notice above.";
noticeList.appendChild(empty);
return;
}
notices.forEach((notice) => {
const card = document.createElement("article");
card.className = "notice-card";
const heading = document.createElement("h3");
heading.textContent = notice.title;
const details = document.createElement("p");
details.textContent = notice.message;
const date = document.createElement("p");
date.className = "notice-meta";
date.textContent = "Notice ID: " + notice.id + (notice.created_at ? " · " + notice.created_at : "");
const actions = document.createElement("div");
actions.className = "notice-actions";
const editButton = document.createElement("button");
editButton.type = "button";
editButton.className = "secondary";
editButton.textContent = "Edit";
editButton.dataset.action = "edit";
editButton.dataset.id = notice.id;
const deleteButton = document.createElement("button");
deleteButton.type = "button";
deleteButton.className = "delete-button";
deleteButton.textContent = "Delete";
deleteButton.dataset.action = "delete";
deleteButton.dataset.id = notice.id;
actions.append(editButton, deleteButton);
card.append(heading, details, date, actions);
noticeList.appendChild(card);
});
}
noticeForm.addEventListener("submit", async (event) => {
event.preventDefault();
const title = titleInput.value.trim();
const message = messageInput.value.trim();
if (!title || !message) {
showMessage("Please enter both the title and notice details.", true);
return;
}
const isEditing = editingId !== null;
const url = isEditing ? `${API_URL}?id=${editingId}` : API_URL;
saveButton.disabled = true;
try {
const result = await apiRequest(url, {
method: isEditing ? "PUT" : "POST",
body: JSON.stringify({ title, message })
});
showMessage(result.message);
resetForm();
await loadNotices();
} catch (error) {
showMessage(error.message, true);
} finally {
saveButton.disabled = false;
}
});
noticeList.addEventListener("click", async (event) => {
const button = event.target.closest("button[data-action]");
if (!button) return;
const id = button.dataset.id;
const action = button.dataset.action;
try {
if (action === "edit") {
const notice = await apiRequest(`${API_URL}?id=${id}`);
editingId = notice.id;
titleInput.value = notice.title;
messageInput.value = notice.message;
saveButton.textContent = "Update Notice";
cancelButton.classList.remove("hidden");
document.getElementById("form-title").textContent = "Edit notice";
titleInput.focus();
showMessage("You are editing notice #" + id + ".");
}
if (action === "delete") {
if (!confirm("Are you sure you want to delete this notice?")) return;
const result = await apiRequest(`${API_URL}?id=${id}`, { method: "DELETE" });
showMessage(result.message);
if (String(editingId) === String(id)) resetForm();
await loadNotices();
}
} catch (error) {
showMessage(error.message, true);
}
});
function resetForm() {
noticeForm.reset();
editingId = null;
saveButton.textContent = "Add Notice";
cancelButton.classList.add("hidden");
document.getElementById("form-title").textContent = "Add a notice";
}
cancelButton.addEventListener("click", () => {
resetForm();
showMessage("Editing cancelled.");
});
refreshButton.addEventListener("click", loadNotices);
loadNotices();