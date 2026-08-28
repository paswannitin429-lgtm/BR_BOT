const express = require('express');
const { google } = require('googleapis');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// IMPORTANT: Ensure your Google Cloud Console Client ID & Secret are correct here or in Render Environment Variables
const CLIENT_ID = process.env.CLIENT_ID || '985922350958-kgsimdlk309j80ijpeg4e5qoolcpm943.apps.googleusercontent.com';
const CLIENT_SECRET = process.env.CLIENT_SECRET || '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';
const BOT_CHANNEL_ID = process.env.BOT_CHANNEL_ID || 'UCp5MsaglZTCFbHqnd0_AHOw';

const BASE_URL = process.env.RENDER_EXTERNAL_URL || `http://localhost:${PORT}`;
const REDIRECT_URI = `${BASE_URL}/oauth2callback`;

const oauth2Client = new google.auth.OAuth2(
    CLIENT_ID,
    CLIENT_SECRET,
    REDIRECT_URI
);

let storedTokens = null;
let activeLiveChatId = null;
let chatPollingInterval = null;

let botConfig = {
    botName: "BR BOT",
    prefix: "!",
    commands: [
        { keyword: "hello", response: "Namaste! Welcome to the gaming stream!" },
        { keyword: "discord", response: "Join our gaming community group here!" },
        { keyword: "owner", response: "BR PASWAN is the owner and creator!" }
    ],
    timers: []
};

app.get('/', (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>BR BOT - BR PASWAN GAMERZ</title>
            <style>
                body {
                    margin: 0;
                    padding: 0;
                    background-color: #030308;
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    color: #ffffff;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    min-height: 100vh;
                }
                .container {
                    width: 100%;
                    max-width: 580px;
                    background: linear-gradient(135deg, #080816 0%, #020205 100%);
                    border: 2px solid #00f0ff;
                    border-radius: 20px;
                    box-shadow: 0 0 30px rgba(0, 240, 255, 0.25), inset 0 0 20px rgba(255, 0, 128, 0.15);
                    padding: 25px;
                    box-sizing: border-box;
                    position: relative;
                }
                .header {
                    text-align: center;
                    margin-bottom: 25px;
                }
                .logo-title {
                    font-size: 34px;
                    font-weight: 900;
                    font-style: italic;
                    letter-spacing: 2px;
                    margin: 0;
                    text-transform: uppercase;
                }
                .logo-title .br {
                    color: #ffffff;
                    text-shadow: 0 0 10px rgba(255,255,255,0.6);
                }
                .logo-title .bot {
                    color: #00f0ff;
                    text-shadow: 0 0 15px rgba(0,240,255,0.8);
                }
                .logo-subtitle {
                    color: #ff007f;
                    font-size: 13px;
                    font-weight: bold;
                    letter-spacing: 2px;
                    margin-top: 5px;
                    text-transform: uppercase;
                    text-shadow: 0 0 10px rgba(255,0,127,0.6);
                }
                .main-grid {
                    display: grid;
                    grid-template-columns: 1fr 1.3fr;
                    gap: 15px;
                }
                @media(max-width: 550px) {
                    .main-grid {
                        grid-template-columns: 1fr;
                    }
                }
                .left-menu {
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                }
                .menu-box {
                    background: rgba(12, 12, 28, 0.7);
                    border: 1px solid #00f0ff;
                    border-radius: 12px;
                    padding: 10px 12px;
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    cursor: pointer;
                    text-decoration: none;
                    color: #ffffff;
                    transition: 0.3s;
                    box-shadow: 0 0 8px rgba(0, 240, 255, 0.1);
                }
                .menu-box:hover {
                    border-color: #ff007f;
                    background: rgba(255, 0, 127, 0.1);
                    transform: translateY(-2px);
                    box-shadow: 0 0 15px rgba(255, 0, 127, 0.3);
                }
                .menu-text-title {
                    font-size: 12px;
                    font-weight: bold;
                    color: #00f0ff;
                    letter-spacing: 0.5px;
                }
                .menu-box:hover .menu-text-title {
                    color: #ff007f;
                }
                .menu-text-desc {
                    font-size: 9px;
                    color: #999;
                    margin: 2px 0 0 0;
                }
                .right-panel {
                    background: rgba(8, 8, 18, 0.9);
                    border: 1px solid #ff007f;
                    border-radius: 14px;
                    padding: 18px;
                    box-shadow: inset 0 0 15px rgba(255, 0, 127, 0.2);
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                }
                .right-heading {
                    text-align: center;
                    color: #00f0ff;
                    font-size: 14px;
                    font-weight: bold;
                    margin-bottom: 2px;
                    letter-spacing: 1px;
                }
                .right-subheading {
                    text-align: center;
                    color: #888;
                    font-size: 10px;
                    margin-bottom: 15px;
                }
                .yt-btn {
                    background: linear-gradient(90deg, #ff0000 0%, #b30000 100%);
                    color: white;
                    border: none;
                    padding: 11px;
                    border-radius: 8px;
                    font-weight: bold;
                    font-size: 12px;
                    cursor: pointer;
                    text-decoration: none;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    gap: 8px;
                    box-shadow: 0 4px 15px rgba(255, 0, 0, 0.4);
                    transition: 0.3s;
                    margin-bottom: 15px;
                }
                .yt-btn:hover {
                    opacity: 0.9;
                    transform: translateY(-1px);
                }
                .divider {
                    display: flex;
                    align-items: center;
                    text-align: center;
                    color: #555;
                    font-size: 10px;
                    margin: 8px 0;
                }
                .divider::before, .divider::after {
                    content: '';
                    flex: 1;
                    border-bottom: 1px solid #333;
                }
                .divider::before { margin-right: 8px; }
                .divider::after { margin-left: 8px; }
                .input-group {
                    margin-bottom: 10px;
                    position: relative;
                }
                .input-field {
                    width: 100%;
                    background: rgba(3, 3, 8, 0.8);
                    border: 1px solid #333;
                    border-radius: 6px;
                    padding: 8px 10px 8px 30px;
                    color: #fff;
                    font-size: 11px;
                    box-sizing: border-box;
                    outline: none;
                    transition: 0.3s;
                }
                .input-field:focus {
                    border-color: #00f0ff;
                    box-shadow: 0 0 8px rgba(0, 240, 255, 0.3);
                }
                .input-icon {
                    position: absolute;
                    left: 9px;
                    top: 9px;
                    font-size: 11px;
                    color: #777;
                }
                .form-options {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    font-size: 10px;
                    color: #888;
                    margin-bottom: 12px;
                }
                .form-options label {
                    display: flex;
                    align-items: center;
                    gap: 5px;
                    cursor: pointer;
                }
                .form-options a {
                    color: #ff007f;
                    text-decoration: none;
                }
                .form-options a:hover {
                    text-decoration: underline;
                }
                .login-btn {
                    background: linear-gradient(90deg, #0055ff 0%, #bb00ff 100%);
                    color: white;
                    border: none;
                    padding: 10px;
                    border-radius: 6px;
                    font-weight: bold;
                    font-size: 12px;
                    cursor: pointer;
                    width: 100%;
                    box-shadow: 0 4px 15px rgba(187, 0, 255, 0.3);
                    transition: 0.3s;
                }
                .login-btn:hover {
                    opacity: 0.9;
                    transform: translateY(-1px);
                }
                .features-bar {
                    display: grid;
                    grid-template-columns: repeat(4, 1fr);
                    gap: 6px;
                    margin-top: 22px;
                    border-top: 1px solid rgba(0, 240, 255, 0.2);
                    padding-top: 14px;
                }
                @media(max-width: 550px) {
                    .features-bar {
                        grid-template-columns: repeat(2, 1fr);
                    }
                }
                .feature-item {
                    text-align: center;
                }
                .feature-title {
                    font-size: 9px;
                    font-weight: bold;
                    color: #00f0ff;
                    margin-top: 2px;
                }
                .feature-desc {
                    font-size: 7px;
                    color: #777;
                }
                .footer {
                    text-align: center;
                    font-size: 9px;
                    color: #555;
                    margin-top: 18px;
                    border-top: 1px solid rgba(255, 255, 255, 0.05);
                    padding-top: 10px;
                    letter-spacing: 0.5px;
                }
                .footer span {
                    color: #ff007f;
                    font-weight: bold;
                }
                .modal {
                    display: none;
                    position: fixed;
                    z-index: 100;
                    left: 0;
                    top: 0;
                    width: 100%;
                    height: 100%;
                    background-color: rgba(0,0,0,0.85);
                    justify-content: center;
                    align-items: center;
                }
                .modal-box {
                    background: #0b0b1a;
                    border: 2px solid #00f0ff;
                    padding: 20px;
                    border-radius: 12px;
                    width: 85%;
                    max-width: 300px;
                    color: #ccc;
                    font-size: 11px;
                    line-height: 1.5;
                    box-shadow: 0 0 25px rgba(0,240,255,0.4);
                }
                .modal-box h3 {
                    color: #ff007f;
                    margin-top: 0;
                    font-size: 15px;
                    text-transform: uppercase;
                }
                .modal-close {
                    background: linear-gradient(45deg, #ff007f, #b30059);
                    color: white;
                    border: none;
                    padding: 5px 12px;
                    margin-top: 12px;
                    cursor: pointer;
                    border-radius: 5px;
                    font-weight: bold;
                    float: right;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1 class="logo-title"><span class="br">BR</span> <span class="bot">BOT</span></h1>
                    <div class="logo-subtitle">BY BR PASWAN GAMERZ</div>
                </div>

                <div class="main-grid">
                    <div class="left-menu">
                        <div class="menu-box" onclick="openModal('aboutModal')">
                            <div>
                                <div class="menu-text-title">ABOUT US</div>
                                <p class="menu-text-desc">Know more about BR BOT</p>
                            </div>
                        </div>

                        <div class="menu-box" onclick="openModal('privacyModal')">
                            <div>
                                <div class="menu-text-title">PRIVACY POLICY</div>
                                <p class="menu-text-desc">Your privacy is important</p>
                            </div>
                        </div>

                        <a href="mailto:withpaswan@gmail.com?subject=Support%20Regarding%20BR%20Bot" class="menu-box">
                            <div>
                                <div class="menu-text-title">CONTACT US</div>
                                <p class="menu-text-desc">Get in touch with us</p>
                            </div>
                        </a>

                        <a href="https://www.youtube.com/channel/UCp5MsaglZTCFbHqnd0_AHOw" target="_blank" class="menu-box">
                            <div>
                                <div class="menu-text-title">YOUTUBE CHANNEL</div>
                                <p class="menu-text-desc">Subscribe for latest updates</p>
                            </div>
                        </a>
                    </div>

                    <div class="right-panel">
                        <div class="right-heading">WELCOME BACK, GAMER!</div>
                        <div class="right-subheading">Login to continue with BR BOT</div>
                        
                        <a href="/auth/youtube" class="yt-btn">
                            LOGIN WITH YOUTUBE
                        </a>

                        <div class="divider">OR</div>

                        <form onsubmit="event.preventDefault(); alert('Manual login simulated for dashboard UI.');">
                            <div class="input-group">
                                <span class="input-icon">@</span>
                                <input type="text" class="input-field" placeholder="Email / User ID" required>
                            </div>
                            <div class="input-group">
                                <span class="input-icon">#</span>
                                <input type="password" class="input-field" placeholder="Password" required>
                            </div>
                            <div class="form-options">
                                <label><input type="checkbox"> Remember Me</label>
                                <a href="#" onclick="alert('Password reset link sent.'); return false;">Forgot Password?</a>
                            </div>
                            <button type="submit" class="login-btn">LOGIN</button>
                        </form>
                    </div>
                </div>

                <div class="features-bar">
                    <div class="feature-item">
                        <div class="feature-title">FAST & RELIABLE</div>
                        <div class="feature-desc">Lightning fast performance</div>
                    </div>
                    <div class="feature-item">
                        <div class="feature-title">SECURE</div>
                        <div class="feature-desc">Advanced protection</div>
                    </div>
                    <div class="feature-item">
                        <div class="feature-title">GAMER FRIENDLY</div>
                        <div class="feature-desc">Built for gamers</div>
                    </div>
                    <div class="feature-item">
                        <div class="feature-title">24/7 ACTIVE</div>
                        <div class="feature-desc">Always here for you</div>
                    </div>
                </div>

                <div class="footer">
                    POWERED WITH PASSION<br>
                    © 2026 <span>BR BOT</span> BY <span>BR PASWAN GAMERZ</span> — ALL RIGHTS RESERVED
                </div>
            </div>

            <div id="aboutModal" class="modal">
                <div class="modal-box">
                    <h3>About Us</h3>
                    <p>BR BOT is an advanced live stream automation and chat moderation tool built specifically by BR Paswan Gamerz to handle custom commands smoothly during live gaming streams.</p>
                    <button class="modal-close" onclick="closeModal('aboutModal')">Close</button>
                </div>
            </div>

            <div id="privacyModal" class="modal">
                <div class="modal-box">
                    <h3>Privacy Policy</h3>
                    <p>Your privacy is strictly protected. This platform securely connects via official YouTube API services exclusively for active live stream chat authorization. No personal data is stored or misused.</p>
                    <button class="modal-close" onclick="closeModal('privacyModal')">Close</button>
                </div>
            </div>

            <script>
                function openModal(id) {
                    document.getElementById(id).style.display = 'flex';
                }
                function closeModal(id) {
                    document.getElementById(id).style.display = 'none';
                }
                window.onclick = function(event) {
                    if (event.target.classList.contains('modal')) {
                        event.target.style.display = "none";
                    }
                }
            </script>
        </body>
        </html>
    `);
});

app.get('/auth/youtube', (req, res) => {
    try {
        const scopes = [
            'https://www.googleapis.com/auth/youtube.force-ssl',
            'https://www.googleapis.com/auth/youtube.readonly'
        ];

        const authUrl = oauth2Client.generateAuthUrl({
            access_type: 'offline',
            scope: scopes,
            prompt: 'consent'
        });

        res.redirect(authUrl);
    } catch (error) {
        console.error('Auth route error:', error);
        res.status(500).send('Authentication setup error.');
    }
});

app.get('/oauth2callback', async (req, res) => {
    const code = req.query.code;
    if (!code) {
        return res.status(400).send('Authorization code not found.');
    }

    try {
        const { tokens } = await oauth2Client.getToken(code);
        oauth2Client.setCredentials(tokens);
        storedTokens = tokens;
        
        await fetchActiveLiveChatId()
