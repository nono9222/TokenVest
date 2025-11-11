// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract TokenVesting is Ownable {
    string public name;
    IERC20 public token;
    uint256 public totalTokens;
    uint256 public startTime;
    bool private initialized;

    struct Beneficiary {
        address wallet;
        uint256 totalAmount;
        uint256 released;
    }

    struct Milestone {
        uint256 timestamp;
        uint256 percentage; // basis points (10000 = 100%)
    }

    Beneficiary[] public beneficiaries;
    Milestone[] public milestones;

    mapping(address => uint256) public beneficiaryIndex;
    mapping(address => bool) public isBeneficiary;

    event TokensReleased(address indexed beneficiary, uint256 amount);
    event VestingInitialized(string name, address token, uint256 totalTokens);

    // Constructor pour Ownable - requis pour les clones
    constructor() Ownable(msg.sender) {
        // Laissé vide pour les clones
    }

    function initialize(
        string memory _name,
        address _token,
        address[] memory _beneficiaries,
        uint256[] memory _amounts,
        uint256[] memory _timestamps,
        uint256[] memory _percentages
    ) external {
        require(!initialized, "Already initialized");
        require(_token != address(0), "Invalid token address");
        require(_beneficiaries.length == _amounts.length, "Length mismatch");
        require(_timestamps.length == _percentages.length, "Milestone length mismatch");
        
        initialized = true;
        name = _name;
        token = IERC20(_token);
        startTime = block.timestamp;

        totalTokens = 0;
        for (uint i = 0; i < _beneficiaries.length; i++) {
            require(_beneficiaries[i] != address(0), "Invalid beneficiary");
            require(_amounts[i] > 0, "Amount must be > 0");
            require(!isBeneficiary[_beneficiaries[i]], "Duplicate beneficiary");
            
            totalTokens += _amounts[i];
            beneficiaries.push(Beneficiary({
                wallet: _beneficiaries[i],
                totalAmount: _amounts[i],
                released: 0
            }));
            beneficiaryIndex[_beneficiaries[i]] = i;
            isBeneficiary[_beneficiaries[i]] = true;
        }

        uint256 totalPct = 0;
        uint256 lastTimestamp = 0;
        for (uint i = 0; i < _timestamps.length; i++) {
            require(_timestamps[i] >= lastTimestamp, "Timestamps must be ascending");
            lastTimestamp = _timestamps[i];
            totalPct += _percentages[i];
            milestones.push(Milestone({
                timestamp: _timestamps[i],
                percentage: _percentages[i]
            }));
        }
        require(totalPct == 10000, "Percentages must sum to 100%");
        
        emit VestingInitialized(_name, _token, totalTokens);
    }

    function releasableAmount(address beneficiary) public view returns (uint256) {
        if (!isBeneficiary[beneficiary]) return 0;
        
        uint256 idx = beneficiaryIndex[beneficiary];
        Beneficiary memory b = beneficiaries[idx];
        uint256 unlocked = 0;

        for (uint i = 0; i < milestones.length; i++) {
            if (block.timestamp >= milestones[i].timestamp) {
                unlocked += (b.totalAmount * milestones[i].percentage) / 10000;
            }
        }

        return unlocked > b.released ? unlocked - b.released : 0;
    }

    function release() external {
        uint256 amount = releasableAmount(msg.sender);
        require(amount > 0, "Nothing to release");

        uint256 idx = beneficiaryIndex[msg.sender];
        beneficiaries[idx].released += amount;

        require(token.transfer(msg.sender, amount), "Transfer failed");
        emit TokensReleased(msg.sender, amount);
    }

    function getBeneficiaryCount() external view returns (uint256) {
        return beneficiaries.length;
    }

    function getMilestoneCount() external view returns (uint256) {
        return milestones.length;
    }

    function getBeneficiary(uint256 index) external view returns (
        address wallet,
        uint256 totalAmount,
        uint256 released
    ) {
        require(index < beneficiaries.length, "Invalid index");
        Beneficiary memory b = beneficiaries[index];
        return (b.wallet, b.totalAmount, b.released);
    }

    function getMilestone(uint256 index) external view returns (
        uint256 timestamp,
        uint256 percentage
    ) {
        require(index < milestones.length, "Invalid index");
        Milestone memory m = milestones[index];
        return (m.timestamp, m.percentage);
    }
}