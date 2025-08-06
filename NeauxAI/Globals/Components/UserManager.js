var ApiManager = require('./ApiManager'),
    Api = new ApiManager(),
    Config = require('../Config'),
    SQL = require('./DatabaseManager'),
    NodeCache = require('node-cache');

const dbQuery = {
    insert_NewUser: 'INSERT INTO "Users" ("ID", "Name", "OriginName", "UserType", "Broadcaster", "ProfilePicture") VALUES($1, $2, $2, $3, $4, $5) ON CONFLICT ("ID") DO UPDATE SET "Name" = ($2);',
    select_RecentUserData: 'SELECT "Name", "ID", "UserLevel" FROM "Users" WHERE "Disabled" = false ORDER BY "LastSeen" DESC LIMIT 1000;',
    select_IndividualUserData: 'SELECT "Name", "ID", "UserLevel" FROM "Users" WHERE "Disabled" = false AND LOWER("Name") = ($1)',
}

class Users {
    constructor() {
        this.cache = new NodeCache({ stdTTL: 14400, checkperiod: 1800 });
        this.hydrateUserCache();
    }

    async get(username, cb) {
        let cacheData = this.cache.get(username.toLowerCase());
        if (cacheData != undefined) {
            cb(cacheData);
        } else {
            this.getUserFromDB(username, async data => {
                if (data == null) {
                    this.getUserFromTwitchApi(username, async data => {
                        if (data != null) {
                            this.storeUserInDB(data);
                            var userObj = {};
                            userObj.ID = data.id;
                            userObj.DisplayName = data.display_name;
                            userObj.UserLevel = 6;
                            userObj.BotCmdTimeout = new Map();
                            this.cache.set(data.display_name.toLowerCase(), userObj);
                            cb(userObj);
                        } else {
                            cb(null);
                        }
                    });
                } else {
                    cb(data);
                }
            });
        }
    }

    set(username, obj) {
        this.cache.set(username, obj);
    }

    checkCache(username) {
        return result = this.cache.get(username.toLowerCase()) != undefined ? true : false;
    }

    clearCache() {
        this.cache.flushAll();
    }

    getAllCachedUsers() {
        return this.cache.keys();
    }

    async getUserFromDB(username, cb) {
        var result = null;
        let query = {
            text:
                dbQuery.select_IndividualUserData,
            values: [
                username.toLowerCase(),
            ]
        }
        await SQL.QueryDB(query, async data => {
            var userObj = {};
            if (data.rows.length != 0) {
                userObj.ID = data.rows[0].ID;
                userObj.DisplayName = data.rows[0].Name;
                userObj.UserLevel = data.rows[0].UserLevel == null ? 6 : data.rows[0].UserLevel;
                userObj.BotCmdTimeout = new Map();
                this.cache.set(data.rows[0].Name.toLowerCase(), userObj);
                result = userObj;
            }
            cb(result);
        });
    }
    async getUserFromTwitchApi(username, cb) {
        let request = Config.twitchApi.helixUrl + 'users?login=' + username;
        if (username.indexOf(' ') < 0) {
            await Api.getTwitchApi(request, async data => {
                if (data.length > 0) {
                    cb(data[0]);
                } else {
                    cb(null);
                }
            });
        } else {
            cb(null);
        }
    }

    hydrateUserCache() {
        this.cache.flushAll();
        SQL.QueryDB(dbQuery.select_RecentUserData, data => {
            data.rows.forEach(user => {
                var userObj = {};
                userObj.ID = user.ID;
                userObj.DisplayName = user.Name;
                userObj.UserLevel = user.UserLevel == null ? 6 : user.UserLevel;
                userObj.BotCmdTimeout = new Map();
                this.cache.set(user.Name.toLowerCase(), userObj);
            });
            console.log('[USER LOG]: ' + data.rows.length + ' users cached.');
        });
    }

    async storeUserInDB(data) {
        let statement = {
            text:
                dbQuery.insert_NewUser,
            values: [
                data.id,
                data.display_name,
                SQL.NullOrEmptyData(data.type),
                SQL.NullOrEmptyData(data.broadcaster_type),
                data.profile_image_url,
            ]
        }
        SQL.UpdateDB(statement);
    }


}

module.exports = Users;