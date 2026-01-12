# Example Scenario

API Usage Example:

- A user sends a request to retrieve all available quiz categories from the API
- The API returns three quiz categories. The user selects "Agent Fundamentals"
- The user sends a request to start a new quiz attempt for the "Agent Fundamentals" quiz
- The API responds with the attempt details and all 5 questions with their options (but not the correct answers)
- The user reviews the questions and prepares answers for all 5 questions
- The user submits the answers to the API
- The API processes the answers, calculates a score of 4/5 (80%), and returns:
- Overall score and percentage
- Performance feedback: "Good job! You're getting there!"
- For each question: correct/incorrect status and explanation
- The API asynchronously triggers a notification to send the user an email with the results
- The email notification service (mocked) processes the request and simulates sending the email
- The user sends a request to view quiz attempt history
- The user decides to retake the quiz and sends another request to start a new attempt for the same quiz
- The API creates a new attempt record while preserving the previous attempt history
