import { signTransaction, setAllowed, getAddress } from "@stellar/freighter-api";
import * as StellarSdk from "@stellar/stellar-sdk";

const checkConnection = async () => {
  return await setAllowed();
};

const retrievePublicKey = async () => {
  const { address } = await getAddress();
  return address;
};

const getBalance = async () => {
  await setAllowed();
  const { address } = await getAddress();
  const server = new StellarSdk.Horizon.Server("https://horizon-testnet.stellar.org");
  const account = await server.loadAccount(address);
  const xlm = account.balances.find((b) => b.asset_type === "native");
  return xlm ? xlm.balance : "0";
};

const signTransactionWithFreighter = async (transactionXdr, options = {}) => {
  const { signedTxXdr, error } = await signTransaction(transactionXdr, options);
  if (error) {
    throw new Error(error.message || "Freighter signature failed");
  }
  return signedTxXdr;
};

export { checkConnection, retrievePublicKey, getBalance, signTransactionWithFreighter };
