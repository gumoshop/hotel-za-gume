"use client";

import { useEffect, useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";

type Zapis = {
  id: string;
  storageNumber: number;
  customerName: string;
  phone: string;
  vehicle: string;
  plate: string;
  tireBrand: string;
  tireDimension: string;
  tireSeason: string;
  tireQuantity: string;
  tireCondition: string;
  storageLocation: string;
  note: string;
  reminderDate: string;
  checkInDate: string;
  reminderSent: boolean;
};

const STORAGE_KEY = "hotel-za-gume-podaci";
const START_NUMBER = 100;

export default function Home() {
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [vehicle, setVehicle] = useState("");
  const [plate, setPlate] = useState("");

  const [tireBrand, setTireBrand] = useState("");
  const [tireDimension, setTireDimension] = useState("");
  const [tireSeason, setTireSeason] = useState("Ljetne");
  const [tireQuantity, setTireQuantity] = useState("4");
  const [tireCondition, setTireCondition] = useState("");
  const [storageLocation, setStorageLocation] = useState("");

  const [note, setNote] = useState("");
  const [reminderDate, setReminderDate] = useState("");
  const [records, setRecords] = useState<Zapis[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Zapis[];
        setRecords(parsed);
      } catch {}
    }

    if ("Notification" in window) {
      setNotificationsEnabled(Notification.permission === "granted");
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }, [records]);

  useEffect(() => {
    if (!("Notification" in window)) return;
    if (Notification.permission !== "granted") return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dueRecords = records.filter((record) => {
      if (!record.reminderDate || record.reminderSent) return false;
      const due = new Date(record.reminderDate);
      due.setHours(0, 0, 0, 0);
      return due <= today;
    });

    if (dueRecords.length === 0) return;

    dueRecords.forEach((record) => {
      new Notification("Podsjetnik za kupca", {
        body: `${record.customerName} - broj ${record.storageNumber} - ${record.vehicle} (${record.plate})`,
      });
    });

    setRecords((prev) =>
      prev.map((record) =>
        dueRecords.some((due) => due.id === record.id)
          ? { ...record, reminderSent: true }
          : record
      )
    );
  }, [records]);

  const nextNumber = useMemo(() => {
    if (records.length === 0) return START_NUMBER;
    return Math.max(...records.map((r) => r.storageNumber)) + 1;
  }, [records]);

  const selectedRecord = useMemo(() => {
    return records.find((r) => r.id === selectedId) || null;
  }, [records, selectedId]);

  const dueReminders = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return records.filter((record) => {
      if (!record.reminderDate) return false;
      const due = new Date(record.reminderDate);
      due.setHours(0, 0, 0, 0);
      return due <= today;
    });
  }, [records]);

  function requestNotifications() {
    if (!("Notification" in window)) return;
    Notification.requestPermission().then((permission) => {
      setNotificationsEnabled(permission === "granted");
    });
  }

  function addRecord() {
    if (!customerName || !phone || !vehicle || !plate) return;

    const newRecord: Zapis = {
      id: crypto.randomUUID(),
      storageNumber: nextNumber,
      customerName: customerName.trim(),
      phone: phone.trim(),
      vehicle: vehicle.trim(),
      plate: plate.trim().toUpperCase(),
      tireBrand: tireBrand.trim(),
      tireDimension: tireDimension.trim(),
      tireSeason: tireSeason,
      tireQuantity: tireQuantity,
      tireCondition: tireCondition.trim(),
      storageLocation: storageLocation.trim(),
      note: note.trim(),
      reminderDate,
      checkInDate: new Date().toISOString(),
      reminderSent: false,
    };

    setRecords((prev) => [newRecord, ...prev]);
    setSelectedId(newRecord.id);

    setCustomerName("");
    setPhone("");
    setVehicle("");
    setPlate("");
    setTireBrand("");
    setTireDimension("");
    setTireSeason("Ljetne");
    setTireQuantity("4");
    setTireCondition("");
    setStorageLocation("");
    setNote("");
    setReminderDate("");
  }

  function formatDate(dateString: string) {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("hr-HR");
  }

  function formatDateTime(dateString: string) {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleString("hr-HR");
  }

  function buildReceiptText(record: Zapis) {
    return `GUMO SHOP
Hotel za gume

POTVRDA O ZAPRIMANJU GUMA

Broj skladištenja: ${record.storageNumber}
Kupac: ${record.customerName}
Telefon: ${record.phone}
Vozilo: ${record.vehicle}
Registracija: ${record.plate}

PODACI O GUMAMA
Marka: ${record.tireBrand || "-"}
Dimenzija: ${record.tireDimension || "-"}
Sezona: ${record.tireSeason || "-"}
Količina: ${record.tireQuantity || "-"}
Stanje: ${record.tireCondition || "-"}
Lokacija: ${record.storageLocation || "-"}

Datum zaprimanja: ${formatDateTime(record.checkInDate)}
Podsjetnik: ${record.reminderDate ? formatDate(record.reminderDate) : "nije postavljen"}
Napomena: ${record.note || "-"}

Kupac ovu potvrdu može koristiti pri preuzimanju guma.
`;
  }

  function printReceipt(record: Zapis) {
    const html = `
      <html>
        <head>
          <title>Potvrda #${record.storageNumber}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #111; }
            .header { display:flex; align-items:center; gap:16px; margin-bottom:20px; }
            .logo { width: 160px; height:auto; }
            .box { border:1px solid #ddd; border-radius:16px; padding:20px; }
            .row { margin-bottom:10px; }
            .title { font-size:24px; font-weight:bold; margin-bottom:4px; }
            .subtitle { color:#666; margin-bottom:16px; }
            .section { margin-top:18px; margin-bottom:8px; font-weight:bold; }
          </style>
        </head>
        <body>
          <div class="header">
            <img class="logo" src="/logo.png" alt="Logo" />
            <div>
              <div class="title">GUMO SHOP</div>
              <div class="subtitle">Potvrda o zaprimanju guma</div>
            </div>
          </div>

          <div class="box">
            <div class="row"><strong>Broj skladištenja:</strong> ${record.storageNumber}</div>
            <div class="row"><strong>Kupac:</strong> ${record.customerName}</div>
            <div class="row"><strong>Telefon:</strong> ${record.phone}</div>
            <div class="row"><strong>Vozilo:</strong> ${record.vehicle}</div>
            <div class="row"><strong>Registracija:</strong> ${record.plate}</div>

            <div class="section">Podaci o gumama</div>
            <div class="row"><strong>Marka gume:</strong> ${record.tireBrand || "-"}</div>
            <div class="row"><strong>Dimenzija:</strong> ${record.tireDimension || "-"}</div>
            <div class="row"><strong>Sezona:</strong> ${record.tireSeason || "-"}</div>
            <div class="row"><strong>Količina:</strong> ${record.tireQuantity || "-"}</div>
            <div class="row"><strong>Stanje:</strong> ${record.tireCondition || "-"}</div>
            <div class="row"><strong>Lokacija u skladištu:</strong> ${record.storageLocation || "-"}</div>

            <div class="row"><strong>Datum zaprimanja:</strong> ${formatDateTime(record.checkInDate)}</div>
            <div class="row"><strong>Podsjetnik:</strong> ${record.reminderDate ? formatDate(record.reminderDate) : "nije postavljen"}</div>
            <div class="row"><strong>Napomena:</strong> ${record.note || "-"}</div>
          </div>
        </body>
      </html>
    `;

    const win = window.open("", "_blank", "width=900,height=700");
    if (!win) return;
    win.document.open();
    win.document.write(html);
    win.document.close();
    setTimeout(() => win.print(), 500);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-zinc-900 to-black text-white p-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col gap-4 rounded-3xl border border-zinc-800 bg-zinc-950/90 p-5 shadow-2xl md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <img
              src="/logo.png"
              alt="Gumo Shop logo"
              className="h-20 w-auto rounded-2xl bg-white/95 p-2 object-contain"
            />
            <div>
              <h1 className="text-3xl font-bold tracking-wide text-red-500">
                HOTEL ZA GUME
              </h1>
              <p className="mt-1 text-sm text-zinc-400">
                Premium pregled skladištenja guma od broja {START_NUMBER}
              </p>
            </div>
          </div>

          <button
            onClick={requestNotifications}
            className="rounded-2xl border border-red-700 bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700"
          >
            {notificationsEnabled ? "Podsjetnici uključeni" : "Uključi podsjetnike"}
          </button>
        </div>

        {dueReminders.length > 0 && (
          <div className="rounded-3xl border border-amber-700 bg-amber-500/10 p-5">
            <h2 className="mb-3 text-xl font-bold text-amber-300">
              Kupci za podsjetnik
            </h2>
            <div className="grid gap-3 md:grid-cols-2">
              {dueReminders.map((record) => (
                <div
                  key={record.id}
                  className="rounded-2xl border border-amber-800 bg-black/30 p-4"
                >
                  <div className="font-semibold text-white">
                    #{record.storageNumber} - {record.customerName}
                  </div>
                  <div className="mt-1 text-sm text-zinc-300">
                    {record.vehicle} / {record.plate}
                  </div>
                  <div className="mt-1 text-sm text-zinc-300">
                    Telefon: {record.phone}
                  </div>
                  <div className="mt-1 text-sm text-amber-300">
                    Datum podsjetnika: {formatDate(record.reminderDate)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-3xl border border-zinc-800 bg-zinc-950/90 p-6 shadow-2xl">
            <h2 className="mb-5 text-2xl font-bold text-red-400">Unos kupca i guma</h2>

            <div className="grid gap-4 md:grid-cols-2">
              <input
                className="rounded-xl border border-zinc-700 bg-black px-4 py-3 text-white outline-none focus:border-red-500"
                placeholder="Ime kupca"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />

              <input
                className="rounded-xl border border-zinc-700 bg-black px-4 py-3 text-white outline-none focus:border-red-500"
                placeholder="Telefon"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />

              <input
                className="rounded-xl border border-zinc-700 bg-black px-4 py-3 text-white outline-none focus:border-red-500"
                placeholder="Vozilo"
                value={vehicle}
                onChange={(e) => setVehicle(e.target.value)}
              />

              <input
                className="rounded-xl border border-zinc-700 bg-black px-4 py-3 text-white outline-none focus:border-red-500"
                placeholder="Registracija"
                value={plate}
                onChange={(e) => setPlate(e.target.value)}
              />

              <input
                className="rounded-xl border border-zinc-700 bg-black px-4 py-3 text-white outline-none focus:border-red-500"
                placeholder="Marka gume"
                value={tireBrand}
                onChange={(e) => setTireBrand(e.target.value)}
              />

              <input
                className="rounded-xl border border-zinc-700 bg-black px-4 py-3 text-white outline-none focus:border-red-500"
                placeholder="Dimenzija gume (npr. 205/55 R16)"
                value={tireDimension}
                onChange={(e) => setTireDimension(e.target.value)}
              />

              <select
                className="rounded-xl border border-zinc-700 bg-black px-4 py-3 text-white outline-none focus:border-red-500"
                value={tireSeason}
                onChange={(e) => setTireSeason(e.target.value)}
              >
                <option>Ljetne</option>
                <option>Zimske</option>
                <option>All season</option>
              </select>

              <select
                className="rounded-xl border border-zinc-700 bg-black px-4 py-3 text-white outline-none focus:border-red-500"
                value={tireQuantity}
                onChange={(e) => setTireQuantity(e.target.value)}
              >
                <option>1</option>
                <option>2</option>
                <option>4</option>
              </select>

              <input
                className="rounded-xl border border-zinc-700 bg-black px-4 py-3 text-white outline-none focus:border-red-500"
                placeholder="Stanje guma"
                value={tireCondition}
                onChange={(e) => setTireCondition(e.target.value)}
              />

              <input
                className="rounded-xl border border-zinc-700 bg-black px-4 py-3 text-white outline-none focus:border-red-500"
                placeholder="Lokacija u skladištu (npr. Red A / Polica 2)"
                value={storageLocation}
                onChange={(e) => setStorageLocation(e.target.value)}
              />

              <input
                type="date"
                className="rounded-xl border border-zinc-700 bg-black px-4 py-3 text-white outline-none focus:border-red-500"
                value={reminderDate}
                onChange={(e) => setReminderDate(e.target.value)}
              />

              <div className="flex items-center rounded-xl border border-zinc-700 bg-black px-4 py-3 text-zinc-300">
                Sljedeći broj: <span className="ml-2 font-bold text-red-500">{nextNumber}</span>
              </div>

              <textarea
                className="min-h-[120px] rounded-xl border border-zinc-700 bg-black px-4 py-3 text-white outline-none focus:border-red-500 md:col-span-2"
                placeholder="Napomena"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <div className="mt-5">
              <button
                onClick={addRecord}
                className="rounded-2xl bg-red-600 px-5 py-3 font-bold text-white hover:bg-red-700"
              >
                Spremi zapis
              </button>
            </div>
          </div>

          <div className="rounded-3xl border border-zinc-800 bg-zinc-950/90 p-6 shadow-2xl">
            <h2 className="mb-5 text-2xl font-bold text-red-400">
              Potvrda i QR kod
            </h2>

            {!selectedRecord ? (
              <div className="rounded-2xl border border-dashed border-zinc-700 p-8 text-center text-zinc-400">
                Spremi kupca i ovdje će se prikazati potvrda i QR kod.
              </div>
            ) : (
              <div className="space-y-5">
                <div className="rounded-2xl border border-zinc-800 bg-black/40 p-4">
                  <div className="mb-2 text-lg font-bold text-white">
                    Potvrda za kupca
                  </div>
                  <div className="space-y-1 text-sm text-zinc-300">
                    <div><strong>Broj:</strong> {selectedRecord.storageNumber}</div>
                    <div><strong>Kupac:</strong> {selectedRecord.customerName}</div>
                    <div><strong>Telefon:</strong> {selectedRecord.phone}</div>
                    <div><strong>Vozilo:</strong> {selectedRecord.vehicle}</div>
                    <div><strong>Registracija:</strong> {selectedRecord.plate}</div>
                    <div><strong>Marka gume:</strong> {selectedRecord.tireBrand || "-"}</div>
                    <div><strong>Dimenzija:</strong> {selectedRecord.tireDimension || "-"}</div>
                    <div><strong>Sezona:</strong> {selectedRecord.tireSeason || "-"}</div>
                    <div><strong>Količina:</strong> {selectedRecord.tireQuantity || "-"}</div>
                    <div><strong>Stanje:</strong> {selectedRecord.tireCondition || "-"}</div>
                    <div><strong>Lokacija:</strong> {selectedRecord.storageLocation || "-"}</div>
                    <div><strong>Datum zaprimanja:</strong> {formatDateTime(selectedRecord.checkInDate)}</div>
                    <div><strong>Podsjetnik:</strong> {selectedRecord.reminderDate ? formatDate(selectedRecord.reminderDate) : "-"}</div>
                    <div><strong>Napomena:</strong> {selectedRecord.note || "-"}</div>
                  </div>
                </div>

                <div className="flex justify-center">
                  <div className="rounded-2xl bg-white p-4">
                    <QRCodeSVG
                      value={JSON.stringify({
                        storageNumber: selectedRecord.storageNumber,
                        customerName: selectedRecord.customerName,
                        phone: selectedRecord.phone,
                        vehicle: selectedRecord.vehicle,
                        plate: selectedRecord.plate,
                        tireBrand: selectedRecord.tireBrand,
                        tireDimension: selectedRecord.tireDimension,
                        tireSeason: selectedRecord.tireSeason,
                        tireQuantity: selectedRecord.tireQuantity,
                        tireCondition: selectedRecord.tireCondition,
                        storageLocation: selectedRecord.storageLocation,
                      })}
                      size={180}
                    />
                  </div>
                </div>

                <textarea
                  readOnly
                  value={buildReceiptText(selectedRecord)}
                  className="min-h-[260px] w-full rounded-2xl border border-zinc-700 bg-black px-4 py-3 text-sm text-zinc-200 outline-none"
                />

                <button
                  onClick={() => printReceipt(selectedRecord)}
                  className="w-full rounded-2xl border border-red-700 bg-red-600 px-5 py-3 font-bold text-white hover:bg-red-700"
                >
                  Ispiši potvrdu
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-zinc-800 bg-zinc-950/90 p-6 shadow-2xl">
          <h2 className="mb-4 text-2xl font-bold text-red-400">Spremljeni kupci</h2>

          {records.length === 0 ? (
            <div className="text-zinc-400">Još nema spremljenih zapisa.</div>
          ) : (
            <div className="grid gap-3">
              {records.map((record) => (
                <button
                  key={record.id}
                  onClick={() => setSelectedId(record.id)}
                  className={`rounded-2xl border p-4 text-left transition ${
                    selectedId === record.id
                      ? "border-red-500 bg-red-500/10"
                      : "border-zinc-800 bg-black/30 hover:border-zinc-600"
                  }`}
                >
                  <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                    <div>
                      <div className="font-bold text-white">
                        #{record.storageNumber} - {record.customerName}
                      </div>
                      <div className="text-sm text-zinc-400">
                        {record.vehicle} / {record.plate}
                      </div>
                      <div className="text-sm text-zinc-500">
                        {record.tireBrand || "-"} / {record.tireDimension || "-"} / {record.storageLocation || "-"}
                      </div>
                    </div>

                    <div className="text-sm text-zinc-400">
                      Podsjetnik: {record.reminderDate ? formatDate(record.reminderDate) : "-"}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-blue-800 bg-blue-500/10 p-4 text-sm text-blue-200">
          Automatski podsjetnik ovdje radi kao pregled unutar aplikacije i browser notifikacija.
          Za pravi SMS, WhatsApp ili email podsjetnik treba dodati backend i vanjski servis.
        </div>
      </div>
    </div>
  );
}