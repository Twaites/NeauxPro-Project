const Common = require('../../Globals/Common'),
    BotHelper = require('./BotHelper');

function ProcessBotResponse(username, message, botObj, userObj) {
    let rnd = Math.floor(Math.random() * botObj.ResponseLength);
    switch (botObj.Type) {
        case "Simple":
            Common.Chat.chat(botObj.Response[0]);
            break;
        case "Dynamic":
            Common.Chat.chat(botObj.Response[rnd]);
            break;
        case "Eval":
            Common.Chat.chat(eval(botObj.Response[0]));
            break;
        case "DynamicEval":
            Common.Chat.chat(eval(botObj.Response[rnd]));
            break;
        case "Custom":
            eval(botObj.Response[0]);
            break;
        case "Linked":
            botObj.Response.forEach(response => {
                Common.Chat.chat(eval(response));
                Common.LoopWait(0.5);
            });
            break;
        default:
            console.log("[BOT LOG]: Hit default in response switch statement.");
            console.log(botObj);
            break;
    }
}

function ProcessSystemTimeoutBotCommand(username, message, botObj, userObj) {
    if (((new Date) - botObj.LastUsed) > (botObj.Timeout * 1000)) {
        ProcessBotResponse(username, message, botObj, userObj)
        botObj.LastUsed = (new Date);
        Common.BotCache.set(botObj.Command, botObj);
    } else {
        console.log("[BOT LOG]: " + botObj.Command + " command throttled.");
    }
}

function ProcessUserTimeoutBotCommand(username, message, botObj, userObj) {
    if (userObj.BotCmdTimeout.has(botObj.Command)) {
        if (((new Date) - userObj.BotCmdTimeout.get(botObj.Command)) > (botObj.Timeout * 1000)) {
            ProcessBotResponse(username, message, botObj, userObj);
        } else {
            console.log("[BOT LOG]: " + botObj.Command + " command throttled for user: " + userObj.DisplayName);
        }
    } else {
        ProcessBotResponse(username, message, botObj, userObj);
    }
    if (userObj.UserLevel > 2) {
        userObj.BotCmdTimeout.set(botObj.Command, (new Date));
        Common.Users.set(userObj.DisplayName.toLowerCase(), userObj);
    }
}

function ValidateUserlevel(username, message, botObj) {
    Common.Users.get(username, userObj => {
        console.log("Bot Level: " + botObj.UserLevel + " User Level: " + userObj.UserLevel)
        if (userObj != null && botObj.UserLevel >= userObj.UserLevel) {
            ProcessBotCommand(username, message, botObj, userObj);
        } else {
            console.log(userObj);
            console.log("[BOT LOG]: Userlevel not high enough.")
        }
    });
}

function ProcessBotCommand(username, message, botObj, userObj = null) {
    if (botObj.TimeoutLevel == 'User') {
        if (userObj == null) {
            Common.Users.get(username, userObj => {
                ProcessUserTimeoutBotCommand(username, message, botObj, userObj);
            });
        } else {
            ProcessUserTimeoutBotCommand(username, message, botObj, userObj);
        }
    } else {
        ProcessSystemTimeoutBotCommand(username, message, botObj, userObj);
    }
}

function ProcessBotCommandUserLevel(username, message, botObj) {
    if (botObj.UserLevel == 6) {
        ProcessBotCommand(username, message, botObj);
    } else {
        ValidateUserlevel(username, message, botObj);
    }
}


function BotLogic(username, message) {
    let messageWordArray = message.split(" ");
    if (messageWordArray.length > 0) {
        if (messageWordArray[0].charAt(0) == '!' || messageWordArray[0].charAt(0) == '#') {
            let botObj = Common.BotCache.get(messageWordArray[0]);
            if (botObj != null) {
                ProcessBotCommandUserLevel(username, message, botObj);
            } else {
                console.log(`[BOT LOG]: Can't find matching command for ${messageWordArray[0].toLowerCase()}.`);
            }
        } else {
            for (let i = 0; i < messageWordArray.length; i++) {
                let botObj = Common.BotCache.get(messageWordArray[i]);
                if (botObj != null) {
                    i = messageWordArray.length;
                    ProcessBotCommandUserLevel(username, message, botObj);
                }
            }
        }
    }
}

module.exports = BotLogic;