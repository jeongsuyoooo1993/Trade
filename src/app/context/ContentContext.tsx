import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { projectId, publicAnonKey } from '../../../utils/supabase/info';
import { supabase } from '../../../utils/supabase/client';

// Default images (placeholder URLs)
const serviceImg1 = 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop';
const serviceImg2 = 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&auto=format&fit=crop';
const serviceImg3 = 'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?w=800&auto=format&fit=crop';
const industriesImg = 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&auto=format&fit=crop';

// Define the shape of our content
export interface AppContent {
  hero: {
    title: string;
    subtitle: string;
    bgImage: string;
    buttonText: string;
  };
  stats: {
    items: Array<{ label: string; value: string }>;
  };
  services: {
    sectionTitle: string;
    headline: string;
    items: Array<{ title: string; desc: string; image: string }>;
  };
  industries: {
    sectionTitle: string;
    headline: string;
    description: string;
    image: string;
    items: string[];
  };
  faq: {
    title: string;
    items: Array<{ q: string; a: string }>;
  };
}

// Default content (mirrors current hardcoded values)
const defaultContent: AppContent = {
  hero: {
    title: "성공적인 비즈니스를 위한<br />최고의 무역 파트너",
    subtitle: "전 세계 시장을 잇는 프리미엄 화학 솔루션과 체계적인 물류 시스템.<br className=\"hidden md:block\"/>귀사의 비즈니스 확장을 위한 가장 확실한 선택입니다.",
    bgImage: "https://images.unsplash.com/photo-1704036087554-5af4a915cd70?q=80&w=2042&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    buttonText: "솔루션 보기"
  },
  stats: {
    items: [
      { label: "Global Partners", value: "50+" },
      { label: "Countries Served", value: "30+" },
      { label: "Annual Volume", value: "100k+" },
      { label: "Years Experience", value: "15+" }
    ]
  },
  services: {
    sectionTitle: "Our Expertise",
    headline: "비즈니스를 위한 통합 무역 솔루션",
    items: [
      {
        title: "화학 원료 소싱",
        desc: "제조 공정에 최적화된 프리미엄 등급의 산업용 화학 원료를 안정적으로 공급합니다.",
        image: serviceImg1
      },
      {
        title: "글로벌 물류",
        desc: "전 세계 어디든 안전하고 신속하게 연결하는 엔드 투 엔드(End-to-End) 운송 서비스입니다.",
        image: serviceImg2
      },
      {
        title: "재고 관리",
        desc: "공급망 효율성을 극대화하는 전략적인 창고 운영 및 실시간 재고 관리 솔루션입니다.",
        image: serviceImg3
      }
    ]
  },
  industries: {
    sectionTitle: "Who We Serve",
    headline: "주요 산업의 핵심 동력",
    description: "다양한 산업 분야에 걸쳐 검증된 품질의 원료와 솔루션을 제공하며, 고객사의 혁신과 성장을 든든하게 지원합니다.",
    image: industriesImg,
    items: [
      "자동차 제조 (Automotive)",
      "제약 및 헬스케어 (Pharma)",
      "건설 및 인프라 (Construction)",
      "식음료 가공 (F&B)",
      "섬유 및 가죽 생산 (Textile)",
      "전자 및 반도체 (Electronics)"
    ]
  },
  faq: {
    title: "자주 묻는 질문",
    items: [
      { q: "최소 주문 수량(MOQ)은 어떻게 되나요?", a: "MOQ는 제품 카테고리에 따라 다릅니다. 일반적인 벌크 화학 제품의 경우 1톤부터 시작하며, 특수 제품의 경우 유동적일 수 있습니다. 구체적인 사항은 영업팀에 문의해 주시면 친절히 안내해 드리겠습니다." },
      { q: "통관 절차도 대행해주나요?", a: "네, 가능합니다. 당사의 전문 물류 팀이 복잡한 통관 서류 작업부터 절차까지 모두 대행하여, 고객사의 지정된 장소까지 안전하고 신속하게 배송해 드립니다." },
      { q: "배송 가능한 지역은 어디인가요?", a: "아시아, 유럽, 북미 등 전 세계 주요 거점을 통해 글로벌 배송 서비스를 제공합니다. 주요 항구 및 내륙 운송망을 통해 어디든 연결 가능합니다." },
      { q: "품질 보증은 어떻게 이루어지나요?", a: "엄격한 품질 관리(QC) 프로토콜을 준수합니다. 모든 선적물에 대해 공인 인증 기관의 분석 증명서(COA)를 제공하며, 선적 전 검수 과정을 철저히 거칩니다." }
    ]
  }
};

interface ContentContextType {
  content: AppContent;
  updateContent: (newContent: AppContent) => Promise<void>;
  updateSection: <K extends keyof AppContent>(section: K, data: AppContent[K]) => Promise<void>;
  uploadImage: (file: File) => Promise<string>;
  isLoading: boolean;
}

const ContentContext = createContext<ContentContextType | undefined>(undefined);

const SERVER_URL = `https://${projectId}.supabase.co/functions/v1/make-server-900d9680`;

export const ContentProvider = ({ children }: { children: ReactNode }) => {
  const [content, setContent] = useState<AppContent>(defaultContent);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchContent();
  }, []);

  const fetchContent = async () => {
    try {
      const res = await fetch(`${SERVER_URL}/content`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        console.log("Content loaded from Supabase:", data ? "Found" : "Empty (using defaults)");
        if (data) {
          // Merge with defaultContent to ensure all sections exist
          const merged = {
            hero: { ...defaultContent.hero, ...data.hero },
            stats: { ...defaultContent.stats, ...data.stats },
            services: { ...defaultContent.services, ...data.services },
            industries: { ...defaultContent.industries, ...data.industries },
            faq: { ...defaultContent.faq, ...data.faq },
          };
          setContent(merged);
        }
      }
    } catch (error) {
      console.error("Failed to fetch content:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateContent = async (newContent: AppContent) => {
    // Optimistic update
    setContent(newContent);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const accessToken = session?.access_token;
      if (!accessToken) {
        throw new Error('관리자 권한이 필요합니다. 먼저 로그인해주세요.');
      }
      await fetch(`${SERVER_URL}/content`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify(newContent)
      });
    } catch (error) {
      console.error("Failed to update content:", error);
      // Revert or show error? For now just log.
    }
  };

  const updateSection = async <K extends keyof AppContent>(section: K, data: AppContent[K]) => {
    const newContent = { ...content, [section]: data };
    await updateContent(newContent);
  };

  const uploadImage = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);

    const { data: { session } } = await supabase.auth.getSession();
    const accessToken = session?.access_token;
    if (!accessToken) {
      throw new Error('관리자 권한이 필요합니다. 먼저 로그인해주세요.');
    }

    const res = await fetch(`${SERVER_URL}/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`
      },
      body: formData
    });

    if (!res.ok) {
      throw new Error('Image upload failed');
    }

    const data = await res.json();
    return data.url;
  };

  return (
    <ContentContext.Provider value={{ content, updateContent, updateSection, uploadImage, isLoading }}>
      {children}
    </ContentContext.Provider>
  );
};

export const useContent = () => {
  const context = useContext(ContentContext);
  if (context === undefined) {
    // Graceful fallback for components rendered outside the provider (e.g. Figma previews)
    return {
      content: defaultContent,
      updateContent: async () => console.warn('ContentProvider not found, updateContent ignored'),
      updateSection: async () => console.warn('ContentProvider not found, updateSection ignored'),
      uploadImage: async () => { console.warn('ContentProvider not found'); return ''; },
      isLoading: false
    };
  }
  return context;
};
