"use client";

import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";

export default function Home() {
  const [kupac, setKupac] = useState("");
  const [telefon, setTelefon] = useState("");
  const [vozilo, setVozilo] = useState("");
  const [reg, setReg] = useState("");
  const [broj, setBroj] = useState(100);

  const qrData = JSON.stringify({
    broj,
    kupac,
    telefon,
    vozilo,
    reg,
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white p-6">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-red-600 pb-4">
          <h1 className="text-3xl font-bold tracking-wide text-red-500">
            GUMO SHOP
          </h1>
          <span className="text-sm text-gray-400">Hotel za gume</span>
        </div>

        {/* FORM */}
        <div className="bg-gray-900 rounded-2xl p-6 shadow-lg border border-gray-800">
          <h2 className="text-xl mb-4 text-red-400">Unos kupca</h2>

          <div className="grid gap-3 md:grid-cols-2">
            <input
              className="bg-black border border-gray-700 rounded-lg p-3 focus:outline-none focus:border-red-500"
              placeholder="Ime kupca"
              value={kupac}
              onChange={(e) => setKupac(e.target.value)}
            />

            <input
              className="bg-black border border-gray-700 rounded-lg p-3 focus:outline-none focus:border-red-500"
              placeholder="Telefon"
              value={telefon}
              onChange={(e) => setTelefon(e.target.value)}
            />

            <input
              className="bg-black border border-gray-700 rounded-lg p-3 focus:outline-none focus:border-red-500"
              placeholder="Vozilo"
              value={vozilo}
              onChange={(e) => setVozilo(e.target.value)}
            />

            <input
              className="bg-black border border-gray-700 rounded-lg p-3 focus:outline-none focus:border-red-500"
              placeholder="Registracija"
              value={reg}
              onChange={(e) => setReg(e.target.value)}
            />
          </div>

          <div className="mt-4 flex items-center justify-between">
            <h3 className="text-lg">
              Broj skladištenja: <span className="text-red-500 font-bold">{broj}</span>
            </h3>

            <button
              onClick={() => setBroj(broj + 1)}
              className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-xl transition"
            >
              Novi broj
            </button>
          </div>
        </div>

        {/* QR */}
        <div className="bg-gray-900 rounded-2xl p-6 shadow-lg border border-gray-800 text-center">
          <h2 className="text-xl mb-4 text-red-400">QR kod za kupca</h2>

          <div className="flex justify-center mb-4">
            <div className="bg-white p-4 rounded-xl">
              <QRCodeSVG value={qrData} size={180} />
            </div>
          </div>

          <p className="text-xs text-gray-400">
            Kupac može pokazati ovaj QR kod prilikom preuzimanja guma
          </p>
        </div>

      </div>
    </div>
  );
}
