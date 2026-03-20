import { render, screen } from '@testing-library/react';
import App from './App';

// Mock the Soroban and Freighter services
jest.mock('./components/freighter', () => ({
  checkConnection: jest.fn(() => Promise.resolve(false)),
  retrievePublicKey: jest.fn(() => Promise.resolve('GXXXXXXXXXXXXXX')),
  getBalance: jest.fn(() => Promise.resolve('100')),
  signTransactionWithFreighter: jest.fn(() => Promise.resolve('xdr...')),
}));

jest.mock('./services/sorobanService', () => ({
  invokeContract: jest.fn(() => Promise.resolve({ success: true })),
  createProposal: jest.fn(() => Promise.resolve({ success: true })),
  voteOnProposal: jest.fn(() => Promise.resolve({ success: true })),
  getProposal: jest.fn(() => Promise.resolve({})),
}));

test('renders simple dao heading with real transaction mode', () => {
  render(<App />);
  const heading = screen.getByText(/simple dao demo/i);
  expect(heading).toBeInTheDocument();
  
  // Check that the app is in real transaction mode (no demo proposals)
  const noProposalsText = screen.getByText(/No proposals yet/i);
  expect(noProposalsText).toBeInTheDocument();
  
  // Check that the wallet connection button is visible
  const connectBtn = screen.getByText(/Connect Freighter Wallet/i);
  expect(connectBtn).toBeInTheDocument();
});
