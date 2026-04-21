import './globals.css';

export const metadata = {
  title: '개인화 체중 시뮬레이션',
  description: '먹는 것, 움직이는 것, 생활 패턴이 내 몸무게에 어떻게 반영될지 예측하고 개인화하는 가벼운 시뮬레이터',
  manifest: '/manifest.json',
  themeColor: '#0a0b0d',
  openGraph: {
    title: '개인화 체중 시뮬레이션',
    description: '오늘 먹은 음식이 내일 몸무게에 미칠 영향을 예측해 보세요!',
    url: 'https://weight-science.vercel.app',
    siteName: '체중 시뮬레이션',
    images: [
      {
        url: '/icons/icon-512x512.png',
        width: 512,
        height: 512,
        alt: '체중 시뮬레이션 앱 아이콘',
      },
    ],
    locale: 'ko_KR',
    type: 'website',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
