"use client";

import { useFormStatus } from "react-dom";
import { useState } from "react";
import saveFeedback, {
  type Feedback,
  deleteFeedback,
  updateFeedback,
} from "../actions/feedback";

function FeedbackForm({
  initialFeedbacks = [],
}: {
  initialFeedbacks?: Feedback[];
}) {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>(initialFeedbacks);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  // Inline editing state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editMessage, setEditMessage] = useState("");

  const { pending } = useFormStatus();

  // Create new feedback
  async function handleSubmit(e: any) {
    e.preventDefault();
    if (!name || !message) return;
    setLoading(true);
    setError(false);
    try {
      const saved = await saveFeedback(name, message);
      if (saved) {
        setFeedbacks([...feedbacks, saved]);
      } else {
        // Fallback
        setFeedbacks([...feedbacks, { name, message }]);
      }
      setName("");
      setMessage("");
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError(true);
      setLoading(false);
    }
  }

  // Delete feedback
  async function handleDelete(id: number) {
    // Optimistic UI update
    setFeedbacks(feedbacks.filter((item) => item.id !== id));
    try {
      await deleteFeedback(id);
    } catch (err) {
      console.error("Failed to delete:", err);
    }
  }

  // Enter edit mode
  function handleStartEdit(item: Feedback) {
    if (item.id) {
      setEditingId(item.id);
      setEditName(item.name);
      setEditMessage(item.message);
    }
  }

  // Save edit
  async function handleSaveEdit(id: number) {
    if (!editName || !editMessage) return;
    // Optimistic UI update
    setFeedbacks(
      feedbacks.map((item) =>
        item.id === id ? { ...item, name: editName, message: editMessage } : item
      )
    );
    setEditingId(null);
    try {
      await updateFeedback(id, editName, editMessage);
    } catch (err) {
      console.error("Failed to update:", err);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8 font-sans selection:bg-cyan-500 selection:text-slate-900">
      <div className="max-w-4xl mx-auto space-y-12">
        {/* Header Section */}
        <div className="text-center space-y-3">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-cyan-400 via-teal-400 to-indigo-500 bg-clip-text text-transparent">
            User Feedback Board
          </h1>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            Leave your feedback, suggestions, or comments below. Real-time updates backed by PostgreSQL.
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 md:p-8 shadow-2xl shadow-cyan-950/20 transition-all duration-300 hover:border-slate-700/80">
          <h2 className="text-xl font-bold text-slate-200 mb-6 flex items-center gap-2">
           
            Share Your Thoughts
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1">
              <label htmlFor="name" className="text-sm font-medium text-slate-300">Your Name</label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all duration-200"
                required
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="message" className="text-sm font-medium text-slate-300">Message</label>
              <textarea
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="What's on your mind?..."
                rows={4}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all duration-200 resize-none"
                required
              />
            </div>

            {error && (
              <p className="text-red-400 text-sm flex items-center gap-2">
                ⚠️ An error occurred. Please try again.
              </p>
            )}

            <button
              type="submit"
              disabled={loading || pending}
              className="w-full bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 font-bold py-3.5 px-6 rounded-xl transition-all duration-200 transform active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-cyan-500/20 text-center flex justify-center items-center"
            >
              {loading || pending ? (
                <div className="flex items-center gap-2 text-slate-950 font-bold">
                  <svg className="animate-spin h-5 w-5 text-slate-950" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  Submitting Feedback...
                </div>
              ) : (
                "Post Feedback"
              )}
            </button>
          </form>
        </div>

        {/* Feedbacks Grid */}
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <h3 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
              Recent Submissions
              <span className="text-sm font-semibold bg-slate-800 text-cyan-400 px-2.5 py-0.5 rounded-full">
                {feedbacks.length}
              </span>
            </h3>
          </div>

          {feedbacks.length === 0 ? (
            <div className="text-center py-16 bg-slate-900/20 border border-slate-800/80 rounded-2xl border-dashed">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-slate-600 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m6 4.125l2.25 2.25m0 0l2.25 2.25m-2.25-2.25l-2.25 2.25m2.25-2.25l2.25-2.25M3.75 5.25h16.5" /></svg>
              <p className="text-slate-500 font-medium text-lg">No feedback received yet.</p>
              <p className="text-slate-600 text-sm">Be the first to share your thoughts!</p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2">
              {feedbacks.map((data, ind) => {
                const isEditing = editingId === data.id;
                const avatarLetter = (data.name || "?").trim().charAt(0).toUpperCase();

                return (
                  <div
                    key={data.id || ind}
                    className="bg-slate-900/40 border border-slate-800/80 hover:border-slate-700/80 rounded-2xl p-6 flex flex-col justify-between transition-all duration-300 shadow-xl group hover:shadow-cyan-950/5 relative overflow-hidden"
                  >
                    {/* Background glow element */}
                    <div className="absolute top-0 right-0 -mr-6 -mt-6 w-24 h-24 bg-gradient-to-br from-cyan-500/5 to-indigo-500/5 rounded-full filter blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                    {isEditing ? (
                      // EDIT MODE
                      <div className="space-y-4 w-full">
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-slate-400">Edit Name</label>
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 transition-all duration-200"
                            required
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-semibold text-slate-400">Edit Message</label>
                          <textarea
                            value={editMessage}
                            onChange={(e) => setEditMessage(e.target.value)}
                            rows={3}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 transition-all duration-200 resize-none"
                            required
                          />
                        </div>
                        <div className="flex gap-2 pt-2">
                          <button
                            onClick={() => handleSaveEdit(data.id!)}
                            className="flex-1 bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 text-slate-950 text-xs font-bold py-2 rounded-lg transition-all duration-200 active:scale-[0.98]"
                          >
                            Save Changes
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium py-2 rounded-lg transition-all duration-200 active:scale-[0.98]"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      // VIEW MODE
                      <div className="h-full flex flex-col justify-between space-y-4">
                        <div className="space-y-3">
                          {/* User Avatar & Name */}
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-cyan-500/25 to-indigo-600/25 border border-cyan-500/30 flex items-center justify-center font-bold text-cyan-400 select-none shadow-inner">
                              {avatarLetter}
                            </div>
                            <div>
                              <h4 className="font-bold text-slate-200 leading-tight">
                                {data.name}
                              </h4>
                              <span className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase">
                                Verified Poster
                              </span>
                            </div>
                          </div>
                          {/* Message Body */}
                          <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap pl-1">
                            {data.message}
                          </p>
                        </div>

                        {/* Action buttons */}
                        <div className="flex items-center justify-end gap-2 border-t border-slate-800/60 pt-3 mt-auto">
                          <button
                            onClick={() => handleStartEdit(data)}
                            className="flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-cyan-400 transition-colors duration-200 px-2 py-1 rounded-md hover:bg-cyan-500/10 cursor-pointer"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4Z"/></svg>
                            Edit
                          </button>
                          {data.id && (
                            <button
                              onClick={() => handleDelete(data.id!)}
                              className="flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-rose-400 transition-colors duration-200 px-2 py-1 rounded-md hover:bg-rose-500/10 cursor-pointer"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default FeedbackForm;