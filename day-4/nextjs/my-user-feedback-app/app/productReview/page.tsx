"use client";
import { useFormStatus } from "react-dom";
import { useState, useEffect } from "react";
import {
  saveReview,
  getReviews,
  updateReview,
  deleteReview,
  type Review,
} from "../actions/reviews";
export default function ProductReview({
  initialReviews = [],
}: {
  initialReviews?: Review[];
}) {
  // 1. Core Review State
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  // 2. Form States for creating a review
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [rating, setRating] = useState(0); // Selected star rating (1-5)
  const [hoveredRating, setHoveredRating] = useState(0); // Star hover effect rating
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  // 3. States for editing a review
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editReviewText, setEditReviewText] = useState("");
  const [editRating, setEditRating] = useState(0);
  const [editHoveredRating, setEditHoveredRating] = useState(0);
  const { pending } = useFormStatus();
  // 4. Fetch reviews from PostgreSQL on load
  useEffect(() => {
    async function loadInitialData() {
      if (initialReviews.length === 0) {
        const fetchedReviews = await getReviews();
        setReviews(fetchedReviews);
      }
    }
    loadInitialData();
  }, [initialReviews]);
const totalCount = reviews.length;
  // Calculate Average Rating (e.g., 4.3)
  const averageRating =
    totalCount > 0
      ? (reviews.reduce((acc, curr) => acc + curr.rating, 0) / totalCount).toFixed(1)
      : "0.0";
  // Calculate counts for each star level (1★ to 5★)
  const starCounts = [0, 0, 0, 0, 0]; // index 0 = 1 star, index 4 = 5 stars
  reviews.forEach((r) => {
    if (r.rating >= 1 && r.rating <= 5) {
      starCounts[r.rating - 1]++;
    }
  });
  // Calculate percentages (for progress bars)
  const starPercentages = starCounts.map((count) =>
    totalCount > 0 ? Math.round((count / totalCount) * 100) : 0
  );
   async function handleSubmit(e: any) {
    e.preventDefault();
    if (!name || !email || !reviewText || rating === 0) {
      setError(true);
      return;
    }
    setLoading(true);
    setError(false);
    try {
      const saved = await saveReview(name, email, reviewText, rating);
      if (saved) {
        setReviews([saved, ...reviews]); // Prepend new review
      }
      setName("");
      setEmail("");+
      setReviewText("");
      setRating(0);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError(true);
      setLoading(false);
    }
  }
    // Delete Handler
  async function handleDelete(id: number) {
    setReviews(reviews.filter((item) => item.id !== id));
    await deleteReview(id);
  }
  // Edit Mode Triggers
  function handleStartEdit(item: Review) {
    if (item.id) {
      setEditingId(item.id);
      setEditName(item.name);
      setEditEmail(item.email);
      setEditReviewText(item.review);
      setEditRating(item.rating);
    }
  }
   async function handleSaveEdit(id: number) {
    if (!editName || !editEmail || !editReviewText || editRating === 0) return;
    setReviews(
      reviews.map((item) =>
        item.id === id
          ? { ...item, name: editName, email: editEmail, review: editReviewText, rating: editRating }
          : item
      )
    );
    setEditingId(null);
    await updateReview(id, editName, editEmail, editReviewText, editRating);
  }

function handleCancelEdit() {
    setEditingId(null);
  }
  // Star Icon Renderer helper
  const renderStars = (ratingVal: number) => {
    return (
      <div className="flex gap-0.5 text-amber-400">
        {[1, 2, 3, 4, 5].map((star) => (
          <svg
            key={star}
            className={`h-4 w-4 ${star <= ratingVal ? "fill-amber-400" : "text-slate-600 fill-slate-800"}`}
          
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
    );
  };
  // We will return the UI in the next step!
  return (
    <div>
      <h1>Product Review Board</h1>
      {/* Averages Display */}
      <div>
        <h3>Average Rating: {averageRating} / 5</h3>
        <p>Total Reviews: {totalCount}</p>
      </div>
      <hr />
      {/* Write a Review Form */}
      <div>
        <h3>Write a Review</h3>
        <form onSubmit={handleSubmit}>
          <label>Your Name: </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
            required
          />
          <br />
          <label>Email Address: </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="john@example.com"
            required
          />
          <br />
          <label>Rating (1 to 5): </label>
          <input
            type="number"
            min="1"
            max="5"
            value={rating || ""}
            onChange={(e) => setRating(parseInt(e.target.value) || 0)}
            placeholder="Enter rating (1-5)"
            required
          />
          <br />
          <label>Comments: </label>
          <textarea
            value={reviewText}
            onChange={(e) => setReviewText(e.target.value)}
            placeholder="Share your thoughts"
            required
          />
          <br />
          {error && <p>Please fill out all fields correctly.</p>}
          <button type="submit" disabled={loading}>
            {loading ? "Submitting..." : "Submit Review"}
          </button>
        </form>
      </div>
      <hr />
      {/* Reviews List */}
      <h3>Recent Reviews</h3>
      {reviews.length === 0 ? (
        <p>No reviews yet.</p>
      ) : (
        reviews.map((data, ind) => {
          const isEditing = editingId === data.id;
          return (
            <div key={data.id || ind}>
              {isEditing ? (
                // EDIT MODE
                <div>
                  <label>Edit Name: </label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                  />
                  <br />
                  <label>Edit Email: </label>
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                  />
                  <br />
                  <label>Edit Rating (1-5): </label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={editRating}
                    onChange={(e) => setEditRating(parseInt(e.target.value) || 0)}
                  />
                  <br />
                  <label>Edit Comments: </label>
                  <textarea
                    value={editReviewText}
                    onChange={(e) => setEditReviewText(e.target.value)}
                  />
                  <br />
                  <button onClick={() => handleSaveEdit(data.id!)}>Save</button>
                  <button onClick={handleCancelEdit}>Cancel</button>
                </div>
              ) : (
                // VIEW MODE
                <div>
                  <h4>{data.name} ({data.email})</h4>
                  <p>Rating: {data.rating} / 5</p>
                  <p>{data.review}</p>
                  
                  <button onClick={() => handleStartEdit(data)}>Edit</button>
                  {data.id && (
                    <button onClick={() => handleDelete(data.id!)}>Delete</button>
                  )}
                </div>
              )}
              <hr />
            </div>
          );
        })
      )}
    </div>
  );
}