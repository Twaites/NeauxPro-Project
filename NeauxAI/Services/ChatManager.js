const Common = require('../Globals/Common'),
    ApiServer = require('./Api/ApiServer'),
    BotLogic = require('./Bot/BotLogic'),
    IRC = require('twitch-irc-lite');

const dbQuery = {
    insert_NewMessage: 'INSERT INTO "Messages" ("ID", "DateTime", "Message") VALUES($1, $2, $3)',
}

function AddMessage(username, message, time = (new Date).toUTCString()) {
    Common.Users.get(username, userObj => {
        let statement = {
            text:
                dbQuery.insert_NewMessage,
            values: [
                userObj.ID,
                time,
                message
            ]
        };

        if (username == 'neauxpro') {
            if (Common.Config.channel.isLive)
                Common.DB.UpdateDB(statement);
        } else {
            Common.DB.UpdateDB(statement);
        }
    });
}

function NewMsgPing(username) {
    if (username == 'neauxpro' || username != 'neauxbot') {
        let temp = {
            apiRoute: 'newMsg',
            data: username,
            config: Common.ConfigCache.getAllApiArray(),
        }
        Common.ApiServer.to(Common.Auth.getChannelRoomId('streamassistant')).emit(`api`, temp);
    }
}


function ChatManager() {

    Common.Chat = new IRC(
        Common.Auth.getToken('oauth-neauxbot'),
        'neauxbot');

    Common.Chat.join('neauxpro');

    Common.Chat.chatEvents.addListener('message', function (channel, username, message) {
        AddMessage(username, message);
        BotLogic(username, message);
        NewMsgPing(username);
    });

}

module.exports = ChatManager;