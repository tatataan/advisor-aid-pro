-- Add pinned column to conversation_topics table
ALTER TABLE conversation_topics 
ADD COLUMN pinned BOOLEAN DEFAULT false;

-- Add index for better query performance with pinned topics
CREATE INDEX idx_conversation_topics_pinned_priority 
ON conversation_topics(agency_id, pinned DESC, priority);