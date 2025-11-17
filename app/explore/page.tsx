"use client"; 

import { useState, useEffect } from "react";

type SpaceXShip = {
  id: string;
  name: string;
  type: string;
  home_port: string;
  image: string | null; 
};

export default function ExplorePage() {
  const [ships, setShips] = useState<SpaceXShip[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSpaceXShips = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const response = await fetch("https://api.spacexdata.com/v4/ships");
        
        if (!response.ok) {
          throw new Error("Gagal mengambil data");
        }
        
        const data: SpaceXShip[] = await response.json();
        setShips(data);

      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Terjadi kesalahan yang tidak diketahui");
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchSpaceXShips();
  }, []);

  return (
    <main className="container mt-5">
      <h2 className="mb-3">Jelajahi Armada Kami</h2>

      {isLoading && (
        <div className="d-flex justify-content-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      )}

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {!isLoading && !error && (
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
          {ships.map((ship) => (
            <div className="col" key={ship.id}>
              <div className="card h-100 shadow-sm">
                <img 
                  src={ship.image || 'https://placehold.co/600x400/6c757d/white?text=Gambar+Tidak+Tersedia'} 
                  className="card-img-top" 
                  alt={ship.name} 
                  style={{ height: '200px', objectFit: 'cover' }} 
                />
                <div className="card-body">
                  <h5 className="card-title">{ship.name}</h5>
                  <p className="card-text mb-1">
                    <strong>Tipe:</strong> {ship.type}
                  </p>
                  <p className="card-text">
                    <strong>Pelabuhan:</strong> {ship.home_port}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}