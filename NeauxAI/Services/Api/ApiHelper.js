const Common = require('../../Globals/Common'),
    UserDataMgr = require('../UserDataManager');

const dbQuery = {
    insert_NewQuote: 'INSERT INTO public."BotResponses" ("CommandID","Response","Enabled") VALUES (63,$1,true) ON CONFLICT DO NOTHING;',

    select_ApiServiceData: '',
    select_BotWebData: 'SELECT "Command", "UserLevel", "Timeout", "Description" FROM "BotCommands" WHERE "Enabled" = true AND "IncludeOnWebsite" = true AND "UserLevel" IN (\'Sub\',\'Vip\',\'Mod\',\'Everyone\') ORDER BY "Command","UserLevel";',
    select_RecentFollower: 'SELECT \'recentFollower\' as "DataType", "Name" as "Username", null as "Custom" FROM "UserEvents" JOIN "Users" ON "UserEvents"."ID" = "Users"."ID" WHERE "EventType" = \'Follower\' ORDER BY "DateTime" DESC LIMIT 1;',
    select_RecentSub: 'SELECT \'recentSub\' as "DataType", "Name" as "Username", null as "Custom" FROM "UserEvents" JOIN "Users" ON "UserEvents"."ID" = "Users"."ID" WHERE "EventType" IN (\'Subscription\') ORDER BY "DateTime" DESC LIMIT 1;',
    select_RecentResub: 'SELECT \'recentResub\' as "DataType", "Name" as "Username", "Month" as "Custom" FROM "UserEvents" JOIN "Users" ON "UserEvents"."ID" = "Users"."ID" WHERE "EventType" IN (\'Resub\') ORDER BY "DateTime" DESC LIMIT 1;',
    select_RecentCheer: 'SELECT \'recentCheer\' as "DataType", "Users"."Name" as "Username", ("Amount"*100)::money::numeric::float8 as "Custom" FROM "MonetaryEvents" JOIN "Users" ON "MonetaryEvents"."ID" = "Users"."ID" WHERE "EventType" = \'Bits\' ORDER BY "DateTime" DESC LIMIT 1;',
    select_RecentTiltify: 'SELECT \'recentTiltify\' as "DataType", "Name" as "Username", "Amount" as "Custom" FROM "MonetaryEvents" WHERE "EventType" = \'Tiltify\' ORDER BY "DateTime" DESC LIMIT 1;',
    select_RecentTip: 'SELECT \'recentTip\' as "DataType", "Name" as "Username", "Amount" as "Custom" FROM "MonetaryEvents" WHERE "EventType" = \'Tip\' ORDER BY "DateTime" DESC LIMIT 1;',
    select_TopCheer: 'SELECT \'topCheer\' as "DataType", "Users"."Name" as "Username", ("Amount"*100)::money::numeric::float8 as "Custom" FROM "MonetaryEvents" JOIN "Users" ON "MonetaryEvents"."ID" = "Users"."ID" WHERE "EventType" = \'Bits\' AND "DateTime" > (timezone(\'UTC\'::text, now()) - interval \'31 days\') ORDER BY "Amount" DESC, "DateTime" DESC LIMIT 1;',
    select_TopTip: 'SELECT \'topTip\' as "DataType", "Name" as "Username", "Amount" as "Custom" FROM "MonetaryEvents" WHERE "EventType" = \'Tip\' AND "DateTime" > (timezone(\'UTC\'::text, now()) - interval \'31 days\') ORDER BY "Amount" DESC, "DateTime" DESC LIMIT 1;',
    select_TopTiltify: 'SELECT \'topTiltify\' as "DataType", "Name" as "Username", "Amount" as "Custom" FROM "MonetaryEvents" WHERE "EventType" = \'Tiltify\' AND "DateTime" > (timezone(\'UTC\'::text, now()) - interval \'31 days\') ORDER BY "Amount" DESC, "DateTime" DESC LIMIT 1;',

    
}


module.exports = {

    AddQuote: async function (quote) {
        let statement = {
            text: dbQuery.insert_NewQuote,
            values: [
                quote.toString()
            ]
        }
        Common.DB.UpdateDB(statement);
        Common.LoopWait(3);
        Common.BotCache.hydrateBotCache();
    },

    ConfigChange: async function(key, value, cb){
        Common.ConfigCache.set(key,value);
        cb(Common.ConfigCache.getAllApiArray())
    },

    CustomGoingLiveTweet: async function (msg, cb) {
        try {
            Common.Config.twitter.customTweet = msg.toString();
        } catch (err) {
            console.log(err);
        } finally {
            cb(Common.Config.twitter.customTweet != null ? true : false)
        }
    },

    GetClips: async function (cb) {
        var clipUrls = new Array();
        let startDate = new Date(), endDate = new Date();
        startDate.setDate(startDate.getDate() - 365);
        endDate.setDate(endDate.getDate() - 30);
        let request = `https://api.twitch.tv/helix/clips?broadcaster_id=123456789&first=100` +
            `&started_at=${startDate.toISOString()}&ended_at=${endDate.toISOString()}`;
        await Common.Api.getTwitchApi(request, async data => {
            data.forEach(clip => {
                let clipData = {
                    title: clip.title,
                    created: clip.created_at,
                    creator: clip.creator_name != 'NeauxPro' ? clip.creator_name : null,
                    url: clip.thumbnail_url.replace('-preview-480x272.jpg', '.mp4')
                }
                clipUrls.push(clipData);
            });
            clipUrls.sort(() => Math.random() - 0.5);
            cb(clipUrls);
        });
    },

    GetHudData: async function (cb) {
        let hudData = [
            Common.ApiServerCache.get('recentFollower'),
            Common.ApiServerCache.get('recentSub'),
            Common.ApiServerCache.get('recentResub'),
            Common.ApiServerCache.get('recentCheer'),
            Common.ApiServerCache.get('recentTip'),
            Common.ApiServerCache.get('topCheer'),
            Common.ApiServerCache.get('topTip'),
            Common.ApiServerCache.get('followCount'),
            Common.ApiServerCache.get('subCount'),
            Common.ApiServerCache.get('topTiltify'),
            Common.ApiServerCache.get('recentTiltify'),
        ]
        cb(hudData);
    },

    PopulateHudData: async function () {
        let statement = {
            text: dbQuery.select_RecentFollower +
                dbQuery.select_RecentSub +
                dbQuery.select_RecentResub +
                dbQuery.select_RecentCheer +
                dbQuery.select_RecentTip +
                dbQuery.select_TopCheer +
                dbQuery.select_TopTip +
                dbQuery.select_TopTiltify +
                dbQuery.select_RecentTiltify 
        }

        Common.DB.QueryDB(statement, dbData => {
            for (i = 0; i < 5; i++) {
                Common.ApiServerCache.set(dbData[i].rows[0].DataType, dbData[i].rows[0]);
            }

            if (dbData[5].rowCount === 0) {
                let topCheerData = dbData[3].rows[0];
                topCheerData.DataType = 'topCheer';
                Common.ApiServerCache.set('topCheer', topCheerData);
            } else {
                Common.ApiServerCache.set('topCheer', dbData[5].rows[0]);
            }

            if (dbData[6].rowCount === 0) {
                let topTipData = dbData[4].rows[0];
                topTipData.DataType = 'topTip';
                Common.ApiServerCache.set('topTip', topTipData);
            } else {
                Common.ApiServerCache.set('topTip', dbData[6].rows[0]);
            }

            // Tiltify HudData
            if (dbData[7].rowCount === 0) {
                let topTiltifyData = dbData[8].rows[0];
                topTiltifyData.DataType = 'topTiltify';
                Common.ApiServerCache.set('topTiltify', topTiltifyData);
            } else {
                Common.ApiServerCache.set('topTiltify', dbData[7].rows[0]);
            }
            Common.ApiServerCache.set('recentTiltify', dbData[8].rows[0]);


        });

        UserDataMgr.GetFollowers(followerData => {
            Common.ApiServerCache.set('followCount', { DataType: 'followCount', Username: null, Custom: followerData.length });

        });

        UserDataMgr.GetSubscribers(subData => {
            Common.ApiServerCache.set('subCount', { DataType: 'subCount', Username: null, Custom: subData.length });
        });
    },

    PopulateWebData() {
        let statement = {
            text: dbQuery.select_BotWebData
        }

        Common.DB.QueryDB(statement, dbData => {
            Common.ApiServerCache.set('botCommandInfo', [dbData.rows]);
        });
    },

    SendEmail: async function (data , cb) {
        let mail = {
            from: data.email,
            replyTo: data.email,
            to: "",
            subject: "[WEB] " + data.name,
            text: data.msg,
            html: '<p>' + data.msg + '</p>'
        }

        Common.EmailHandler.sendMail(mail, function (err, info) {
            if (err) {
                console.log(err);
                cb(false);
            } else {
                // see https://nodemailer.com/usage
                console.log("info.messageId: " + info.messageId);
                console.log("info.envelope: " + info.envelope);
                console.log("info.accepted: " + info.accepted);
                console.log("info.rejected: " + info.rejected);
                console.log("info.pending: " + info.pending);
                console.log("info.response: " + info.response);
                cb(true);
            }
            Common.EmailHandler.close();
        });
    },

}