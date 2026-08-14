INSERT INTO users (name, email) VALUES
  ('Ana Souza', 'ana.souza@example.com'),
  ('Bruno Lima', 'bruno.lima@example.com'),
  ('Carla Mendes', 'carla.mendes@example.com');

INSERT INTO todos (user_id, title, description, is_done) VALUES
  (1, 'Learn Node.js', 'Finish the CRUD API tutorial', FALSE),
  (1, 'Set up Aiven', 'Create the cloud MySQL database', TRUE);

INSERT INTO todos (user_id, title, description, is_done) VALUES
  (2, 'Deploy to Render', 'Push the API to production', FALSE);

INSERT INTO todos (user_id, title, description, is_done) VALUES
  (3, 'Write API tests', 'Test all routes with curl or Postman', FALSE),
  (3, 'Review README', 'Check that the instructions are clear', FALSE);
