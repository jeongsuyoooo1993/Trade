import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Anchor, Globe } from 'lucide-react';
import { projectId } from '../../../utils/supabase/info';

const SERVER_URL = `https://${projectId}.supabase.co/functions/v1/make-server-900d9680`;

const Footer = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const handleSubmitLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(false);

    try {
      const res = await fetch(`${SERVER_URL}/leads`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, company, phone, message }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || '문의 전송에 실패했습니다.');
      }

      setSubmitSuccess(true);
      setName('');
      setEmail('');
      setCompany('');
      setPhone('');
      setMessage('');
    } catch (err: any) {
      setSubmitError(err?.message || '문의 전송 중 오류가 발생했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <footer id="contact" className="bg-[rgb(242,242,242)] text-white pt-24 pb-12">
      <div className="w-full max-w-[1240px] mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-start gap-12 mb-16">
          <div className="max-w-md">
             <div className="flex items-center gap-2 mb-6">
              <span className="text-2xl font-bold text-[rgb(36,36,36)]">APEX<span className="text-[rgb(36,36,36)]">TRADE</span></span>
            </div>
            <p className="text-[rgb(66,66,66)] mb-8 leading-relaxed break-keep">
              미래의 혁신을 위한 산업적 기반을 제공합니다. 신뢰할 수 있는 소싱과 물류를 경험해보세요.
            </p>
            <form onSubmit={handleSubmitLead} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="이름*"
                  required
                  className="w-full px-4 py-3 rounded-lg border border-slate-200 text-[rgb(36,36,36)] bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="이메일*"
                  required
                  className="w-full px-4 py-3 rounded-lg border border-slate-200 text-[rgb(36,36,36)] bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="회사명"
                  className="w-full px-4 py-3 rounded-lg border border-slate-200 text-[rgb(36,36,36)] bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="연락처"
                  className="w-full px-4 py-3 rounded-lg border border-slate-200 text-[rgb(36,36,36)] bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="문의 내용*"
                required
                className="w-full px-4 py-3 rounded-lg border border-slate-200 text-[rgb(36,36,36)] bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 h-28 resize-none"
              />

              {submitError && (
                <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-4 py-3">
                  {submitError}
                </div>
              )}
              {submitSuccess && (
                <div className="text-sm text-green-700 bg-green-50 border border-green-100 rounded-lg px-4 py-3">
                  문의가 접수되었습니다. 빠르게 연락드리겠습니다.
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="px-8 py-4 bg-[rgb(39,99,171)] hover:bg-slate-50 font-medium rounded-[999px] text-[rgb(255,255,255)] hover:text-[rgb(39,99,171)] transition-colors cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSubmitting ? '전송 중...' : '상담 신청하기'}
              </button>
            </form>
          </div>

          <div className="grid grid-cols-2 gap-16 text-sm text-slate-400">
            <div>
              <h4 className="text-[rgb(36,36,36)] font-bold uppercase tracking-wider mb-6">회사 소개</h4>
              <ul className="space-y-3 text-[rgb(66,66,66)]">
                <li className="hover:opacity-50 cursor-pointer transition-opacity">회사 개요</li>
                <li className="hover:opacity-50 cursor-pointer transition-opacity">인재 채용</li>
                <li className="hover:opacity-50 cursor-pointer transition-opacity">지속 가능성</li>
                <li className="hover:opacity-50 cursor-pointer transition-opacity">뉴스</li>
              </ul>
            </div>
            <div>
              <h4 className="text-[rgb(36,36,36)] font-bold uppercase tracking-wider mb-6">고객 지원</h4>
              <ul className="space-y-3 text-[rgb(66,66,66)]">
                <li className="hover:opacity-50 cursor-pointer transition-opacity">지원 문의</li>
                <li className="hover:opacity-50 cursor-pointer transition-opacity">개인정보 처리방침</li>
                <li className="hover:opacity-50 cursor-pointer transition-opacity">이용 약관</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col md:flex-row justify-between items-center text-slate-600 text-sm">
          <p className="text-[rgb(118,118,118)]">&copy; 2024 Apex Global Trading Inc. All rights reserved.</p>
          <Link to="/admin" className="text-[rgb(118,118,118)]/50 hover:text-[rgb(39,99,171)] transition-colors text-xs mt-4 md:mt-0">Admin</Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
