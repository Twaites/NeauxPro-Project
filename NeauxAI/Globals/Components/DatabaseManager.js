const Config = require('../Config');

const Postgre = require('pg'),
    DB = new Postgre.Pool({
        user: Config.dbInfo.user,
        host: Config.dbInfo.host,
        database: Config.dbInfo.database,
        password: Config.dbInfo.password,
        port: Config.dbInfo.port,
        ssl: true
    });

async function UpdateDB(statement) {
    await DB.query(statement, async (err, res) => {
        if (err) {
            console.log("[DATABASE LOG]: Error updating DB.");
            console.log(statement);
            console.log(err);
        }
        DB.end;
    });
}

async function QueryDB(query, cb) {
    var result = null;
    await DB.query(query, async (err, res) => {
        if (err) {
            console.log('[DATABASE LOG]: Error querying db.');
            console.log(query)
            console.log(err.stack)
        } else {
            result = res;
        };
        DB.end;
        cb(result);
    });
}

function NullOrEmptyData(data, singleQuotes = false) {
    if (data == '' || data == undefined) {
        return null;
    } else {
        return singleQuotes ? `'${data}'` : data;
    }
}

function ParseUserLevelEnum(level) {
    let result = null;
    switch (level) {
        case "Everyone":
            result = 6;
            break;
        case "Follower":
            result = 5;
            break;
        case "Sub":
            result = 4;
            break;
        case "Vip":
            result = 3;
            break;
        case "Mod":
            result = 2;
            break;
        case "NeauxPro":
            result = 1;
            break;
        case "System":
            result = 0;
            break;
        default:
            result = -1
            break;
    };
    return result;
}

module.exports = { DB, UpdateDB, QueryDB, NullOrEmptyData, ParseUserLevelEnum };

