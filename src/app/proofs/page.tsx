// src/app/nft-unlock/page.tsx
export default function NFTUnlock() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-bold mb-8">NFT Unlock Badges</h1>
      <div className="bg-white rounded-2xl p-8 shadow-sm border">
        <p className="text-gray-600 mb-6">
          Automatically mint a soulbound NFT when a milestone is reached.
        </p>
        <div className="grid grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl p-6 text-white">
            <h3 className="font-bold">Founder Badge</h3>
            <p className="text-sm opacity-90">4-year vest completed</p>
          </div>
          <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl p-6 text-white">
            <h3 className="font-bold">Early Employee</h3>
            <p className="text-sm opacity-90">Cliff passed</p>
          </div>
          <div className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl p-6 text-white">
            <h3 className="font-bold">1 Year Warrior</h3>
            <p className="text-sm opacity-90">12 months vested</p>
          </div>
        </div>
        <button className="mt-8 px-6 py-3 bg-black text-white rounded-xl font-medium">
          Enable NFT Badges (+29$/mois)
        </button>
      </div>
    </div>
  );
}
