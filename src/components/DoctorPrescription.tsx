'use client';

import { useState } from 'react';
import { supabase } from '../utils/supabaseClient';
import { connectWallet, getContract } from '../utils/web3Config';
import { computeFileHash } from '../utils/hashHelper';

export default function DoctorPrescription() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [txHash, setTxHash] = useState('');

  const handleUpload = async () => {
    if (!file) return alert("Please select a file first.");
    setLoading(true);
    setStatus('Step 1: Uploading to Secure Vault (Supabase)...');

    try {
      // 1. Upload to Supabase
      const fileName = `${Date.now()}_${file.name}`;
      const { data, error } = await supabase.storage
        .from('prescriptions')
        .upload(fileName, file);

      if (error) throw error;

      setStatus('Step 2: Calculating Digital Fingerprint...');
      
      // 2. Compute Hash
      const fileHash = await computeFileHash(file);
      console.log("File Hash:", fileHash);

      setStatus('Step 3: Waiting for Wallet Signature...');

      // 3. Connect to Blockchain
      const wallet = await connectWallet();
      if (!wallet) throw new Error("Wallet not connected");

      const contract = await getContract(wallet.signer);

      // 4. Send Transaction
      // Note: We only send the HASH, not the file!
      // ... existing code ...

      // --- DEBUGGING LOGS ---
      console.log("Attempting to talk to Contract at:", await contract.getAddress());
      console.log("My Wallet Address:", await wallet.signer.getAddress());
      console.log("Sending Hash:", fileHash);
      // ---------------------

      // 4. Send Transaction
      // ... existing code ...
      const tx = await contract.publishPrescription(fileHash);
      
      setStatus('Step 4: Stamping on Blockchain (Mining)...');
      await tx.wait(); // Wait for block confirmation

      setStatus('✅ Success! Prescription Stamped forever.');
      setTxHash(tx.hash);

    } catch (err: any) {
      console.error(err);
      setStatus(`❌ Error: ${err.message || err}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm mt-6">
      <h3 className="text-xl font-bold mb-4 text-blue-800">Rx: Issue New Prescription</h3>
      
      <div className="border-2 border-dashed border-gray-300 p-8 rounded-lg text-center bg-gray-50 hover:bg-white transition">
        <input 
          type="file" 
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="block w-full text-sm text-gray-500
            file:mr-4 file:py-2 file:px-4
            file:rounded-full file:border-0
            file:text-sm file:font-semibold
            file:bg-blue-50 file:text-blue-700
            hover:file:bg-blue-100"
        />
        {file && <p className="mt-2 text-green-600 font-medium">Selected: {file.name}</p>}
      </div>

      <div className="mt-6">
        <p className="text-sm font-mono text-gray-600 mb-2">{status}</p>
        
        {txHash && (
          <a 
            href={`https://sepolia.etherscan.io/tx/${txHash}`} 
            target="_blank" 
            className="text-xs text-blue-500 underline break-all"
          >
            View on Etherscan: {txHash}
          </a>
        )}

        <button
          onClick={handleUpload}
          disabled={loading || !file}
          className="w-full mt-4 bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 disabled:opacity-50 transition"
        >
          {loading ? 'Processing...' : 'Sign & Stamp on Blockchain'}
        </button>
      </div>
    </div>
  );
}