const Common = require('../../Globals/Common'),
    Helper = require('./ApiHelper');

const Site = {
    Incoming: async function (apiData) {
        switch (apiData.apiRoute) {
            case 'isLive':
                apiData.data = {
                    isLive: Common.Config.channel.isLive
                };
                Common.ApiServer.emit(`api`, apiData);
                break;
            case 'commands':
                apiData.data = {
                    botCommands: Common.ApiServerCache.get('botCommandInfo'),
                    soundBoard: null,
                }
                Common.ApiServer.emit(`api_${apiData.id}`, apiData);
                break;
            case 'sendMail':
                console.log(apiData);
                Helper.SendEmail(apiData.data, result => {
                    apiData.data = { sendMailResult: result };
                    Common.ApiServer.emit(`api_${apiData.id}`, apiData);
                });
                break;
            default:
                break;
        }
        return;
    },

    Outgoing: function (data) {

        return;
    }
};

module.exports = Site;