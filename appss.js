// ===============================
// SAFE SPACE - app.js
// ===============================

const form = document.getElementById("rantForm");
const rantsDiv = document.getElementById("rants");
const searchInput = document.getElementById("search");
const sortSelect = document.getElementById("sort");

let rants = JSON.parse(localStorage.getItem("safe_space_rants")) || [];

// -------------------------------
// Utility functions
// -------------------------------
function saveRants() {
  localStorage.setItem("safe_space_rants", JSON.stringify(rants));
}

function sanitize(text) {
  return text.trim();
}

function moderate(text) {
  const banned = ["badword1", "badword2", "idiot", "stupid"];
  let out = text;
  banned.forEach((w) => {
    const re = new RegExp(w, "gi");
    out = out.replace(re, "****");
  });
  return out;
}

// -------------------------------
// Render Rants
// -------------------------------
function renderRants() {
  rantsDiv.innerHTML = "";
  let filtered = rants.filter(
    (r) =>
      r.title.toLowerCase().includes(searchInput.value.toLowerCase()) ||
      r.body.toLowerCase().includes(searchInput.value.toLowerCase()) ||
      r.nick.toLowerCase().includes(searchInput.value.toLowerCase())
  );

  // Sorting
  if (sortSelect.value === "newest") {
    filtered.sort((a, b) => b.id - a.id);
  } else if (sortSelect.value === "oldest") {
    filtered.sort((a, b) => a.id - b.id);
  } else if (sortSelect.value === "top") {
    filtered.sort(
      (a, b) => (b.upvotes - b.downvotes) - (a.upvotes - a.downvotes)
    );
  }

  if (filtered.length === 0) {
    rantsDiv.innerHTML = "<p style='text-align:center;color:#94a3b8'>No rants yet — be the first!</p>";
    return;
  }

  filtered.forEach((r) => {
    const div = document.createElement("div");
    div.className = "rant";

    // Replies section
    const repliesHTML = (r.replies || [])
      .map(
        (rep) => `
        <div class="reply">
          <strong>${rep.nick}</strong>: ${rep.body}
        </div>`
      )
      .join("");

    div.innerHTML = `
      <div class="rant-header">
        <span>${r.nick} • ${new Date(r.date).toLocaleString()}</span>
        <button onclick="deleteRant(${r.id})" style="border:none;background:none;color:#f87171;cursor:pointer;">🗑️</button>
      </div>
      <div class="rant-title">${r.title}</div>
      <div class="rant-body">${r.body}</div>
      <div class="rant-actions">
        <button onclick="vote(${r.id}, 'up')">▲ ${r.upvotes}</button>
        <button onclick="vote(${r.id}, 'down')">▼ ${r.downvotes}</button>
        <button onclick="toggleReplyBox(${r.id})">💬 Reply</button>
      </div>
      <div class="reply-box" id="reply-box-${r.id}" style="display:none;">
        <input type="text" id="reply-nick-${r.id}" placeholder="Nickname (optional)" maxlength="30">
        <textarea id="reply-body-${r.id}" rows="2" placeholder="Write a reply..."></textarea>
        <button onclick="addReply(${r.id})">Post Reply</button>
      </div>
      ${repliesHTML}
    `;
    rantsDiv.appendChild(div);
  });
}

// -------------------------------
// Voting system
// -------------------------------
function vote(id, type) {
  rants = rants.map((r) =>
    r.id === id
      ? {
          ...r,
          upvotes: type === "up" ? r.upvotes + 1 : r.upvotes,
          downvotes: type === "down" ? r.downvotes + 1 : r.downvotes,
        }
      : r
  );
  saveRants();
  renderRants();
}

// -------------------------------
// Delete a rant
// -------------------------------
function deleteRant(id) {
  if (!confirm("Delete this rant?")) return;
  rants = rants.filter((r) => r.id !== id);
  saveRants();
  renderRants();
}

// -------------------------------
// Reply section
// -------------------------------
function toggleReplyBox(id) {
  const box = document.getElementById(`reply-box-${id}`);
  box.style.display = box.style.display === "none" ? "block" : "none";
}

function addReply(id) {
  const nickInput = document.getElementById(`reply-nick-${id}`);
  const bodyInput = document.getElementById(`reply-body-${id}`);

  const nick = sanitize(nickInput.value) || "Anonymous";
  const body = sanitize(bodyInput.value);

  if (!body) {
    alert("Reply cannot be empty!");
    return;