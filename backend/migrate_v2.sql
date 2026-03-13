ALTER TABLE quests ADD COLUMN IF NOT EXISTS inspect_link TEXT DEFAULT '';
ALTER TABLE quests ADD COLUMN IF NOT EXISTS repo_link TEXT DEFAULT '';

CREATE TABLE IF NOT EXISTS site_settings (
    key VARCHAR(50) PRIMARY KEY,
    value TEXT
);

INSERT INTO site_settings (key, value) VALUES ('cv_link', ''), ('profile_image', '') ON CONFLICT (key) DO NOTHING;
