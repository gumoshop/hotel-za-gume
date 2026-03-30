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
    <div style={{ padding: 30, fontFamily: "Arial" }}>
      <h1>Hotel za gume</h1>

      <div style={{ marginBottom: 10 }}>
        <input
          placeholder="Ime kupca"
          value={kupac}
          onChange={(e) => setKupac(e.target.value)}
        />
      </div>

      <div style={{ marginBottom: 10 }}>
        <input
          placeholder="Telefon"
          value={telefon}
          onChange={(e) => setTelefon(e.target.value)}
        />
      </div>

      <div style={{ marginBottom: 10 }}>
        <input
          placeholder="Vozilo"
          value={vozilo}
          onChange={(e) => setVozilo(e.target.value)}
        />
      </div>

      <div style={{ marginBottom: 10 }}>
        <input
          placeholder="Registracija"
          value={reg}
          onChange={(e) => setReg(e.target.value)}
        />
      </div>

      <h3>Broj skladištenja: {broj}</h3>

      <button onClick={() => setBroj(broj + 1)}>
        Novi broj
      </button>

      <hr style={{ margin: "20px 0" }} />

      <h3>QR kod za kupca</h3>
      <QRCodeSVG value={qrData} size={200} />

      <pre style={{ marginTop: 20 }}>
        {qrData}
      </pre>
    </div>
  );
}