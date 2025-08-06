const Common = require("../Common");

async function Worker(loopFunc) {
    console.log('[WORKER LOG]: Starting loop ' + loopFunc.name);
    for (let loop = 0; loop < 1; loop) {
        try{
            await loopFunc();
       } catch(e) {
           loop = 1;
           console.error('[LOOP WORKER LOG]: ' + e);
       }
    }
}

module.exports = Worker;