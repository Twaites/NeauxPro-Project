const AuthManager = require('./Components/AuthManager'),
    ApiManager = require('./Components/ApiManager'),
    BotCacheClass = require('./Components/BotCache'),
    ConfigCacheManager = require('./Components/ConfigCacheManager'),
    Cors = require('cors'),
    Express = require('express'),
    StatusRouter = Express.Router(),
    NodeCache = require('node-cache'),
    TinyQueue = require('tiny-queue'),
    UserManager = require('./Components/UserManager');

var Api = new ApiManager(),
    ApiServerCache = new NodeCache(),
    Auth = new AuthManager(),
    BotCache = new BotCacheClass(),
    Chat = null,
    Config = require('./Config'),
    ConfigCache = new ConfigCacheManager(),
    DB = require('./Components/DatabaseManager'),
    EmailHandler = null,
    Events = null,
    EventQueue = new TinyQueue(),
    InstantQueue = new TinyQueue(),
    IpBlockCache = new NodeCache({ stdTTL: 43200, checkperiod: 1800 }),
    IpLogFailedCache = new NodeCache({ stdTTL: 120, checkperiod: 60 }),
    LoopWait = (s = 5) => new Promise(r => setTimeout(r, (s * 1000))),
    LoopWorker = require('./Components/Worker'),
    Users = new UserManager();

// Setting up Web and Api Server
Web = Express();
Web.use(Cors());
WebServer = require('http').createServer(Web);
ApiServer = require('socket.io')(WebServer, { origins: '*:*' });
Web.use('/api/v1', StatusRouter);

module.exports = { Api, ApiServer, ApiServerCache, Auth, BotCache, Chat, Config, ConfigCache, DB, EmailHandler, Events, EventQueue, InstantQueue, IpBlockCache, IpLogFailedCache, LoopWait, LoopWorker, Users, Web, WebServer };
