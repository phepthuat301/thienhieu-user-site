import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Thiên Hiếu - Phòng Khám Vật Lý Trị Liệu",
  description: "Đăng ký thông tin khám vật lý trị liệu tại Thiên Hiếu. Nhanh chóng, tiện lợi, dành cho mọi lứa tuổi.",
  icons: {
    icon: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body>
        {children}
      </body>
    </html>
  );
}
