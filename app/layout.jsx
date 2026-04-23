import './globals.css';

export const metadata = {
  title: '체중 예측 시뮬레이터',
  description: '먹는 것, 움직이는 것, 생활 패턴이 내 체중에 어떻게 반영될지 예측하고 개인화하는 시뮬레이터',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700;800;900&display=swap" rel="stylesheet" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#080a0d" />
      </head>
      <body>{children}</body>
    </html>
  );
}
