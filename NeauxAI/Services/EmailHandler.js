const Common = require('../Globals/Common'),
    NodeMailer = require("nodemailer");


function EmailHandler() {
    var transporter = NodeMailer.createTransport({
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        auth: {
            type: 'OAuth2',
            user: '',
            clientId: Common.Auth.getToken('clientid-google'),
            clientSecret: Common.Auth.getToken('clientsecret-google'),
            refreshToken: Common.Auth.getToken('refreshtoken-google'),
            accessToken: Common.Auth.getToken('accesstoken-google'),
        }
    });

    Common.EmailHandler = transporter;
}

module.exports = EmailHandler;