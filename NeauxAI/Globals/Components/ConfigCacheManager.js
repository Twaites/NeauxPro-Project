var SQL = require('./DatabaseManager'),
    NodeCache = require('node-cache');

const dbQuery = {
    insert_ConfigValue: 'INSERT INTO "Config" ("ConfigKey", "ConfigValue") VALUES ($1, $2) ON CONFLICT ("ConfigKey") DO UPDATE SET "ConfigValue" = ($2);',
    select_ConfigData: 'SELECT * FROM "Config";'
}

class ConfigCache {
    constructor() {
        this.cache = new NodeCache();
        this.hydrateConfigCache();
    }

    set(key, val) {
        this.cache.set(key.toLowerCase(), val);
        let statement = {
            text:
                dbQuery.insert_ConfigValue,
            values: [
                key,
                val
            ]
        }
        SQL.UpdateDB(statement);
    }

    get(key) {
        return this.cache.get(key.toLowerCase());
    }

    getAllApiArray() {
        let temp = new Map();
        this.cache.keys().forEach(key => {
            temp.set(key, this.get(key));
        })
        return JSON.stringify(Array.from(temp));
    }


    hydrateConfigCache() {
        this.cache.flushAll();
        SQL.QueryDB(dbQuery.select_ConfigData, data => {
            data.rows.forEach(config => {
                this.cache.set(config.ConfigKey.toLowerCase(), config.ConfigValue);
            });
            console.log('[CONFIG CACHE LOG]: ' + data.rows.length + ' configs cached.');
        });
    }
}

module.exports = ConfigCache;