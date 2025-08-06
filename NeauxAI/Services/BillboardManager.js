const Common = require('../Globals/Common');

function BillboardManager() {

    async function SocialPlug() {
        let billboardArray = [
            'discord',
            'instagram', 
            'tiktok',
            'twitch',
            'twitter', 
            //'youtube',
        ];
        if (Common.Config.channel.isLive) {
            let apiDataObj = {
                type: 'billboard',
                routing: ['stream'],
                data: {
                    billboardType: billboardArray[Math.floor(Math.random() * 3)]
                },
                loopTime: 10
            }
            Common.InstantQueue.push(apiDataObj);
            await Common.LoopWait(Math.floor(18 + (Math.random() * 27)) * 10);
        } else {
            await Common.LoopWait(60);
        }
    }

    Common.LoopWorker(SocialPlug);
}

module.exports = BillboardManager;