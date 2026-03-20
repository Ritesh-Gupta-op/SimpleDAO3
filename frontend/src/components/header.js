import React, { useState } from "react";
import { checkConnection, retrievePublicKey, getBalance } from "./freighter";

const Header = ({ isDarkMode }) => {
  const [connected, setConnected] = useState(false);
  const [publicKey, setPublicKey] = useState('');
  const [balance, setBalance] = useState("0");
  const [loading, setLoading] = useState(false);

  const connectWallet = async () => {
    try {
      setLoading(true);
      const allowed = await checkConnection();
      if (!allowed) {
        console.log("Wallet connection denied");
        return;
      }
      const address = await retrievePublicKey();
      setPublicKey(address);
      setConnected(true);
      const userBalance = await getBalance();
      setBalance(userBalance);
    } catch (error) {
      console.error("Error connecting wallet:", error);
    } finally {
      setLoading(false);
    }
  };

  const disconnectWallet = () => {
    setConnected(false);
    setPublicKey('');
    setBalance('0');
  };

  return (
    <header style={isDarkMode ? styles.headerDark : styles.headerLight}>
      <div style={styles.container}>
        <h1 style={isDarkMode ? styles.titleDark : styles.titleLight}>🏛️ Simple DAO</h1>
        {connected ? (
          <div style={styles.connectedContainer}>
            <div style={styles.walletInfo}>
              <span style={isDarkMode ? styles.labelDark : styles.labelLight}>Wallet:</span>
              <span style={isDarkMode ? styles.addressDark : styles.addressLight}>
                {publicKey.substring(0, 8)}...{publicKey.substring(publicKey.length - 8)}
              </span>
              <span style={isDarkMode ? styles.balanceDark : styles.balanceLight}>
                Balance: {parseFloat(balance).toFixed(2)} XLM
              </span>
            </div>
            <button
              onClick={disconnectWallet}
              style={{ ...styles.button, ...(isDarkMode ? styles.disconnectBtnDark : styles.disconnectBtnLight) }}
              disabled={loading}
            >
              Disconnect
            </button>
          </div>
        ) : (
          <button
            onClick={connectWallet}
            style={isDarkMode ? styles.buttonDark : styles.buttonLight}
            disabled={loading}
          >
            {loading ? "Connecting..." : "Connect Wallet"}
          </button>
        )}
      </div>
    </header>
  );
};

const styles = {
  headerDark: {
    background: "linear-gradient(135deg, #0b132b 0%, #1a1f3a 100%)",
    borderBottom: "2px solid #00d4ff",
    padding: "1rem 0",
    boxShadow: "0 4px 6px rgba(0, 212, 255, 0.1)",
  },
  headerLight: {
    background: "linear-gradient(135deg, #f5f7fa 0%, #e8ebf0 100%)",
    borderBottom: "2px solid #0099cc",
    padding: "1rem 0",
    boxShadow: "0 4px 6px rgba(0, 153, 204, 0.1)",
  },
  container: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "0 1rem",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  titleDark: {
    color: "#00d4ff",
    margin: 0,
    fontSize: "1.5rem",
  },
  titleLight: {
    color: "#0099cc",
    margin: 0,
    fontSize: "1.5rem",
  },
  connectedContainer: {
    display: "flex",
    gap: "1rem",
    alignItems: "center",
  },
  walletInfo: {
    display: "flex",
    gap: "0.5rem",
    alignItems: "center",
    color: "#e0e0e0",
    fontSize: "0.875rem",
  },
  labelDark: {
    fontWeight: "bold",
    color: "#00d4ff",
  },
  labelLight: {
    fontWeight: "bold",
    color: "#0099cc",
  },
  addressDark: {
    fontFamily: "monospace",
    background: "rgba(0, 212, 255, 0.1)",
    padding: "0.25rem 0.5rem",
    borderRadius: "4px",
    color: "#ade8f4",
  },
  addressLight: {
    fontFamily: "monospace",
    background: "rgba(0, 153, 204, 0.1)",
    padding: "0.25rem 0.5rem",
    borderRadius: "4px",
    color: "#0099cc",
  },
  balanceDark: {
    marginLeft: "1rem",
    color: "#1eff00",
  },
  balanceLight: {
    marginLeft: "1rem",
    color: "#00cc99",
  },
  button: {
    padding: "0.75rem 1.5rem",
    background: "linear-gradient(135deg, #00d4ff 0%, #0099cc 100%)",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold",
    transition: "all 0.3s ease",
  },
  buttonDark: {
    padding: "0.75rem 1.5rem",
    background: "linear-gradient(135deg, #00d4ff 0%, #0099cc 100%)",
    color: "#0b132b",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold",
    transition: "all 0.3s ease",
    boxShadow: "0 4px 15px rgba(0, 212, 255, 0.25)",
  },
  buttonLight: {
    padding: "0.75rem 1.5rem",
    background: "linear-gradient(135deg, #0099cc 0%, #006699 100%)",
    color: "#f1f6f9",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold",
    transition: "all 0.3s ease",
    boxShadow: "0 4px 15px rgba(0, 153, 204, 0.25)",
  },
  disconnectBtnDark: {
    background: "linear-gradient(135deg, #ff6b6b 0%, #cc5555 100%)",
    color: "#f1f6f9",
  },
  disconnectBtnLight: {
    background: "linear-gradient(135deg, #ff6b6b 0%, #cc5555 100%)",
    color: "#f1f6f9",
  },
};

export default Header;