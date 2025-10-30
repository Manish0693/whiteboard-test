-- Create documents table
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  orientation TEXT NOT NULL CHECK (orientation IN ('portrait', 'landscape')),
  slides JSONB NOT NULL DEFAULT '[{"id": "1", "objects": []}]',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_documents_updated_at ON documents(updated_at DESC);

-- Enable RLS (Row Level Security)
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

-- Create policy to allow all users to read all documents (no authentication required)
CREATE POLICY "Allow all users to read documents" ON documents
  FOR SELECT USING (true);

-- Create policy to allow all users to insert documents
CREATE POLICY "Allow all users to insert documents" ON documents
  FOR INSERT WITH CHECK (true);

-- Create policy to allow all users to update documents
CREATE POLICY "Allow all users to update documents" ON documents
  FOR UPDATE USING (true) WITH CHECK (true);

-- Create policy to allow all users to delete documents
CREATE POLICY "Allow all users to delete documents" ON documents
  FOR DELETE USING (true);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update updated_at
DROP TRIGGER IF EXISTS update_documents_updated_at ON documents;
CREATE TRIGGER update_documents_updated_at
  BEFORE UPDATE ON documents
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
