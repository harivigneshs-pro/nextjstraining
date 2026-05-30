import FeedbackForm from "./feedbackForm/page";
import { getFeedbacks } from "./actions/feedback";

async function Home() {
  const initialFeedbacks = await getFeedbacks();

  return (
    <main>
      <FeedbackForm initialFeedbacks={initialFeedbacks} />
    </main>
  );
}

export default Home;
