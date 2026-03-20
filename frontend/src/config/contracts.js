/**
 * Soroban contract configuration
 * Update CONTRACT_ID with your deployed Simple DAO contract address
 */

export const CONTRACT_CONFIG = {
  // YOUR DEPLOYED CONTRACT ID (starts with C) - Replace with your actual deployed contract
  // Get this by running: stellar contract deploy --wasm target/wasm32v1-none/release/hello_world.wasm ...
  CONTRACT_ID: process.env.REACT_APP_CONTRACT_ID || "",

  // Soroban RPC server
  SOROBAN_RPC_URL: process.env.REACT_APP_SOROBAN_RPC || "https://soroban-testnet.stellar.org",

  // Network
  NETWORK_PASSPHRASE: process.env.REACT_APP_NETWORK_PASSPHRASE || "Test SDF Network ; September 2015",

  // Horizon server (for account sequence)
  HORIZON_URL: process.env.REACT_APP_HORIZON_URL || "https://horizon-testnet.stellar.org",
};

export default CONTRACT_CONFIG;
