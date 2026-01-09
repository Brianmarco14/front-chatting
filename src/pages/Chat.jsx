import { useEffect, useRef, useState } from 'react';

const Chat = ({ user }) => {
    const [servers, setServers] = useState([]);
    const [channels, setChannels] = useState([]);
    const [messages, setMessages] = useState([]);
    const [activeServer, setActiveServer] = useState(null);
    const [activeChannel, setActiveChannel] = useState(null);
    const [input, setInput] = useState('');
    const socket = useRef(null);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        fetch('http://localhost:3000/chat/servers')
            .then(res => res.json())
            .then(response => {
                // response adalah { data: [...] }
                setServers(response.data || []);
                if (response.data?.length > 0) setActiveServer(response.data[0].id);
            });
    }, []);

    // 2. Ambil daftar Channel
    useEffect(() => {
        if (activeServer) {
            fetch(`http://localhost:3000/chat/servers/${activeServer}/channels`)
                .then(res => res.json())
                .then(response => {
                    setChannels(response.data || []);
                    if (response.data?.length > 0) setActiveChannel(response.data[0].id);
                });
        }
    }, [activeServer]);

    // 3. Ambil History Chat
    useEffect(() => {
        if (!activeChannel || !user?.id) return;

        fetch(`http://localhost:3000/chat/channels/${activeChannel}/messages`)
            .then(res => res.json())
            .then(response => {
                // Pastikan di controller Message juga kamu bungkus dengan { data: ... }
                setMessages(response.data || []);
            });

        const ws = new WebSocket(`ws://localhost:3000/ws?channelId=${activeChannel}&userId=${user.id}`);

        ws.onmessage = (event) => {
            const newMsg = JSON.parse(event.data);
            setMessages((prev) => [...prev, newMsg]);
        };

        socket.current = ws;
        return () => ws.close();
    }, [activeChannel, user?.id]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "auto" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const sendMessage = (e) => {
        e.preventDefault();
        if (input.trim() && socket.current?.readyState === WebSocket.OPEN) {
            const payload = { content: input, username: user.username };
            socket.current.send(JSON.stringify(payload));
            setInput('');
        }

    };

    return (
        <div className="flex h-screen bg-gray-900 text-gray-100 overflow-hidden">
            {/* --- SIDEBAR SERVER (Lingkaran di kiri) --- */}
            <div className="w-20 bg-gray-950 flex flex-col items-center py-4 space-y-4">
                {servers.map(s => (
                    <div
                        key={s.id}
                        onClick={() => setActiveServer(s.id)}
                        className={`w-12 h-12 flex items-center justify-center rounded-3xl cursor-pointer transition-all hover:rounded-xl 
                        ${activeServer === s.id ? 'bg-indigo-600 rounded-xl' : 'bg-gray-700'}`}
                    >
                        {s.name.substring(0, 2).toUpperCase()}
                    </div>
                ))}
            </div>

            {/* --- SIDEBAR CHANNEL --- */}
            <div className="w-60 bg-gray-800 flex flex-col border-r border-gray-700">
                <div className="p-4 shadow-md font-bold border-b border-gray-700">
                    Daftar Channel
                </div>
                <div className="flex-1 p-2 space-y-1">
                    {channels.map(c => (
                        <div
                            key={c.id}
                            onClick={() => setActiveChannel(c.id)}
                            className={`p-2 rounded cursor-pointer hover:bg-gray-700 ${activeChannel === c.id ? 'bg-gray-700 text-white' : 'text-gray-400'}`}
                        >
                            # {c.name}
                        </div>
                    ))}
                </div>
                <div className="p-4 bg-gray-900 text-sm flex items-center space-x-2">
                    <div className="w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center font-bold">
                        {user.username[0].toUpperCase()}
                    </div>
                    <span>{user.username}</span>
                </div>
            </div>

            {/* --- AREA CHAT --- */}
            <div className="flex-1 flex flex-col">
                <div className="flex-1 p-4 overflow-y-auto space-y-4">
                    {messages.map((msg, i) => (
                        <div key={i} className={`flex flex-col ${msg.userId === user.id ? 'items-end' : 'items-start'}`}>
                            <span className="text-xs text-indigo-400 font-bold mb-1">
                                {msg.username}
                            </span>
                            <div className={`p-2 rounded-lg max-w-md ${msg.userId === user.id ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-gray-200'
                                }`}>
                                {msg.content}
                            </div>
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>

                {/* --- INPUT FORM --- */}
                <form onSubmit={sendMessage} className="p-4 bg-gray-800 border-t border-gray-700">
                    <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        className="w-full p-3 bg-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder={`Ketik pesan di # channel ini...`}
                    />
                </form>
            </div>
        </div>
    );
};

export default Chat;