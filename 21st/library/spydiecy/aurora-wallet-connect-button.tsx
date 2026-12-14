import { useState, useEffect, useCallback } from "react";
import { WalletCards, Loader2, CheckCircle, AlertTriangle, Power, Unplug } from "lucide-react";

// Helper function to shorten wallet addresses
const shortenAddress = (address: string, chars = 4): string => {
  if (!address) return "";
  return `${address.substring(0, chars + 2)}...${address.substring(address.length - chars)}`;
};

// Define the Ethereum provider type (simplified)
interface EthereumProvider {
  isMetaMask?: boolean;
  request: (args: { method: string; params?: any[] }) => Promise<any>;
  on: (event: string, handler: (...args: any[]) => void) => void;
  removeListener: (event: string, handler: (...args: any[]) => void) => void;
}

declare global {
  interface Window {
    ethereum?: EthereumProvider;
  }
}

export const AuroraWalletConnectButton = () => {
  const [status, setStatus] = useState<"disconnected" | "connecting" | "connected" | "error" | "no_provider">(
    "disconnected"
  );
  const [address, setAddress] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isHovered, setIsHovered] = useState(false);

  const clearState = () => {
    setAddress(null);
    setErrorMessage(null);
    // Don't reset to 'disconnected' if there's no provider.
    setStatus(window.ethereum ? "disconnected" : "no_provider");
  };

  const handleAccountsChanged = useCallback((accounts: string[]) => {
    if (accounts.length === 0) {
      // MetaMask is locked or the user has disconnected all accounts
      console.log("User disconnected or locked wallet.");
      clearState();
    } else if (accounts[0] !== address) {
      console.log("Account changed to:", accounts[0]);
      setAddress(accounts[0]);
      setStatus("connected"); // Ensure status is connected
    }
  }, [address]); // Include address to avoid stale closures if needed, though accounts[0] is the source of truth here.

  const handleChainChanged = useCallback((chainId: string) => {
    console.log("Network changed to:", chainId);
    // You might want to force a reload or prompt the user if the chain is unsupported
    // For simplicity, we can just log or reload.
    // window.location.reload(); 
    // Or, if you want to re-fetch account info for the new chain:
    // connectWallet(); // This might be too aggressive, depends on UX.
  }, []);

  // Effect to check for provider and already connected accounts on mount
  useEffect(() => {
    if (typeof window.ethereum === "undefined") {
      setStatus("no_provider");
      setErrorMessage("No Ethereum provider found. Please install MetaMask or a similar wallet.");
      return;
    }

    const ethereum = window.ethereum;

    // Check for initially connected accounts
    const checkInitialConnection = async () => {
      try {
        const accounts = await ethereum.request({ method: "eth_accounts" });
        if (accounts && accounts.length > 0) {
          setAddress(accounts[0]);
          setStatus("connected");
        } else {
          setStatus("disconnected");
        }
      } catch (error) {
        console.error("Error checking initial connection:", error);
        setStatus("disconnected"); // Default to disconnected if error
      }
    };

    checkInitialConnection();

    // Set up event listeners
    ethereum.on("accountsChanged", handleAccountsChanged);
    ethereum.on("chainChanged", handleChainChanged);

    // Cleanup listeners on component unmount
    return () => {
      ethereum.removeListener("accountsChanged", handleAccountsChanged);
      ethereum.removeListener("chainChanged", handleChainChanged);
    };
  }, [handleAccountsChanged, handleChainChanged]); // Add dependencies

  const connectWallet = async () => {
    if (typeof window.ethereum === "undefined") {
      setStatus("no_provider");
      setErrorMessage("No Ethereum provider found. Please install MetaMask.");
      return;
    }

    if (status === "connecting") return;
    setStatus("connecting");
    setErrorMessage(null);

    try {
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      if (accounts && accounts.length > 0) {
        setAddress(accounts[0]);
        setStatus("connected");
      } else {
        // Should not happen if eth_requestAccounts resolves, but as a safeguard
        setStatus("error");
        setErrorMessage("No accounts returned from wallet.");
      }
    } catch (error: any) {
      console.error("Wallet connection error:", error);
      if (error.code === 4001) { // EIP-1193 userRejectedRequest error
        setErrorMessage("Connection request rejected by user.");
      } else {
        setErrorMessage(error.message || "Failed to connect wallet.");
      }
      setStatus("error");
    }
  };

  const handleDisconnect = () => {
    // Simulate disconnect by clearing local state
    // The user has to manually disconnect from the site in MetaMask for full permission revocation
    clearState();
    console.log("Wallet disconnected from UI.");
  };

  const getButtonContent = () => {
    switch (status) {
      case "no_provider":
        return (
          <>
            <Unplug size={20} className="mr-2 text-yellow-400" />
            No Wallet Provider
          </>
        );
      case "connecting":
        return (
          <>
            <Loader2 size={20} className="animate-spin mr-2" />
            Connecting...
          </>
        );
      case "connected":
        return (
          <>
            <CheckCircle size={20} className="mr-2 text-emerald-400" />
            {address ? shortenAddress(address) : "Connected"}
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDisconnect();
              }}
              className="ml-auto p-1 rounded-md hover:bg-white/20 transition-colors"
              aria-label="Disconnect wallet"
            >
              <Power size={16} />
            </button>
          </>
        );
      case "error":
        return (
          <>
            <AlertTriangle size={20} className="mr-2 text-red-400" />
            {errorMessage?.includes("rejected") ? "Connection Rejected" : "Connection Error"}
            <button
              onClick={(e) => {
                e.stopPropagation();
                connectWallet(); // Retry
              }}
              className="ml-auto p-1 text-xs underline hover:text-white"
              aria-label="Retry connection"
            >
              Retry?
            </button>
          </>
        );
      case "disconnected":
      default:
        return (
          <>
            <WalletCards size={20} className={`mr-2 transition-transform duration-300 ${isHovered ? "scale-110 -rotate-6" : ""}`} />
            Connect Wallet
          </>
        );
    }
  };

  const getButtonClasses = () => {
    let baseClasses = "relative group w-full sm:w-auto min-w-[200px] flex items-center justify-center px-6 py-3 rounded-lg font-semibold text-white transition-all duration-300 ease-in-out overflow-hidden focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900";
    
    switch (status) {
      case "no_provider":
        return `${baseClasses} bg-gradient-to-r from-yellow-500 to-orange-600 cursor-not-allowed`;
      case "connecting":
        return `${baseClasses} bg-gray-700 cursor-not-allowed animate-pulse`;
      case "connected":
        return `${baseClasses} bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 focus:ring-emerald-500`;
      case "error":
        return `${baseClasses} bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 focus:ring-red-500`;
      case "disconnected":
      default:
        return `${baseClasses} bg-gradient-to-r from-blue-600 to-purple-700 hover:from-blue-700 hover:to-purple-800 focus:ring-blue-500`;
    }
  };

  return (
    <button
      type="button"
      onClick={
        status === "disconnected" ? connectWallet :
        status === "error" ? connectWallet : // Allow retry on error button itself
        undefined // For connected, no_provider, connecting - main button click is handled by inner elements or disabled
      }
      disabled={status === "connecting" || status === "no_provider" || status === "connected"}
      className={getButtonClasses()}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      aria-live="polite"
    >
      {/* Aurora Glow Effect (Only for disconnected or error states when a provider exists) */}
      {(status === "disconnected" || status === "error") && window.ethereum && (
        <span 
          aria-hidden="true"
          className={`
            absolute -inset-0.5 rounded-lg blur opacity-0 group-hover:opacity-75 transition duration-1000 group-hover:duration-200 animate-tilt
            ${status === 'disconnected' ? 'bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600' 
                                      : 'bg-gradient-to-r from-rose-600 via-red-500 to-orange-600'}
          `}
        />
      )}
      <span className="relative flex items-center w-full z-10"> {/* Ensure content is above glow */}
        {getButtonContent()}
      </span>
      
      <style jsx>{`
        @keyframes tilt {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(0.5deg); } // Reduced tilt for subtlety
        }
        .animate-tilt {
          animation: tilt 10s infinite linear;
        }
      `}</style>
    </button>
  );
};

// --- Example Usage (for testing in another component) ---
/*
export const WalletButtonDemoPage = () => {
  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-4 space-y-8">
      <h1 className="text-3xl font-bold text-white">Aurora Wallet Connect</h1>
      <AuroraWalletConnectButton />
      <div className="text-gray-400 text-sm mt-4">
        <p>Ensure you have MetaMask (or a similar EIP-1193 compatible wallet) installed and try connecting.</p>
        <p>Open your browser's developer console to see log messages for account/chain changes.</p>
      </div>
    </div>
  );
};
*/