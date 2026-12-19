"use client";
import { useState } from "react";

export default function Home() {
  const [email, setEmail] = useState("admin@jobvacancy.test");
  const [password, setPassword] = useState("admin123");
  const [token, setToken] = useState("");
  const [users, setUsers] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [role, setRole] = useState("");
  const [detail, setDetail] = useState(null); // data untuk dialog konfirmasi
  const [message, setMessage] = useState(null); // { type: "ok" | "err", text }

  // Fungsi kecil untuk memanggil API dan membaca JSON
  async function api(url, options = {}, useToken = token) {
    const res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(useToken ? { Authorization: `Bearer ${useToken}` } : {}),
      },
    });
    const data = await res.json();
    return { status: res.status, data };
  }

  function show(type, text) {
    setMessage({ type, text });
  }

  async function handleLogin(e) {
    e.preventDefault();
    const { status, data } = await api("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }, "");
    if (status !== 200) return show("err", `[${status}] ${data.message}`);
    setToken(data.token);
    show("ok", `Login berhasil sebagai ${data.name} (${data.role})`);
    loadUsers(data.token);
  }

  async function loadUsers(useToken = token) {
    const q = new URLSearchParams({ keyword, role }).toString();
    const { status, data } = await api(`/api/deleteuser?${q}`, {}, useToken);
    if (status !== 200) {
      setUsers([]);
      return show("err", `[${status}] ${data.message}`);
    }
    setUsers(data.users);
  }

  // Klik "Hapus" di tabel: ambil detail + hasil verifikasi, lalu tampilkan dialog
  async function openConfirm(id) {
    const { status, data } = await api(`/api/deleteuser/${id}`);
    if (status !== 200) return show("err", `[${status}] ${data.message}`);
    setDetail(data);
  }

  // Dialog: tombol "Hapus"
  async function confirmDelete() {
    const id = detail.user.id;
    setDetail(null);
    const { status, data } = await api(`/api/deleteuser/${id}`, { method: "DELETE" });
    if (status !== 200) return show("err", `[${status}] ${data.message}`);
    show("ok", `${data.message}. Notifikasi: ${data.notificationStatus}`);
    loadUsers();
  }

  // Dialog: tombol "Batal" -> tidak ada request penghapusan
  function cancelDelete() {
    setDetail(null);
    show("ok", "Penghapusan dibatalkan. Data pengguna tetap tersimpan.");
  }

  return (
    <div className="wrap">
      <h1>Job Vacancy System</h1>
      <p className="sub">Manajemen User: Delete User (Super Admin)</p>

      {message && <div className={`msg ${message.type}`}>{message.text}</div>}

      {!token ? (
        <form className="card" onSubmit={handleLogin}>
          <h2>Login</h2>
          <div className="row">
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" />
            <button type="submit">Login</button>
          </div>
        </form>
      ) : (
        <div className="card">
          <div className="row between">
            <h2>Daftar Pengguna</h2>
            <button className="grey" onClick={() => { setToken(""); setUsers([]); show("ok", "Anda sudah logout"); }}>
              Logout
            </button>
          </div>
          <div className="row">
            <input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Cari nama / email" />
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="">Semua role</option>
              <option value="super_admin">Super Admin</option>
              <option value="job_seeker">Job Seeker</option>
              <option value="merchant">Merchant</option>
            </select>
            <button onClick={() => loadUsers()}>Cari</button>
          </div>
          <table>
            <thead>
              <tr><th>ID</th><th>Nama</th><th>Email</th><th>Role</th><th>Status</th><th>Aksi</th></tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td><td>{u.name}</td><td>{u.email}</td><td>{u.role}</td><td>{u.status}</td>
                  <td><button className="red" onClick={() => openConfirm(u.id)}>Hapus</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {detail && (
        <div className="overlay">
          <div className="dialog">
            <h2>Konfirmasi Hapus</h2>
            <p><b>Nama:</b> {detail.user.name}</p>
            <p><b>Email:</b> {detail.user.email}</p>
            <p><b>Role:</b> {detail.role?.role}</p>
            <p><b>Telepon:</b> {detail.profile?.phone || "-"}</p>
            <p><b>Verifikasi:</b> {detail.verification.valid ? "Layak dihapus" : "Tidak layak"}</p>
            <p>Yakin ingin menghapus pengguna ini? Data tidak bisa dikembalikan.</p>
            <div className="row">
              <button className="red" onClick={confirmDelete}>Hapus</button>
              <button className="grey" onClick={cancelDelete}>Batal</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
