"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getUsers, setCurrentUser } from '../store';
import Link from 'next/link';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const users = getUsers();
    const user = users.find(u => u.username === username && (u as any).passwordHash === password);
    
    if (user) {
      setCurrentUser(user);
      router.push('/');
    } else {
      setError('아이디 또는 비밀번호가 잘못되었습니다.');
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-white">
      <div className="w-full max-w-[400px] p-8 border border-td-border rounded-[10px] shadow-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-td-text">로그인</h1>
          <p className="text-gray-500 text-sm mt-2">아이디와 비밀번호를 입력해주세요.</p>
        </div>
        
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-td-text mb-1">아이디</label>
            <input 
              type="text" required 
              className="w-full border border-gray-300 rounded-[5px] px-3 py-2 text-td-text focus:outline-none focus:border-td-red focus:ring-1 focus:ring-td-red"
              value={username} onChange={e => setUsername(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-td-text mb-1">비밀번호</label>
            <input 
              type="password" required
              className="w-full border border-gray-300 rounded-[5px] px-3 py-2 text-td-text focus:outline-none focus:border-td-red focus:ring-1 focus:ring-td-red"
              value={password} onChange={e => setPassword(e.target.value)}
            />
          </div>
          {error && <div className="text-sm text-red-600">{error}</div>}
          <button type="submit" disabled={loading} className="w-full bg-td-red text-white font-semibold py-2.5 rounded-[5px] hover:bg-td-red-hover transition-colors">
            {loading ? '로그인 중...' : '로그인'}
          </button>
        </form>
        
        <div className="mt-6 text-center text-sm text-gray-500 border-t border-td-border pt-4">
          계정이 없으신가요? <Link href="/register" className="text-td-red hover:underline font-medium">가입하기</Link>
        </div>
      </div>
    </div>
  );
}
