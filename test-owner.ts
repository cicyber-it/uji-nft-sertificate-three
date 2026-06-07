import { ethers } from "ethers";

async function main() {
  const contractAddress = "0xAeca18e20eC4ddd8BE011fBB4799efe95e85515c";
  const rpcs = [
    "https://ethereum-sepolia-rpc.publicnode.com"
  ];
  
  const targetOwner = "0x1Fa7fE9dCF70648e7CB2A833A4468FFBBa3eff49";

  const abi = [
    "function ownerOf(uint256 tokenId) view returns (address)",
    "function tokenURI(uint256 tokenId) view returns (string)",
    "function balanceOf(address owner) view returns (uint256)"
  ];

  const sepoliaNetwork = ethers.Network.from(11155111);
  const provider = new ethers.JsonRpcProvider(rpcs[0], sepoliaNetwork, { staticNetwork: sepoliaNetwork });
  const contract = new ethers.Contract(contractAddress, abi, provider);

  try {
    const balance = await contract.balanceOf(targetOwner);
    console.log(`Balance of ${targetOwner}: ${balance.toString()}`);
  } catch(e: any) {
    console.log(`Failed to get balance: ${e.message}`);
  }

  console.log("Probing IDs 1 to 20 for this owner...");
  for (let id = 1; id <= 20; id++) {
    try {
      const owner = await contract.ownerOf(id);
      if (owner.toLowerCase() === targetOwner.toLowerCase()) {
         console.log(`[Token ID ${id}] is currently owned by ${targetOwner}`);
         try {
           const uri = await contract.tokenURI(id);
           console.log(`   URI: ${uri}`);
         } catch(e) {}
      }
    } catch (err) {
      // not minted
    }
  }
}

main().catch(console.error);
