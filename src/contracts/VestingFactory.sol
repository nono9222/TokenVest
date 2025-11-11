// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/proxy/Clones.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "./TokenVesting.sol";

contract VestingFactory is Ownable {
    address public immutable implementation;

    event VestingDeployed(address indexed vesting, string name, address indexed creator);

    constructor(address _implementation) Ownable(msg.sender) {
        require(_implementation != address(0), "Invalid implementation");
        implementation = _implementation;
    }

    function deployVesting(
        string memory name,
        address token,
        address[] memory beneficiaries,
        uint256[] memory amounts,
        uint256[] memory timestamps,
        uint256[] memory percentages
    ) external returns (address vesting) {
        require(token != address(0), "Invalid token");
        require(beneficiaries.length > 0, "No beneficiaries");
        require(beneficiaries.length == amounts.length, "Length mismatch");
        require(timestamps.length == percentages.length, "Milestones mismatch");

        vesting = Clones.clone(implementation);
        
        TokenVesting(vesting).initialize(
            name,
            token,
            beneficiaries,
            amounts,
            timestamps,
            percentages
        );

        emit VestingDeployed(vesting, name, msg.sender);
    }

    // Optionnel : prédire l’adresse du futur clone
    function predictVestingAddress(uint256 salt) external view returns (address) {
        return Clones.predictDeterministicAddress(
            implementation,
            keccak256(abi.encode(salt, msg.sender))
        );
    }
}