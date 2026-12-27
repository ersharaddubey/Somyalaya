import { useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axios';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async e => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await API.post('/auth/forgot-password', { email });
      setMessage(data.message);
    } catch (err) {
      setMessage(err.response?.data?.message || err.response?.data?.error || 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-5">
      <form onSubmit={submit} className="sy-surface p-8 w-full max-w-[420px] flex flex-col gap-4">
        <h1 className="text-[22px] font-bold text-center">Forgot password</h1>
        <input type="email" required aria-label="Email address" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} className="w-full box-border bg-surface text-ink border border-line rounded-md py-2.5 px-3.5 text-[15px] outline-none focus:border-brand" />
        <button type="submit" disabled={busy} className="sy-button-primary rounded-lg p-3.5 disabled:opacity-50">{busy ? 'Sending...' : 'Send reset link'}</button>
        {message && <p role="status" className="text-sm text-center">{message}</p>}
        <Link to="/login" className="text-sm text-center text-brand">Back to sign in</Link>
      </form>
    </div>
  );
}
