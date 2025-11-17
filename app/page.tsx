"use client";

import { useState, useEffect, FormEvent } from "react";
import { useRouter } from "next/navigation";

type Ship = {
  id: number;
  name: string;
  tonnage: number;
  category: string;
  cost: number;
  type: string;
  yearBuilt: number;
  flag: string;
  status: string;
};

export default function Home() {
  const router = useRouter();

  const [ships, setShips] = useState<Ship[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [newShipName, setNewShipName] = useState<string>("");
  const [newShipTonnage, setNewShipTonnage] = useState<string>("");
  const [newShipType, setNewShipType] = useState<string>("");
  const [newShipYear, setNewShipYear] = useState<string>("");
  const [newShipFlag, setNewShipFlag] = useState<string>("");

  const [error, setError] = useState<string | null>(null);

  const fetchShips = async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/ships");
      if (!response.ok) {
        throw new Error("Gagal mengambil data");
      }
      const data: Ship[] = await response.json();
      setShips(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchShips();
  }, []);

  const validateTonnage = (tonnage: string): boolean => {
    if (!tonnage || Number(tonnage) <= 0) {
      return false;
    }
    return true;
  };

  const handleAddShip = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validasi frontend
    if (!newShipName.trim()) {
      setError("Nama kapal tidak boleh kosong!");
      return;
    }
    if (!validateTonnage(newShipTonnage)) {
      setError("Tonase kapal harus angka dan lebih besar dari 0!");
      return;
    }

    try {
      const response = await fetch("/api/ships", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: newShipName,
          tonnage: Number(newShipTonnage),
          type: newShipType,
          yearBuilt: Number(newShipYear),
          flag: newShipFlag,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Gagal menambahkan kapal");
      }

      setNewShipName("");
      setNewShipTonnage("");
      setNewShipType("");
      setNewShipYear("");
      setNewShipFlag("");
      
      await fetchShips();

    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleViewDetail = (id: number) => {
    router.push(`/ships/${id}`);
  };

  return (
    <main className="container mt-5">
      {/* Form Tambah Kapal */}
      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h5 className="card-title">Tambah Data Kapal</h5>

          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleAddShip}>
            {/* Nama Kapal */}
            <div className="mb-3">
              <label className="form-label">Nama Kapal</label>
              <input
                type="text"
                className="form-control"
                value={newShipName}
                onChange={(e) => setNewShipName(e.target.value)}
              />
            </div>

            {/* Tonase */}
            <div className="mb-3">
              <label className="form-label">Tonase (GT)</label>
              <input
                type="number"
                className="form-control"
                value={newShipTonnage}
                onChange={(e) => setNewShipTonnage(e.target.value)}
              />
            </div>

            {/* Jenis Kapal */}
            <div className="mb-3">
              <label className="form-label">Jenis Kapal</label>
              <input
                type="text"
                className="form-control"
                placeholder="Contoh: Cargo Ship, Tugboat, Tanker..."
                value={newShipType}
                onChange={(e) => setNewShipType(e.target.value)}
              />
            </div>

            {/* Tahun Pembuatan */}
            <div className="mb-3">
              <label className="form-label">Tahun Pembuatan</label>
              <input
                type="number"
                className="form-control"
                value={newShipYear}
                onChange={(e) => setNewShipYear(e.target.value)}
              />
            </div>

            {/* Flag / Bendera */}
            <div className="mb-3">
              <label className="form-label">Bendera Kapal (Flag)</label>
              <input
                type="text"
                className="form-control"
                placeholder="Contoh: Indonesia, Panama, Singapore..."
                value={newShipFlag}
                onChange={(e) => setNewShipFlag(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary">
              Tambah Kapal
            </button>
          </form>
        </div>
      </div>

      {/* Daftar Kapal */}
      <h2>Daftar Kapal</h2>

      {isLoading ? (
        <p>Loading data kapal...</p>
      ) : ships.length === 0 ? (
        <p className="text-muted">Belum ada kapal</p>
      ) : (
        <ul className="list-group">
          {ships.map((ship) => (
            <li
              key={ship.id}
              className="list-group-item d-flex justify-content-between align-items-center"
            >
              <div>
                <strong>{ship.name}</strong>
                <span className="ms-2 badge bg-secondary">{ship.category}</span>
                <span
                  className={`ms-2 badge ${
                    ship.status === "Masuk" ? "bg-success" : "bg-warning"
                  }`}
                >
                  {ship.status}
                </span>

                <div className="text-muted">
                  {ship.tonnage} GT • Rp {(ship.cost ?? 0).toLocaleString()}
                </div>

                <div className="small">
                  Jenis: {ship.type} • Tahun: {ship.yearBuilt} • Flag: {ship.flag}
                </div>
              </div>

              <button
                className="btn btn-info btn-sm"
                onClick={() => handleViewDetail(ship.id)}
              >
                Detail
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}