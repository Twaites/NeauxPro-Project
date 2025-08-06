var ApiManager = require('./ApiManager'),
    Api = new ApiManager(),
    Config = require('../Config'),
    SQL = require('./DatabaseManager'),
    NodeCache = require('node-cache');

const dbQuery = {
    select_AuthData: 'SELECT * FROM "Auth" ORDER BY "Name";',
    update_AuthToken: 'UPDATE "Auth" SET "Token" = ($1), "RefreshDate" = ($2), "Custom1" = ($3), "Custom2" = ($4) WHERE "Name" = ($5) AND "Type" = \'Bearer\';',
}

class AuthManager {
    constructor() {
        this.cache = new NodeCache();
        SQL.QueryDB(dbQuery.select_AuthData, data => {
            data.rows.forEach(item => {
                var authObj = {};
                authObj.token = item.Token;
                authObj.custom = item.Custom1;
                authObj.custom1 = item.Custom2;
                this.cache.set((item.Type + "-" + item.Name).toLowerCase(), authObj);
               /* 
                if (item.RefreshDate != null)
                    this.refreshToken(item);
                */
                if ((item.Type + "-" + item.Name).toLowerCase() == 'bearer-neauxpro')
                    Config.twitchApi.bearerToken = item.Token;
                if ((item.Type + "-" + item.Name).toLowerCase() == 'oauth-heroku')
                    Config.herokuApi.bearerToken = item.Token;
            });
            console.log('[AUTH LOG]: ' + data.rows.length + ' tokens cached.');
        });
    }

    getToken(name) {
        let data = this.cache.get(name.toLowerCase());
        return data == undefined ? null : data.token;
    }

    getChannelRoomId(name) {
        let data = this.cache.get(('webkey-' + name).toLowerCase());
        return data == undefined ? null : data.custom;
    }

    checkWebKeyToken(name, token) {
        let data = this.cache.get(('webkey-' + name).toLowerCase());
        if (data == undefined) {
            return false;
        } else {
            let tokensList = data.token.split(','),
                result = false;
            for (let i = 0; i <= tokensList.length; i++) {
                if (i == tokensList.length) {
                    return result;
                } else {
                    result = tokensList[i] == token ? true : result;
                }
            }

        }
    }

    refreshToken(auth) {
        // Refresh any tokens older than 2 weeks
        let twoWeeks = new Date();
        twoWeeks.setDate(twoWeeks.getDate() - 14);

        if (auth.RefreshDate < twoWeeks) {
            switch (auth.Name.toLowerCase()) {
                case 'neauxpro':
                    let req = Config.twitchApi.twitchTokenGenUrl + auth.Custom1; // Custom1 being our refresh key
                    Api.Post(req, data => {
                        let statement = {
                            text:
                                dbQuery.update_AuthToken,
                            values: [
                                data.token,
                                (new Date).toUTCString(),
                                data.refresh,
                                data.client_id,
                                auth.Name
                            ]
                        };
                        SQL.UpdateDB(statement);
                    });
                    break;
                default:
                    console.log('[AUTH LOG]: Hit default switch statement for token refresh.')
                    console.log(auth);
                    break;
            }
        }
        return;
    }
}

module.exports = AuthManager;