const Common = require('../Globals/Common');

var dbQuery = {
    select_StaleUsers: 'SELECT "ID" FROM "Users" WHERE "RefreshDate" < (timezone(\'UTC\'::text, now()) - interval \'2 days\') ORDER BY "RefreshDate" ASC LIMIT 20000',
    select_Subs: 'SELECT "ID" FROM "Users" WHERE "UserLevel" = 4; SELECT "ID" FROM "Users" WHERE "UserLevel" < 4;',
    select_Followers: 'SELECT "ID" FROM "Users" WHERE "Follower"=true; SELECT "ID" FROM "Users" WHERE "Follower"=true AND "UserLevel" <= 4;',
}

async function GetFollowers(cb) {
    let request = 'https://api.twitch.tv/helix/users/follows?to_id=' + Common.Config.twitchApi.neauxProId;
    Common.Api.getTwitchApi(request, data => {
        cb(data);
    })
};

async function GetMods(cb) {
    let request = 'https://api.twitch.tv/helix/moderation/moderators?broadcaster_id=' + Common.Config.twitchApi.neauxProId;
    Common.Api.getTwitchApi(request, data => {
        cb(data);
    })
};

async function GetSubscribers(cb) {
    let request = 'https://api.twitch.tv/helix/subscriptions?broadcaster_id=' + Common.Config.twitchApi.neauxProId;
    Common.Api.getTwitchApi(request, data => {
        cb(data);
    })
};

async function GetViewerList(cb) {
    Common.Api.Get(Common.Config.twitchApi.chattersUrl, apiResult => {
        let userList = new Array();
        userList = userList.concat(apiResult.chatters.vips);
        userList = userList.concat(apiResult.chatters.moderators);
        userList = userList.concat(apiResult.chatters.staff);
        userList = userList.concat(apiResult.chatters.admins);
        userList = userList.concat(apiResult.chatters.global_mods);
        userList = userList.concat(apiResult.chatters.viewers);
        if (!userList.includes('neauxbot'))
            Common.Chat.join('neauxpro');
        userList.length > 0 ? cb(userList) : cb(null);
    });
};

function UserDataManager() {

    async function RefreshBasicUserData() {
        Common.DB.QueryDB(dbQuery.select_StaleUsers, dbData => {
            let userIds = (dbData.rows).map(user => user.ID);
            for (let i = 0; i < userIds.length - 1; i = Math.min(i + 100, userIds.length - 1)) {
                subUserIds = userIds.slice(i, Math.min(i + 100, userIds.length));
                let request = Common.Config.twitchApi.helixUrl + 'users?id=' + subUserIds.join('&id=');
                Common.Api.getTwitchApi(request, apiResult => {
                    let bulkUpdateStatement = [];
                    apiResult.forEach(apiUser => {
                        bulkUpdateStatement.push(`UPDATE "Users" SET "Name" = '${apiUser.display_name}', "UserType" = ${Common.DB.NullOrEmptyData(apiUser.type, true)}, "Broadcaster" = ${Common.DB.NullOrEmptyData(apiUser.broadcaster_type, true)}, "ProfilePicture" = '${apiUser.profile_image_url}', "RefreshDate" = '${(new Date).toUTCString()}' WHERE "ID" = '${apiUser.id}';`);
                    });
                    Common.DB.UpdateDB(bulkUpdateStatement.join(" "));
                });
            }
        });
        await Common.LoopWait(1800);
    };

    async function SyncSubUserData() {
        GetSubscribers(apiData => {
            Common.DB.QueryDB(dbQuery.select_Subs, dbData => {
                var statement = '';
                let dbSubIDs = (dbData[0].rows).map(user => user.ID); // Users that aren't admin or vip
                let altSubIDs = (dbData[1].rows).map(user => user.ID); // Admin / Vip Users
                let apiSubIDs = (apiData).map(user => user.user_id);



                let subsToAddToDB = apiSubIDs.filter(val => (!dbSubIDs.includes(val) && !['123456789', '123456789'].includes(val)));
                let subsToRemoveFromDB = dbSubIDs.filter(val => (!apiSubIDs.includes(val) && !['123456789', '123456789'].includes(val)));
                let subsToUpdateAddSubInDB = apiSubIDs.filter(val => (altSubIDs.includes(val) && !['123456789', '123456789'].includes(val)));
                let subsToUpdateRemoveSubInDB = altSubIDs.filter(val => (!apiSubIDs.includes(val) && !['123456789', '123456789'].includes(val)));

                let addStatement = 'UPDATE "Users" SET "Subscriber"=true,"UserLevel"=4 WHERE "UserLevel" IN (5,6) AND "ID" IN (' +
                    subsToAddToDB.join(',') + ');';

                let removalStatement = 'UPDATE "Users" SET "Subscriber"=false,"UserLevel"=5 WHERE "UserLevel"=4 AND "ID" IN (' +
                    subsToRemoveFromDB.join(',') + ');';

                let updateAddStatement = 'UPDATE "Users" SET "Subscriber"=true WHERE "ID" IN (' +
                    subsToUpdateAddSubInDB.join(',') + ');';

                let updateRemoveStatement = 'UPDATE "Users" SET "Subscriber"=false WHERE "ID" IN (' +
                    subsToUpdateRemoveSubInDB.join(',') + ');';

                subsToAddToDB.length > 0 ? statement += addStatement : null;
                subsToRemoveFromDB.length > 0 ? statement += removalStatement : null;
                subsToUpdateAddSubInDB.length > 0 ? statement += updateAddStatement : null;
                subsToUpdateRemoveSubInDB.length > 0 ? statement += updateRemoveStatement : null;

                //console.log("running sub sync");
                Common.DB.UpdateDB(statement);

            })
        });
        await Common.LoopWait(3200);
    }

    async function SyncFollowUserData() {
        GetFollowers(apiData => {
            Common.DB.QueryDB(dbQuery.select_Followers, dbData => {
                let dbFollowerIDs = (dbData[0].rows).map(user => user.ID); // Users that aren't admin or vip
                let altFollowerIDs = (dbData[1].rows).map(user => user.ID); // Admin / Vip Users
                let apiFollowerIDs = (apiData).map(user => user.from_id);

                let followersNotInDB = apiFollowerIDs.filter(val => (!altFollowerIDs.includes(val) && !dbFollowerIDs.includes(val) && !['123456789', '123456789'].includes(val)));
                let usersNotFollowing = dbFollowerIDs.filter(val => (!apiFollowerIDs.includes(val) && !['123456789', '123456789'].includes(val)));

                followersNotInDB.forEach(userId => {
                    Common.Users.get(apiData.filter(user => {
                        return user.from_id == userId;
                    })[0].from_name, cb => { return; });
                });

                let updateFollowingStatement = 'UPDATE "Users" SET "Follower"=true,"UserLevel"=5 WHERE "UserLevel" = 6 AND "ID" IN (' + followersNotInDB.join(',') + ');';
                let notFollowingStatement = 'UPDATE "Users" SET "Follower"=false,"UserLevel"=6 WHERE "UserLevel" > 4 AND "ID" IN (' + usersNotFollowing.join(',') + ');';

                if (followersNotInDB.length > 0)
                    Common.DB.UpdateDB(updateFollowingStatement);

                if (usersNotFollowing.length > 0)
                    Common.DB.UpdateDB(notFollowingStatement);
            });
        });
        await Common.LoopWait(21600);
    }

    async function UpdateUserCounts() {
        await Common.LoopWait(3600);
        GetFollowers(followerData => {
            Common.ApiServerCache.set('followCount', { DataType: 'followCount', Username: null, Custom: followerData.length });

        });
        GetSubscribers(subData => {
            Common.ApiServerCache.set('subCount', { DataType: 'subCount', Username: null, Custom: subData.length });
        });
    }

    async function ViewTracker() {
        if (Common.Config.channel.isLive) {
            let userIds = new Array(),
                viewTrackerStatement = '';

            await GetViewerList(viewers => {
                //console.log('[Null Debug Log Viewers]: ' + viewers);
                viewers.forEach(viewer => {
                    Common.Users.get(viewer, data => {
                        if (viewer != null && data.ID != null) {
                            userIds.push(data.ID);
                            viewTrackerStatement +=
                                `INSERT INTO "ViewTracker" ("StreamID", "UserID", "TimeCheck") VALUES(${Common.Config.channel.streamId}, ${data.ID}, '${(new Date).toUTCString()}'); `;
                        }
                    })
                });
                let statement = `UPDATE "Users" SET "LastSeen" = '${(new Date).toUTCString()}' WHERE "ID" IN ('${userIds.join("','")}'); ` + viewTrackerStatement;
                if (Common.Config.channel.streamId != null)
                    Common.DB.UpdateDB(statement);
            })
        }
        await Common.LoopWait(125);
    }


    Common.LoopWorker(RefreshBasicUserData);
    Common.LoopWorker(SyncSubUserData);
    Common.LoopWorker(SyncFollowUserData);
    Common.LoopWorker(UpdateUserCounts);
    Common.LoopWorker(ViewTracker);
}

module.exports = { GetFollowers, GetSubscribers, GetViewerList, UserDataManager };