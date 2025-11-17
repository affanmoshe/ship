"use client";

import { useState, useEffect, CSSProperties } from "react";
import { useParams, useRouter } from "next/navigation";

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

const overlayStyle: CSSProperties = {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: "rgba(0, 0, 0, 0.5)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 1050,
};

export default function ShipDetail() {
  const params = useParams();
  const router = useRouter();
  
  const [ship, setShip] = useState<Ship | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [showDeleteModal, setShowDeleteModal] = useState<boolean>(false);

  const id = Number(params.id);

  useEffect(() => {
    if (id) {
      const fetchShipDetail = async () => {
        try {
          setIsLoading(true);
          setError(null);
          const response = await fetch(`/api/ships/${id}`);
          
          if (response.status === 404) {
            throw new Error("Kapal tidak ditemukan");
          }
          if (!response.ok) {
            throw new Error("Gagal mengambil data kapal");
          }
          
          const data: Ship = await response.json();
          setShip(data);
        } catch (err: any) {
          setError(err.message);
        } finally {
          setIsLoading(false);
        }
      };

      fetchShipDetail();
    }
  }, [id]);

  const handleBack = () => {
    router.push("/");
  };

  const handleDelete = () => {
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!ship) return;

    try {
      const response = await fetch(`/api/ships/${ship.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Gagal menghapus kapal");
      }

      setShowDeleteModal(false);
      router.push("/");
      
    } catch (err: any) {
      setError("Error saat menghapus: " + err.message);
      setShowDeleteModal(false);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
  };

  const handleToggleStatus = async () => {
    if (!ship) return;

    try {
        const response = await fetch(`/api/ships/${ship.id}`, {
            method: 'PUT',
        });

        if (!response.ok) {
            throw new Error("Gagal mengubah status");
        }

        const updatedShip: Ship = await response.json();
        setShip(updatedShip);

    } catch (err: any) {
        setError("Error saat mengubah status: " + err.message);
    }
  };

  if (isLoading) {
    return (
        <main className="container mt-5">
            <p>Loading...</p>
        </main>
    )
  }

  if (error) {
     return (
        <main className="container mt-5">
            <div className="alert alert-danger">{error}</div>
            <button className="btn btn-secondary" onClick={handleBack}>
                Kembali
            </button>
        </main>
     )
  }

  if (!ship) {
    return (
      <main className="container mt-5">
        <p>Kapal tidak ditemukan</p>
        <button className="btn btn-secondary" onClick={handleBack}>
          Kembali
        </button>
      </main>
    );
  }

  return (
    <main className="container mt-5">
      <h1 className="mb-4">Detail Kapal: {ship.name}</h1>

      {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

      <div className="card shadow-sm">
        <div className="card-body">
          <h5 className="card-title">{ship.name}</h5>
          <p className="card-text">
            <strong>ID Kapal:</strong> {ship.id}
          </p>
           <p className="card-text">
            <strong>Tonase:</strong> {ship.tonnage.toLocaleString()} GT
          </p>
           <p className="card-text">
            <strong>Kategori:</strong> {ship.category}
          </p>
           <p className="card-text">
            <strong>Estimasi Biaya:</strong> Rp {ship.cost.toLocaleString()}
          </p>
           <p className="card-text">
            <strong>Jenis Kapal:</strong> {ship.type}
          </p>
           <p className="card-text">
            <strong>Tahun Pembuatan:</strong> {ship.yearBuilt}
          </p>
           <p className="card-text">
            <strong>Bendera:</strong> {ship.flag}
          </p>
          <p className="card-text">
            <strong>Status:</strong>
            <span
              className={`badge ms-2 ${
                ship.status === "Masuk" ? "bg-success" : "bg-warning"
              }`}
            >
              {ship.status}
            </span>
          </p>

          <hr />

          <button className="btn btn-secondary me-2" onClick={handleBack}>
            Kembali
          </button>
          <button className="btn btn-danger me-2" onClick={handleDelete}>
            Hapus
          </button>
          <button
            className={`btn ${
              ship.status === "Masuk" ? "btn-warning" : "btn-success"
            }`}
            onClick={handleToggleStatus}
          >
            {ship.status === "Masuk"
              ? "Tandai sebagai Keluar"
              : "Tandai sebagai Masuk"}
          </button>
        </div>
      </div>

      {showDeleteModal && (
        <div style={overlayStyle}>
          <div className="card shadow-lg" style={{ width: "400px" }}>
            <div className="card-body">
              <h5 className="card-title">Konfirmasi Hapus</h5>
              <p>
                Apakah Anda yakin ingin menghapus data kapal "{ship.name}"?
              </p>
              <div className="d-flex justify-content-end mt-4">
                <button
                  className="btn btn-secondary me-2"
                  onClick={handleCancelDelete}
                >
                  Batal
                </button>
                <button
                  className="btn btn-danger"
                  onClick={handleConfirmDelete}
                >
                  Hapus
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}