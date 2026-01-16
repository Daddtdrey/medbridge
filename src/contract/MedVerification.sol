// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract MedVerification {
    
    // 1. Define the Admin (The Hospital)
    address public hospitalAdmin;

    // 2. List of authorized Doctors (White-list)
    mapping(address => bool) public authorizedDoctors;

    // 3. The "Vault": Storing the Fingerprint of the file
    struct Prescription {
        bytes32 fileHash;      // The digital fingerprint
        address doctor;        // Who signed it
        uint256 timestamp;     // When it was signed
    }

    // A list of all prescriptions, retrievable by the File Hash
    mapping(bytes32 => Prescription) public records;
    
    // An event to notify the world when a new stamp is made
    event PrescriptionIssued(bytes32 indexed fileHash, address indexed doctor, uint256 timestamp);

    constructor() {
        hospitalAdmin = msg.sender; // The person deploying this is the Admin
        authorizedDoctors[msg.sender] = true; // Auto-authorize the admin as a doctor for testing
    }

    // MODIFIER: Only allow authorized doctors to run specific functions
    modifier onlyDoctor() {
        require(authorizedDoctors[msg.sender] == true, "Not an authorized doctor");
        _;
    }

    // FUNCTION 1: Add a Doctor (Only Admin can do this)
    function authorizeDoctor(address _doctor) public {
        require(msg.sender == hospitalAdmin, "Only Admin can add doctors");
        authorizedDoctors[_doctor] = true;
    }

    // FUNCTION 2: The Stamp
    // This receives the "Hash" (fingerprint) and saves it.
    function publishPrescription(bytes32 _fileHash) public onlyDoctor {
        
        // Prevent duplicate stamps for the same file
        require(records[_fileHash].timestamp == 0, "Record already exists");

        // Save to blockchain storage
        records[_fileHash] = Prescription({
            fileHash: _fileHash,
            doctor: msg.sender,
            timestamp: block.timestamp
        });

        // Broadcast the event
        emit PrescriptionIssued(_fileHash, msg.sender, block.timestamp);
    }

    // FUNCTION 3: Verify a File
    // Anyone can call this to check if a hash is valid
    function verifyRecord(bytes32 _fileHash) public view returns (bool, address, uint256) {
        Prescription memory p = records[_fileHash];
        return (p.timestamp > 0, p.doctor, p.timestamp);
    }
}