// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;
import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";

/// Constructor-only issuance of three independent test collectibles.
contract Beacon is ERC721 {
    mapping(uint256 => string) private documents;
    mapping(uint256 => bytes32) public imageDigest;
    constructor(address[3] memory owners, string[3] memory uris, bytes32 digest) ERC721("Beacon test card", "BEACON") {
        require((block.chainid == 31337 || block.chainid == 97) && digest != bytes32(0));
        for (uint256 i=0;i<3;i++){
            require(bytes(uris[i]).length>0);
            for(uint256 j=0;j<i;j++){
                require(owners[i]!=owners[j] && keccak256(bytes(uris[i]))!=keccak256(bytes(uris[j])));
            }
            uint256 id=101+i;
            documents[id]=uris[i];
            imageDigest[id]=digest;
            _mint(owners[i],id);
        }
    }
    function tokenURI(uint256 id) public view override returns(string memory) {
        _requireOwned(id);
        return documents[id];
    }
}
