const { Router } = require('express');
const Common = require('../../Globals/Common'),
    Site = require('./SiteApi'),
    Stream = require('./StreamApi'),
    StreamAssistant = require('./StreamAssistantApi');

function Incoming(requestData) {
    switch (requestData.webkeyName.toLowerCase()) {
        case 'site':
            Site.Incoming(requestData);
            break;

        case 'stream':
            Stream.Incoming(requestData);
            break;

        case 'streamassistant':
            StreamAssistant.Incoming(requestData);
            break;

        default:
            console.log('[API ROUTER]: Unable to route incoming api.');
            console.log(requestData);
            break;
    }
}

function Outgoing(apiDataObj) {
    apiDataObj.routing.forEach(route => {
        switch (route.toLowerCase()) {
            case 'site':
                Site.Outgoing(apiDataObj);
                break;

            case 'stream':
                Stream.Outgoing(apiDataObj);
                break;

            case 'streamassistant':
                StreamAssistant.Outgoing(apiDataObj);
                break;

            default:
                console.log('[API ROUTER]: Unable to route outgoing api.');
                console.log(apiDataObj);
                break;
        }
    });
}

module.exports = { Incoming, Outgoing };