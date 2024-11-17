const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const mysql = require('mysql2');
const bcrypt = require('bcrypt');
const saltRounds = 10;

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(bodyParser.json());
app.use(cors());

// MySQL Connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'eventCalendar'
});

db.connect(err => {
  if (err) {
    console.error('Échec de la connexion à la base de données : ' + err.stack);
    return;
  }
  console.log('Connecté à la base de données MySQL.');
});


const checkPermissions = (req, res, next) => {
  const { user_id } = req.body;
  const eventId = req.params.id;

  // Vérifier le rôle de l'utilisateur
  db.promise().query('SELECT role FROM users WHERE id = ?', [user_id])
    .then(([userRows]) => {
      if (userRows.length === 0) {
        return res.status(404).json({ error: 'Utilisateur non trouvé' });
      }

      const userRole = userRows[0].role;

      // Si l'utilisateur est un administrateur, passer à la suite
      if (userRole === 'admin') {
        return next();
      }

      // Sinon, vérifier si l'utilisateur est le créateur de l'événement
      db.promise().query('SELECT user_id FROM events WHERE id = ?', [eventId])
        .then(([eventRows]) => {
          if (eventRows.length === 0) {
            return res.status(404).json({ error: 'Événement non trouvé' });
          }

          if (eventRows[0].user_id === user_id) {
            return next();
          }

          return res.status(403).json({ error: 'Accès refusé' });
        })
        .catch(error => {
          console.error('Erreur lors de la vérification de l\'événement :', error);
          res.status(500).json({ error: 'Erreur serveur' });
        });
    })
    .catch(error => {
      console.error('Erreur lors de la vérification du rôle :', error);
      res.status(500).json({ error: 'Erreur serveur' });
    });
};

// Admin account created at startup. Provide its credentials through environment variables:
//   ADMIN_EMAIL, ADMIN_PASSWORD and (optionally) ADMIN_USERNAME.
const adminPassword = process.env.ADMIN_PASSWORD;
const adminEmail = process.env.ADMIN_EMAIL;
const adminUsername = process.env.ADMIN_USERNAME || 'admin';

const addAdminUser = async () => {
  if (!adminEmail || !adminPassword) {
    console.log('ADMIN_EMAIL / ADMIN_PASSWORD not set: skipping admin account creation.');
    return;
  }
  try {
    // Vérifier si l'administrateur existe déjà
    const [rows] = await db.promise().query('SELECT * FROM users WHERE email = ?', [adminEmail]);

    if (rows.length > 0) {
      console.log('Admin user already exists.');
      return;
    }

    // Hacher le mot de passe de l'administrateur
    const hashedPassword = await bcrypt.hash(adminPassword, saltRounds);
    const query = 'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)';
    const values = [adminUsername, adminEmail, hashedPassword, 'admin'];

    // Ajouter l'administrateur à la base de données
    await db.promise().query(query, values);
    console.log('Admin user added successfully.');
  } catch (error) {
    console.error('Error inserting admin user:', error);
  }
};

// Appeler la fonction pour ajouter l'administrateur si nécessaire
addAdminUser();

const requireAdmin = (req, res, next) => {
  const { user_id } = req.body;

  db.promise().query('SELECT role FROM users WHERE id = ?', [user_id])
    .then(([rows]) => {
      if (rows.length > 0 && rows[0].role === 'admin') {
        next();
      } else {
        res.status(403).json({ error: 'Accès refusé' });
      }
    })
    .catch(error => {
      console.error('Erreur lors de la vérification du rôle :', error);
      res.status(500).json({ error: 'Erreur serveur' });
    });
};

app.get('/admin', requireAdmin, (req, res) => {
  res.json({ message: 'Bienvenue dans l\'espace administrateur' });
});


const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@student\.1337\.ma$/;
  return emailRegex.test(email);
};

const validatePassword = (password) => {
  const errors = {
    lowercase: "",
    uppercase: "",
    digit: ""
  };

  if (!/(?=.*[a-z])/.test(password)) {
    errors.lowercase = "Le mot de passe doit inclure au moins une lettre minuscule";
  }

  if (!/(?=.*[A-Z])/.test(password)) {
    errors.uppercase = "Le mot de passe doit inclure au moins une lettre majuscule";
  }

  if (!/(?=.*\d)/.test(password)) {
    errors.digit = "Le mot de passe doit inclure au moins un chiffre";
  }

  return errors;
};

// Route pour l'inscription
app.post('/register', async (req, res) => {
  const { username, email, password, confirmPassword } = req.body;

  // Loguer les données reçues
  console.log('Received data:', req.body);

  // Vérification des erreurs de mot de passe
  const passwordErrors = validatePassword(password);
  const passwordErrorMessages = Object.values(passwordErrors).filter(message => message);

  if (passwordErrorMessages.length > 0) {
    console.log('Password validation errors:', passwordErrorMessages);
    return res.status(400).json({ error: passwordErrorMessages });
  }

  // Vérification si les mots de passe correspondent
  if (password !== confirmPassword) {
    console.log('Passwords do not match');
    return res.status(400).json({ error: 'Les mots de passe ne correspondent pas' });
  }

  // Vérification si l'email est au bon format
  if (!validateEmail(email)) {
    console.log('Invalid email format');
    return res.status(400).json({ error: 'L\'email doit être de format @student.1337.ma' });
  }

  try {
    // Vérification si l'email est déjà utilisé
    const [rows] = await db.promise().query('SELECT * FROM users WHERE email = ?', [email]);

    if (rows.length > 0) {
      console.log('Email already used');
      return res.status(409).json({ error: 'Email déjà utilisé' });
    }

    // Hachage du mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insertion de l'utilisateur dans la base de données
    const [result] = await db.promise().query('INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)', [username, email, hashedPassword, 'user']);

    console.log('User registered successfully:', result.insertId);
    res.json({ id: result.insertId, username, email });
  } catch (error) {
    console.error('Erreur lors de l\'inscription :', error);
    res.status(500).send('Erreur serveur');
  }
});

// Route pour la connexion
app.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const [rows] = await db.promise().query('SELECT * FROM users WHERE email = ?', [email]);

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Utilisateur non trouvé' });
    }

    const user = rows[0];
    const match = await bcrypt.compare(password, user.password_hash);

    if (!match) {
      return res.status(401).json({ error: 'Mot de passe incorrect' });
    }

    const response = {
      message: 'Connexion réussie',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role // Ajouter le rôle dans la réponse
      }
    };

    if (user.role === 'admin') {
      response.redirectTo = '/admin';
    } else {
      response.redirectTo = '/';
    }

    res.json(response);
  } catch (error) {
    console.error('Erreur lors de la connexion :', error);
    res.status(500).send('Erreur serveur');
  }
});

app.get('/users', async (req, res) => {
  try {
    const [rows] = await db.promise().query('SELECT id, username, email, role FROM users');
    res.json(rows);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Route pour supprimer un utilisateur
app.delete('/users/:id', async (req, res) => {
  const { id } = req.params;
  
  try {
    const [result] = await db.promise().query('DELETE FROM users WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }

    res.json({ message: 'Utilisateur supprimé avec succès', changes: result.affectedRows });
  } catch (error) {
    console.error('Erreur lors de la suppression de l\'utilisateur :', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Route pour mettre à jour un utilisateur existant
app.put('/users/:id', async (req, res) => {
  const { id } = req.params;
  const { username, email, role } = req.body;

  if (!username || !email || !role) {
    return res.status(400).json({ error: 'Tous les champs sont obligatoires' });
  }

  try {
    const [result] = await db.promise().query(
      'UPDATE users SET username = ?, email = ?, role = ? WHERE id = ?',
      [username, email, role, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }

    res.json({
      id: id,
      username,
      email,
      role,
      message: 'Utilisateur mis à jour avec succès'
    });
  } catch (error) {
    console.error('Erreur lors de la mise à jour de l\'utilisateur :', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});


// route pour Ajouter un nouvel événement
app.post('/events', (req, res) => {
  const { user_id, title, description, start_time, end_time } = req.body;
  
  console.log('Creating event:', req.body);  // Log request body
  
  if (!user_id || !title || !description || !start_time || !end_time) {
    res.status(400).send('Tous les champs sont obligatoires');
    return;
  }
  
  const sql = 'INSERT INTO events (user_id, title, description, start_time, end_time) VALUES (?, ?, ?, ?, ?)';
  db.query(sql, [user_id, title, description, start_time, end_time], (err, result) => {
    if (err) {
      console.error('Erreur lors de la création d\'un événement : ' + err.stack);
      res.status(500).send('Erreur serveur');
      return;
    }
    res.json({ id: result.insertId, user_id, title, description, start_time, end_time });
  });
});

// Route pour modifier un événement existant
app.put('/events/:id', checkPermissions, async (req, res) => {
  const { id } = req.params;
  const { title, description, start_time, end_time } = req.body;

  // Vérifier si tous les champs nécessaires sont fournis
  if (!title || !description || !start_time || !end_time) {
    res.status(400).send('Tous les champs sont obligatoires');
    return;
  }

  try {
    const sql = 'UPDATE events SET title = ?, description = ?, start_time = ?, end_time = ? WHERE id = ?';
    await db.promise().query(sql, [title, description, start_time, end_time, id]);

    res.json({ id, title, description, start_time, end_time });
  } catch (error) {
    console.error('Erreur lors de la mise à jour de l\'événement : ' + error.stack);
    res.status(500).send('Erreur serveur');
  }
});
// Route pour supprimer un événement existant
app.delete('/events/:id', checkPermissions, async (req, res) => {
  const { id } = req.params;

  try {
    await db.promise().query('DELETE FROM events WHERE id = ?', [id]);

    res.status(200).json({ message: 'Événement supprimé avec succès' });
  } catch (error) {
    console.error('Erreur lors de la suppression de l\'événement :', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});


// Route pour récupérer les détails d'un événement spécifique
app.get('/events/:id', async (req, res) => {
  const { id } = req.params;
  if (!id) {
    return res.status(400).json({ error: 'Invalid event ID' });
  }
  try {
    const [event] = await db.promise().query('SELECT * FROM events WHERE id = ?', [id]);

    if (event.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    console.log('Fetched event:', event[0]);
    res.json(event[0]);
  } catch (error) {
    console.error('Error fetching event:', error);
    res.status(500).json({ error: 'Failed to fetch event' });
  }
});




// Route pour récupérer tous les événements
app.get('/events', (req, res) => {
  const sql = `
    SELECT events.*, users.username as creator_username
    FROM events
    JOIN users ON events.user_id = users.id
  `;
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Erreur lors de la récupération des événements :', err);
      res.status(500).send('Erreur serveur');
    } else {
      res.json(results);
    }
  });
});


// Route pour récupérer les événements d'un utilisateur spécifique
app.get('/user-events', (req, res) => {
  const { user_id } = req.query;

  if (!user_id) {
    return res.status(400).send('User ID is required');
  }

  const sql = 'SELECT * FROM events WHERE user_id = ?';
  db.query(sql, [user_id], (err, results) => {
    if (err) {
      console.error(err);
      res.status(500).send('Error fetching events');
    } else {
      res.json(results);
    }
  });
});

// Route pour participer à un événement
app.post('/events/:eventId/participate', async (req, res) => {
  const { eventId } = req.params;
  const { username, email } = req.body;

  // Validation des champs requis
  if (!username || !email) {
    console.log('Missing username or email');
    return res.status(400).json({ error: 'Username and email are required' });
  }

  try {
    // Vérifier si l'utilisateur est déjà inscrit à l'événement
    const [existingParticipant] = await db.promise().query(
      'SELECT * FROM participants WHERE event_id = ? AND email = ?',
      [eventId, email]
    );

    if (existingParticipant.length > 0) {
      console.log('User already participating:', existingParticipant);
      return res.status(400).json({ error: 'User is already participating in the event' });
    }

    // Insérer le participant dans la table participants
    const sql = 'INSERT INTO participants (event_id, username, email) VALUES (?, ?, ?)';
    const [result] = await db.promise().query(sql, [eventId, username, email]);

    console.log('Participant added successfully:', { id: result.insertId, username, email });
    res.status(201).json({ message: 'Successfully participated in the event', id: result.insertId, username, email });
  } catch (err) {
    console.error('Error during participation:', err);
    res.status(500).json({ error: 'Failed to participate in event' });
  }
});

// Route to get participants of an event
app.get('/events/:id/participants', async (req, res) => {
  const eventId = req.params.id;
  console.log(`Fetching participants for event ID: ${eventId}`);

  try {
    const [rows] = await db.promise().query(
      'SELECT id, username, email FROM participants WHERE event_id = ?',
      [eventId]
    );
    console.log('Participants fetched:', rows);
    res.status(200).json(rows);
  } catch (error) {
    console.error('Error fetching participants:', error.message); // Afficher le message d'erreur détaillé
    res.status(500).json({ error: 'Failed to fetch participants' });
  }
});


// Route pour supprimer un participant spécifique
app.delete('/events/:eventId/participants/:participantId', async (req, res) => {
  const { eventId, participantId } = req.params;

  try {
    const [result] = await db.promise().query(
      'DELETE FROM participants WHERE event_id = ? AND id = ?',
      [eventId, participantId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Participant not found' });
    }

    res.json({ message: 'Participant deleted successfully' });
  } catch (error) {
    console.error('Error deleting participant:', error);
    res.status(500).json({ error: 'Failed to delete participant' });
  }
});


// Écoute du serveur
app.listen(port, () => {
  console.log(`Serveur backend démarré sur le port : ${port}`);
});
