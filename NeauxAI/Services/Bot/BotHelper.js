const Common = require('../../Globals/Common');

module.exports = {

    FollowageCmd: function (username, message) {
        if (message != undefined) {
            let messageSplit = message.split(" ");
            if (messageSplit[1] != undefined) {
                let user = messageSplit[1].replace('@', '');
                Common.Api.Get('https://api.2g.be/twitch/followage/neauxpro/' + user + '?format=mwdhms', apiResult => {
                    Common.Chat.chat(apiResult);
                });
            } else {
                Common.Api.Get('https://api.2g.be/twitch/followage/neauxpro/' + username + '?format=mwdhms', apiResult => {
                    Common.Chat.chat(apiResult);
                });
            }
        }
    },

    MultiStreamCmd: function (username, message) {
        let messageSplit = message.split(" ");
        let streamList = "";
        if (messageSplit[1] != undefined) {
            for (let i = 1; i < messageSplit.length; i++) {
                streamList += (messageSplit[i].concat('/')).replace('@', '');
            }
            Common.Chat.chat("Don't miss a second of the action! See every angle: http://multistre.am/neauxpro/" + streamList);
        } else {
            Common.Chat.chat("Hey " + username + ", I didn't quite understand your !multi command. Use this syntax: !multi <streamername>")
        }

    },

    SetGameCmd: function (username, message) {
        let messageSplit = message.split(" ");
        messageSplit.shift();
        let gameArray = messageSplit;
        let game = gameArray.join('%20');
        if (game != undefined) {
            let request = 'https://api.twitch.tv/helix/games?name=' + game;
            Common.Api.getTwitchApi(request, data => {
                if (data.length > 0 && data[0].id != undefined) {
                    Common.Api.patchTwitchApi("https://api.twitch.tv/helix/channels?broadcaster_id=123456789", JSON.stringify({ "game_id": data[0].id }));
                } else {
                    Common.Chat.chat(username + " unable to find: " + gameArray.join(' '));
                }
            })
        }
    },

    SetTitleCmd: function (username, message) {
        let messageSplit = message.split(" ");
        messageSplit.shift();
        let title = messageSplit.join(' ');
        if (title != undefined && title != '') {
            if (title.length > 140) {
                Common.Chat.chat(username + " title is too long.");
            } else
                Common.Api.patchTwitchApi("https://api.twitch.tv/helix/channels?broadcaster_id=123456789", JSON.stringify({ "title": title }));
        } else {
            Common.Chat.chat(username + " unable change title.");
        }
    },

    ShoutOutCmd: function (message) {
        let messageSplit = message.split(" ");
        if (messageSplit[1] != undefined) {
            let username = messageSplit[1].replace('@', '');
            if (username != undefined) {
                let botObj = Common.BotCache.get("::shoutout::");
                if (botObj == null || botObj == undefined) {
                    Common.Chat.chat("You know who's cool? " + username + " is cool. I think you should check out their channel: twitch.tv/" + username);
                } else {
                    let rnd = Math.floor(Math.random() * botObj.ResponseLength)
                    Common.Chat.chat(eval(botObj.Response[rnd]));
                }
            }
        }
    },
}