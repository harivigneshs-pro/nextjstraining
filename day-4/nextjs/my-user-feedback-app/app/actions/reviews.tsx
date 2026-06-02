"use server";

import { query } from "@/lib/db";

export type Review = {
  id?: number;
  name: string;
  email: string;
  review: string;
  rating: number;
  created_at?: Date | string;
};
export async function saveReview(
  name: string,
  email: string,
  review: string,
  rating: number
): Promise<Review | null> {
  if (!name || !email || !review || !rating) return null;

  try {
    const res = await query(
      "INSERT INTO reviews (name, email, review, rating) VALUES ($1, $2, $3, $4) RETURNING id, name, email, review, rating, created_at",
      [name, email, review, rating]
    );
    return res.rows[0];
  } catch (error) {
    console.error("Error saving review:", error);
    return null;
  }
}
export async function getReviews(): Promise<Review[]> {
  try {
    const res = await query(
      "SELECT id, name, email, review, rating, created_at FROM reviews ORDER BY id DESC"
    );
    return res.rows;
  } catch (error) {
    console.error("Error retrieving reviews:", error);
    return [];
  }
}
export async function updateReview(
  id: number,
  name: string,
  email: string,
  review: string,
  rating: number
) {
  try {
    await query(
      "UPDATE reviews SET name = $1, email = $2, review = $3, rating = $4 WHERE id = $5",
      [name, email, review, rating, id]
    );
    return { success: true };
  } catch (error) {
    console.error("Error updating review:", error);
    return { success: false };
  }
}

export async function deleteReview(id: number) {
  try {
    await query("DELETE FROM reviews WHERE id = $1", [id]);
    return { success: true };
  } catch (error) {
    console.error("Error deleting review:", error);
    return { success: false };
  }
}

