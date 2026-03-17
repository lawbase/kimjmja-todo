"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getUsers, saveUsers, setCurrentUser } from '../store';
import Link from 'next/link';

export default function Register() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const users = getUsers();
    if (users.find(u => u.username === username)) {
      setError('이미 존재하는 아이디입니다.');
      setLoading(false);
      return;
    }

    const newUser = { id: Date.now(), username, passwordHash: password }; // Mock Hash
    saveUsers([newUser, ...users]);
    alert('회원가입이 완료되었습니다. 로그인해주세요.');
    router.push('/login');
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-white">
      <div className="w-full max-w-[400px] p-8 border border-td-border rounded-[10px] shadow-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-td-text">회원가입</h1>
          <p className="text-gray-500 text-sm mt-2">아이디와 비밀번호로 간편하게 가입하세요.</p>
        </div>
        
        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-td-text mb-1">아이디</label>
            <input 
              type="text" required minLength={3}
              className="w-full border border-gray-300 rounded-[5px] px-3 py-2 text-td-text focus:outline-none focus:border-td-red focus:ring-1 focus:ring-td-red"
              value={username} onChange={e => setUsername(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-td-text mb-1">비밀번호</label>
            <input 
              type="password" required minLength={4}
              className="w-full border border-gray-300 rounded-[5px] px-3 py-2 text-td-text focus:outline-none focus:border-td-red focus:ring-1 focus:ring-td-red"
              value={password} onChange={e => setPassword(e.target.value)}
            />
          </div>
          {error && <div className="text-sm text-red-600">{error}</div>}
          <button type="submit" disabled={loading} className="w-full bg-td-red text-white font-semibold py-2.5 rounded-[5px] hover:bg-td-red-hover transition-colors">
            {loading ? '가입 중...' : '가입하기'}
          </button>
        </form>
        
        <div className="mt-6 text-center text-sm text-gray-500 border-t border-td-border pt-4">
          이미 계정이 있으신가요? <Link href="/login" className="text-td-red hover:underline font-medium">로그인</Link>
        </div>
      </div>
    </div>
  );
}
