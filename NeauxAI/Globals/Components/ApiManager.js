var Axios = require('axios'),
    Config = require('../Config');

function recursiveTwitchApiCalls(req, data = [], cursor) {
    return Axios.get(req + (cursor ? '&after=' + cursor : ''), {
        headers:
        {
            'Client-ID': Config.twitchApi.clientId,
            'Authorization': 'Bearer ' + Config.twitchApi.bearerToken,
        },
    }).then(response => {
        if (response.status == 200) {
            response.data.data.forEach(item => {
                data.push(item);
            });
            if (response.data.pagination == undefined || response.data.pagination.cursor == undefined) {
                return data;
            }
            return recursiveTwitchApiCalls(req, data, response.data.pagination.cursor);
        } else {
            console.log('[API LOG]: Error with twitchApi request.');
            console.log(response);
        }
    });
}

class ApiManager {
    constructor() {
        this.ApiCalls = Axios;
    }

    async Get(request, cb) {
        var result = null;
        await this.ApiCalls.get(request).then(function (apiResult) {
            if (apiResult.status != 200) {
                console.log('[API LOG]: Error with get request.');
                console.log(apiResult);
            } else {
                result = apiResult.data;
            }
        });
        cb(result);
    }

    async Post(request, cb) {
        var result = null;
        await this.ApiCalls.post(request).then(apiResult => {
            if (apiResult.status != 200) {
                console.log('[API LOG]: Error with post request.');
                console.log(apiResult);
            } else {
                result = apiResult.data;
            };
        });
        cb(result);
    };

    async getTwitchApi(request, cb) {
        recursiveTwitchApiCalls(request).then(data => cb(data));
    }

    async patchTwitchApi(request, data) {
        await this.ApiCalls.patch(request, data, {
            headers:
            {
                'Client-ID': Config.twitchApi.clientId,
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + Config.twitchApi.bearerToken,
            },
        }).then(apiResult => {
            if (apiResult.status != 200 && apiResult.status != 204) {
                console.log('[API LOG]: Error with patch request.');
                console.log(apiResult);
            };
        });
    }

    restartDyno() {
        this.ApiCalls.delete('https://api.heroku.com/apps/neauxai/dynos', {
            headers:
            {
                'Accept': 'application/vnd.heroku+json; version=3',
                'Authorization': 'Bearer ' + Config.herokuApi.bearerToken,
            },
        }).then(apiResult => {
            if (apiResult.status != 202) {
                console.log('[SYSTEM LOG]: Error with restart request.');
                console.log(apiResult);
            };
        });
    }
}

module.exports = ApiManager;