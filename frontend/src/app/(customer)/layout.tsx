import Header from "@/components/Header";
import "./customer.css";

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return <><a className="skip" href="#main-content">Đến nội dung chính</a><Header />{children}<footer><div className="wrap footer-inner"><div className="brand footer-brand"><span>MỘC GIA</span><small>FURNITURE &amp; LIVING</small></div><p>Một khoảng yên để trở về.</p></div></footer></>;
}
