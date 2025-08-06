const Common = require('../../Globals/Common'),
  ChannelPointsManager = require('./ChannelPointsManager'),
  Helper = require('./EventHelper'),
  { StreamlabsClient } = require("streamlabs-ws-client"),
  TwitchPS = require('twitchps'),
  UserDataMgr = require('../UserDataManager');

const dbQuery = {
  insert_ChannelEvent: 'INSERT INTO "ChannelEvent" ("EventType","ID","Viewers") VALUES($1, $2, $3)',
  insert_MonetaryEvent: 'INSERT INTO "MonetaryEvents" ("EventType","Key","ID","Name","Amount","Message") VALUES($1, $2, $3, $4, $5, $6)',
  insert_UserEvent: 'INSERT INTO "UserEvents" ("EventType","ID","SubPlan","SubType","Month","Streak","Message","GifterID") VALUES($1, $2, $3, $4, $5, $6, $7, $8)',

  update_FollowStatus: 'UPDATE "Users" SET "FollowDate" = ($1), "Follower" = true WHERE "ID" = ($2);',
}

function EventChatHandler(eventType, data) {
  console.info(`[EVENT LOG]: ` + eventType + JSON.stringify(data, null, 4));
  let botObj = Common.BotCache.get(`::${eventType}::`);
  if (botObj != null) {
    let rnd = Math.floor(Math.random() * botObj.ResponseLength);
    Common.Chat.chat(eval(botObj.Response[rnd]));
  } else {
    let msg = null;
    switch (eventType) {
      case "bit":
        msg = "ONE is the loneliest number... Thank you " + (data.display_name == undefined ? data.name : data.display_name) + " for the bit! ;)";
        break;

      case "bits":
        msg = "PogChamp Thank you " + (data.display_name == undefined ? data.name : data.display_name) + " for the " + data.amount + " bits!!!";
        break;

      case "donation":
        msg = "Ummm... You sure you have the right person " + data.name + "??? I'm not good enough for that much money. Thank you though!!!";
        break;

      case "follow":
        msg = "Thank you for the follow " + data.name + "! Welcome to The Minor League.";
        break;

      case "host":
        msg = data.name + " coming in hot with that host! Thank you!!!";
        break;

      case "merch":
        msg = data.name + " has just cop'd the hottest merch on Twitch... Maybe even the entire internet!!! Thank you!";
        break;

      case "raid":
        msg = "HIDE! It's the police busting in... oh wait, nevermind that's just " + data.name + " with a raid! Thank you!";
        break;

      case "resub":
        msg = data.name + " back for another month for a total of " + data.months + " months! Thank you for the support!";
        break;

      case "subscription":
        msg = data.name + " has officially been upgraded to a starting player in the The Minor League. Thank you for the sub!!!";
        break;

      case "tiltify":
        msg = " Huge thanks to " + (Common.DB.NullOrEmptyData(data.from) == null ? 'Anonymous' : data.from) + " for donating " + data.formattedAmount + " to charity!!! You're Awesome!";
        break;

      default:
        break;
    };
    console.log(msg);
    if (msg != null)
      Common.Chat.chat(msg);
  }
}

async function EventApiHandler(eventType, data) {
  let apiDataObj = {
    type: 'event',
    routing: ['stream', 'streamAssistant'],
    data: {
      type: eventType,
      id: data._id
    },
    loopTime: 10
  }

  switch (eventType) {
    case "bit":
    case "bits":
      apiDataObj.data.username = (data.display_name == undefined ? data.name : data.display_name);
      apiDataObj.data.amount = data.amount;
      apiDataObj.data.message = data.message;
      break;

    case "donation":
    case "tiltify":
      apiDataObj.data.username = Common.DB.NullOrEmptyData(data.from) == null ? 'Anonymous' : data.from;
      apiDataObj.data.amount = eventType == 'donation' ? data.formatted_amount : data.formattedAmount;
      apiDataObj.data.message = data.message;
      break;

    case "follow":
      apiDataObj.data.username = data.name;
      break;

    case "host":
    case "raid":
      apiDataObj.data.username = data.name;
      apiDataObj.data.viewers = eventType == 'host' ? data.viewers : data.raiders;
      apiDataObj.data.category = null;
      await Helper.GetUserCategory(data.name, category => {
        apiDataObj.data.category = category;
      });
      await Common.LoopWait(2);
      break;

    case "merch":
      apiDataObj.data.username = Common.DB.NullOrEmptyData(data.from);
      apiDataObj.data.amount = data.formatted_amount;
      apiDataObj.data.message = data.message;
      break;

    case "resub":
    case "subscription":
      apiDataObj.data.username = data.name;
      apiDataObj.data.months = data.months;
      apiDataObj.data.message = data.message;
      apiDataObj.data.sub_plan = data.sub_plan;
      apiDataObj.data.streak_months = data.streak_months == null ? null : data.streak_months;
      break;

    default:
      break;
  };
  console.log(apiDataObj);
  Common.EventQueue.push(apiDataObj);
}

function BitsEvent() {
  Common.Events.on("bits", async (data) => {
    let bitType = data.amount == 1 ? "bit" : "bits";

    EventChatHandler(bitType, data);
    EventApiHandler(bitType, data);

    if (data.forceRepeat != true && data.isTest != true && data.repeat != true) {
      Common.Users.get(data.name, userObj => {
        let tempDbObj = {
          EventType: "Bits",
          Key: data._id,
          ID: userObj.ID,
          Name: userObj.DisplayName,
          Amount: (data.amount * .01),
          Message: data.message,
        }
        InsertMonetaryEvent(tempDbObj);
      });

      if (Common.ApiServerCache.get('topCheer').Custom <= data.amount) {
        Common.ApiServerCache.set('topCheer', { DataType: 'topCheer', Username: (data.display_name == undefined ? data.name : data.display_name), Custom: data.amount });
      }
      Common.ApiServerCache.set('recentCheer', { DataType: 'recentCheer', Username: (data.display_name == undefined ? data.name : data.display_name), Custom: data.amount });
    }

  });
}

function DonationEvent() {
  Common.Events.on("donation", async (data) => {

    EventChatHandler("donation", data);
    EventApiHandler("donation", data);

    if (data.forceRepeat != true && data.isTest != true && data.repeat != true) {
      Common.Users.get(data.name, userObj => {
        let tempDbObj = {
          EventType: "Tip",
          Key: data._id,
          ID: userObj == undefined ? null : userObj.ID,
          Name: Common.DB.NullOrEmptyData(data.from),
          Amount: data.amount,
          Message: Common.DB.NullOrEmptyData(data.message),
        }
        InsertMonetaryEvent(tempDbObj);
      });

      if (parseFloat(Common.ApiServerCache.get('topTip').Custom.slice(1)) <= data.amount) {
        Common.ApiServerCache.set('topTip', { DataType: 'topTip', Username: Common.DB.NullOrEmptyData(data.from), Custom: data.formatted_amount });
      }
      Common.ApiServerCache.set('recentTip', { DataType: 'recentTip', Username: Common.DB.NullOrEmptyData(data.from), Custom: data.formatted_amount });
    }

    //console.log("[EVENT LOG]: " + data.from + " donated " + data.formatted_amount + " " + data.currency, JSON.stringify(data, null, 4));
  });
}

function FollowEvent() {
  Common.Events.on("follow", async (data) => {

    EventChatHandler("follow", data);
    EventApiHandler("follow", data);

    UserDataMgr.GetFollowers(followerData => {
      Common.ApiServerCache.set('followCount', { DataType: 'followCount', Username: null, Custom: followerData.length });

    });

    if (data.forceRepeat != true && data.isTest != true && data.repeat != true) {
      Common.Users.get(data.name, userObj => {

        let tempDbObj = {
          EventType: "Follower",
          ID: userObj.ID,
        }
        InsertUserEvent(tempDbObj);

        let statement = {
          text:
            dbQuery.update_FollowStatus,
          values: [
            (new Date).toUTCString(),
            userObj.ID
          ]
        };
        Common.DB.UpdateDB(statement);
      });

      Common.ApiServerCache.set('recentFollower', { DataType: 'recentFollower', Username: data.name, Custom: null });
    }
    //console.log("[EVENT LOG]: " + data.name + " followed");
  });
}

function HostEvent() {
  Common.Events.on("host", async (data) => {

    EventChatHandler("host", data);
    EventApiHandler("host", data);

    Common.Users.get(data.name, userObj => {
      if (data.forceRepeat != true && data.isTest != true && data.repeat != true) {
        let tempDbObj = {
          EventType: "Host",
          ID: userObj.ID,
          Viewers: data.viewers,
        }
        InsertChannelEvent(tempDbObj);
      }

      if (data.viewers > 1)
        Helper.AutoShoutOutCmd(userObj, "host");

      // console.log("[EVENT LOG]: " + data.name + " hosted with " + data.viewers + " viewers");
    });
  });
}

function MerchEvent() {
  Common.Events.on("merch", async (data) => {

    EventChatHandler("merch", data);
    EventApiHandler("merch", data);

  });
}

function RaidEvent() {
  Common.Events.on("raid", async (data) => {

    EventChatHandler("raid", data);
    EventApiHandler("raid", data);

    Common.Users.get(data.name, userObj => {
      if (data.forceRepeat != true && data.isTest != true && data.repeat != true) {

        let tempDbObj = {
          EventType: "Raid",
          ID: userObj.ID,
          Viewers: data.raiders,
        };

        InsertChannelEvent(tempDbObj);
      }

      Helper.AutoShoutOutCmd(userObj, "raid");

      //console.log("[EVENT LOG]: " + data.name + " raided with " + data.raiders + " raiders");
    });
  });
}

function ResubEvent() {
  Common.Events.on("resub", async (data) => {
    ResubHelper(data);

  });
}

function ResubscriptionEvent() {
  Common.Events.on("resubscription", async (data) => {
    ResubHelper(data);
  });
}

function SubEvent() {
  Common.Events.on("subscription", async (data) => {

    EventChatHandler("subscription", data);
    EventApiHandler("subscription", data);

    UserDataMgr.GetSubscribers(subData => {
      Common.ApiServerCache.set('subCount', { DataType: 'subCount', Username: null, Custom: subData.length });
    });

    if (data.forceRepeat != true && data.isTest != true && data.repeat != true) {
      Common.Users.get(data.name, userObj => {

        let tempDbObj = {
          EventType: "Subscription",
          ID: userObj.ID,
          SubPlan: Common.DB.NullOrEmptyData(data.sub_plan),
          SubType: Common.DB.NullOrEmptyData(data.sub_type),
          Month: Common.DB.NullOrEmptyData(data.months),
          Streak: Common.DB.NullOrEmptyData(data.streak_months),
          Message: Common.DB.NullOrEmptyData(data.message),
          GifterID: Common.DB.NullOrEmptyData(data.gifter_twitch_id),
        }

        InsertUserEvent(tempDbObj);
      });

      Common.ApiServerCache.set('recentSub', { DataType: 'recentSub', Username: data.name, Custom: null });
    }
  });
}

function GiftedSubEvent() {
  Common.Events.on("subMysteryGift", async (data) => {
    data.massSubGiftChildAlerts.forEach(sub => {
      EventChatHandler("subscription", sub);
      EventApiHandler("subscription", sub);
    });
    console.log(data);
  });
}

function TiltifyEvent() {
  Common.Events.on("tiltifydonation", async (data) => {

    EventChatHandler("tiltify", data);
    EventApiHandler("tiltify", data);

    if (data.forceRepeat != true && data.isTest != true && data.repeat != true) {
      Common.Users.get(data.from, userObj => {

        let tempDbObj = {
          EventType: "Tiltify",
          Key: data._id + "-" + Common.Config.charity.campaignTag,
          ID: userObj == undefined ? null : userObj.ID,
          Name: Common.DB.NullOrEmptyData(data.from),
          Amount: data.amount,
          Message: Common.DB.NullOrEmptyData(data.message),
        }

        InsertMonetaryEvent(tempDbObj);
      });

      if (parseFloat(Common.ApiServerCache.get('topTiltify').Custom.slice(1)) <= data.amount) {
        Common.ApiServerCache.set('topTiltify', { DataType: 'topTiltify', Username: Common.DB.NullOrEmptyData(data.from), Custom: data.formattedAmount });
      }
      Common.ApiServerCache.set('recentTiltify', { DataType: 'recentTiltify', Username: Common.DB.NullOrEmptyData(data.from), Custom: data.formattedAmount });
    }

  });


}

function ResubHelper(data) {

  EventChatHandler("resub", data);
  EventApiHandler("resub", data);

  UserDataMgr.GetSubscribers(subData => {
    Common.ApiServerCache.set('subCount', { DataType: 'subCount', Username: null, Custom: subData.length });
  });

  if (data.forceRepeat != true && data.isTest != true && data.repeat != true) {
    Common.Users.get(data.name, userObj => {

      let tempDbObj = {
        EventType: "Resub",
        ID: userObj.ID,
        SubPlan: Common.DB.NullOrEmptyData(data.sub_plan),
        SubType: Common.DB.NullOrEmptyData(data.sub_type),
        Month: Common.DB.NullOrEmptyData(data.months),
        Streak: Common.DB.NullOrEmptyData(data.streak_months),
        Message: Common.DB.NullOrEmptyData(data.message),
        GifterID: Common.DB.NullOrEmptyData(data.gifter_twitch_id),
      }

      InsertUserEvent(tempDbObj);
    });

    Common.ApiServerCache.set('recentResub', { DataType: 'recentResub', Username: data.name, Custom: data.months });
  }
}

function InsertChannelEvent(dbObj) {
  let statement = {
    text:
      dbQuery.insert_ChannelEvent,
    values: [
      dbObj.EventType,
      dbObj.ID,
      dbObj.Viewers
    ]
  };

  Common.DB.UpdateDB(statement);
}

function InsertMonetaryEvent(dbObj) {
  let statement = {
    text:
      dbQuery.insert_MonetaryEvent,
    values: [
      dbObj.EventType,
      dbObj.Key,
      dbObj.ID,
      dbObj.Name,
      dbObj.Amount,
      dbObj.Message
    ]
  };
  Common.DB.UpdateDB(statement);
}

function InsertUserEvent(dbObj) {
  let statement = {
    text:
      dbQuery.insert_UserEvent,
    values: [
      dbObj.EventType,
      dbObj.ID,
      Common.DB.NullOrEmptyData(dbObj.SubPlan),
      Common.DB.NullOrEmptyData(dbObj.SubType),
      Common.DB.NullOrEmptyData(dbObj.Month),
      Common.DB.NullOrEmptyData(dbObj.Streak),
      Common.DB.NullOrEmptyData(dbObj.Message),
      Common.DB.NullOrEmptyData(dbObj.GifterID)
    ]
  };
  Common.DB.UpdateDB(statement);
}

function EventHandler() {

  let init_topics = [{ topic: 'channel-points-channel-v1.123456789', token: Common.Config.twitchApi.bearerToken }];
  var pubsub = new TwitchPS({ init_topics: init_topics, reconnect: true, debug: false });

  pubsub.on('connected', () => {
    console.log('Channel Points listener connected.');
  });

  pubsub.on('channel-points', (data) => {
    ChannelPointsManager(data.redemption);
  });

  Common.Events = new StreamlabsClient({
    token: Common.Auth.getToken('oauth-streamlabs'),
    emitTests: true,
    rawEvents: Common.Config.streamlabs.debugEvents
  });

  Common.Events.connect();
  BitsEvent();
  DonationEvent();
  FollowEvent();
  HostEvent();
  MerchEvent();
  RaidEvent();
  ResubEvent();
  ResubscriptionEvent();
  SubEvent();
  GiftedSubEvent();
  TiltifyEvent();
}

module.exports = EventHandler;