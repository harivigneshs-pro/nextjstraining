"use server";

import { query } from "@/lib/db";

export type Feedback = {
  id?:number;
  name: string;
  message: string;
};


/**
 * Saves feedback to the PostgreSQL database feedbacks table.
 */
export async function deleteFeedback(id: number) {
  try {
    await query("DELETE FROM feedbacks WHERE id = $1", [id]);
    console.log(`Deleted feedback with ID: ${id}`);
    return { success: true };
  } catch (error) {
    console.error("Error deleting feedback:", error);
    return { success: false };
  }
}
export async function updateFeedback(id: number, name: string, message: string) {
  try {
    await query(
      "UPDATE feedbacks SET name = $1, message = $2 WHERE id = $3",
      [name, message, id]
    );
    console.log(`Updated feedback with ID: ${id}`);
    return { success: true };
  } catch (error) {
    console.error("Error updating feedback:", error);
    return { success: false };
  }
}
export async function getFeedbacks(): Promise<Feedback[]> {
  try {
    const res = await query(
      "SELECT id, name, message FROM feedbacks ORDER BY id ASC"
    );
    return res.rows;
  } catch (error) {
    console.error("Error retrieving feedbacks:", error);
    return [];
  }
}



async function saveFeedback(name: string, message: string): Promise<Feedback | null> {
  if (!name || !message) return null;

  try {
    const res = await query(
      "INSERT INTO feedbacks (name, message) VALUES ($1, $2) RETURNING id, name, message",
      [name, message]
    );
    const newFeedback = res.rows[0];
    console.log("Saved feedback to Postgres successfully:", newFeedback);
    return newFeedback;
  } catch (error) {
    console.error("Error saving feedback to Postgres:", error);
    return null;
  }
}

/**
 * Server action to save a comment. Includes a simulated delay for optimistic UI.
 */
export async function addComment(formData: any) {
  const comment = formData.get("comment");
  if (!comment) return { text: "" };

  // Simulate database delay for optimistic UI testing
  await new Promise((resolve) => setTimeout(resolve, 3000));

  try {
    await query(
      "INSERT INTO comments (text) VALUES ($1)",
      [comment]
    );
    console.log("Saved comment to database:", comment);
  } catch (error) {
    console.error("Error saving comment to Postgres:", error);
  }

  return {
    text: comment,
  };
}

export default saveFeedback;
