module.exports = {
  user: {
    database: process.env.USER_DATABASE,
    db_username: process.env.USER_DB_USERNAME,
    db_password: process.env.USER_DB_PASSWORD,
    db_host: process.env.USER_DB_HOST,
    db_port: process.env.USER_DB_PORT
  },
  content: {
    database: process.env.CONTENT_DATABASE,
    db_username: process.env.CONTENT_DB_USERNAME,
    db_password: process.env.CONTENT_DB_PASSWORD,
    db_host: process.env.CONTENT_DB_HOST,
    db_port: process.env.CONTENT_DB_PORT
  }
};