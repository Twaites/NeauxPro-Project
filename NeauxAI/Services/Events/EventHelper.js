const Common = require('../../Globals/Common');

module.exports = {
    // -- ShoutOut Functions
    AutoShoutOutCmd: function (userObj, shoutType) {
        // Auto Shoutout after 15-30 Seconds 
        let rndTimeout = Math.floor(15 + (Math.random() * 15)) * 1000;
        setTimeout(() => {
            if (shoutType == "raid" && userObj != null) {
                let request = Common.Config.twitchApi.helixUrl + 'users/follows?from_id=123456789&to_id=' + userObj.ID;
                Common.Api.getTwitchApi(request, apiResult => {
                    if (apiResult.total > 0) {
                        let botObj = Common.BotCache.get("::auto-shoutout-raid-following::");
                        if (botObj == null) {
                            Common.Chat.chat("I follow " + userObj.DisplayName + " and I think you should too! Not just because they raided me either. Kappa twitch.tv/" + userObj.DisplayName);
                        } else {
                            let rnd = Math.floor(Math.random() * botObj.ResponseLength)
                            Common.Chat.chat(eval(botObj.Response[rnd]));
                        }
                    } else {
                        let botObj = Common.BotCache.get("::auto-shoutout-raid::")
                        if (botObj == null) {
                            Common.Chat.chat(userObj.DisplayName + " thank you again for the raid!!! Team please take a moment to check out " + userObj.DisplayName + "'s channel: twitch.tv/" + userObj.DisplayName);
                        } else {
                            let rnd = Math.floor(Math.random() * botObj.ResponseLength)
                            Common.Chat.chat(eval(botObj.Response[rnd]));
                        }
                    }
                });
            };
            if (shoutType == "host" && userObj != null) {
                let request = Common.Config.twitchApi.helixUrl + 'users/follows?from_id=123456789&to_id=' + userObj.ID;
                Common.Api.getTwitchApi(request, apiResult => {
                    if (apiResult.total > 0) {
                        let botObj = Common.BotCache.get("::auto-shoutout-host-following::");
                        if (botObj == null) {
                            Common.Chat.chat("I follow " + userObj.DisplayName + " and I think you should too! Not just because they hosted me either. Kappa twitch.tv/" + userObj.DisplayName);
                        } else {
                            let rnd = Math.floor(Math.random() * botObj.ResponseLength)
                            Common.Chat.chat(eval(botObj.Response[rnd]));
                        }
                    } else {
                        let botObj = Common.BotCache.get("::auto-shoutout-host::");
                        if (botObj == null) {
                            Common.Chat.chat(userObj.DisplayName + " thank you again for the host!!! Team please take a moment to check out " + userObj.DisplayName + "'s channel: twitch.tv/" + userObj.DisplayName);
                        } else {
                            let rnd = Math.floor(Math.random() * botObj.ResponseLength)
                            Common.Chat.chat(eval(botObj.Response[rnd]));
                        }
                    }
                });
            };
        }, rndTimeout);
    },

    GetUserCategory: async function (username, cb) {
        Common.Users.get(username, userObj => {
            let req = Common.Config.twitchApi.helixUrl + `channels?broadcaster_id=${userObj.ID}`;
            Common.Api.getTwitchApi(req, response => {
                cb(response[0].game_name);
            })
        });

    },

    GiphyCmd: function (username, link, channelPointId) {
        if (link.includes("https://media.giphy.com/media/")) {
            var gifId = link.replace("https://media.giphy.com/media/", "").split("/")[0];
            Common.Api.Get(Common.Config.giphy.apiUrl + gifId + '?api_key=' + Common.Auth.getToken('apiKey-giphy'), apiResult => {
                if (["y", "g", "pg"].includes(apiResult.data.rating.toLowerCase()) && apiResult.data.type.toLowerCase() == "gif") {
                    let apiDataObj = {
                        type: 'cp-giphy',
                        routing: ['stream', 'streamAssistant'],
                        data: {
                            username: username,
                            url: apiResult.data.images.original.url,
                            height: apiResult.data.images.original.height,
                            width: apiResult.data.images.original.width
                        },
                        loopTime: Math.max(Math.ceil(parseInt(apiResult.data.images.original.frames) / 15), 5)
                    }
                    Common.InstantQueue.push(apiDataObj);
                } else {
                    if (!["y", "g", "pg"].includes(apiResult.data.rating.toLowerCase())) {
                        Common.Chat.chat(username + " your gif didn't meet the rating requirements. Only Y, G and PG ratings are accepted. Don't worry you can try again with another gif! I've already refunded your gold!");
                    } else {
                        Common.Chat.chat("Ooops, " + username + " I had a problem processing your gif. Sorry. Don't worry you can try again with another gif! I've already refunded your gold!");
                    }
                    Common.Api.patchTwitchApi(Common.Config.giphy.channelPointsUrl + channelPointId, JSON.stringify({ "status": "CANCELED" }));
                }
            });
        } else {
            Common.Chat.chat("Ooops, " + username + " I didn't understand your link. Sorry. I've already refunded your gold!");
            console.log("[EVENT LOG]: Can't understand giphy link: " + link);
            Common.Api.patchTwitchApi(Common.Config.giphy.channelPointsUrl + channelPointId, JSON.stringify({ "status": "CANCELED" }));
        }
    },
}