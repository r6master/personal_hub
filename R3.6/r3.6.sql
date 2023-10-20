ALTER TABLE note_item
ADD CONSTRAINT note_item_note_id_fkey FOREIGN KEY(note_id) REFERENCES note(id);

ALTER TABLE note_item
ADD COLUMN audio_resource_id uuid REFERENCES resource(id) ON DELETE CASCADE;

ALTER TABLE users
ADD COLUMN transcript_lang VARCHAR(8) DEFAULT 'en-US';

UPDATE privacy_level
SET sequence = 4
WHERE level = 'PRIVATE';

UPDATE privacy_level
SET sequence = 3
WHERE level = 'GROUP';

UPDATE privacy_level
SET sequence = 2
WHERE level = 'COMPANY';

UPDATE privacy_level
SET sequence = 1
WHERE level = 'PUBLIC';

ALTER TABLE company_space_privacy
ADD COLUMN is_default_level BOOL DEFAULT false;

ALTER TABLE company_content_privacy
ADD COLUMN is_default_level BOOL DEFAULT false;

UPDATE company_space_privacy
SET is_default_level = true
WHERE company_id = (
		SELECT id
		FROM company
		WHERE LOWER(name) like '%zinnotech%'
	) AND
	privacy_level = (
		SELECT id
		FROM privacy_level
		WHERE level = 'COMPANY'
	);

UPDATE company_space_privacy
SET is_default_level = true
WHERE company_id = (
		SELECT id
		FROM company
		WHERE LOWER(name) like '%wonik%'
	) AND
	privacy_level = (
		SELECT id
		FROM privacy_level
		WHERE level = 'GROUP'
	);

UPDATE company_content_privacy
SET is_default_level = true
WHERE company_id = (
		SELECT id
		FROM company
		WHERE LOWER(name) like '%zinnotech%'
	) AND
	privacy_level = (
		SELECT id
		FROM privacy_level
		WHERE level = 'COMPANY'
	);

UPDATE company_content_privacy
SET is_default_level = true
WHERE company_id = (
		SELECT id
		FROM company
		WHERE LOWER(name) like '%wonik%'
	) AND
	privacy_level = (
		SELECT id
		FROM privacy_level
		WHERE level = 'GROUP'
	);



