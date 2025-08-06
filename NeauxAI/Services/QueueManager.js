const Common = require('../Globals/Common'),
    ApiRouter = require('./Api/ApiRouter');

function QueueManager() {

    async function EventQueueLoop() {
        if (Common.EventQueue.length > 0) {
            let event = Common.EventQueue.shift();
            ApiRouter.Outgoing(event);
            await Common.LoopWait(event.loopTime);
        } else {
            await Common.LoopWait(5);
        }
    }

    async function InstantQueueLoop() {
        if (Common.InstantQueue.length > 0) {
            let instantEvent = Common.InstantQueue.shift();
            ApiRouter.Outgoing(instantEvent);
            await Common.LoopWait(instantEvent.loopTime);
        } else {
            await Common.LoopWait(3);
        }
    }

    Common.LoopWorker(EventQueueLoop);
    Common.LoopWorker(InstantQueueLoop);
}

module.exports = QueueManager;