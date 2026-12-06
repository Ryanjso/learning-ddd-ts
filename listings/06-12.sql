-- Fix vs. the book: removed the trailing comma after `agg_version + 1`,
-- which is a syntax error before WHERE.
UPDATE tickets
SET ticket_status = @new_status,
agg_version = agg_version + 1
WHERE ticket_id=@id and agg_version=@expected_version;
