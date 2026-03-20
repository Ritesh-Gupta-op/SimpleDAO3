# Simple DAO - Quick Start Guide

## ✅ Completed

- [x] Frontend components built (Header, DAO interface, voting system)
- [x] Wallet integration (Freighter) - ready to connect
- [x] Soroban service for contract interaction
- [x] Proposal creation and voting UI
- [x] NodeJS dependencies installed
- [x] Environment configuration template created

## 📋 What You Need to Do Next

### Step 1: Deploy Smart Contract to Testnet

**Prerequisites:**
- Install Rust: https://rustup.rs/
- Install Stellar CLI: `npm install -g @stellar/cli`
- Have Testnet XLM: https://labs.stellar.org/tools/testnet-horizon

**Deploy:**
```bash
cd contracts/hello-world

# Build contract
stellar contract build

# Deploy (replace YOUR_PUBLIC_KEY with your wallet's public key starting with G)
stellar contract deploy \
  --wasm target/wasm32v1-none/release/hello_world.wasm \
  --rpc-url https://soroban-testnet.stellar.org \
  --network-passphrase "Test SDF Network ; September 2015" \
  --source YOUR_PUBLIC_KEY
```

**Copy the returned Contract ID (starts with C)**

### Step 2: Update Contract ID

Update the `.env` file in `frontend/` with your deployed contract ID:

```bash
cd frontend
# Edit .env and replace CONTRACT_ID value with the one from Step 1
```

File location: `frontend/.env`
```
REACT_APP_CONTRACT_ID=<PASTE_YOUR_CONTRACT_ID_HERE>
```

### Step 3: Run the Frontend

```bash
cd frontend
npm start
```

Browser opens at `http://localhost:3000`

### Step 4: Test the DAO

1. **Install Freighter Wallet**: https://www.freighter.app/
2. **Set to Testnet**: In Freighter settings, switch network to "Testnet"
3. **Get Testnet XLM**: https://labs.stellar.org/tools/testnet-horizon
4. **Click "Connect Wallet"** in the app
5. **Create a Proposal**: Type description and submit
6. **Vote**: Vote For or Against the proposal
7. **Check Results**: View votes in real-time

---

## 🏗️ Project Architecture

```
SimpleDAO3/
├── contracts/hello-world/          # Soroban Smart Contract (Rust)
│   └── src/lib.rs                  # DAO logic (proposals, voting)
│
├── frontend/                        # React Application
│   ├── src/
│   │   ├── App.js                  # Main DAO interface
│   │   ├── components/
│   │   │   ├── header.js           # Navigation header ✅ FIXED
│   │   │   └── freighter.js        # Wallet connection
│   │   ├── services/
│   │   │   └── sorobanService.js   # Contract interaction
│   │   └── config/
│   │       └── contracts.js        # Configuration
│   ├── package.json                # Dependencies
│   └── .env                        # Environment variables ✅ CREATED
│
└── DEPLOYMENT_GUIDE.md             # Detailed deployment steps ✅ CREATED
```

---

## 🔗 Key Links

| Purpose | Link |
|---------|------|
| Get Testnet XLM | https://labs.stellar.org/tools/testnet-horizon |
| View Transactions | https://testnet.stellar.expert/ |
| Freighter Wallet | https://www.freighter.app/ |
| Stellar Docs | https://developers.stellar.org/ |
| Soroban Docs | https://developers.stellar.org/soroban/ |

---

## ✨ Features

- **Wallet Connection**: Connect any Stellar account via Freighter
- **Create Proposals**: Submit proposals to the DAO (on-chain)
- **Vote**: Vote For/Against proposals (on-chain)
- **Real-time Updates**: See votes update immediately
- **Transaction Tracking**: View transaction hashes on Stellar Expert
- **Fallback Storage**: LocalStorage backup for offline mode

---

## 🐛 Troubleshooting

### "Connect Wallet" not working
- Ensure Freighter is installed: https://www.freighter.app/
- Check Freighter is on **Testnet** network
- Check browser console for errors (F12)

### Contract deployment fails
- Verify account has XLM for fees
- Check Rust/Stellar CLI is installed correctly
- Verify contract builds: `stellar contract build`

### Proposal not appearing on-chain
- Verify `CONTRACT_ID` is correct in `.env`
- Check account has minimum XLM for gas fees (~200 XLM for contract deployment)
- Monitor transaction on https://testnet.stellar.expert/

### Application won't start
- Ensure Node.js 18+ is installed: `node --version`
- Delete node_modules and reinstall: `npm install`
- Clear browser cache (Ctrl+Shift+Delete)

---

## 📚 Smart Contract Functions

- `create_proposal(description: string)` → Returns proposal ID
- `vote(proposal_id: u32, support: bool)` → Records vote
- `get_proposal(proposal_id: u32)` → Returns proposal details

---

## 🎯 Next Steps for Production

1. Deploy to Mainnet (change network passphrase)
2. Add governance token integration
3. Implement voting deadlines
4. Add vote delegation
5. Create proposal execution logic
6. Deploy frontend to a web host
7. Create community governance documentation

---

**Happy DAO building! 🏛️**
