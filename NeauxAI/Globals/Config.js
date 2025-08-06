// Global config values for NeauxAI
var config = {};

config.charity = {
  campaignTag: 'ADAA'
}

// Database connection info
config.dbInfo = {
  user: '',
  host: '',
  database: '',
  newDatabase: '',
  password: '',
  port: ''
};

config.giphy = {
  apiUrl: 'https://api.giphy.com/v1/gifs/',
  channelPointsUrl: ''
};
// Default that we're not streaming
config.channel = {
  isLive: false,
  streamId: null
};

// Heroku Token
config.herokuApi = {
  bearerToken: null,
};

// Connection token for Streamlabs API
config.streamlabs = {
  debugEvents: [
    "connect",
    "connect_error",
    "connect_timeout",
    "disconnect",
    "error"
  ]
};

// Connection info for Twitch API
config.twitchApi = {
  bearerToken: null,
  chattersUrl: 'https://tmi.twitch.tv/group/user/neauxpro/chatters',
  clientId: '',
  helixUrl: 'https://api.twitch.tv/helix/',
  neauxProId: '',
  oAuthUrl: 'https://id.twitch.tv/oauth2/token?',
  twitchTokenGenUrl: 'https://twitchtokengenerator.com/api/refresh/'
};

config.twitter = {
  customTweet: null
}
// Connection info for Express Web Service
config.web = {
  host: '0.0.0.0',
  port: (process.env.PORT || 5000)
};


module.exports = config;