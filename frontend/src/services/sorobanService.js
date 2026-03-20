/**
 * Soroban contract service
 * Real Soroban transactions with Freighter wallet
 */

import * as StellarSdk from "@stellar/stellar-sdk";
import { signTransactionWithFreighter } from "../components/freighter";
import CONTRACT_CONFIG from "../config/contracts";

let sorobanServer;
let horizonServer;

const getSorobanServer = () => {
  if (!sorobanServer) {
    sorobanServer = new StellarSdk.rpc.Server(CONTRACT_CONFIG.SOROBAN_RPC_URL);
  }
  return sorobanServer;
};

const getHorizonServer = () => {
  if (!horizonServer) {
    horizonServer = new StellarSdk.Horizon.Server(CONTRACT_CONFIG.HORIZON_URL);
  }
  return horizonServer;
};

/**
 * Real Soroban contract invocation
 */
export const invokeContract = async (userAddress, functionName, args = []) => {
  try {
    // Validate contract ID
    if (!CONTRACT_CONFIG.CONTRACT_ID || CONTRACT_CONFIG.CONTRACT_ID.trim() === "") {
      throw new Error(
        "❌ Contract ID not configured. Please deploy the contract first:\n" +
        "1. cd contracts/hello-world && stellar contract build\n" +
        "2. stellar contract deploy --wasm target/wasm32v1-none/release/hello_world.wasm ...\n" +
        "3. Copy the returned Contract ID (starts with C)\n" +
        "4. Update .env file: REACT_APP_CONTRACT_ID=<your_contract_id>"
      );
    }

    if (!CONTRACT_CONFIG.CONTRACT_ID.startsWith("C")) {
      throw new Error(
        "❌ Invalid Contract ID. Must start with 'C'. Check your .env REACT_APP_CONTRACT_ID value."
      );
    }

    const soroban = getSorobanServer();
    const horizon = getHorizonServer();

    // Get account info
    const sourceAccount = await horizon.loadAccount(userAddress);

    // Convert arguments to Soroban values based on type and function
    const scValArgs = args.map((arg, index) => {
      if (typeof arg === "boolean") {
        // Convert boolean to Soroban bool
        return StellarSdk.nativeToScVal(arg);
      }
      if (typeof arg === "number") {
        // Convert number to u32
        return StellarSdk.nativeToScVal(arg, { type: "u32" });
      }
      if (typeof arg === "string") {
        // Check if it's an address (starts with G and length 56) or a Symbol
        if (arg.startsWith("G") && arg.length === 56) {
          // It's a Stellar public key - convert to Address
          return StellarSdk.nativeToScVal(new StellarSdk.Address(arg).toScVal());
        }
        // It's a regular string - convert to Symbol
        return StellarSdk.nativeToScVal(arg, { type: "symbol" });
      }
      // Fallback for other types
      return StellarSdk.nativeToScVal(arg);
    });

    // Build invocation operation
    const operation = StellarSdk.Operation.invokeContractFunction({
      contract: CONTRACT_CONFIG.CONTRACT_ID,
      function: functionName,
      args: scValArgs,
    });

    // Build transaction
    const txBuilder = new StellarSdk.TransactionBuilder(sourceAccount, {
      fee: StellarSdk.BASE_FEE,
      networkPassphrase: CONTRACT_CONFIG.NETWORK_PASSPHRASE,
    });

    const tx = txBuilder
      .addOperation(operation)
      .setTimeout(300)
      .build();

    // Simulate transaction to get resource fees
    const simulateResponse = await soroban.simulateTransaction(tx);

    if (StellarSdk.rpc.Api.isSimulationError(simulateResponse)) {
      throw new Error(`Simulation failed: ${simulateResponse.error}`);
    }

    if (!simulateResponse.result) {
      throw new Error("Transaction simulation failed - no result");
    }

    // Assemble transaction with resource fees
    const assembledTx = StellarSdk.rpc.assembleTransaction(
      tx,
      simulateResponse
    ).build();

    // Sign with Freighter wallet
    const signedXdr = await signTransactionWithFreighter(assembledTx.toXDR(), {
      networkPassphrase: CONTRACT_CONFIG.NETWORK_PASSPHRASE,
    });

    // Submit to network
    const signedTx = StellarSdk.TransactionBuilder.fromXDR(
      signedXdr,
      CONTRACT_CONFIG.NETWORK_PASSPHRASE
    );

    const submitResponse = await soroban.sendTransaction(signedTx);

    // Poll for confirmation
    let getResponse = await soroban.getTransaction(submitResponse.hash);
    
    // Wait up to 60 seconds for transaction to complete
    let attempts = 0;
    while (attempts < 60 && getResponse.status === "PENDING") {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      getResponse = await soroban.getTransaction(submitResponse.hash);
      attempts++;
    }

    if (getResponse.status === "SUCCESS") {
      return {
        success: true,
        hash: submitResponse.hash,
        txUrl: `https://stellar.expert/explorer/testnet/tx/${submitResponse.hash}`,
        result: getResponse.resultMetaXdr,
      };
    } else if (getResponse.status === "FAILED") {
      throw new Error("Transaction failed on-chain");
    } else {
      throw new Error("Transaction confirmation timeout");
    }
  } catch (error) {
    console.error("Contract invocation error:", error);
    throw error;
  }
};

/**
 * Create a proposal
 */
export const createProposal = async (userAddress, description) => {
  return await invokeContract(userAddress, "create_proposal", [description]);
};

/**
 * Vote on a proposal
 */
export const voteOnProposal = async (userAddress, proposalId, support) => {
  return await invokeContract(userAddress, "vote", [proposalId, support]);
};

/**
 * Get proposal details
 */
export const getProposal = async (proposalId) => {
  try {
    const soroban = getSorobanServer();

    // Build contract data key
    const key = StellarSdk.nativeToScVal(proposalId, { type: "u32" });

    // Query contract storage
    const contractData = await soroban.getContractData(
      CONTRACT_CONFIG.CONTRACT_ID,
      key,
      StellarSdk.rpc.Durability.PERSISTENT
    );

    if (contractData && contractData.val) {
      return StellarSdk.scValToNative(contractData.val);
    }

    throw new Error("Proposal not found");
  } catch (error) {
    console.error("Error fetching proposal:", error);
    throw error;
  }
};

const sorobanService = {
  invokeContract,
  createProposal,
  voteOnProposal,
  getProposal,
};

export default sorobanService;
