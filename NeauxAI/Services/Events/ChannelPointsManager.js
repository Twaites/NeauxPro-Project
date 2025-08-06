const Common = require('../../Globals/Common'),
    Helper = require('./EventHelper');

function ChannelPointsManager(data) {
    let apiDataObj = {
        type: 'channelpoints',
        routing: ['stream', 'streamAssistant'],
        data: {
            type: null,
            cost: data.reward.cost,
            id: data._id,
            username: data.user.display_name,
            custom: data.user_input == undefined ? null : data.user_input,
        },
        loopTime: 8
    }

    switch (data.reward.id) {
        case "hash1":
            console.log('Confetti Cannon');
            apiDataObj.data.type = 'confetti';
            Common.InstantQueue.push(apiDataObj);
            break;

        case "hash2":
            console.log('Sit Up Straight');
            apiDataObj.data.type = 'posture';
            Common.InstantQueue.push(apiDataObj);
            break;

        case "hash3":
            console.log('Sit Up Straight');
            apiDataObj.data.type = 'posture';
            Common.InstantQueue.push(apiDataObj);
            break;

        case "hash4":
            console.log('Hydrate');
            apiDataObj.data.type = 'hydrate';
            Common.InstantQueue.push(apiDataObj);
            break;

        case "hash5":
            console.log('Gun Game');
            apiDataObj.data.type = 'gun';
            Common.InstantQueue.push(apiDataObj);
            break;

        case "hash6":
            console.log('Custom Character');
            apiDataObj.data.type = 'character';
            Common.InstantQueue.push(apiDataObj);
            break;

        case "hash7":
            console.log('Drop It');
            apiDataObj.data.type = 'drop';
            Common.InstantQueue.push(apiDataObj);
            break;

        case "hash8":
            console.log('BeanBoozled');
            apiDataObj.data.type = 'beanboozled';
            Common.InstantQueue.push(apiDataObj);
            break;

        case "hash9":
            console.log('Timeout Someone');
            apiDataObj.data.type = 'timeout';
            Common.InstantQueue.push(apiDataObj);
            break;

        case "hash10":
            console.log('Chug a Glass of Water');
            apiDataObj.data.type = 'chug';
            Common.InstantQueue.push(apiDataObj);
            break;

        case "hash11":
            console.log('Hand Cam');
            apiDataObj.data.type = 'handCam';
            Common.InstantQueue.push(apiDataObj);
            break;

        case "hash12":
            console.log('12 Hour Fortnite');
            apiDataObj.data.type = 'fortnite';
            Common.InstantQueue.push(apiDataObj);
            break;

        case "hash13":
            console.log("Giphy");
            Helper.GiphyCmd(data.user.display_name, data.user_input, data.id);
            break;

        default:
            console.log(data);
            break;
    }
}

module.exports = ChannelPointsManager;