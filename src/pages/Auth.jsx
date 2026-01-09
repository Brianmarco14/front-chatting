import { useState } from 'react';

const Auth = ({ onLoginSuccess }) => {
    const [isRegister, setIsRegister] = useState(false);
    const [formData, setFormData] = useState({ username: '', email: '', password: '' });

    const handleSubmit = async (e) => {
        e.preventDefault();
        const endpoint = isRegister ? '/auth/register' : '/auth/login';

        const res = await fetch(`http://localhost:3000${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData),
        });

        const data = await res.json();

        if (res.ok) {
            if (isRegister) {
                alert("Registrasi sukses, silakan login");
                setIsRegister(false);
            } else {
                // KIRIM TOKEN DAN USER KE APP.JSX
                // data.user berisi { id, username } dari backend
                onLoginSuccess(data.token, data.user);
            }
        } else {
            alert(data.error || "Terjadi kesalahan");
        }
    };

    return (
        <div className="flex flex-col items-center justify-center h-screen bg-gray-900 text-white">
            <form onSubmit={handleSubmit} className="bg-gray-800 p-8 rounded-lg shadow-xl w-96">
                <h2 className="text-2xl font-bold mb-6">{isRegister ? 'Buat Akun' : 'Selamat Datang Kembali'}</h2>
                {isRegister && (
                    <input className="w-full p-2 mb-4 bg-gray-700 rounded" placeholder="Username"
                        onChange={e => setFormData({ ...formData, username: e.target.value })} />
                )}
                <input className="w-full p-2 mb-4 bg-gray-700 rounded" placeholder="Email"
                    onChange={e => setFormData({ ...formData, email: e.target.value })} />
                <input className="w-full p-2 mb-6 bg-gray-700 rounded" type="password" placeholder="Password"
                    onChange={e => setFormData({ ...formData, password: e.target.value })} />

                <button className="w-full bg-indigo-600 p-2 rounded font-bold hover:bg-indigo-700">
                    {isRegister ? 'Daftar' : 'Login'}
                </button>

                <p className="mt-4 text-sm cursor-pointer text-gray-400" onClick={() => setIsRegister(!isRegister)}>
                    {isRegister ? 'Sudah punya akun? Login' : 'Belum punya akun? Daftar'}
                </p>
            </form>
        </div>
    );
};

export default Auth;