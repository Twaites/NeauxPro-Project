const Common = require('../../Globals/Common'),
    Helper = require('./ApiHelper');

const Stream = {
    Incoming: function (apiData) {
        switch (apiData.apiRoute) {
            case 'clips':
                Helper.GetClips(clips => {
                    apiData.data = {
                        clips: clips
                    };
                    apiData.config = Common.ConfigCache.getAllApiArray();
                    Common.ApiServer.to(Common.Auth.getChannelRoomId('stream')).emit(`api_${apiData.id}`, apiData);
                })
                break;
            case 'hudData':
                Helper.GetHudData(data => {
                    apiData.data = {
                        hudData: data
                    }
                    apiData.config = Common.ConfigCache.getAllApiArray();
                    Common.ApiServer.to(Common.Auth.getChannelRoomId('stream')).emit(`api_${apiData.id}`, apiData);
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
                Common.ApiServer.to(Common.Auth.getChannelRoomId('stream')).emit(`api`, temp);

                Helper.GetHudData(async data => {
                    await Common.LoopWait(5);
                    let temp1 = {
                        apiRoute: 'hudData',
                        data: {
                            hudData: data
                        },
                        config: Common.ConfigCache.getAllApiArray(),
                    }
                    Common.ApiServer.to(Common.Auth.getChannelRoomId('stream')).emit(`api`, temp1);
                });
                break;

            case 'channelpoints':
                let temp2 = {
                    apiRoute: 'channelpoints',
                    data: apiData.data,
                    config: Common.ConfigCache.getAllApiArray(),
                }
                Common.ApiServer.to(Common.Auth.getChannelRoomId('stream')).emit(`api`, temp2);
                break;

            case 'billboard':
                let temp3 = {
                    apiRoute: 'billboard',
                    data: apiData.data,
                    config: Common.ConfigCache.getAllApiArray(),
                }
                Common.ApiServer.to(Common.Auth.getChannelRoomId('stream')).emit(`api`, temp3);
                break;

            default:
                break;
        }
        return;
    }
};

module.exports = Stream;