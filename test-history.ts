import { ethers } from "ethers";

async function main() {
  const contractAddress = "0xAeca18e20eC4ddd8BE011fBB4799efe95e85515c";
  const rpcs = [
    "https://ethereum-sepolia-rpc.publicnode.com"
  ];
  
  const targetOwner = "0x1Fa7fE9dCF70648e7CB2A833A4468FFBBa3eff49";

  const sepoliaNetwork = ethers.Network.from(11155111);
  const provider = new ethers.JsonRpcProvider(rpcs[0], sepoliaNetwork, { staticNetwork: sepoliaNetwork });
  
  const transferTopic = ethers.id("Transfer(address,address,uint256)");
  
  const currentBlock = await provider.getBlockNumber();
  const startBlock = currentBlock - 400000;
  
  const chunkSize = 40000;
  let currentEnd = currentBlock;
  console.log(`Querying transfer logs for contract: ${contractAddress}`);
  
  for (let i = 0; i < 15; i++) {
    const currentStart = currentEnd - chunkSize;
    try {
      const logs = await provider.getLogs({
        address: contractAddress,
        topics: [transferTopic],
        fromBlock: currentStart,
        toBlock: currentEnd
      });
      
      const targetLogs = logs.filter(log => {
        const from = ethers.ZeroAddress === log.topics[1] ? "0x0000000000000000000000000000000000000000" : ethers.getAddress("0x" + log.topics[1].slice(26));
        const to = ethers.getAddress("0x" + log.topics[2].slice(26));
        return from.toLowerCase() === targetOwner.toLowerCase() || to.toLowerCase() === targetOwner.toLowerCase();
      });

      for (const log of targetLogs) {
        if (log.topics.length >= 4) {
          const from = ethers.ZeroAddress === log.topics[1] ? "0x0000000000000000000000000000000000000000" : ethers.getAddress("0x" + log.topics[1].slice(26));
          const to = ethers.getAddress("0x" + log.topics[2].slice(26));
          const tokenId = ethers.toBigInt(log.topics[3]).toString();
          console.log(`Tx: ${log.transactionHash} | TokenId: ${tokenId} | From: ${from} -> To: ${to}`);
        }
      }
    } catch (err: any) {
      console.log(`Error in range: ${err.message}`);
    }
    currentEnd = currentStart - 1;
  }
}

main().catch(console.error);
