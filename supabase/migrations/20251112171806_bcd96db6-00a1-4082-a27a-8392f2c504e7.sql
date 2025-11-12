-- Rename proposed_action to recommended_actions in conversation_topics table
ALTER TABLE conversation_topics 
RENAME COLUMN proposed_action TO recommended_actions;