CREATE TABLE IF NOT EXISTS employees (
    id TEXT PRIMARY KEY,
    name TEXT UNIQUE,
    pass TEXT,
    role TEXT
);
CREATE TABLE IF NOT EXISTS services (
    id TEXT PRIMARY KEY,
    service TEXT,
    amount REAL
);
CREATE TABLE IF NOT EXISTS sales (
    id TEXT PRIMARY KEY,
    date TEXT,
    service TEXT,
    amount REAL,
    emp TEXT,
    payment TEXT
);
CREATE TABLE IF NOT EXISTS attendance (
    id TEXT PRIMARY KEY,
    emp TEXT,
    date TEXT,
    checkin TEXT,
    checkout TEXT
);
INSERT OR REPLACE INTO employees (id,name,pass,role) VALUES
('id-mohamed','محمد','88880','employee'),
('id-hisham','هشام','778899','employee'),
('id-awad','عوض','77771','employee'),
('id-atta','عطا','99998','employee'),
('id-nader','نادر','44441','employee');
