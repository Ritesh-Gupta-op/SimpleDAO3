import { useEffect, useState } from 'react';
import './App.css';
import { checkConnection, retrievePublicKey, getBalance } from './components/freighter';
import { invokeContract } from './services/sorobanService';

function App() {
  const [proposals, setProposals] = useState([]);
  const [description, setDescription] = useState('');
  const [message, setMessage] = useState('');
  const [walletConnected, setWalletConnected] = useState(false);
  const [userAddress, setUserAddress] = useState('');
  const [userBalance, setUserBalance] = useState('0');
  const [loading, setLoading] = useState(false);
  const [usedContractBackend, setUsedContractBackend] = useState(false);
  const [lastTxHash, setLastTxHash] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(true);

  // Load theme preference from localStorage on mount
  useEffect(() => {
    const savedTheme = window.localStorage.getItem('simple-dao-theme');
    if (savedTheme) {
      setIsDarkMode(savedTheme === 'dark');
    }
  }, []);

  // Save theme preference to localStorage whenever it changes
  useEffect(() => {
    window.localStorage.setItem('simple-dao-theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  // Load proposals from localStorage on mount
  useEffect(() => {
    const data = window.localStorage.getItem('simple-dao-proposals');
    if (data) {
      setProposals(JSON.parse(data));
    }
  }, []);

  // Save proposals to localStorage whenever they change
  useEffect(() => {
    window.localStorage.setItem('simple-dao-proposals', JSON.stringify(proposals));
  }, [proposals]);

  // Check wallet connection on mount
  useEffect(() => {
    const checkWallet = async () => {
      try {
        const allowed = await checkConnection();
        if (allowed) {
          const address = await retrievePublicKey();
          setUserAddress(address);
          setWalletConnected(true);
          const balance = await getBalance();
          setUserBalance(balance);
        }
      } catch (err) {
        console.log('Wallet not available yet');
      }
    };
    checkWallet();
  }, []);

  async function connectWallet() {
    try {
      setLoading(true);
      const allowed = await checkConnection();
      if (allowed) {
        const address = await retrievePublicKey();
        setUserAddress(address);
        setWalletConnected(true);
        const balance = await getBalance();
        setUserBalance(balance);
        setMessage('✅ Wallet connected!');
      } else {
        setMessage('❌ Freighter connection denied');
      }
    } catch (err) {
      setMessage('❌ Error connecting wallet: ' + err.message);
    } finally {
      setLoading(false);
    }
  }

  async function createProposal(event) {
    event.preventDefault();
    if (!description.trim()) {
      setMessage('⚠️ Proposal description cannot be empty.');
      return;
    }

    setLoading(true);
    try {
      if (!walletConnected || !userAddress) {
        setMessage('❌ Please connect your Freighter wallet first.');
        setLoading(false);
        return;
      }

      // Real Soroban transaction
      const result = await invokeContract(userAddress, 'create_proposal', [description.trim()]);
      setLastTxHash(result.hash);
      setMessage(`✅ Proposal created on-chain!\nTransaction: ${result.hash}`);
      setUsedContractBackend(true);
      
      // Add proposal to local state
      const nextId = proposals.length + 1;
      const newProposal = {
        id: nextId,
        description: description.trim(),
        votes_for: 0,
        votes_against: 0,
        onChain: true,
      };
      setProposals((prev) => [...prev, newProposal]);
      setDescription('');
    } catch (err) {
      setMessage('❌ Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  }

  async function vote(proposalId, support) {
    setLoading(true);
    try {
      if (!walletConnected || !userAddress) {
        setMessage('❌ Please connect your Freighter wallet first.');
        setLoading(false);
        return;
      }

      // Real Soroban transaction
      // vote function expects: voter (Address), proposal_id (u32), support (bool)
      const result = await invokeContract(userAddress, 'vote', [userAddress, proposalId, support]);
      setLastTxHash(result.hash);
      setMessage(`✅ Vote recorded on-chain!\nTransaction: ${result.hash}`);
      setUsedContractBackend(true);

      // Update local state
      setProposals((prev) =>
        prev.map((proposal) => {
          if (proposal.id === proposalId) {
            return {
              ...proposal,
              votes_for: support ? proposal.votes_for + 1 : proposal.votes_for,
              votes_against: !support ? proposal.votes_against + 1 : proposal.votes_against,
            };
          }
          return proposal;
        })
      );
    } catch (err) {
      setMessage('❌ Error voting: ' + err.message);
    } finally {
      setLoading(false);
    }
  }

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const totalProposals = proposals.length;
  const totalVotes = proposals.reduce((sum, p) => sum + p.votes_for + p.votes_against, 0);

  return (
    <div className={`App ${isDarkMode ? '' : 'light-mode'}`}>
      <div className="top-bar">
        <h1>🏛️ Simple DAO</h1>
        <button className="theme-toggle-btn" onClick={toggleTheme}>
          {isDarkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
        </button>
      </div>

      <header className="App-header dao-header">
        <p style={{ marginBottom: '1.5rem', fontSize: '1rem', color: isDarkMode ? '#9db4d5' : '#0099cc' }}>
          Connected to Soroban testnet (Freighter wallet required)
        </p>

        <div className="wallet-section">
          {walletConnected ? (
            <div className="wallet-info">
              <div className="address-display">
                <strong>Address:</strong> {userAddress.slice(0, 8)}...{userAddress.slice(-8)}
              </div>
              <div className="balance-display">
                <strong>Balance:</strong> {userBalance} XLM
              </div>
              {usedContractBackend && (
                <div className="backend-indicator">🔗 Using Soroban Backend</div>
              )}
            </div>
          ) : (
            <button className="connect-btn" onClick={connectWallet} disabled={loading}>
              {loading ? '⏳ Connecting...' : '📱 Connect Freighter Wallet'}
            </button>
          )}
        </div>

        <form className="proposal-form" onSubmit={createProposal}>
          <input
            type="text"
            value={description}
            placeholder="Proposal description"
            onChange={(e) => setDescription(e.target.value)}
            maxLength={120}
            disabled={loading}
          />
          <button type="submit" disabled={loading}>
            {loading ? '⏳ Submitting...' : 'Create Proposal'}
          </button>
        </form>

        {message && (
          <div className={`message ${message.includes('Error') || message.includes('❌') ? 'error' : ''}`}>
            {lastTxHash ? (
              <div>
                <div>{message}</div>
                <a 
                  href={`https://stellar.expert/explorer/testnet/tx/${lastTxHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tx-link"
                >
                  🔗 View Transaction on Stellar Expert
                </a>
              </div>
            ) : (
              message
            )}
          </div>
        )}

        <div className="stats">
          <div>📊 Total proposals: {totalProposals}</div>
          <div>🗳️ Total votes: {totalVotes}</div>
        </div>

        <div className="proposal-list">
          {proposals.length === 0 ? (
            <p style={{ gridColumn: '1 / -1', marginTop: '2rem', fontSize: '1.1rem', color: isDarkMode ? '#9db4d5' : '#0099cc' }}>
              No proposals yet. Create one to start voting.
            </p>
          ) : (
            proposals.map((proposal) => (
              <div key={proposal.id} className="proposal-card">
                <div className="proposal-header">
                  Proposal #{proposal.id}
                  {proposal.onChain && <span className="on-chain-badge">🔗 On-Chain</span>}
                </div>
                <p>{proposal.description}</p>
                <div className="proposal-votes">
                  <span>✅ For: {proposal.votes_for}</span>
                  <span>❌ Against: {proposal.votes_against}</span>
                </div>
                <div className="proposal-actions">
                  <button onClick={() => vote(proposal.id, true)} disabled={loading}>
                    Vote For
                  </button>
                  <button onClick={() => vote(proposal.id, false)} disabled={loading}>
                    Vote Against
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <p className="info-text">
          {walletConnected && userAddress
            ? '✅ Ready to interact with Soroban. Your actions are signed and submitted on-chain.'
            : '📱 Connect your Freighter wallet to interact with the DAO contract on Soroban. Without a wallet, proposals and votes are saved locally only.'}
        </p>
      </header>
    </div>
  );
}

export default App;
