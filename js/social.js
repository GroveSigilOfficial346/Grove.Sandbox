import { createClient } from
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.1/+esm";

const db = createClient(
  "https://sbeiqnmtwbhesmocqmuk.supabase.co",
  "sb_publishable_Y3v6vOl71LIJumZ_m7ANFA_fy1SrYJv"
);

const $ = selector => document.querySelector(selector);

let user = null;

function show(name) {
  ["feed", "profile", "settings"].forEach(view => {
    $("#" + view + "-view").classList.toggle(
      "hidden",
      view !== name
    );
  });

  if (name === "profile") loadOwnPosts();
}

document.querySelectorAll("[data-view]").forEach(button => {
  button.addEventListener("click", () => show(button.dataset.view));
});

async function start() {
  const { data, error } = await db.auth.getUser();

  if (error || !data.user) {
    location.replace("auth.html?mode=login");
    return;
  }

  user = data.user;

  $("#account-email").textContent = user.email || "";

  await loadProfile();
  await loadFeed();
}

async function loadProfile() {
  const { data, error } = await db
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (error) throw error;

  if (data) {
    $("#username").value = data.username;
    $("#display-name").value = data.display_name;
    $("#bio").value = data.bio || "";
    return;
  }

  const base = (user.email || "member")
    .split("@")[0]
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "")
    .slice(0, 15) || "member";

  $("#username").value =
    base + "_" + Math.floor(1000 + Math.random() * 9000);

  $("#display-name").value = base;

  show("profile");

  $("#profile-status").textContent =
    "Set up your profile to get started.";
}

$("#profile-form").addEventListener("submit", async event => {
  event.preventDefault();

  const row = {
    id: user.id,
    username: $("#username").value.trim(),
    display_name: $("#display-name").value.trim(),
    bio: $("#bio").value.trim(),
    updated_at: new Date().toISOString()
  };

  $("#profile-status").textContent = "Saving…";

  const { error } = await db
    .from("profiles")
    .upsert(row, { onConflict: "id" });

  $("#profile-status").textContent =
    error ? error.message : "Profile saved.";
});

$("#post-content").addEventListener("input", event => {
  $("#post-count").textContent =
    event.target.value.length + " / 2000";
});

$("#post-form").addEventListener("submit", async event => {
  event.preventDefault();

  const content = $("#post-content").value.trim();

  if (!content) return;

  const button = $("#post-form button");
  button.disabled = true;

  $("#feed-status").textContent = "Publishing…";

  const { error } = await db
    .from("posts")
    .insert({
      user_id: user.id,
      content
    });

  button.disabled = false;

  if (error) {
    $("#feed-status").textContent = error.message;
    return;
  }

  $("#post-content").value = "";
  $("#post-count").textContent = "0 / 2000";

  await loadFeed();
});

async function loadFeed() {
  $("#feed-status").textContent = "Loading…";

  const { data: posts, error } = await db
    .from("posts")
    .select("id,user_id,content,created_at")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    $("#feed-status").textContent = error.message;
    return;
  }

  const root = $("#feed-list");
  root.replaceChildren();

  if (!posts.length) {
    root.append(makeEmpty("No posts yet. Be the first to publish."));
    $("#feed-status").textContent = "";
    return;
  }

  const ids = posts.map(post => post.id);
  const userIds = [...new Set(posts.map(post => post.user_id))];

  const [profiles, likes, comments, myLikes] = await Promise.all([
    db.from("profiles")
      .select("id,username,display_name")
      .in("id", userIds),

    db.from("post_likes")
      .select("post_id")
      .in("post_id", ids),

    db.from("comments")
      .select("post_id,user_id,content")
      .in("post_id", ids),

    db.from("post_likes")
      .select("post_id")
      .eq("user_id", user.id)
      .in("post_id", ids)
  ]);

  for (const result of [profiles, likes, comments, myLikes]) {
    if (result.error) {
      $("#feed-status").textContent = result.error.message;
      return;
    }
  }

  const people = Object.fromEntries(
    profiles.data.map(profile => [profile.id, profile])
  );

  const counts = {};

  likes.data.forEach(like => {
    counts[like.post_id] = (counts[like.post_id] || 0) + 1;
  });

  const liked = new Set(myLikes.data.map(item => item.post_id));

  posts.forEach(post => {
    root.append(
      renderPost(post, people, counts, comments.data, liked)
    );
  });

  $("#feed-status").textContent = "";
}

function makeEmpty(message) {
  const node = document.createElement("div");
  node.className = "empty";
  node.textContent = message;
  return node;
}

function renderPost(post, people, counts, comments, liked) {
  const person = people[post.user_id] || {};

  const card = document.createElement("article");
  card.className = "post";

  const meta = document.createElement("div");
  meta.className = "meta";
  meta.textContent =
    (person.display_name || person.username || "Member") +
    " · " +
    new Date(post.created_at).toLocaleString();

  const body = document.createElement("div");
  body.className = "body";
  body.textContent = post.content;

  const like = document.createElement("button");
  like.className = liked.has(post.id) ? "liked" : "";
  like.textContent =
    (liked.has(post.id) ? "♥ " : "♡ ") +
    (counts[post.id] || 0);

  like.addEventListener("click", async () => {
    await changeLike(post.id, liked.has(post.id));
  });

  card.append(meta, body, like);

  comments
    .filter(comment => comment.post_id === post.id)
    .forEach(comment => {
      const line = document.createElement("p");
      line.className = "comment";

      const name =
        people[comment.user_id]?.display_name || "Member";

      line.textContent = name + ": " + comment.content;

      card.append(line);
    });

  const form = document.createElement("form");
  form.className = "comment-form";

  const input = document.createElement("input");
  input.placeholder = "Write a comment";
  input.maxLength = 1000;
  input.required = true;

  const send = document.createElement("button");
  send.type = "submit";
  send.textContent = "Comment";

  form.append(input, send);

  form.addEventListener("submit", async event => {
    event.preventDefault();

    const { error } = await db
      .from("comments")
      .insert({
        post_id: post.id,
        user_id: user.id,
        content: input.value.trim()
      });

    if (error) {
      $("#feed-status").textContent = error.message;
      return;
    }

    await loadFeed();
  });

  card.append(form);

  return card;
}

async function changeLike(postId, isLiked) {
  const result = isLiked
    ? await db.from("post_likes")
        .delete()
        .eq("post_id", postId)
        .eq("user_id", user.id)
    : await db.from("post_likes")
        .insert({
          post_id: postId,
          user_id: user.id
        });

  if (result.error) {
    $("#feed-status").textContent = result.error.message;
    return;
  }

  await loadFeed();
}

async function loadOwnPosts() {
  const { data, error } = await db
    .from("posts")
    .select("content,created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const root = $("#profile-posts");
  root.replaceChildren();

  if (error) {
    root.textContent = error.message;
    return;
  }

  if (!data.length) {
    root.append(makeEmpty("Your posts will appear here."));
    return;
  }

  data.forEach(post => {
    const card = document.createElement("article");
    card.className = "post";

    const meta = document.createElement("div");
    meta.className = "meta";
    meta.textContent = new Date(post.created_at).toLocaleString();

    const body = document.createElement("div");
    body.className = "body";
    body.textContent = post.content;

    card.append(meta, body);
    root.append(card);
  });
}

$("#signout").addEventListener("click", async () => {
  const { error } = await db.auth.signOut();

  if (error) {
    $("#feed-status").textContent = error.message;
    return;
  }

  location.replace("index.html");
});

start().catch(error => {
  $("#feed-status").textContent =
    error.message || "Unable to load your account.";
});
