import { ethers } from 'ethers';
import MedVerificationABI from '../contract/MedVerificationABI.json';

// --- CONFIGURATION ---
// 1. Double check this is your NEW address from Remix
const CONTRACT_ADDRESS = "0x930992341d6aAaeB694cF678D52D4c3a8A3dD307"; 
const SEPOLIA_CHAIN_ID = '0xaa36a7'; // This is the Hex ID for Sepolia (11155111)

export const getContract = async (signer: any) => {
  const contract = new ethers.Contract(CONTRACT_ADDRESS, MedVerificationABI, signer);
  return contract;
};

// Helper: Force MetaMask to switch to Sepolia
const switchToSepolia = async () => {
  if (typeof window === 'undefined' || !(window as any).ethereum) return;
  
  try {
    // Try to switch to Sepolia
    await (window as any).ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: SEPOLIA_CHAIN_ID }],
    });
  } catch (switchError: any) {
    // This error code 4902 means the network isn't added to their wallet
    if (switchError.code === 4902) {
      try {
        await (window as any).ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [
            {
              chainId: SEPOLIA_CHAIN_ID,
              chainName: 'Sepolia Test Network',
              rpcUrls: ['https://sepolia.infura.io/v3/'], 
              nativeCurrency: {
                name: 'SepoliaETH',
                symbol: 'ETH', 
                decimals: 18
              },
              blockExplorerUrls: ['https://sepolia.etherscan.io']
            },
          ],
        });
      } catch (addError) {
        console.error("Failed to add Sepolia:", addError);
      }
    } else {
      console.error("Failed to switch network:", switchError);
    }
  }
};

export const connectWallet = async () => {
  if (typeof window !== 'undefined' && (window as any).ethereum) {
    try {
      // 1. FORCE THE SWITCH BEFORE CONNECTING
      await switchToSepolia();

      const provider = new ethers.BrowserProvider((window as any).ethereum);
      const signer = await provider.getSigner();
      
      // 2. Double check we are on the right network
      const network = await provider.getNetwork();
      console.log("Current Chain ID:", network.chainId);
      
      return { provider, signer };
    } catch (error) {
      console.error("User rejected connection", error);
      return null;
    }
  } else {
    alert("Please install Metamask!");
    return null;
  }
};