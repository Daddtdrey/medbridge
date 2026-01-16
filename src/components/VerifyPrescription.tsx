'use client';

import { useState } from 'react';
import { connectWallet, getContract } from '../utils/web3Config';
import { computeFileHash } from '../utils/hashHelper';

export default function VerifyPrescription() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleVerify = async () => {
    if (!file) return alert("Please select a file.");
    setLoading(true);
    setResult(null);

    try {
      // 1. Calculate the Hash of the file in your hand
      const fileHash = await computeFileHash(file);
      console.log("Calculated Hash:", fileHash);

      // 2. Ask the Blockchain: "Do you know this hash?"
      const wallet = await connectWallet();
      if (!wallet) throw new Error("Wallet not connected");

      const contract = await getContract(wallet.signer);
      
      // Call the smart contract function: verifyRecord
      // Returns: [isValid (bool), doctorAddress (address), timestamp (uint)]
      const data = await contract.verifyRecord(fileHash);
      
      const isValid = data[0];       // true/false
      const doctor = data[1];        // 0x123...
      const timestamp = Number(data[2]); // Unix time

      if (isValid) {
        setResult({
          valid: true,
          doctor: doctor,
          date: new Date(timestamp * 1000).toLocaleString()
        });
      } else {
        setResult({ valid: false });
      }

    } catch (err: any) {
      console.error(err);
      alert("Verification failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm mt-6">
      <h3 className="text-xl font-bold mb-4 text-green-800">🔍 Verify Authenticity</h3>
      <p className="text-sm text-gray-500 mb-4">
        Upload a document to check if it is a valid prescription stamped on the blockchain.
      </p>

      <div className="border-2 border-dashed border-gray-300 p-8 rounded-lg text-center bg-gray-50 hover:bg-white transition">
        <input 
          type="file" 
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
        />
      </div>

      <button
        onClick={handleVerify}
        disabled={loading || !file}
        className="w-full mt-4 bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 disabled:opacity-50 transition"
      >
        {loading ? 'Checking Blockchain...' : 'Verify Document'}
      </button>

      {/* RESULTS DISPLAY */}
      {result && (
        <div className={`mt-6 p-4 rounded-lg border ${result.valid ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
          {result.valid ? (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">✅</span>
                <h4 className="font-bold text-green-800 text-lg">Authentic Document</h4>
              </div>
              <p className="text-sm text-green-700"><strong>Signed By:</strong> {result.doctor}</p>
              <p className="text-sm text-green-700"><strong>Timestamp:</strong> {result.date}</p>
            </div>
          ) : (
            <div>
               <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">❌</span>
                <h4 className="font-bold text-red-800 text-lg">Invalid / Unknown File</h4>
              </div>
              <p className="text-sm text-red-700">
                This file does not match any record on the blockchain. It may have been tampered with or was never issued.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}