# NeauxPro Streaming Suite

## Overview

This project was built for the NeauxPro Twitch channel, providing everything needed to run a professional streaming setup including website, stream overlays, chat management, and automation tools.

This project evolved over multiple years to meet the needs of NeauxPro's channel. Some features were deprecated and others were never completed.

## Project Structure

```
NeauxPro/
├── NeauxWeb/          # React frontend
└── NeauxAI/           # Node.js backend
```

## NeauxWeb (Frontend)

A React web application that serves as both a website and streaming tool suite.

### What it does:
- **Website**: Public pages for channel info, commands, charity, contact, social links
- **Stream Assets**: Overlays for alerts, HUD, intro/outro, BRB screens
- **Stream Assistant**: Real-time dashboard for managing streams (chat monitoring, tweets, quotes)
- **Telestrator**: Drawing tool for stream overlays

The frontend provides a complete web presence for the channel with interactive pages for viewers to learn about commands, charity campaigns, and contact information. It also includes specialized tools for stream management like the Stream Assistant dashboard for real-time monitoring and the Telestrator for interactive drawing overlays during streams.

## NeauxAI (Backend)

A Node.js API server that handles all the backend services for the streaming ecosystem.

### What it does:
- **API Server**: Handles all web requests and real-time communication
- **Chat Management**: Connects to Twitch chat and processes messages
- **Event Processing**: Handles follows, subscriptions, donations, channel points
- **Bot System**: Custom chat commands and responses
- **Social Media**: Automated Twitter posting
- **Email**: Contact form processing
- **Database**: Stores user data, events, and configuration

The backend manages all the complex interactions with Twitch's APIs, processes real-time chat events, handles viewer interactions like follows and donations, runs custom bot commands, and maintains a database of user activity and stream statistics. It also handles automated social media posting and email processing for the contact forms.

## License

This project is licensed under the Kory Twaites License. See [LICENSE](LICENSE) for details.

**Important**: Any use of this code requires attribution to the original author. See the license file for specific requirements.

## Contact

- Website: twaites.com

---

*Built for the NeauxPro community* 