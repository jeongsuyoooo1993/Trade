import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Send, Building2, Mail, Phone, User, MessageSquare, CheckCircle } from 'lucide-react';
import { projectId } from '../../../utils/supabase/info';

const SERVER_URL = `https://${projectId}.supabase.co/functions/v1/make-server-900d9680`;

const ContactPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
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
    <div className="min-h-screen bg-slate-50 font-sans antialiased">
      {/* Header */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-50">
        <div className="w-full max-w-[1240px] mx-auto px-6 py-4 flex justify-between items-center">
          <Link to="/" className="text-2xl font-bold text-[#242424] tracking-tighter">
            APEX<span className="text-[#242424]">TRADE</span>
          </Link>
          <Link 
            to="/" 
            className="flex items-center gap-2 text-slate-600 hover:text-[#2763ab] transition-colors text-sm"
          >
            <ArrowLeft size={16} />
            메인으로 돌아가기
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-[#2763ab] py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#2763ab] to-[#1e4c85]" />
        <div className="w-full max-w-[1240px] mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-5xl font-normal text-white mb-4">문의하기</h1>
            <p className="text-white/80 text-lg max-w-2xl mx-auto">
              비즈니스 관련 문의나 견적 요청을 남겨주시면,<br className="hidden md:block" />
              전문 담당자가 빠르게 연락드리겠습니다.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-20">
        <div className="w-full max-w-[1240px] mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-12">
            {/* Contact Info */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="md:col-span-1"
            >
              <h2 className="text-2xl font-medium text-[#242424] mb-6">연락처 정보</h2>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
                    <Mail className="w-5 h-5 text-[#2763ab]" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 mb-1">이메일</p>
                    <p className="text-[#242424] font-medium">contact@apextrade.com</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
                    <Phone className="w-5 h-5 text-[#2763ab]" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 mb-1">전화번호</p>
                    <p className="text-[#242424] font-medium">02-1234-5678</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
                    <Building2 className="w-5 h-5 text-[#2763ab]" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 mb-1">주소</p>
                    <p className="text-[#242424] font-medium">서울특별시 강남구<br />테헤란로 123, 15층</p>
                  </div>
                </div>
              </div>

              <div className="mt-10 p-6 bg-blue-50 rounded-2xl">
                <h3 className="font-medium text-[#242424] mb-2">빠른 응답을 원하시나요?</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  평일 오전 9시부터 오후 6시까지 문의 주시면, 당일 내 답변을 드립니다.
                </p>
              </div>
            </motion.div>

            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="md:col-span-2"
            >
              <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-8 md:p-10">
                {submitSuccess ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-12"
                  >
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                      <CheckCircle className="w-8 h-8 text-green-600" />
                    </div>
                    <h3 className="text-2xl font-medium text-[#242424] mb-3">문의가 접수되었습니다</h3>
                    <p className="text-slate-600 mb-8">
                      빠른 시일 내에 담당자가 연락드리겠습니다.<br />
                      감사합니다.
                    </p>
                    <button
                      onClick={() => setSubmitSuccess(false)}
                      className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-[#242424] font-medium rounded-lg transition-colors"
                    >
                      새 문의 작성하기
                    </button>
                  </motion.div>
                ) : (
                  <>
                    <h2 className="text-2xl font-medium text-[#242424] mb-2">문의 양식</h2>
                    <p className="text-slate-500 mb-8">* 표시는 필수 입력 항목입니다</p>

                    <form onSubmit={handleSubmit} className="space-y-6">
                      <div className="grid md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">
                            <span className="flex items-center gap-2">
                              <User size={14} />
                              이름 *
                            </span>
                          </label>
                          <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="홍길동"
                            required
                            className="w-full px-4 py-3 rounded-lg border border-slate-200 bg-white text-[#242424] focus:outline-none focus:ring-2 focus:ring-[#2763ab] focus:border-transparent transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">
                            <span className="flex items-center gap-2">
                              <Mail size={14} />
                              이메일 *
                            </span>
                          </label>
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="example@company.com"
                            required
                            className="w-full px-4 py-3 rounded-lg border border-slate-200 bg-white text-[#242424] focus:outline-none focus:ring-2 focus:ring-[#2763ab] focus:border-transparent transition-all"
                          />
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">
                            <span className="flex items-center gap-2">
                              <Building2 size={14} />
                              회사명
                            </span>
                          </label>
                          <input
                            type="text"
                            value={company}
                            onChange={(e) => setCompany(e.target.value)}
                            placeholder="(주)회사명"
                            className="w-full px-4 py-3 rounded-lg border border-slate-200 bg-white text-[#242424] focus:outline-none focus:ring-2 focus:ring-[#2763ab] focus:border-transparent transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">
                            <span className="flex items-center gap-2">
                              <Phone size={14} />
                              연락처
                            </span>
                          </label>
                          <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="010-1234-5678"
                            className="w-full px-4 py-3 rounded-lg border border-slate-200 bg-white text-[#242424] focus:outline-none focus:ring-2 focus:ring-[#2763ab] focus:border-transparent transition-all"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          <span className="flex items-center gap-2">
                            <MessageSquare size={14} />
                            문의 내용 *
                          </span>
                        </label>
                        <textarea
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="문의하실 내용을 자세히 적어주세요. 견적 요청 시 필요한 제품명, 수량, 희망 납기일 등을 포함해 주시면 더욱 정확한 안내가 가능합니다."
                          required
                          rows={6}
                          className="w-full px-4 py-3 rounded-lg border border-slate-200 bg-white text-[#242424] focus:outline-none focus:ring-2 focus:ring-[#2763ab] focus:border-transparent transition-all resize-none"
                        />
                      </div>

                      {submitError && (
                        <div className="p-4 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
                          {submitError}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full md:w-auto px-8 py-4 bg-[#2763ab] hover:bg-[#1e4c85] text-white font-medium rounded-lg transition-colors shadow-lg hover:shadow-xl flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                      >
                        {isSubmitting ? (
                          <>
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            전송 중...
                          </>
                        ) : (
                          <>
                            <Send size={18} />
                            문의 보내기
                          </>
                        )}
                      </button>
                    </form>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#242424] text-white py-8">
        <div className="w-full max-w-[1240px] mx-auto px-6 text-center">
          <p className="text-white/60 text-sm">
            &copy; 2024 Apex Global Trading Inc. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default ContactPage;
