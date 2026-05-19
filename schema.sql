CREATE TABLE IF NOT EXISTS leads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(10) NOT NULL,
    email VARCHAR(150) NOT NULL,
    location VARCHAR(100) NOT NULL,
    property_type VARCHAR(20) NOT NULL CHECK(property_type IN ('Residential', 'Commercial', 'Industrial')),
    system_size REAL NOT NULL CHECK(system_size >= 1 AND system_size <= 100),
    source VARCHAR(20) NOT NULL CHECK(source IN ('Website', 'Referral', 'Walk-in', 'Social Media')),
    status VARCHAR(30) NOT NULL DEFAULT 'New Lead' CHECK(status IN ('New Lead', 'Contacted', 'Site Visit Scheduled', 'Proposal Sent', 'Won', 'Lost')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at);
CREATE INDEX IF NOT EXISTS idx_leads_location ON leads(location);

INSERT INTO leads (full_name, phone, email, location, property_type, system_size, source, status) VALUES
('Rajesh Kumar', '9876543210', 'rajesh@example.com', 'Kochi', 'Residential', 5, 'Website', 'New Lead'),
('Priya Menon', '8765432109', 'priya@example.com', 'Thrissur', 'Commercial', 20, 'Referral', 'Site Visit Scheduled'),
('Arjun Nair', '7654321098', 'arjun@example.com', 'Thiruvananthapuram', 'Industrial', 50, 'Walk-in', 'Contacted'),
('Sunitha Das', '6543210987', 'sunitha@example.com', 'Kozhikode', 'Residential', 8, 'Social Media', 'Proposal Sent'),
('Mohammed Rafi', '9123456780', 'rafi@example.com', 'Kannur', 'Commercial', 30, 'Website', 'Won');
