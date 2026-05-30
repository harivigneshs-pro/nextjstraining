"use client";

import { useState } from "react";
import saveFeedback, { type Feedback } from "../actions/feedback";

function FeedbackForm({ initialFeedbacks = [] }: { initialFeedbacks?: Feedback[] }) {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>(initialFeedbacks);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: any) {
    e.preventDefault();
    
    //if (!name || !message) return;

    setFeedbacks([...feedbacks, { name, message }]);
    
    setName("");
    setMessage("");

    await saveFeedback(name, message);
  }

  return (
    <div>
      <h2>Feedback!!!!</h2>
      
      <form onSubmit={handleSubmit}>
        <input 
          type="text" 
          value={name} 
          onChange={(e) => setName(e.target.value)} 
          placeholder="enter your Name"
          required
        /><br/>
        <textarea 
          value={message} 
          onChange={(e) => setMessage(e.target.value)} 
          placeholder="enter your Message"
          required
        /><br/>
        <button type="submit"> please Submit to send the message</button>
      </form>

      <h3>user feed received:</h3>
      {feedbacks?.map((item, index) => (
        <div key={index}>
          <strong>{item.name}</strong>
          <p>{item.message}</p>
        </div>
      ))}
    </div>
  );
}

export default FeedbackForm;
