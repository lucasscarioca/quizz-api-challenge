The AI Development Quiz App is an educational product designed to help users test and reinforce their understanding of AI software development concepts, including agent design, prompt engineering, and workflow automation. You should build a RESTful API to manage quizzes, track user attempts, and calculate scores. This backend service focuses exclusively on server-side logic, data persistence, API design, and asynchronous service communication, leveraging your AI coding assistant to implement these functionalities.

## General requirements

Build an API that helps users learn and test their knowledge of AI software development concepts with rich text content instead of plain text
Demonstrate RESTful API design and implementation
Implement proper data modeling and persistence
Support easy expansion with new quizzes or question sets
Handle business logic for quiz scoring and progress tracking
Implement asynchronous communication with external services
Write clean, maintainable code with appropriate error handling

## Required API Endpoints

Quiz Management

- Retrieve all available quizzes (id, title, description only)
- Get full quiz details, including all questions and options (but NOT correct answers)
- Create a new quiz
  Quiz Attempt & Submission
- Start a new quiz attempt for a user
- Submit answers and get results with scoring and feedback. Provide contextual performance feedback based on the user's score (e.g., 80%+ encouraging messages, 60-79% motivational feedback, <60% encouragement to improve)
- Trigger asynchronous email notification when a quiz is completed, sending the user a results summary
  User Progress
- Get all quiz attempts for a specific user
- Get detailed results of a particular attempt (Attempt ID, User ID, Quiz ID and title, Timestamp, Overall score, and question-by-question breakdown with correctness and explanations)
- Get aggregate statistics for a user (total attempts, average score)
  Persistence & Data Your API should handle and store:
- Quiz information (title, description, questions)
- Questions with multiple choice options, correct answers, and explanations
- User identifiers and contact information (email)
- Attempt records (which user took which quiz, when, and their score)
- Individual answer submissions for each attempt
- Notification tracking (status, timestamps)

## Asynchronous Communication Requirement

When a user completes a quiz, the system must asynchronously communicate with an email notification service to send a results summary.
Your implementation should:

- Demonstrate asynchronous communication patterns appropriate for your architectural approach
- Mock the email service (you don't actually need to send emails)
- Handle the scenario where the quiz submission should not fail if the email service is unavailable
- Track notification status appropriately
  Email notification should include:
- User's name and email
- Quiz title
- Score (correct answers / total questions)
- Percentage score
- Performance feedback message
- Timestamp of completion
  Consider and decide:
- Which asynchronous communication approach best fits your architecture (message queues, background jobs, webhooks, event-driven patterns, etc)
- How to ensure reliability and fault tolerance
- How to handle retries and failure scenarios
- How to track and monitor notification status
