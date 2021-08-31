module.exports = {
  apps : [{
    name: "app",
    script: "./app.js",
    watch: ["server", "client", "config"],
    // Delay between restart
    watch_delay: 1000,
    ignore_watch : ["logs/", "node_modules", "client/node_modules", "client/public/icon"],
    watch_options: {
        "followSymlinks": false
    }
  }]
}