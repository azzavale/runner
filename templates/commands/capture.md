Create a new task from the following input: $ARGUMENTS

Steps:
1. Generate a UUID for the task ID
2. Set status to "inbox" and created/modified to now
3. Infer a priority if the input suggests urgency
4. Save as a JSON file in the appropriate project's tasks/ directory, or in Projects/inbox/ if no project is specified
5. Confirm the task was created with its file path
