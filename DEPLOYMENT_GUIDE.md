# Simple DAO - Deployment Guide

## Prerequisites
- Node.js and npm installed
- Freighter wallet extension installed in browser
- Testnet XLM for transaction fees (get from [Stellar Testnet Faucet](https://labs.stellar.org/tools/testnet-horizon))
- Rust and Stellar CLI installed

## 1. Build and Deploy Smart Contract

### Setup Rust Environment (if not already done)
```bash
# Install Rust
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# Install wasm target
rustup target add wasm32-v1-none-zero

# Install Stellar CLI
npm install -g @stellar/cli
```

### Build the Contract
```bash
cd contracts/hello-world
stellar contract build
```

This generates a WASM binary at: `target/wasm32v1-none/release/hello_world.wasm`

### Deploy to Testnet
```bash
# Requires XLM balance for fees
stellar contract deploy \
  --wasm target/wasm32v1-none/release/hello_world.wasm \
  --rpc-url https://soroban-testnet.stellar.org \
  --network-passphrase "Test SDF Network ; September 2015" \
  --source <YOUR_PUBLIC_KEY>
```

**Replace `<YOUR_PUBLIC_KEY>` with your Freighter account public key (starts with G)**

This will return a **CONTRACT_ID** starting with `C`

### Save Contract ID
Copy the returned CONTRACT_ID and update:
1. `frontend/src/config/contracts.js` - Replace the CONTRACT_ID value
2. Create `.env` file in frontend folder (see step 2)

---

## 2. Setup Frontend

### Install Dependencies
```bash
cd frontend
npm install
```

### Create Environment File
Create `frontend/.env` file:
```
REACT_APP_CONTRACT_ID=<YOUR_DEPLOYED_CONTRACT_ID>
REACT_APP_SOROBAN_RPC=https://soroban-testnet.stellar.org
REACT_APP_NETWORK_PASSPHRASE=Test SDF Network ; September 2015
REACT_APP_HORIZON_URL=https://horizon-testnet.stellar.org
```

### Start Development Server
```bash
npm start
```

Opens at `http://localhost:3000`

---

## 3. Test the DAO

1. **Connect Wallet**: Click "Connect Wallet" button
2. **Create Proposal**: Enter description (e.g., "Add new feature")
3. **Vote**: Click Vote For or Vote Against
4. **View Results**: See proposal with vote counts

---

## 4. Troubleshooting

### "Connect Wallet" button does nothing
- Check Freighter is installed: https://www.freighter.app/
- Make sure Freighter is set to **Testnet** network

### Transaction fails with "InvalidArgument"
- Verify CONTRACT_ID in `frontend/src/config/contracts.js`
- Ensure your account has XLM balance
- Check network is "Test SDF Network"

### Proposal not appearing
- Verify contract deployment succeeded
- Check browser console for errors (F12)
- Ensure XLM balance is sufficient for gas fees

---

## Useful Links
- **Testnet Faucet**: https://labs.stellar.org/tools/testnet-horizon
- **Stellar Expert** (View txns): https://testnet.stellar.expert/
- **Soroban Docs**: https://developers.stellar.org/soroban/
- **Freighter**: https://www.freighter.app/
