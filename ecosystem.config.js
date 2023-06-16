module.exports = {
    apps: [{
            name: "zinnoSPACE-Server",
            script: "./app.js",
            watch: ["server", "config"],
            // Delay between restart
            watch_delay: 60000,
            ignore_watch: ["logs/", "node_modules"],
            watch_options: {
                "followSymlinks": false
            },
            env:{
                NODE_ENV: 'production',
            }
        },
        {
            name: "zinnoSPACE-Client",
            script: "npx serve -s ./client/build",
            watch: ["client", "config"],
            // Delay between restart
            watch_delay: 60000,
            ignore_watch: ["logs/", "client/node_modules", "client/public/icon"],
            watch_options: {
                "followSymlinks": false
            },
            env:{
                NODE_ENV: 'production',
            }
        }
    ]
}