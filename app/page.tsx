"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";

const Map = dynamic(() => import("@/components/Map"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full">
      <p>Loading map...</p>
    </div>
  ),
});

type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  unit: string;
  category: string | null;
  inStock: boolean;
};

type Seller = {
  id: string;
  businessName: string;
  description: string | null;
  address: string;
  latitude: number;
  longitude: number;
  phone: string | null;
  user: {
    name: string;
  };
  products: Product[];
};

export default function Home() {
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [selectedSeller, setSelectedSeller] = useState<Seller | null>(null);
  const [loading, setLoading] = useState(true);
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    fetchSellers();
  }, []);

  const fetchSellers = async () => {
    try {
      const response = await fetch("/api/sellers");
      if (response.ok) {
        const data = await response.json();
        setSellers(data.sellers);
      }
    } catch (error) {
      console.error("Error fetching sellers:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSellerClick = (seller: Seller) => {
    setSelectedSeller(seller);
  };

  const isSeller = session?.user && (session.user as any).role === "SELLER";

  return (
    <div className="h-screen flex flex-col">
      <nav className="bg-green-600 text-white p-4 shadow-md z-10">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">🌾 Farmers Market</h1>
          <div className="flex gap-4">
            {status === "loading" ? (
              <div>Loading...</div>
            ) : session ? (
              <>
                <span className="py-2">Welcome, {session.user?.name}</span>
                {isSeller && (
                  <button
                    onClick={() => router.push("/dashboard")}
                    className="px-4 py-2 bg-green-700 rounded hover:bg-green-800"
                  >
                    My Dashboard
                  </button>
                )}
                <button
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="px-4 py-2 bg-red-600 rounded hover:bg-red-700"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => router.push("/login")}
                  className="px-4 py-2 bg-green-700 rounded hover:bg-green-800"
                >
                  Login
                </button>
                <button
                  onClick={() => router.push("/register")}
                  className="px-4 py-2 bg-blue-600 rounded hover:bg-blue-700"
                >
                  Register
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      <div className="flex-1 flex">
        <div className="flex-1 relative">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-xl">Loading sellers...</p>
            </div>
          ) : (
            <Map sellers={sellers} onSellerClick={handleSellerClick} />
          )}
        </div>

        {selectedSeller && (
          <div className="w-96 bg-white shadow-lg overflow-y-auto border-l">
            <div className="p-4 bg-green-600 text-white">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-2xl font-bold">
                    {selectedSeller.businessName}
                  </h2>
                  <p className="text-sm opacity-90">by {selectedSeller.user.name}</p>
                </div>
                <button
                  onClick={() => setSelectedSeller(null)}
                  className="text-white hover:bg-green-700 rounded px-2 py-1"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="p-4">
              {selectedSeller.description && (
                <p className="text-gray-700 mb-4">{selectedSeller.description}</p>
              )}

              <div className="mb-4 text-sm text-gray-600">
                <p>📍 {selectedSeller.address}</p>
                {selectedSeller.phone && <p>📞 {selectedSeller.phone}</p>}
              </div>

              <h3 className="text-xl font-bold mb-3">Available Products</h3>

              {selectedSeller.products.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  No products available
                </p>
              ) : (
                <div className="space-y-3">
                  {selectedSeller.products.map((product) => (
                    <div
                      key={product.id}
                      className="border rounded-lg p-3 hover:shadow-md transition-shadow"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold text-lg">{product.name}</h4>
                          {product.category && (
                            <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                              {product.category}
                            </span>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-green-600 font-bold text-lg">
                            ${product.price}
                          </p>
                          <p className="text-sm text-gray-500">per {product.unit}</p>
                        </div>
                      </div>
                      {product.description && (
                        <p className="text-gray-600 text-sm mt-2">
                          {product.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
