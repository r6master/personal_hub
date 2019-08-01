const Pool = require('pg').Pool;
const keys = require('../config/keys');
const bcrypt = require('bcrypt');
const pool = new Pool({
  user: keys.db_username,
  host: keys.db_host,
  database: keys.database,
  password: keys.db_password,
  port: keys.db_port
});

const query = {
  getUsers: (req, res) => {
    pool.query('SELECT * FROM users', (err, data) => {
      if (err) {
        return res.status(400).send(err);
      };
      return res.status(200).send(data.rows);
    });
  },
  getUserById: (req, res) => {
    const { id } = req.params;
    pool.query('SELECT * FROM users WHERE id = $1', [id], (err, data) => {
      if (err) {
        return res.status(400).send(err);
      }
      return res.status(200).send(data.rows);
    });
  },
  createUsersTable: () => pool.query(`CREATE TABLE IF NOT EXISTS users (id serial PRIMARY KEY, email VARCHAR (255) NOT NULL, password VARCHAR (255) NOT NULL, first_name VARCHAR (255) NOT NULL, last_name VARCHAR (255) NOT NULL, role VARCHAR (255) DEFAULT 'user')`),
  createUser: async (req, res, next) => {
    // Create users table if it doesn't exist in the database
    await query.createUsersTable();
    const { email, password, first_name, last_name } = req.body;
    try {
      // Check if email is already in use
      const user = await pool.query('SELECT * FROM users WHERE email = $1', [email]);

      // Create user with encrypted password if email is not in use
      if (user.rowCount === 0) {
        bcrypt.hash(password, 8, async (err, hash) => {
          if (err) {
            return next(err);
          }

          try {
            // Insert user into users table and return it's data back
            const user = await pool.query('INSERT INTO users (email, password, first_name, last_name) VALUES ($1, $2, $3, $4) RETURNING *', [email, hash, first_name, last_name]);

            // Log user in after signup
            req.login(user, err => {
              if (err) {
                return next(err);
              }

              // Redirect user to home route **** may have to refactor for xync studio
              res.redirect(200, '/home');
            });
          } catch (err) {
            return next(err);
          }
        });
      } else {
        // Send error if email is already in use
        const err = new Error('Email is already in use.');
        err.statusCode = 422;
        return next(err);
      }
    } catch (err) {
      return next(err);
    }
  },
  userLogin: email => {
    return pool.query('SELECT * FROM users WHERE email = $1', [email]);
  },
  deserializeUser: id => {
    return pool.query('SELECT * FROM users WHERE id = $1', [id]);
  }
}

module.exports = query;