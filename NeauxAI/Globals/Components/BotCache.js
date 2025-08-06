const SQL = require('./DatabaseManager'),
    NodeCache = require('node-cache');

dbQuery = {
    select_BotCommands: 'SELECT "Command", "Response", "CommandType", "UserLevel", "Timeout", "TimeoutLevel","Link" FROM "BotCommands" JOIN "BotResponses" ON "BotCommands"."CommandID" = "BotResponses"."CommandID" WHERE "BotCommands"."Enabled" = true AND "BotResponses"."Enabled" = true GROUP BY "Command","Response","CommandType","UserLevel","Timeout","TimeoutLevel","Link" ORDER BY "Command","Link" ASC;',
}

class BotCache {
    constructor() {
        this.cache = new NodeCache();
        this.hydrateBotCache();
    };


    get(command) {
        let data = this.cache.get(command.toLowerCase());
        return data == undefined ? null : data;
    }

    hydrateBotCache() {
        this.cache.flushAll();
        let query = {
            text:
                dbQuery.select_BotCommands,
            rowMode:
                'array'
        };
        SQL.QueryDB(query, dbData => {
            for (var i = 0; i < dbData.rowCount; i++) {
                let commandTemp = dbData.rows[i][0];
                let respObjList = [];
                while (i < dbData.rowCount && commandTemp == dbData.rows[i][0]) {
                    respObjList.push(dbData.rows[i][1]);
                    i++;
                }
                i--;
                let botObj = {
                    Command: dbData.rows[i][0],
                    Response: respObjList,
                    Type: dbData.rows[i][2],
                    UserLevel: SQL.ParseUserLevelEnum(dbData.rows[i][3]),
                    LastUsed: (new Date),
                    Timeout: dbData.rows[i][4],
                    TimeoutLevel: dbData.rows[i][5],
                    ResponseLength: respObjList.length
                };
                this.cache.set(botObj.Command, botObj);
            };
            console.log('[BOTCACHE LOG]: ' + dbData.rowCount + ' responses cached.');
        });
    }

    set(command, data){
        this.cache.set(command.toLowerCase(), data);
    }

}

module.exports = BotCache;