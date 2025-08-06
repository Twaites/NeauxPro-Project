const Common = require('../../Globals/Common'),
    ApiRouter = require('./ApiRouter'),
    Helper = require('./ApiHelper'),
    allowedIps = '';

function LogIpFailure(ip) {
    let ipCount = Common.IpLogFailedCache.get((ip.toString()).toLowerCase()),
        ipString = (ip.toString()).toLowerCase();
    if (ipCount == undefined) {
        Common.IpLogFailedCache.set(ipString, 1);
    } else {
        Common.IpLogFailedCache.set(ipString, ipCount + 1);
        if (ipCount == 10)
            Common.IpBlockCache.set(ipString, (new Date).toUTCString())
    }
}

function ApiServer() {

    Helper.PopulateHudData();
    Helper.PopulateWebData();

    Common.ApiServer.on('connection', ApiNode => {
        ApiNode.on('authRequest', async requestData => {
            let id = requestData.id,
                ip = requestData.ip,
                token = requestData.token,
                webkeyName = requestData.webkeyName,
                ipBypass = false;

            if (ip.toString() == allowedIps) {
                ipBypass = true;
            }

            if (ip != undefined && id != undefined && webkeyName != undefined && token != undefined) {
                if (!Common.IpBlockCache.has(ip.toString())) {
                    if (Common.Auth.checkWebKeyToken(webkeyName, token) || ipBypass == true) {
                        Common.ApiServer.emit(`authResult_${id}`, { status: true });
                        ApiNode.join(Common.Auth.getChannelRoomId(webkeyName));
                        console.log(requestData);
                    } else {
                        LogIpFailure(ip);
                        console.log("[API SERVER LOG]: Failed auth.");
                        Common.ApiServer.emit(`authResult_${id}`, { status: false });
                    }
                } else {
                    console.log("[API SERVER LOG]: IP on block list.");
                    Common.ApiServer.emit(`authResult_${id}`, { status: false });
                }
            }
        });

        ApiNode.on('apiPost', async apiPostData => {
            let id = apiPostData.id,
                ip = apiPostData.ip,
                host = apiPostData.host,
                token = apiPostData.token,
                webkeyName = apiPostData.webkeyName,
                ipBypass = false;

            if (ip.toString() == allowedIps) {
                ipBypass = true;
            }

            if (ip != undefined && id != undefined && webkeyName != undefined && token != undefined) {
                if (!Common.IpBlockCache.has(ip.toString())) {
                    if (Common.Auth.checkWebKeyToken(webkeyName, token) || ipBypass == true) {
                        if (host.includes('neauxpro.com') || host.includes('localhost')) {
                            ApiRouter.Incoming(apiPostData);
                        } else {
                            console.log("[API SERVER LOG]: Not a valid host.");
                        }
                    } else {
                        LogIpFailure(ip);
                        console.log("[API SERVER LOG]: Failed post call.");
                    }
                } else {
                    console.log("[API SERVER LOG]: IP on block list.");
                }
            }
        });

        ApiNode.on('apiGet', async apiGetData => {
            console.log(apiGetData);
            if (apiGetData.webkeyName != undefined && apiGetData.apiRoute != undefined) {
                ApiRouter.Incoming(apiGetData);
            } else {
                console.log("[API SERVER LOG]: Not enough info to route Api Request.");
            }
        });

        ApiNode.on('apiSendMail', async apiSendMail => {
            console.log(apiSendMail);
            if (apiSendMail.webkeyName == 'site' && apiSendMail.path == 'contact' && apiSendMail.apiRoute == 'sendMail') {
                ApiRouter.Incoming(apiSendMail);
            } else {
                console.log("[API SERVER LOG]: Not enough info to route Send Mail Request.");
                apiSendMail.data = { sendMailResult: false };
                Common.ApiServer.emit(`api_${apiSendMail.id}`, apiSendMail);
            }
        });
    });
}

module.exports = ApiServer;