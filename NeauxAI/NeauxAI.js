var Common = require('./Globals/Common'),
    ApiServer = require('./Services/Api/ApiServer'),
    BillboardManager = require('./Services/BillboardManager'),
    ChatManager = require('./Services/ChatManager'),
    EmailHandler = require('./Services/EmailHandler'),
    EventHandler = require('./Services/Events/EventHandler'),
    StreamMonitor = require('./Services/StreamMonitor'),
    TwitterHandler = require('./Services/TwitterHandler'),
    UDM = require('./Services/UserDataManager'),
    QueueManager = require('./Services/QueueManager');

// Start API Server
Common.Web.get('/', (req, res) => res.send('Api Online!'));
Common.WebServer.listen(Common.Config.web.port);
console.log(`[WEBSERVER LOG]: ApiServer is listening on port ${Common.Config.web.port}!`);

// Start Services after 5 seconds.
setTimeout(() => {
    ApiServer();
    BillboardManager();
    ChatManager();
    EmailHandler();
    EventHandler();
    StreamMonitor();
    TwitterHandler();
    UDM.UserDataManager();
    QueueManager();
}, 5000);
