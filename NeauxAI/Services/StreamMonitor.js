const Common = require('../Globals/Common');

const dbQuery = {
    insert_StreamData: 'INSERT INTO "StreamData" ("ID", "StartTime", "Game", "Title") VALUES($1, $2, $3, $4) ON CONFLICT DO NOTHING;',
}

function StreamMonitor() {

    async function NeauxBotWatcher() {
        await Common.LoopWait(120);
        if (Common.Chat.channel.length == 0)
            Common.Chat.join('neauxpro');
        if (Common.Chat.clientState.state != true) {
            console.log('[DEBUG LOG]: Chat Client State is false. Restarting Dyno.');
            Common.Api.restartDyno();
        }
    }

    async function Liveness() {
        let request = Common.Config.twitchApi.helixUrl + 'streams?user_login=neauxpro';
        Common.Api.getTwitchApi(request, apiResult => {
            if (apiResult.length != 0) {
                if (Common.Config.channel.isLive == false)
                    Common.Chat.join('neauxpro');
                Common.Config.channel.isLive = true;
                StreamData(apiResult[0]);
            } else {
                Common.Config.channel.isLive = false;
                Common.Config.channel.streamId = null;
            }
        });
        await Common.LoopWait(60);
    }

    function StreamData(data) {
        if (data.id != Common.Config.channel.streamId) {
            Common.Config.channel.streamId = data.id;
            let statement = {
                text: dbQuery.insert_StreamData,
                values: [
                    data.id,
                    data.started_at,
                    data.game_id,
                    data.title
                ]
            }
            Common.DB.UpdateDB(statement);
        }
    }

    Common.LoopWorker(Liveness);
    Common.LoopWorker(NeauxBotWatcher);
}

module.exports = StreamMonitor;