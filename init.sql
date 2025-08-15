-- Initialize database with extensions and default data

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create default categories
INSERT INTO categories (name, description, slug, position, is_active) VALUES
('General Discussion', 'General topics and discussions', 'general', 1, true),
('Technology', 'Technology news and discussions', 'technology', 2, true),
('Privacy & Security', 'Privacy tools and security discussions', 'privacy-security', 3, true),
('Off Topic', 'Off-topic discussions', 'off-topic', 4, true)
ON CONFLICT (slug) DO NOTHING;