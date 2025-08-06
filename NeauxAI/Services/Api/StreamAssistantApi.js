const Common = require('../../Globals/Common'),
    Helper = require('./ApiHelper');

const StreamAssistant = {
    Incoming: function (apiData) {
        switch (apiData.apiRoute) {
            case 'customTweet':
                Helper.CustomGoingLiveTweet(apiData.data.msg, res => {
                    apiData.data = {
                        result: res
                    };
                    apiData.config = Common.ConfigCache.getAllApiArray();
                    Common.ApiServer.to(Common.Auth.getChannelRoomId('streamassistant')).emit(`api_${apiData.id}`, apiData);
                    console.log(Common.Config.twitter.customTweet);
                });

                break;

            case 'addQuote':
                Helper.AddQuote(apiData.data.quote);
                break;

            case 'restartDyno':
                Common.Api.restartDyno();
                break;

            case 'getConfig':
                let temp = {
                    apiRoute: 'getConfig',
                    data: null,
                    config: Common.ConfigCache.getAllApiArray(),
                }
                Common.ApiServer.to(Common.Auth.getChannelRoomId('streamassistant')).emit(`api`, temp);
                break;

            case 'configChange':
                Helper.ConfigChange(key, val, newConfig => {
                    let temp = {
                        apiRoute: 'newConfig',
                        data: null,
                        config: newConfig
                    }
                    Common.ApiServer.to(Common.Auth.getChannelRoomId('streamassistant')).emit(`api`, temp);
                });

                break;
            default:
                break;
        }
    },

    Outgoing: function (apiData) {
        switch (apiData.type) {
            case 'event':
                let temp = {
                    apiRoute: 'event',
                    data: apiData.data,
                    config: Common.ConfigCache.getAllApiArray(),
                }
                Common.ApiServer.to(Common.Auth.getChannelRoomId('streamassistant')).emit(`api`, temp);
                break;

            case 'channelpoints':
                let temp1 = {
                    apiRoute: 'channelpoints',
                    data: apiData.data,
                    config: Common.ConfigCache.getAllApiArray(),
                }
                Common.ApiServer.to(Common.Auth.getChannelRoomId('streamassistant')).emit(`api`, temp1);
                break;

            default:
                break;
        }
        return;
    }
};

module.exports = StreamAssistant;