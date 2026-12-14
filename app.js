const commentsList = document.getElementById("commentsList");
const commentForm = document.getElementById("commentForm");

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const bodyInput = document.getElementById("body");

let currentComments = [];
let editingId = null;

// Fetch Comments
async function getComments() {
  try {
    const response = await fetch(
      "https://jsonplaceholder.typicode.com/comments",
    );

    if (!response.ok) {
      throw new Error("Failed to fetch comments");
    }

    const data = await response.json();

    currentComments = data;

    displayComments(currentComments);
  } catch (error) {
    commentsList.innerHTML = `<p class="error">Something went wrong: ${error.message}</p>`;
  }
}

// Display Comments
function displayComments(comments) {
  commentsList.innerHTML = "";

  comments.forEach((comment) => {
    const commentCard = document.createElement("div");

    commentCard.classList.add("comment-card");

    commentCard.innerHTML = `
      <div class="comment-header">
        <h3>${comment.name}</h3>
        <span>#${comment.id}</span>
      </div>

      <p class="email">${comment.email}</p>

      <p class="comment-body">${comment.body}</p>

      <div class="comment-actions">
        <button class="edit-btn" onclick="editComment(${comment.id})">
          Edit
        </button>

        <button class="delete-btn" onclick="deleteComment(${comment.id})">
          Delete
        </button>
      </div>
    `;

    commentsList.appendChild(commentCard);
  });
}

// Add & Update Comment
commentForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const commentData = {
    postId: 1,
    name: nameInput.value.trim(),
    email: emailInput.value.trim(),
    body: bodyInput.value.trim(),
  };

  try {
    // Update Comment
    if (editingId !== null) {
      const response = await fetch(
        `https://jsonplaceholder.typicode.com/comments/${editingId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(commentData),
        },
      );

      if (!response.ok) {
        throw new Error("Failed to update comment");
      }

      const updatedComment = await response.json();

      currentComments = currentComments.map((comment) =>
        comment.id === editingId ? { ...comment, ...updatedComment } : comment,
      );

      editingId = null;
    } else {
      // Add New Comment
      const response = await fetch(
        "https://jsonplaceholder.typicode.com/comments",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(commentData),
        },
      );

      if (!response.ok) {
        throw new Error("Failed to add comment");
      }

      const createdComment = await response.json();

      currentComments = [createdComment, ...currentComments];
    }

    displayComments(currentComments);

    commentForm.reset();

    commentForm.querySelector("button[type='submit']").textContent =
      "Add Comment";
  } catch (error) {
    alert(error.message);
  }
});

// Edit Comment
function editComment(id) {
  const comment = currentComments.find((comment) => comment.id === id);

  if (!comment) return;

  nameInput.value = comment.name;
  emailInput.value = comment.email;
  bodyInput.value = comment.body;

  editingId = id;

  commentForm.querySelector("button[type='submit']").textContent =
    "Update Comment";

  commentForm.scrollIntoView({
    behavior: "smooth",
    block: "center",
  });
}

// Delete Comment
async function deleteComment(id) {
  try {
    const response = await fetch(
      `https://jsonplaceholder.typicode.com/comments/${id}`,
      {
        method: "DELETE",
      },
    );

    if (!response.ok) {
      throw new Error("Failed to delete comment");
    }

    currentComments = currentComments.filter((comment) => comment.id !== id);

    displayComments(currentComments);
  } catch (error) {
    alert(error.message);
  }
}

getComments();
