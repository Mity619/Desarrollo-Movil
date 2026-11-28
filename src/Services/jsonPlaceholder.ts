import { http } from "./httpClient";

// GET (Slide 7)
export const getPosts = (signal?: AbortSignal) => http("/posts?_limit=5", { signal });

// GET (Punto extra)
export const getUsers = () => http("/users/1");
export const getTodos = () => http("/todos?userId=1");

// POST (Slide 9)
export const createPost = (title: string, body: string, userId: number) => 
  http("/posts", {
    method: "POST",
    body: { title, body, userId },
  });

// PATCH (Slide 11)
export const updatePostTitle = (id: number, title: string) =>
  http(`/posts/${id}`, {
    method: "PATCH",
    body: { title },
  });

// DELETE (Slide 12)
export const deletePost = (id: number) =>
  http(`/posts/${id}`, { method: "DELETE" });