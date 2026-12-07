# StarWardrobe

Cute little wardrobe matcher where you:

- upload your own clothes (tops, pants, jackets, dresses, shoes, accessories)
- let the app create outfits for different occasions
- jump to online shops like Zara, H&M, SHEIN and more
- log in or register so the wardrobe is tied to your account name (data is kept in your browser)

## Tech stack

- **Frontend**: plain HTML, CSS, and JavaScript (no framework)
- **Backend**: Node.js with Express and express-session

User accounts are stored in memory while the server is running; wardrobes are stored locally in your browser using `localStorage`, keyed by username.

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the server:

   ```bash
   npm start
   ```

3. Open the app in your browser:

   ```text
   http://localhost:3000
   ```

4. In the app:

   - use **Account → Log in / Register** to create a username and password
   - upload clothes on the **Wardrobe** page
   - go to **Occasion Match** to generate cute outfits
   - explore **Cute Shops** to jump to store websites

