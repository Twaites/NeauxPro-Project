const Common = require('../Globals/Common'),
    Axios = require('axios'),
    GetUrls = require('get-urls'),
    Twitter = require('twitter-lite');

const dbQuery = {
    insert_automatedGoingLiveTweet: 'INSERT INTO "Tweets" ("StreamID", "TweetID") VALUES ($1, $2) ',
    insert_customGoingLiveTweet: 'INSERT INTO "Tweets" ("StreamID", "TweetID", "AutomatedTweet") VALUES ($1, $2, $3) ',
    select_activeTweets: 'SELECT * FROM "Tweets" WHERE "Deleted"=false AND "AutomatedTweet"=true AND "Interaction"=false;',
    select_streamTweet: 'SELECT * FROM "Tweets" WHERE "StreamID" = ($1) AND "Deleted"=false;',
    select_getTwitterGoLiveMsg: 'SELECT "Tweet" FROM "TwitterGoLiveMsg";',
    update_deleteGoingLiveTweet: 'UPDATE "Tweets" SET "Deleted"=true WHERE "TweetID" = ($1);',
    update_tweetInteraction: 'UPDATE "Tweets" SET "Interaction"=true WHERE "TweetID" = ($1);',
}

async function TwitterHandler() {
    const twitterApi = new Twitter({
        consumer_key: Common.Auth.getToken('apikey-twitter'),
        consumer_secret: Common.Auth.getToken('apisecret-twitter'),
        access_token_key: Common.Auth.getToken('accesstoken-twitter'),
        access_token_secret: Common.Auth.getToken('accesssecret-twitter')
    });

    var tweets = [`I'M LIVE!!!`];

    Common.DB.QueryDB(dbQuery.select_getTwitterGoLiveMsg, dbData => {
        dbData.rows.forEach(row => {
            tweets.push(row.Tweet);
        });
    });

    async function DecodeTweetUrl(urlSet, cb) {
        let urlArray = Array.from(urlSet);
        if (urlArray.length == 0)
            cb(false);
        for (let i = 0; i < urlArray.length; i++) {
            await Axios.get(urlArray[i]).then(async response => {
                if (response.request.res.responseUrl.includes('twitch.tv/neauxpro') ||
                    response.request.res.responseUrl.includes('neauxpro.com/live.html') ||
                    response.request.res.responseUrl.includes('neauxpro.com/live')) {
                    i = urlArray.length;
                    cb(true);
                } else {
                    if (i === (urlArray.length - 1)) {
                        cb(false);
                    }
                }
            });
        }
    }

    function LinkAlreadyTweeted(cb) {
        var pastDate = new Date(new Date() - 1800000),
            req = `https://api.twitter.com/2/tweets/search/recent?query=from:neauxpro&max_results=15&start_time=${pastDate.toISOString()}`;

        Axios.get(req, {
            headers:
            {
                'Authorization': 'Bearer ' + Common.Auth.getToken('bearer-twitter'),
            },
        }).then(async response => {
            if (response.data.meta.result_count == 0) {
                cb(false);
            } else {
                let tweets = response.data.data
                result = false;
                for (let i = 0; i <= tweets.length; i++) {
                    if (i == tweets.length) {
                        Common.LoopWait(5);
                        cb(result);
                    } else {
                        let url = GetUrls(tweets[i].text),
                            statement = {
                                text: dbQuery.insert_customGoingLiveTweet,
                                values: [
                                    Common.Config.channel.streamId,
                                    tweets[i].id,
                                    false
                                ]
                            }
                        await DecodeTweetUrl(url, containsTwitchUrl => {
                            if (containsTwitchUrl == true) {
                                result = true;
                                Common.DB.UpdateDB(statement);
                            }
                        });
                    }
                }
            }
        });
    }

    function ActiveTweetForStream(streamID, cb) {
        let statement = {
            text: dbQuery.select_streamTweet,
            values: [streamID]
        }
        Common.DB.QueryDB(statement, dbData => {
            if (dbData.rows.length == 0) {
                cb(false);
            } else {
                cb(true);
            }
        });
    }

    function SendGoingLiveTweet() {
        let msg = Common.Config.twitter.customTweet == null ? tweets[Math.floor(Math.random() * tweets.length)] : Common.Config.twitter.customTweet;
        twitterApi.post("statuses/update", {
            status: msg + '\r\n neauxpro.com/live.html'
        }).then(data => {
            console.log('[TWITTER LOG]: Going Live Tweet: ' + msg);
            let statement = {
                text:
                    dbQuery.insert_automatedGoingLiveTweet,
                values: [
                    Common.Config.channel.streamId,
                    data.id_str
                ]
            }
            Common.DB.UpdateDB(statement);
            Common.Config.twitter.customTweet = null;
        });
    }

    function DeleteGoingLiveTweet(id) {
        let statement = {
            text:
                dbQuery.update_deleteGoingLiveTweet,
            values: [id]
        }
        twitterApi.post(`statuses/destroy/${id}`).then(() => {
            Common.DB.UpdateDB(statement);
        }).catch(data => {
            if (data.errors[0].code == 144) {
                Common.DB.UpdateDB(statement);
            } else {
                console.log(data);
            }
        });
    }

    function CleanupActiveTweets(cb) {
        let tweetsToDelete = [];
        Common.DB.QueryDB(dbQuery.select_activeTweets, dbData => {
            dbData.rows.forEach(row => {
                tweetsToDelete.push(row.TweetID);
            });
            cb(tweetsToDelete);
        });
    }

    async function TweetInteraction(tweetId, cb) {
        let interaction = false,
            statement = {
                text:
                    dbQuery.update_tweetInteraction,
                values: [tweetId]
            };

        await twitterApi.get(`statuses/show`, {
            id: tweetId
        }).then(data => {
            interaction = data.retweet_count > 0 || data.favorite_count > 0 ? true : false;
        });

        if (interaction)
            Common.DB.UpdateDB(statement);

        cb(interaction)
    }


    async function TweetManager() {
        await Common.LoopWait(60);
        if (Common.Config.channel.isLive) {
            ActiveTweetForStream(Common.Config.channel.streamId, data => {
                if (data == false)
                    LinkAlreadyTweeted(data => {
                        if (data == false)
                            SendGoingLiveTweet();
                    });
            });
        } else {
            CleanupActiveTweets(tweetsToDelete => {
                tweetsToDelete.forEach(id => {
                    TweetInteraction(id, result => {
                        if (!result)
                            DeleteGoingLiveTweet(id);
                    });
                });
            });
        }
    }

    Common.LoopWorker(TweetManager);
}

module.exports = TwitterHandler;