// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;
import "./Beacon.sol";

/// This constructor is used only as the input of an unsigned eth_call.
/// The provider discards all writes together. No request needs a funded account.
contract Session {
    constructor() {
        require(block.chainid == 97);
        address old = address(this);
        address next = address(0xBEEF);
        string memory url = "https://raw.githubusercontent.com/openai-lover/one-more-request/8b50823944ab1930414e3c7186984c71f8ede65f/public/metadata.json";
        Beacon nft = new Beacon([address(1),address(2),old], ["local/101","local/102",url], hex"6f5750628a82b5ccabae8a8de882c365425f9f2358912fdd98bd934d27da0f28");
        address a = nft.ownerOf(103);
        bytes32 u = sha256(bytes(nft.tokenURI(103)));
        bytes32 d = nft.imageDigest(103);
        nft.transferFrom(old,next,103);
        address b = nft.ownerOf(103);
        require(b == next && a == old && b != a);
        require(u == sha256(bytes(nft.tokenURI(103))) && d == nft.imageDigest(103));
        bytes memory evidence = abi.encode(block.chainid, block.number, uint256(103), a == old, b == old, b == next, u, d);
        assembly { return(add(evidence, 32), mload(evidence)) }
    }
}
