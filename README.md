## Requirements

* ### Install Nodejs
    1. Click [here](https://nodejs.org/en/download/) to download Nodejs and install it onto your local machine.
    2. After installation, type `node -v` on your terminal/command line.
    3. If a version number shows up, you have successfully installed Nodejs onto your local machine. eg `v10.16.0`.

* ### Install Postgresql 

    1. Download PostgreSQL [here](https://www.postgresql.org/download/).
    2. Follow the [instructions](http://www.postgresqltutorial.com/install-postgresql/) to complete the setup.

* ### Configure dev.js file
    1. Inside the `config` folder, create a file named `dev.js`.
    2. Inside the `dev.js` file, copy & paste the following code.
    3. For `database`, use the name of the database that you have created on Postgresql
    4. For `db_username` & `db_password`, use the credential that you have provided during installation.
    ```
    module.exports = {
        user: {
            database: 'YOUR_USER_DB_NAME',
            db_username: 'YOUR_USER_DB_USERNAME',
            db_password: 'YOUR_USER_DB_PASSWORD',
            db_host: 'YOUR_USER_DB_HOST',
            db_port: 'YOUR_USER_DB_PORT'
        },
        content: {
            database: 'YOUR_CONTENT_DB_NAME',
            db_username: 'YOUR_CONTENT_DB_USERNAME',
            db_password: 'YOUR_CONTENT_DB_PASSWORD',
            db_host: 'YOUR_CONTENT_DB_HOST',
            db_port: 'YOUR_CONTENT_DB_PORT'
        }
    };
    ```
* ### Create files folder with subfolders
    1. On the root directory, create a folder named `files`.
    2. Inside `files` folder, create 3 subfolders and name them as such:
        * `9d3447fc-e4b5-4687-9f69-017cdee3a7b8`
        * `651dfce3-7412-4982-b4de-0fcf27036609`
        * `be3cda23-f2cc-4c33-9e40-10a6ffac5977`
    3. These folders represent each guid/type_id of the files.
    4. New files uploaded through CMS will be saved here.

## How to use
1. Clone the repo onto your local machine.
2. On your terminal/command line, change directory (`cd`) into the cloned repository.
3. Run `npm install` inside the root folder.
4. After installation has finished, type `cd client` on your command line to go into the client folder.
5. Run `npm install` inside the client folder.
6. After installation has finished, type `cd ..` to go back to the root folder.
7. Run `npm run dev` to start the app.
8. After a few seconds, a new internet window will open to `http://localhost:3000`.